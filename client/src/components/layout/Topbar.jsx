import { Menu, Bell, ChevronDown } from "lucide-react";

const Topbar = ({ user, onMenuClick }) => {
    const roleName = {
        admin: "Administrator",
        doctor: "Doctor",
        patient: "Patient"
    };

    return (
        <header className="dashboard-topbar">
            <div className="topbar-left">
                <button
                    className="mobile-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                >
                    <Menu size={23} />
                </button>

                <div className="topbar-welcome">
                    <span>Welcome back,</span>
                    <strong>{user?.full_name}</strong>
                </div>
            </div>

            <div className="topbar-right">
                <button
                    className="notification-button"
                    aria-label="Notifications"
                    title="Notifications"
                >
                    <Bell size={20} />
                </button>

                <div className="topbar-profile">
                    <div className="topbar-avatar">
                        {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="topbar-profile-info">
                        <strong>{user?.full_name}</strong>
                        <span>{roleName[user?.role]}</span>
                    </div>

                    <ChevronDown size={17} className="profile-chevron" />
                </div>
            </div>
        </header>
    );
};

export default Topbar;