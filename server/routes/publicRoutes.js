const express = require("express");
const router = express.Router();

const {
    getAvailableDoctors
} = require("../controllers/publicController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Only logged-in patients can browse available doctors
router.get(
    "/doctors",
    authenticateUser,
    authorizeRoles("patient"),
    getAvailableDoctors
);

module.exports = router;