
require("dotenv").config();

const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");

const createAdmin = async () => {
    try {
        const adminName = process.env.ADMIN_NAME;
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        // Validate environment variables
        if (!adminName || !adminEmail || !adminPassword) {
            throw new Error(
                "Missing administrator credentials in the .env file."
            );
        }

        if (adminPassword.length < 12) {
            throw new Error(
                "Administrator password must contain at least 12 characters."
            );
        }

        // Check whether administrator already exists
        const [existingAdmins] = await pool.execute(
            "SELECT id, role FROM users WHERE email = ?",
            [adminEmail]
        );

        if (existingAdmins.length > 0) {
            if (existingAdmins[0].role === "admin") {
                console.log("Administrator account already exists.");
                console.log(`Admin email: ${adminEmail}`);
                return;
            }

            throw new Error(
                "This email is already registered to a non-administrator account."
            );
        }

        // Hash administrator password
        const saltRounds = 12;

        const hashedPassword = await bcrypt.hash(
            adminPassword,
            saltRounds
        );

        // Create administrator account
        const [result] = await pool.execute(
            `INSERT INTO users (full_name, email, password_hash, role)
             VALUES (?, ?, ?, 'admin')`,
            [adminName, adminEmail, hashedPassword]
        );

        console.log("--------------------------------------");
        console.log("  ADMINISTRATOR CREATED SUCCESSFULLY");
        console.log("--------------------------------------");
        console.log(`Admin ID: ${result.insertId}`);
        console.log(`Admin Name: ${adminName}`);
        console.log(`Admin Email: ${adminEmail}`);
        console.log("Password: Securely hashed and stored.");
        console.log("--------------------------------------");

    } catch (error) {
        console.error("Administrator creation failed:");
        console.error(error.message);

        process.exitCode = 1;

    } finally {
        await pool.end();
    }
};

createAdmin();
