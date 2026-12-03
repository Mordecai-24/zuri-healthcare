
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

// =====================================================
// HELPER: GENERATE JWT TOKEN
// =====================================================

const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};


// =====================================================
// PATIENT REGISTRATION
// =====================================================

const registerPatient = async (req, res) => {
    let connection;

    try {
        const {
            full_name,
            email,
            phone,
            password,
            date_of_birth,
            gender,
            address
        } = req.body;

        // Validate required fields
        if (!full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required."
            });
        }

        const name = full_name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone ? phone.trim() : null;

        // Validate full name
        if (name.length < 2 || name.length > 150) {
            return res.status(400).json({
                success: false,
                message: "Full name must be between 2 and 150 characters."
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (normalizedEmail.length > 150) {
            return res.status(400).json({
                success: false,
                message: "Email address is too long."
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        if (password.length > 72) {
            return res.status(400).json({
                success: false,
                message: "Password cannot exceed 72 characters."
            });
        }

        // Validate optional phone number
        if (normalizedPhone && normalizedPhone.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Phone number cannot exceed 20 characters."
            });
        }

        // Validate optional gender
        const allowedGenders = [
            "male",
            "female",
            "other",
            "prefer_not_to_say"
        ];

        if (gender && !allowedGenders.includes(gender)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gender selection."
            });
        }

        // Validate optional date of birth
        if (date_of_birth) {
            const validDate =
                /^\d{4}-\d{2}-\d{2}$/.test(date_of_birth) &&
                !Number.isNaN(Date.parse(date_of_birth)) &&
                new Date(date_of_birth).toISOString().slice(0, 10) === date_of_birth &&
                date_of_birth <= new Date().toISOString().slice(0, 10);

            if (!validDate) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid date of birth."
                });
            }
        }

        // Validate optional address
        if (address && address.trim().length > 255) {
            return res.status(400).json({
                success: false,
                message: "Address cannot exceed 255 characters."
            });
        }

        // Check whether email or phone already exists
        const [existingUser] = await pool.execute(
            `SELECT id
             FROM users
             WHERE email = ?
                OR (? IS NOT NULL AND phone = ?)
             LIMIT 1`,
            [
                normalizedEmail,
                normalizedPhone,
                normalizedPhone
            ]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An account with this email or phone number already exists."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Start database transaction
        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Create patient user account
        const [userResult] = await connection.execute(
            `INSERT INTO users
                (full_name, email, phone, password_hash, role)
             VALUES (?, ?, ?, ?, 'patient')`,
            [
                name,
                normalizedEmail,
                normalizedPhone,
                hashedPassword
            ]
        );

        const userId = userResult.insertId;

        // Create patient profile
        await connection.execute(
            `INSERT INTO patient_profiles
                (user_id, date_of_birth, gender, address)
             VALUES (?, ?, ?, ?)`,
            [
                userId,
                date_of_birth || null,
                gender || null,
                address ? address.trim() : null
            ]
        );

        // Commit both database operations
        await connection.commit();

        // Return success
        return res.status(201).json({
            success: true,
            message: "Patient account created successfully.",
            user: {
                id: userId,
                full_name: name,
                email: normalizedEmail,
                phone: normalizedPhone,
                role: "patient"
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Patient registration error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with these details already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to complete registration. Please try again."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// =====================================================
// USER LOGIN
// =====================================================

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const [users] = await pool.execute(
            `SELECT
                id,
                full_name,
                email,
                phone,
                password_hash,
                role,
                account_status
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        // Verify password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check account status
        if (user.account_status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive. Please contact the administrator."
            });
        }

        // Generate authentication token
        const token = generateToken(user);

        // Return authenticated user
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to complete login. Please try again."
        });
    }
};


// =====================================================
// EXPORT CONTROLLERS
// =====================================================

module.exports = {
    registerPatient,
    login
};
