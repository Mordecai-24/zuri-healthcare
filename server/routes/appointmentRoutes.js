
const express = require("express");
const router = express.Router();

const {
    bookAppointment,
    getAllAppointments,
    getPatientAppointments,
    getDoctorAppointments,
    updateAppointmentStatus,
    cancelPatientAppointment
} = require("../controllers/appointmentController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All appointment routes require authentication
router.use(authenticateUser);

// Patient routes
router.post(
    "/",
    authorizeRoles("patient"),
    bookAppointment
);

router.get(
    "/my-appointments",
    authorizeRoles("patient"),
    getPatientAppointments
);

router.patch(
    "/:id/cancel",
    authorizeRoles("patient"),
    cancelPatientAppointment
);

// Doctor routes
router.get(
    "/doctor",
    authorizeRoles("doctor"),
    getDoctorAppointments
);

// Administrator routes
router.get(
    "/",
    authorizeRoles("admin"),
    getAllAppointments
);

// Doctor and administrator can update appointment status
router.patch(
    "/:id/status",
    authorizeRoles("doctor", "admin"),
    updateAppointmentStatus
);

module.exports = router;
