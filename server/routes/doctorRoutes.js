
const express = require("express");
const router = express.Router();

const {
    createDoctor,
    getAllDoctors,
    updateDoctor,
    updateDoctorStatus
} = require("../controllers/doctorController");

const {
    getAvailableDoctors
} = require("../controllers/availableDoctorController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All doctor routes require authentication.
router.use(authenticateUser);

// Patients can view doctors who are accepting appointments.
router.get(
    "/available",
    authorizeRoles("patient"),
    getAvailableDoctors
);

// The remaining doctor-management routes are admin-only.
router.use(authorizeRoles("admin"));

router.post("/", createDoctor);
router.get("/", getAllDoctors);
router.put("/:id", updateDoctor);
router.patch("/:id/status", updateDoctorStatus);

module.exports = router;
