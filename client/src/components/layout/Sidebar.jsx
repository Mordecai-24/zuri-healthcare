
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    CalendarDays,
    UserRound,
    ClipboardList,
    X,
    HeartPulse,
    LogOut
} from "lucide-react";

const navigation = {
    admin: [
        { label: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
        { label: "Doctors", path: "/admin/doctors", icon: Stethoscope },
        { label: "Patients", path: "/admin/patients", icon: Users },
        { label: "Appointments", path: "/admin/appointments", icon: CalendarDays }
    ],

    doctor: [
        { label: "Overview", path: "/doctor", icon: LayoutDashboard, end: true },
        { label: "Appointments", path: "/doctor/appointments", icon: CalendarDays }
    ],

    patient: [
        { label: "Overview", path: "/patient", icon: LayoutDashboard, end: true },
        { label: "Find Doctors", path: "/patient/doctors", icon: Stethoscope },
        { label: "Book Appointment", path: "/patient/book-appointment", icon: ClipboardList },
        { label: "My Appointments", path: "/patient/appointments", icon: CalendarDays }
    ]
};

const Sidebar = ({ user, isOpen, closeSidebar, onLogout }) => {
    const userRole = user?.role?.toLowerCase();
    const menuItems = navigation[userRole] || [];

    const roleLabel = {
        admin: "Administrator",
        doctor: "Medical Doctor",
        patient: "Patient"
    };

    return (
        <>
            {isOpen && (
                <div className="sidebar-overlay" onClick={closeSidebar} />
            )}

            <aside className={`dashboard-sidebar ${isOpen ? "sidebar-open" : ""}`}>

                <div className="sidebar-brand">
                    <div className="sidebar-logo">
                        <HeartPulse size={24} />
                    </div>

                    <div className="sidebar-brand-text">
                        <h2>Zuri Healthcare</h2>
                        <span>Healthcare Management</span>
                    </div>

                    <button
                        className="sidebar-close"
                        onClick={closeSidebar}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-user">
                    <div className="sidebar-user-avatar">
                        <UserRound size={21} />
                    </div>

                    <div className="sidebar-user-details">
                        <strong>{user?.full_name || "User"}</strong>
                        <span>{roleLabel[userRole] || "User"}</span>
                    </div>
                </div>

                <div className="sidebar-navigation">
                    <span className="sidebar-section-label">MAIN MENU</span>

                    <nav>
                        {menuItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.end}
                                    className={({ isActive }) =>
                                        `sidebar-link ${isActive ? "active" : ""}`
                                    }
                                    onClick={closeSidebar}
                                >
                                    <Icon size={19} strokeWidth={1.9} />
                                    <span>{item.label}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="sidebar-bottom">
                    <button
                        type="button"
                        className="sidebar-logout-button"
                        onClick={onLogout}
                    >
                        <LogOut size={21} />
                        <span>Sign Out</span>
                    </button>

                    <div className="sidebar-footer">
                        <div className="sidebar-footer-icon">
                            <HeartPulse size={18} />
                        </div>

                        <div>
                            <strong>Zuri Healthcare</strong>
                            <span>Care made better.</span>
                        </div>
                    </div>
                </div>

            </aside>
        </>
    );
};

export default Sidebar;
