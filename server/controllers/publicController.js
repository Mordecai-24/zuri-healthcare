const { pool } = require("../config/db");

// GET AVAILABLE DOCTORS
const getAvailableDoctors = async (req, res) => {
    try {
        const [doctors] = await pool.execute(
            `SELECT
                u.id,
                u.full_name,
                u.phone,
                d.specialty,
                d.qualification,
                d.years_experience,
                d.consultation_fee,
                d.bio
             FROM users u
             INNER JOIN doctor_profiles d ON d.user_id = u.id
             WHERE u.role = 'doctor'
               AND u.account_status = 'active'
               AND d.is_accepting_patients = 1
             ORDER BY u.full_name ASC`
        );

        return res.status(200).json({
            success: true,
            count: doctors.length,
            doctors
        });

    } catch (error) {
        console.error("Get available doctors error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve available doctors."
        });
    }
};

module.exports = {
    getAvailableDoctors
};