
const express = require("express");
const router = express.Router();

const {
    registerPatient,
    login
} = require("../controllers/authController");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const { pool } = require("../config/db");

// PATIENT REGISTRATION
router.post("/register", registerPatient);

// USER LOGIN
router.post("/login", login);

// GET LOGGED-IN USER PROFILE
router.get("/me", authenticateUser, async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        // PATIENT PROFILE
        if (role === "patient") {
            const [patients] = await pool.execute(
                `SELECT
                    u.id,
                    u.full_name,
                    u.email,
                    u.phone,
                    u.role,
                    p.date_of_birth,
                    p.gender,
                    p.address
                 FROM users u
                 INNER JOIN patient_profiles p
                    ON p.user_id = u.id
                 WHERE u.id = ?
                 LIMIT 1`,
                [userId]
            );

            if (patients.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Patient profile not found."
                });
            }

            return res.status(200).json({
                success: true,
                user: patients[0]
            });
        }

        // DOCTOR PROFILE
        if (role === "doctor") {
            const [doctors] = await pool.execute(
                `SELECT
                    u.id,
                    u.full_name,
                    u.email,
                    u.phone,
                    u.role,
                    d.specialty,
                    d.qualification,
                    d.license_number,
                    d.years_experience,
                    d.consultation_fee,
                    d.bio,
                    d.is_accepting_patients
                 FROM users u
                 INNER JOIN doctor_profiles d
                    ON d.user_id = u.id
                 WHERE u.id = ?
                 LIMIT 1`,
                [userId]
            );

            if (doctors.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Doctor profile not found."
                });
            }

            return res.status(200).json({
                success: true,
                user: doctors[0]
            });
        }

        // ADMIN PROFILE
        return res.status(200).json({
            success: true,
            user: req.user
        });

    } catch (error) {
        console.error("Profile retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your profile."
        });
    }
});

module.exports = router;
