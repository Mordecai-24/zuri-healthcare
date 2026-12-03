const express = require("express");
const router = express.Router();

const {
    getAdminDashboard,
    getDoctorDashboard,
    getPatientDashboard
} = require("../controllers/dashboardController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All dashboard routes require authentication
router.use(authenticateUser);

// Administrator dashboard
router.get(
    "/admin",
    authorizeRoles("admin"),
    getAdminDashboard
);

// Doctor dashboard
router.get(
    "/doctor",
    authorizeRoles("doctor"),
    getDoctorDashboard
);

// Patient dashboard
router.get(
    "/patient",
    authorizeRoles("patient"),
    getPatientDashboard
);

module.exports = router;