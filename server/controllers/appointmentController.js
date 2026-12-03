
const { pool } = require("../config/db");

// GET CURRENT DATE IN KENYA
const getKenyaDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Nairobi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const year = parts.find(part => part.type === "year").value;
    const month = parts.find(part => part.type === "month").value;
    const day = parts.find(part => part.type === "day").value;

    return `${year}-${month}-${day}`;
};


// BOOK AN APPOINTMENT
const bookAppointment = async (req, res) => {
    try {
        const {
            doctor_id,
            appointment_date,
            appointment_time,
            reason
        } = req.body;

        // Validate required fields. Reason is optional.
        if (!doctor_id || !appointment_date || !appointment_time) {
            return res.status(400).json({
                success: false,
                message: "Doctor, appointment date and time are required."
            });
        }

        const doctorUserId = Number(doctor_id);

        if (!Number.isSafeInteger(doctorUserId) || doctorUserId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor selection."
            });
        }

        // Validate appointment date format.
        if (
            typeof appointment_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(appointment_date)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment date."
            });
        }

        // Validate that the calendar date actually exists.
        const [year, month, day] = appointment_date.split("-").map(Number);

        const requestedDate = new Date(
            Date.UTC(year, month - 1, day)
        );

        if (
            requestedDate.getUTCFullYear() !== year ||
            requestedDate.getUTCMonth() !== month - 1 ||
            requestedDate.getUTCDate() !== day
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment date."
            });
        }

        // Compare dates using Kenya's timezone.
        const today = getKenyaDate();

        if (appointment_date < today) {
            return res.status(400).json({
                success: false,
                message: "Please select today or a future appointment date."
            });
        }

        // Validate appointment time.
        if (
            typeof appointment_time !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(appointment_time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment time."
            });
        }

        // Reason is optional.
        const cleanReason =
            typeof reason === "string" ? reason.trim() : "";

        if (cleanReason.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Appointment reason cannot exceed 1000 characters."
            });
        }

        // Get the patient's profile.
        const [patients] = await pool.execute(
            `SELECT id
             FROM patient_profiles
             WHERE user_id = ?
             LIMIT 1`,
            [req.user.id]
        );

        if (patients.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Patient profile not found."
            });
        }

        // Confirm that the selected doctor is active and accepting patients.
        const [doctors] = await pool.execute(
            `SELECT d.id
             FROM doctor_profiles d
             INNER JOIN users u ON u.id = d.user_id
             WHERE u.id = ?
               AND u.role = 'doctor'
               AND u.account_status = 'active'
               AND d.is_accepting_patients = 1
             LIMIT 1`,
            [doctorUserId]
        );

        if (doctors.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Selected doctor is unavailable for appointments."
            });
        }

        const patientProfileId = patients[0].id;
        const doctorProfileId = doctors[0].id;

        // Check whether the selected time slot is already occupied.
        const [existing] = await pool.execute(
            `SELECT id
             FROM appointments
             WHERE doctor_id = ?
               AND appointment_date = ?
               AND appointment_time = ?
               AND status IN ('pending', 'approved')
             LIMIT 1`,
            [
                doctorProfileId,
                appointment_date,
                appointment_time
            ]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This appointment slot is already booked. Please select another time."
            });
        }

        // Insert the appointment.
        const [result] = await pool.execute(
            `INSERT INTO appointments
                (
                    patient_id,
                    doctor_id,
                    appointment_date,
                    appointment_time,
                    reason
                )
             VALUES (?, ?, ?, ?, ?)`,
            [
                patientProfileId,
                doctorProfileId,
                appointment_date,
                appointment_time,
                cleanReason || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Appointment booked successfully. Awaiting doctor approval.",
            appointment_id: result.insertId
        });

    } catch (error) {
        console.error("Appointment booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to book appointment."
        });
    }
};


