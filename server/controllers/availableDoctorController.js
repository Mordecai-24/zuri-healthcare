
const { pool } = require("../config/db");

const getAvailableDoctors = async (req, res) => {
    try {
        const [doctors] = await pool.query(
            `SELECT
                u.id,
                u.full_name,
                dp.specialty,
                dp.qualification,
                dp.years_experience,
                dp.consultation_fee,
                dp.bio
            FROM users u
            INNER JOIN doctor_profiles dp
                ON dp.user_id = u.id
            WHERE
                u.role = 'doctor'
                AND u.account_status = 'active'
                AND dp.is_accepting_patients = 1
            ORDER BY u.full_name ASC`
        );

        return res.status(200).json({
            success: true,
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

module.exports = { getAvailableDoctors };
