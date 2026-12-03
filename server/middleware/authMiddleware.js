
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

// =====================================================
// AUTHENTICATION MIDDLEWARE
// =====================================================

const authenticateUser = async (req, res, next) => {
    try {
        // Get authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in."
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured."
            });
        }

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Fetch current user from database
        const [users] = await pool.execute(
            `SELECT
                id,
                full_name,
                email,
                role,
                account_status
             FROM users
             WHERE id = ?
             LIMIT 1`,
            [decoded.id]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "User account no longer exists."
            });
        }

        const user = users[0];

        // Check whether account is active
        if (user.account_status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        // Attach authenticated user to request
        req.user = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Your session has expired. Please log in again."
            });
        }

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        console.error("Authentication middleware error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed. Please try again."
        });
    }
};


// =====================================================
// ROLE-BASED AUTHORIZATION MIDDLEWARE
// =====================================================

const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Ensure user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Please log in to access this resource."
            });
        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource."
            });
        }

        next();
    };
};


// =====================================================
// EXPORT MIDDLEWARE
// =====================================================

module.exports = {
    authenticateUser,
    authorizeRoles
};