// GET ALL APPOINTMENTS - ADMIN
const getAllAppointments = async (req, res) => {
    try {
        const [appointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.doctor_response,
                a.reviewed_at,
                a.created_at,
                pu.id AS patient_user_id,
                pu.full_name AS patient_name,
                pu.email AS patient_email,
                pu.phone AS patient_phone,
                du.id AS doctor_user_id,
                du.full_name AS doctor_name,
                d.specialty
             FROM appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN users pu ON pu.id = p.user_id
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN users du ON du.id = d.user_id
             ORDER BY a.appointment_date DESC, a.appointment_time DESC`
        );

        return res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        console.error("Appointment retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve appointments."
        });
    }
};


// GET PATIENT'S APPOINTMENTS
const getPatientAppointments = async (req, res) => {
    try {
        const [appointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.doctor_response,
                a.reviewed_at,
                a.created_at,
                du.id AS doctor_user_id,
                du.full_name AS doctor_name,
                d.specialty,
                d.qualification,
                d.consultation_fee
             FROM appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN users du ON du.id = d.user_id
             WHERE p.user_id = ?
             ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        console.error("Patient appointments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your appointments."
        });
    }
};


// GET DOCTOR'S APPOINTMENTS
const getDoctorAppointments = async (req, res) => {
    try {
        const [appointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.doctor_response,
                a.reviewed_at,
                a.created_at,
                pu.id AS patient_user_id,
                pu.full_name AS patient_name,
                pu.email AS patient_email,
                pu.phone AS patient_phone,
                p.date_of_birth,
                p.gender
             FROM appointments a
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN users pu ON pu.id = p.user_id
             WHERE d.user_id = ?
             ORDER BY a.appointment_date ASC, a.appointment_time ASC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        console.error("Doctor appointments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your appointments."
        });
    }
};


// UPDATE APPOINTMENT STATUS
const updateAppointmentStatus = async (req, res) => {
    try {
        const appointmentId = Number(req.params.id);
        const { status, doctor_response } = req.body;

        const allowedStatuses = [
            "approved",
            "declined",
            "completed",
            "cancelled"
        ];

        if (!Number.isSafeInteger(appointmentId) || appointmentId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment status."
            });
        }

        let query = `
            SELECT a.id, a.status
            FROM appointments a
        `;

        const params = [];

        if (req.user.role === "doctor") {
            query += `
                INNER JOIN doctor_profiles d ON d.id = a.doctor_id
                WHERE a.id = ? AND d.user_id = ?
            `;

            params.push(appointmentId, req.user.id);

        } else if (req.user.role === "admin") {
            query += `
                WHERE a.id = ?
            `;

            params.push(appointmentId);

        } else {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update appointments."
            });
        }

        query += " LIMIT 1";

        const [appointments] = await pool.execute(query, params);

        if (appointments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found or you do not have permission to manage it."
            });
        }

        const currentStatus = appointments[0].status;

        if (
            currentStatus === "completed" ||
            currentStatus === "declined" ||
            currentStatus === "cancelled"
        ) {
            return res.status(400).json({
                success: false,
                message: "This appointment has already reached a final status."
            });
        }

        if (
            req.user.role === "doctor" &&
            !["approved", "declined", "completed"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Doctors can approve, decline or complete appointments."
            });
        }

        if (
            req.user.role === "admin" &&
            !["approved", "declined", "completed", "cancelled"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid administrator status action."
            });
        }

        const cleanResponse =
            typeof doctor_response === "string"
                ? doctor_response.trim()
                : "";

        const [result] = await pool.execute(
            `UPDATE appointments
             SET status = ?,
                 doctor_response = ?,
                 reviewed_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                status,
                cleanResponse || null,
                appointmentId
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Appointment status updated successfully.",
            status
        });

    } catch (error) {
        console.error("Appointment status update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update appointment status."
        });
    }
};


// PATIENT CANCELS OWN PENDING APPOINTMENT
const cancelPatientAppointment = async (req, res) => {
    try {
        const appointmentId = Number(req.params.id);

        if (!Number.isSafeInteger(appointmentId) || appointmentId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID."
            });
        }

        const [result] = await pool.execute(
            `UPDATE appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             SET a.status = 'cancelled',
                 a.reviewed_at = CURRENT_TIMESTAMP
             WHERE a.id = ?
               AND p.user_id = ?
               AND a.status = 'pending'`,
            [appointmentId, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Appointment not found or it can no longer be cancelled."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully."
        });

    } catch (error) {
        console.error("Appointment cancellation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel appointment."
        });
    }
};


module.exports = {
    bookAppointment,
    getAllAppointments,
    getPatientAppointments,
    getDoctorAppointments,
    updateAppointmentStatus,
    cancelPatientAppointment
};
