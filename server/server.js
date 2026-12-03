
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { testDatabaseConnection } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const patientRoutes = require("./routes/patientRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const publicRoutes = require("./routes/publicRoutes");
const doctorProfileRoutes = require("./routes/doctorProfileRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// MIDDLEWARE
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/patients", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/doctor-profile", doctorProfileRoutes);


// ROOT ROUTE
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Zuri Healthcare API",
        version: "1.0.0"
    });
});

// API HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Zuri Healthcare API is running successfully",
        timestamp: new Date().toISOString()
    });
});

// AUTHENTICATION ROUTES
app.use("/api/auth", authRoutes);

// DOCTOR MANAGEMENT ROUTES
app.use("/api/doctors", doctorRoutes);

// HANDLE UNKNOWN ROUTES
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// START SERVER
const startServer = async () => {
    const databaseConnected = await testDatabaseConnection();

    if (!databaseConnected) {
        console.error("Server startup aborted: Database unavailable.");
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log("--------------------------------------");
        console.log("       ZURI HEALTHCARE API");
        console.log("--------------------------------------");
        console.log(`Server running on: http://localhost:${PORT}`);
        console.log("Environment: Development");
        console.log("--------------------------------------");
    });
};

startServer();
