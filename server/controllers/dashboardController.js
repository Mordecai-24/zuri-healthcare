
const { pool } = require("../config/db");

// ADMIN DASHBOARD
const getAdminDashboard = async (req, res) => {
    try {
        const [patientStats] = await pool.execute(
            `SELECT
                COUNT(*) AS total,
                SUM(account_status = 'active') AS active,
                SUM(account_status = 'inactive') AS inactive
             FROM users
             WHERE role = 'patient'`
        );

        const [doctorStats] = await pool.execute(
            `SELECT
                COUNT(*) AS total,
                SUM(account_status = 'active') AS active,
                SUM(account_status = 'inactive') AS inactive
             FROM users
             WHERE role = 'doctor'`
        );

        const [appointmentStats] = await pool.execute(
            `SELECT
                COUNT(*) AS total,
                SUM(status = 'pending') AS pending,
                SUM(status = 'approved') AS approved,
                SUM(status = 'declined') AS declined,
                SUM(status = 'completed') AS completed,
                SUM(status = 'cancelled') AS cancelled,
                SUM(appointment_date = CURDATE()) AS today
             FROM appointments`
        );

        const [recentAppointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.status,
                pu.full_name AS patient_name,
                du.full_name AS doctor_name,
                d.specialty
             FROM appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN users pu ON pu.id = p.user_id
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN users du ON du.id = d.user_id
             ORDER BY a.created_at DESC
             LIMIT 8`
        );

        const [recentPatients] = await pool.execute(
            `SELECT
                u.id,
                u.full_name,
                u.email,
                u.created_at,
                u.account_status
             FROM users u
             WHERE u.role = 'patient'
             ORDER BY u.created_at DESC
             LIMIT 5`
        );

        const [recentDoctors] = await pool.execute(
            `SELECT
                u.id,
                u.full_name,
                u.email,
                u.created_at,
                u.account_status,
                d.specialty
             FROM users u
             INNER JOIN doctor_profiles d ON d.user_id = u.id
             WHERE u.role = 'doctor'
             ORDER BY u.created_at DESC
             LIMIT 5`
        );

        return res.status(200).json({
            success: true,
            dashboard: {
                patients: patientStats[0],
                doctors: doctorStats[0],
                appointments: appointmentStats[0],
                recent_appointments: recentAppointments,
                recent_patients: recentPatients,
                recent_doctors: recentDoctors
            }
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load administrator dashboard."
        });
    }
};


// DOCTOR DASHBOARD
const getDoctorDashboard = async (req, res) => {
    try {
        const [stats] = await pool.execute(
            `SELECT
                COUNT(*) AS total,
                SUM(status = 'pending') AS pending,
                SUM(status = 'approved') AS approved,
                SUM(status = 'completed') AS completed,
                SUM(status = 'declined') AS declined,
                SUM(appointment_date = CURDATE()) AS today
             FROM appointments a
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             WHERE d.user_id = ?`,
            [req.user.id]
        );

        const [upcomingAppointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                pu.id AS patient_user_id,
                pu.full_name AS patient_name,
                pu.phone AS patient_phone,
                p.date_of_birth,
                p.gender
             FROM appointments a
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN users pu ON pu.id = p.user_id
             WHERE d.user_id = ?
               AND a.appointment_date >= CURDATE()
               AND a.status IN ('pending', 'approved')
             ORDER BY a.appointment_date ASC, a.appointment_time ASC
             LIMIT 8`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            dashboard: {
                statistics: stats[0],
                upcoming_appointments: upcomingAppointments
            }
        });

    } catch (error) {
        console.error("Doctor dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load doctor dashboard."
        });
    }
};


// PATIENT DASHBOARD
const getPatientDashboard = async (req, res) => {
    try {
        const [stats] = await pool.execute(
            `SELECT
                COUNT(*) AS total,
                SUM(status = 'pending') AS pending,
                SUM(status = 'approved') AS approved,
                SUM(status = 'completed') AS completed,
                SUM(status = 'declined') AS declined,
                SUM(status = 'cancelled') AS cancelled
             FROM appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             WHERE p.user_id = ?`,
            [req.user.id]
        );

        const [upcomingAppointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.doctor_response,
                du.id AS doctor_user_id,
                du.full_name AS doctor_name,
                d.specialty,
                d.consultation_fee
             FROM appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN users du ON du.id = d.user_id
             WHERE p.user_id = ?
               AND a.appointment_date >= CURDATE()
               AND a.status IN ('pending', 'approved')
             ORDER BY a.appointment_date ASC, a.appointment_time ASC
             LIMIT 5`,
            [req.user.id]
        );

        const [recentAppointments] = await pool.execute(
            `SELECT
                a.id,
                a.appointment_date,
                a.appointment_time,
                a.status,
                du.full_name AS doctor_name,
                d.specialty
             FROM appointments a
             INNER JOIN patient_profiles p ON p.id = a.patient_id
             INNER JOIN doctor_profiles d ON d.id = a.doctor_id
             INNER JOIN users du ON du.id = d.user_id
             WHERE p.user_id = ?
             ORDER BY a.created_at DESC
             LIMIT 5`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            dashboard: {
                statistics: stats[0],
                upcoming_appointments: upcomingAppointments,
                recent_appointments: recentAppointments
            }
        });

    } catch (error) {
        console.error("Patient dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load patient dashboard."
        });
    }
};


module.exports = {
    getAdminDashboard,
    getDoctorDashboard,
    getPatientDashboard
};
