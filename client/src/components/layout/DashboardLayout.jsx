
import { useState } from "react";
import { Outlet, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

import "../../styles/dashboard.css";

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="dashboard-layout">
            <Sidebar
                user={user}
                isOpen={sidebarOpen}
                closeSidebar={() => setSidebarOpen(false)}
                onLogout={handleLogout}
            />

            <div className="dashboard-main">
                <Topbar
                    user={user}
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="dashboard-content">
                    <Outlet />
                </main>

                <footer className="dashboard-footer">
                    <span>
                        © {new Date().getFullYear()} Zuri Healthcare
                    </span>
                    <span>Care made better.</span>
                </footer>
            </div>
        </div>
    );
};

export default DashboardLayout;
