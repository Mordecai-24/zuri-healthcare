
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");

// CREATE DOCTOR
const createDoctor = async (req, res) => {
    let connection;

    try {
        const {
            full_name,
            email,
            phone,
            password,
            specialty,
            qualification,
            license_number,
            years_experience,
            consultation_fee,
            bio
        } = req.body;

        if (!full_name || !email || !password || !specialty || !license_number) {
            return res.status(400).json({
                success: false,
                message: "Full name, email, password, specialty and license number are required."
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                success: false,
                message: "Password must contain between 8 and 72 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existing] = await pool.execute(
            `SELECT u.id
             FROM users u
             LEFT JOIN doctor_profiles d ON d.user_id = u.id
             WHERE u.email = ?
                OR (u.phone IS NOT NULL AND u.phone = ?)
                OR d.license_number = ?
             LIMIT 1`,
            [normalizedEmail, phone || null, license_number.trim()]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email, phone number or license number is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [userResult] = await connection.execute(
            `INSERT INTO users
                (full_name, email, phone, password_hash, role)
             VALUES (?, ?, ?, ?, 'doctor')`,
            [full_name.trim(), normalizedEmail, phone || null, hashedPassword]
        );

        await connection.execute(
            `INSERT INTO doctor_profiles
                (user_id, specialty, qualification, license_number,
                 years_experience, consultation_fee, bio)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userResult.insertId,
                specialty.trim(),
                qualification || null,
                license_number.trim(),
                years_experience || 0,
                consultation_fee || null,
                bio || null
            ]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Doctor account created successfully.",
            doctor: {
                id: userResult.insertId,
                full_name: full_name.trim(),
                email: normalizedEmail,
                role: "doctor"
            }
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Doctor creation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create doctor account."
        });

    } finally {
        if (connection) connection.release();
    }
};


// GET ALL DOCTORS
const getAllDoctors = async (req, res) => {
    try {
        const [doctors] = await pool.execute(
            `SELECT
                u.id, u.full_name, u.email, u.phone,
                u.account_status, u.created_at,
                d.specialty, d.qualification, d.license_number,
                d.years_experience, d.consultation_fee,
                d.bio, d.is_accepting_patients
             FROM users u
             INNER JOIN doctor_profiles d ON d.user_id = u.id
             WHERE u.role = 'doctor'
             ORDER BY u.created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: doctors.length,
            doctors
        });

    } catch (error) {
        console.error("Doctor retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve doctors."
        });
    }
};


// UPDATE DOCTOR
const updateDoctor = async (req, res) => {
    let connection;

    try {
        const doctorId = Number(req.params.id);

        if (!Number.isSafeInteger(doctorId) || doctorId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID."
            });
        }

        const {
            full_name,
            email,
            phone,
            specialty,
            qualification,
            license_number,
            years_experience,
            consultation_fee,
            bio,
            is_accepting_patients
        } = req.body;

        if (
            !full_name?.trim() ||
            !email?.trim() ||
            !specialty?.trim() ||
            !license_number?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name, email, specialty and license number are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedLicense = license_number.trim();

        const experience = Number(years_experience ?? 0);
        const fee = consultation_fee === null || consultation_fee === ""
            ? null
            : Number(consultation_fee);

        if (
            !Number.isInteger(experience) ||
            experience < 0 ||
            experience > 255 ||
            (fee !== null && (!Number.isFinite(fee) || fee < 0))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid years of experience or consultation fee."
            });
        }

        if (
            is_accepting_patients !== undefined &&
            typeof is_accepting_patients !== "boolean" &&
            ![0, 1].includes(is_accepting_patients)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient acceptance status."
            });
        }

        const [existingDoctor] = await pool.execute(
            `SELECT u.id
             FROM users u
             INNER JOIN doctor_profiles d ON d.user_id = u.id
             WHERE u.id = ? AND u.role = 'doctor'
             LIMIT 1`,
            [doctorId]
        );

        if (existingDoctor.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found."
            });
        }

        const [conflicts] = await pool.execute(
            `SELECT u.id
             FROM users u
             LEFT JOIN doctor_profiles d ON d.user_id = u.id
             WHERE u.id != ?
               AND (
                    u.email = ?
                    OR (u.phone IS NOT NULL AND u.phone = ?)
                    OR d.license_number = ?
               )
             LIMIT 1`,
            [doctorId, normalizedEmail, phone || null, normalizedLicense]
        );

        if (conflicts.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email, phone number or license number is already in use."
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        await connection.execute(
            `UPDATE users
             SET full_name = ?, email = ?, phone = ?
             WHERE id = ? AND role = 'doctor'`,
            [full_name.trim(), normalizedEmail, phone || null, doctorId]
        );

        await connection.execute(
            `UPDATE doctor_profiles
             SET specialty = ?,
                 qualification = ?,
                 license_number = ?,
                 years_experience = ?,
                 consultation_fee = ?,
                 bio = ?,
                 is_accepting_patients = COALESCE(?, is_accepting_patients)
             WHERE user_id = ?`,
            [
                specialty.trim(),
                qualification || null,
                normalizedLicense,
                experience,
                fee,
                bio || null,
                is_accepting_patients === undefined
                    ? null
                    : Number(is_accepting_patients),
                doctorId
            ]
        );

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: "Doctor details updated successfully."
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Doctor update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update doctor details."
        });

    } finally {
        if (connection) connection.release();
    }
};


// ACTIVATE OR DEACTIVATE DOCTOR
const updateDoctorStatus = async (req, res) => {
    try {
        const doctorId = Number(req.params.id);
        const { account_status } = req.body;

        if (!Number.isSafeInteger(doctorId) || doctorId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID."
            });
        }

        if (!["active", "inactive"].includes(account_status)) {
            return res.status(400).json({
                success: false,
                message: "Account status must be either active or inactive."
            });
        }

        const [result] = await pool.execute(
            `UPDATE users
             SET account_status = ?
             WHERE id = ? AND role = 'doctor'`,
            [account_status, doctorId]
        );

        if (result.affectedRows === 0) {
            const [doctors] = await pool.execute(
                "SELECT id FROM users WHERE id = ? AND role = 'doctor' LIMIT 1",
                [doctorId]
            );

            if (doctors.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Doctor not found."
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: `Doctor account ${account_status === "active" ? "activated" : "deactivated"} successfully.`,
            account_status
        });

    } catch (error) {
        console.error("Doctor status update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update doctor account status."
        });
    }
};

// UPDATE DOCTOR AVAILABILITY
const updateDoctorAvailability = async (req, res) => {
    try {
        const { is_accepting_patients } = req.body;

        if (typeof is_accepting_patients !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Availability must be true or false."
            });
        }

        const [result] = await pool.execute(
            `UPDATE doctor_profiles
             SET is_accepting_patients = ?
             WHERE user_id = ?`,
            [is_accepting_patients, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: is_accepting_patients
                ? "You are now accepting appointments."
                : "You are no longer accepting appointments."
        });

    } catch (error) {
        console.error("Update doctor availability error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update availability."
        });
    }
};


module.exports = {
    createDoctor,
    getAllDoctors,
    updateDoctor,
    updateDoctorStatus,
    updateDoctorAvailability
};
