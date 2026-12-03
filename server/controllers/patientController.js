
const { pool } = require("../config/db");

// GET ALL PATIENTS
const getAllPatients = async (req, res) => {
    try {
        const [patients] = await pool.execute(
            `SELECT
                u.id,
                u.full_name,
                u.email,
                u.phone,
                u.account_status,
                u.created_at,
                p.date_of_birth,
                p.gender,
                p.address
             FROM users u
             INNER JOIN patient_profiles p
                ON p.user_id = u.id
             WHERE u.role = 'patient'
             ORDER BY u.created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: patients.length,
            patients
        });

    } catch (error) {
        console.error("Patient retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve patients."
        });
    }
};


// GET SINGLE PATIENT
const getPatientById = async (req, res) => {
    try {
        const patientId = Number(req.params.id);

        if (!Number.isSafeInteger(patientId) || patientId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID."
            });
        }

        const [patients] = await pool.execute(
            `SELECT
                u.id,
                u.full_name,
                u.email,
                u.phone,
                u.role,
                u.account_status,
                u.created_at,
                p.date_of_birth,
                p.gender,
                p.address
             FROM users u
             INNER JOIN patient_profiles p
                ON p.user_id = u.id
             WHERE u.id = ? AND u.role = 'patient'
             LIMIT 1`,
            [patientId]
        );

        if (patients.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Patient not found."
            });
        }

        return res.status(200).json({
            success: true,
            patient: patients[0]
        });

    } catch (error) {
        console.error("Single patient retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve patient details."
        });
    }
};


// UPDATE PATIENT DETAILS
const updatePatient = async (req, res) => {
    let connection;

    try {
        const patientId = Number(req.params.id);

        if (!Number.isSafeInteger(patientId) || patientId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID."
            });
        }

        const {
            full_name,
            email,
            phone,
            date_of_birth,
            gender,
            address
        } = req.body;

        if (!full_name?.trim() || !email?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Full name and email are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const validGenders = [
            "male",
            "female",
            "other",
            "prefer_not_to_say"
        ];

        if (gender && !validGenders.includes(gender)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gender value."
            });
        }

        const [existingPatient] = await pool.execute(
            `SELECT u.id
             FROM users u
             INNER JOIN patient_profiles p ON p.user_id = u.id
             WHERE u.id = ? AND u.role = 'patient'
             LIMIT 1`,
            [patientId]
        );

        if (existingPatient.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Patient not found."
            });
        }

        const [conflicts] = await pool.execute(
            `SELECT id
             FROM users
             WHERE id != ?
               AND (
                    email = ?
                    OR (? IS NOT NULL AND phone = ?)
               )
             LIMIT 1`,
            [patientId, normalizedEmail, phone || null, phone || null]
        );

        if (conflicts.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number is already registered."
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        await connection.execute(
            `UPDATE users
             SET full_name = ?, email = ?, phone = ?
             WHERE id = ? AND role = 'patient'`,
            [
                full_name.trim(),
                normalizedEmail,
                phone || null,
                patientId
            ]
        );

        await connection.execute(
            `UPDATE patient_profiles
             SET date_of_birth = ?,
                 gender = ?,
                 address = ?
             WHERE user_id = ?`,
            [
                date_of_birth || null,
                gender || null,
                address || null,
                patientId
            ]
        );

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: "Patient details updated successfully."
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Patient update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update patient details."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// ACTIVATE OR DEACTIVATE PATIENT
const updatePatientStatus = async (req, res) => {
    try {
        const patientId = Number(req.params.id);
        const { account_status } = req.body;

        if (!Number.isSafeInteger(patientId) || patientId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID."
            });
        }

        if (!["active", "inactive"].includes(account_status)) {
            return res.status(400).json({
                success: false,
                message: "Account status must be active or inactive."
            });
        }

        const [result] = await pool.execute(
            `UPDATE users
             SET account_status = ?
             WHERE id = ? AND role = 'patient'`,
            [account_status, patientId]
        );

        if (result.affectedRows === 0) {
            const [patients] = await pool.execute(
                "SELECT id FROM users WHERE id = ? AND role = 'patient' LIMIT 1",
                [patientId]
            );

            if (patients.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Patient not found."
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: `Patient account ${account_status === "active" ? "activated" : "deactivated"} successfully.`,
            account_status
        });

    } catch (error) {
        console.error("Patient status update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update patient account status."
        });
    }
};


module.exports = {
    getAllPatients,
    getPatientById,
    updatePatient,
    updatePatientStatus
};
