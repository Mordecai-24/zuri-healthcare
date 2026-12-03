
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";

import DashboardLayout from "./components/layout/DashboardLayout";

// Authentication pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageDoctors from "./pages/admin/Doctors";
import ManagePatients from "./pages/admin/Patients";
import AdminAppointments from "./pages/admin/Appointments";

// Doctor pages
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorAppointments from "./pages/doctor/Appointments";

// Patient pages
import PatientDashboard from "./pages/patient/PatientDashboard";
import AvailableDoctors from "./pages/patient/Doctors";
import BookAppointment from "./pages/patient/BookAppointment";
import MyAppointments from "./pages/patient/MyAppointments";

const HomeRedirect = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="app-loading">Loading Zuri Healthcare...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    switch (user.role) {
        case "admin":
            return <Navigate to="/admin" replace />;

        case "doctor":
            return <Navigate to="/doctor" replace />;

        case "patient":
            return <Navigate to="/patient" replace />;

        default:
            return <Navigate to="/login" replace />;
    }
};

const Unauthorized = () => {
    return (
        <div className="unauthorized-page">
            <div>
                <h1>Access denied</h1>
                <p>
                    You do not have permission to access this page.
                </p>
                <a href="/">Return to dashboard</a>
            </div>
        </div>
    );
};

const AppRoutes = () => {
    return (
        <Routes>

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route path="/admin" element={<DashboardLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="doctors" element={<ManageDoctors />} />
                    <Route path="patients" element={<ManagePatients />} />
                    <Route path="appointments" element={<AdminAppointments />} />
                </Route>
            </Route>

            {/* Doctor routes */}
            <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>
                <Route path="/doctor" element={<DashboardLayout />}>
                    <Route index element={<DoctorDashboard />} />
                    <Route path="appointments" element={<DoctorAppointments />} />
                </Route>
            </Route>

            {/* Patient routes */}
            <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
                <Route path="/patient" element={<DashboardLayout />}>
                    <Route index element={<PatientDashboard />} />
                    <Route path="doctors" element={<AvailableDoctors />} />
                    <Route path="book-appointment" element={<BookAppointment />} />
                    <Route path="appointments" element={<MyAppointments />} />
                </Route>
            </Route>

            {/* Access denied */}
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Default route */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Unknown routes */}
            <Route path="*" element={<HomeRedirect />} />

        </Routes>
    );
};

const App = () => {
    return (
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    );
};

export default App;
