const express = require("express");
const router = express.Router();

const {
    getAllPatients,
    getPatientById,
    updatePatient,
    updatePatientStatus
} = require("../controllers/patientController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All patient management routes require administrator access
router.use(authenticateUser, authorizeRoles("admin"));

// Get all patients
router.get("/", getAllPatients);

// Get one patient by ID
router.get("/:id", getPatientById);

// Update patient details
router.put("/:id", updatePatient);

// Activate or deactivate patient
router.patch("/:id/status", updatePatientStatus);

module.exports = router;