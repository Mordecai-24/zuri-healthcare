const express = require("express");
const router = express.Router();

const {
    updateDoctorAvailability
} = require("../controllers/doctorController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.use(authenticateUser, authorizeRoles("doctor"));

router.patch(
    "/availability",
    updateDoctorAvailability
);

module.exports = router;