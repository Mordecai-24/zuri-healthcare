import "../../styles/admin.css";
import { useEffect, useState } from "react";
import {
    Users,
    Stethoscope,
    CalendarDays,
    Clock,
    UserPlus,
    CalendarCheck
} from "lucide-react";

import api from "../../services/api";

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(
        String(date).includes("T") ? date : `${date}T00:00:00`
    );

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const formatTime = (time) => {
    if (!time) return "—";

    const [hours, minutes] = String(time).split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-KE", {
        hour: "numeric",
        minute: "2-digit"
    });
};

const formatNumber = (value) => Number(value || 0).toLocaleString("en-KE");

const StatusBadge = ({ status }) => (
    <span className={`status-badge status-${status}`}>
        {status}
    </span>
);

const AdminDashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const response = await api("/dashboard/admin");
                setDashboard(response.dashboard);
            } catch (err) {
                setError(err.message || "Unable to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    if (error) {
        return (
            <div className="dashboard-error">
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>
                    Try again
                </button>
            </div>
        );
    }

    if (!dashboard) return null;

    const { patients, doctors, appointments } = dashboard;

    const statCards = [
        {
            title: "Total Patients",
            value: patients.total,
            description: `${formatNumber(patients.active)} active patients`,
            icon: Users,
            color: "blue"
        },
        {
            title: "Total Doctors",
            value: doctors.total,
            description: `${formatNumber(doctors.active)} active doctors`,
            icon: Stethoscope,
            color: "teal"
        },
        {
            title: "Total Appointments",
            value: appointments.total,
            description: `${formatNumber(appointments.today)} scheduled today`,
            icon: CalendarDays,
            color: "purple"
        },
        {
            title: "Pending Appointments",
            value: appointments.pending,
            description: "Awaiting review",
            icon: Clock,
            color: "orange"
        }
    ];

    return (
        <div className="admin-dashboard">
            <div className="page-heading">
                <div>
                    <span className="page-eyebrow">OVERVIEW</span>
                    <h1>Administrator Dashboard</h1>
                    <p>Here's what's happening at Zuri Healthcare.</p>
                </div>

                <div className="today-date">
                    {new Date().toLocaleDateString("en-KE", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    })}
                </div>
            </div>

            <div className="dashboard-stat-grid">
                {statCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="stat-card" key={card.title}>
                            <div className={`stat-icon ${card.color}`}>
                                <Icon size={22} />
                            </div>

                            <div className="stat-details">
                                <span>{card.title}</span>
                                <strong>{formatNumber(card.value)}</strong>
                                <small>{card.description}</small>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="admin-secondary-grid">
                <div className="panel appointment-summary">
                    <div className="panel-heading">
                        <div>
                            <h3>Appointment Overview</h3>
                            <p>Current appointment statuses</p>
                        </div>
                        <CalendarCheck size={21} />
                    </div>

                    <div className="appointment-status-grid">
                        <div>
                            <span className="summary-dot pending-dot" />
                            <span>Pending</span>
                            <strong>{formatNumber(appointments.pending)}</strong>
                        </div>

                        <div>
                            <span className="summary-dot approved-dot" />
                            <span>Approved</span>
                            <strong>{formatNumber(appointments.approved)}</strong>
                        </div>

                        <div>
                            <span className="summary-dot completed-dot" />
                            <span>Completed</span>
                            <strong>{formatNumber(appointments.completed)}</strong>
                        </div>

                        <div>
                            <span className="summary-dot declined-dot" />
                            <span>Declined</span>
                            <strong>{formatNumber(appointments.declined)}</strong>
                        </div>

                        <div>
                            <span className="summary-dot cancelled-dot" />
                            <span>Cancelled</span>
                            <strong>{formatNumber(appointments.cancelled)}</strong>
                        </div>
                    </div>
                </div>

                <div className="panel account-summary">
                    <div className="panel-heading">
                        <div>
                            <h3>Account Overview</h3>
                            <p>Registered healthcare professionals and patients</p>
                        </div>
                        <Users size={21} />
                    </div>

                    <div className="account-summary-row">
                        <div className="account-summary-icon patient-summary-icon">
                            <Users size={19} />
                        </div>
                        <div className="account-summary-info">
                            <strong>Patients</strong>
                            <span>
                                {formatNumber(patients.active)} active ·{" "}
                                {formatNumber(patients.inactive)} inactive
                            </span>
                        </div>
                        <strong>{formatNumber(patients.total)}</strong>
                    </div>

                    <div className="account-summary-row">
                        <div className="account-summary-icon doctor-summary-icon">
                            <Stethoscope size={19} />
                        </div>
                        <div className="account-summary-info">
                            <strong>Doctors</strong>
                            <span>
                                {formatNumber(doctors.active)} active ·{" "}
                                {formatNumber(doctors.inactive)} inactive
                            </span>
                        </div>
                        <strong>{formatNumber(doctors.total)}</strong>
                    </div>
                </div>
            </div>

            <div className="panel recent-appointments-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Recent Appointments</h3>
                        <p>Latest appointment activity across the hospital</p>
                    </div>
                    <CalendarDays size={21} />
                </div>

                <div className="table-wrapper">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Specialty</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {dashboard.recent_appointments?.length > 0 ? (
                                dashboard.recent_appointments.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.patient_name}</td>
                                        <td>{item.doctor_name}</td>
                                        <td>{item.specialty}</td>
                                        <td>{formatDate(item.appointment_date)}</td>
                                        <td>{formatTime(item.appointment_time)}</td>
                                        <td><StatusBadge status={item.status} /></td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="empty-table">
                                        No appointments have been recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="admin-recent-grid">
                <div className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Recent Patients</h3>
                            <p>Recently registered patients</p>
                        </div>
                        <UserPlus size={21} />
                    </div>

                    <div className="recent-list">
                        {dashboard.recent_patients?.length > 0 ? (
                            dashboard.recent_patients.map((patient) => (
                                <div className="recent-item" key={patient.id}>
                                    <div className="recent-avatar patient-avatar">
                                        {patient.full_name?.charAt(0)?.toUpperCase()}
                                    </div>

                                    <div className="recent-item-info">
                                        <strong>{patient.full_name}</strong>
                                        <span>{patient.email}</span>
                                    </div>

                                    <StatusBadge status={patient.account_status} />
                                </div>
                            ))
                        ) : (
                            <p className="empty-list">No patients registered yet.</p>
                        )}
                    </div>
                </div>

                <div className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Recent Doctors</h3>
                            <p>Recently added doctors</p>
                        </div>
                        <Stethoscope size={21} />
                    </div>

                    <div className="recent-list">
                        {dashboard.recent_doctors?.length > 0 ? (
                            dashboard.recent_doctors.map((doctor) => (
                                <div className="recent-item" key={doctor.id}>
                                    <div className="recent-avatar doctor-avatar">
                                        {doctor.full_name?.charAt(0)?.toUpperCase()}
                                    </div>

                                    <div className="recent-item-info">
                                        <strong>{doctor.full_name}</strong>
                                        <span>{doctor.specialty}</span>
                                    </div>

                                    <StatusBadge status={doctor.account_status} />
                                </div>
                            ))
                        ) : (
                            <p className="empty-list">No doctors registered yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;