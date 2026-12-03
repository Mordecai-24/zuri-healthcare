
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    enableKeepAlive: true,
    keepAliveInitialDelay: 0,

    // Prevent MySQL DATE values from being converted into UTC dates
    dateStrings: true
});

const testDatabaseConnection = async () => {
    let connection;

    try {
        connection = await pool.getConnection();

        const [rows] = await connection.query(
            "SELECT DATABASE() AS database_name"
        );

        console.log("--------------------------------------");
        console.log("       DATABASE CONNECTION");
        console.log("--------------------------------------");
        console.log("MySQL connection successful!");
        console.log(`Connected database: ${rows[0].database_name}`);
        console.log("--------------------------------------");

        return true;

    } catch (error) {
        console.error("MySQL connection failed:");
        console.error(error.message);

        return false;

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

module.exports = { pool, testDatabaseConnection };
