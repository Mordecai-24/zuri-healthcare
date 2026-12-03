import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    CalendarDays,
    Clock,
    CheckCircle2,
    Stethoscope,
    ArrowRight,
    ClipboardList,
    RefreshCw,
    CalendarPlus
} from "lucide-react";

import api from "../../services/api";
import "../../styles/patient.css";

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(
        String(date).includes("T") ? date : `${date}T00:00:00`
    );

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-KE", {
        weekday: "short",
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

const PatientDashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async (showLoader = true) => {
        if (showLoader) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            const response = await api("/dashboard/patient");
            setDashboard(response.dashboard);
        } catch (err) {
            setError(err.message || "Unable to load your dashboard.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    if (loading) {
        return (
            <div className="patient-loading">
                Loading your dashboard...
            </div>
        );
    }

    if (!dashboard) {
        return (
            <div className="patient-error">
                <p>{error || "Your dashboard is currently unavailable."}</p>
                <button onClick={() => loadDashboard()}>
                    Try again
                </button>
            </div>
        );
    }

    const stats = dashboard.statistics || {};
    const upcoming = dashboard.upcoming_appointments || [];
    const recent = dashboard.recent_appointments || [];

    const statCards = [
        {
            title: "Total Appointments",
            value: stats.total,
            icon: ClipboardList,
            color: "blue"
        },
        {
            title: "Pending",
            value: stats.pending,
            icon: Clock,
            color: "orange"
        },
        {
            title: "Approved",
            value: stats.approved,
            icon: CheckCircle2,
            color: "teal"
        },
        {
            title: "Completed",
            value: stats.completed,
            icon: CalendarDays,
            color: "purple"
        }
    ];

    return (
        <div className="patient-dashboard">

            <div className="patient-welcome-section">
                <div>
                    <span className="page-eyebrow">PATIENT PORTAL</span>
                    <h1>Your Health Dashboard</h1>
                    <p>
                        Keep track of your appointments and stay connected
                        with your healthcare providers.
                    </p>
                </div>

                <button
                    className="patient-refresh-button"
                    onClick={() => loadDashboard(false)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "refresh-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="patient-alert">
                    {error}
                </div>
            )}

            <div className="patient-stat-grid">
                {statCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="patient-stat-card" key={card.title}>
                            <div className={`patient-stat-icon ${card.color}`}>
                                <Icon size={22} />
                            </div>

                            <div>
                                <span>{card.title}</span>
                                <strong>
                                    {Number(card.value || 0).toLocaleString("en-KE")}
                                </strong>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="patient-booking-banner">
                <div className="booking-banner-icon">
                    <Stethoscope size={27} />
                </div>

                <div className="booking-banner-content">
                    <h2>Need medical attention?</h2>
                    <p>
                        Browse available doctors and schedule an appointment
                        at a convenient time.
                    </p>
                </div>

                <Link to="/patient/doctors" className="booking-banner-button">
                    Find a Doctor
                    <ArrowRight size={17} />
                </Link>
            </div>

            <div className="patient-content-grid">

                <section className="patient-panel upcoming-panel">
                    <div className="patient-panel-heading">
                        <div>
                            <h2>Upcoming Appointments</h2>
                            <p>Your next scheduled healthcare visits</p>
                        </div>

                        <CalendarDays size={21} />
                    </div>

                    {upcoming.length > 0 ? (
                        <div className="upcoming-appointment-list">
                            {upcoming.map((appointment) => (
                                <div
                                    className="upcoming-appointment-item"
                                    key={appointment.id}
                                >
                                    <div className="appointment-date-icon">
                                        <CalendarPlus size={21} />
                                    </div>

                                    <div className="upcoming-appointment-info">
                                        <strong>{appointment.doctor_name}</strong>
                                        <span>{appointment.specialty}</span>

                                        <div className="appointment-date-details">
                                            <span>
                                                {formatDate(appointment.appointment_date)}
                                            </span>
                                            <span>
                                                {formatTime(appointment.appointment_time)}
                                            </span>
                                        </div>

                                        {appointment.reason && (
                                            <small>
                                                Reason: {appointment.reason}
                                            </small>
                                        )}
                                    </div>

                                    <span
                                        className={`status-badge status-${appointment.status}`}
                                    >
                                        {appointment.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="patient-empty-state">
                            <CalendarDays size={30} />
                            <h3>No upcoming appointments</h3>
                            <p>
                                You haven't scheduled any upcoming appointments.
                            </p>

                            <Link to="/patient/doctors">
                                Find a doctor
                            </Link>
                        </div>
                    )}
                </section>

                <section className="patient-panel quick-info-panel">
                    <div className="patient-panel-heading">
                        <div>
                            <h2>Appointment Summary</h2>
                            <p>Your appointment status overview</p>
                        </div>
                        <ClipboardList size={21} />
                    </div>

                    <div className="patient-summary-row">
                        <span>Pending requests</span>
                        <strong>{Number(stats.pending || 0)}</strong>
                    </div>

                    <div className="patient-summary-row">
                        <span>Approved appointments</span>
                        <strong>{Number(stats.approved || 0)}</strong>
                    </div>

                    <div className="patient-summary-row">
                        <span>Completed appointments</span>
                        <strong>{Number(stats.completed || 0)}</strong>
                    </div>

                    <div className="patient-summary-row">
                        <span>Declined appointments</span>
                        <strong>{Number(stats.declined || 0)}</strong>
                    </div>

                    <div className="patient-summary-row">
                        <span>Cancelled appointments</span>
                        <strong>{Number(stats.cancelled || 0)}</strong>
                    </div>

                    <Link
                        to="/patient/appointments"
                        className="patient-view-all-link"
                    >
                        View all appointments
                        <ArrowRight size={16} />
                    </Link>
                </section>
            </div>

            <section className="patient-panel recent-activity-panel">
                <div className="patient-panel-heading">
                    <div>
                        <h2>Recent Appointment Activity</h2>
                        <p>Your latest appointment records</p>
                    </div>

                    <Link to="/patient/appointments">
                        View all
                        <ArrowRight size={15} />
                    </Link>
                </div>

                <div className="patient-table-wrapper">
                    <table className="patient-table">
                        <thead>
                            <tr>
                                <th>Doctor</th>
                                <th>Specialty</th>
                                <th>Appointment Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {recent.length > 0 ? (
                                recent.map((appointment) => (
                                    <tr key={appointment.id}>
                                        <td>{appointment.doctor_name}</td>
                                        <td>{appointment.specialty}</td>
                                        <td>
                                            {formatDate(appointment.appointment_date)}
                                        </td>
                                        <td>
                                            <span
                                                className={`status-badge status-${appointment.status}`}
                                            >
                                                {appointment.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="patient-empty-table">
                                        No appointment history available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

        </div>
    );
};

export default PatientDashboard;