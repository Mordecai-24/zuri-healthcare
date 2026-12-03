
require("dotenv").config();

const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");

const syncAdmin = async () => {
    let connection;

    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env.");
        }

        if (password.length < 8 || password.length > 72) {
            throw new Error("Administrator password must contain between 8 and 72 characters.");
        }

        const [admins] = await pool.execute(
            "SELECT id FROM users WHERE role = 'admin'"
        );

        if (admins.length !== 1) {
            throw new Error(
                `Expected exactly one administrator account, but found ${admins.length}. No changes made.`
            );
        }

        const adminId = admins[0].id;

        const [emailConflict] = await pool.execute(
            "SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1",
            [email, adminId]
        );

        if (emailConflict.length > 0) {
            throw new Error("This email address is already used by another account.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        connection = await pool.getConnection();
        await connection.beginTransaction();

        await connection.execute(
            `UPDATE users
             SET full_name = ?,
                 email = ?,
                 password_hash = ?,
                 account_status = 'active'
             WHERE id = ? AND role = 'admin'`,
            [name.trim(), email, hashedPassword, adminId]
        );

        await connection.commit();

        console.log("--------------------------------------");
        console.log("ADMINISTRATOR UPDATED SUCCESSFULLY");
        console.log("--------------------------------------");
        console.log("Administrator email:", email);
        console.log("Account status: active");
        console.log("Password: securely updated");
        console.log("--------------------------------------");

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Administrator synchronization failed:");
        console.error(error.message);

    } finally {
        if (connection) {
            connection.release();
        }

        await pool.end();
    }
};

syncAdmin();
