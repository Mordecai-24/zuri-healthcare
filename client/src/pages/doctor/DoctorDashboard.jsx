import { useCallback, useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    CheckCircle2,
    Users,
    ClipboardList,
    RefreshCw,
    Check,
    X,
    UserRound
} from "lucide-react";

import api from "../../services/api";
import "../../styles/doctor.css";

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

const DoctorDashboard = () => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    const loadDashboard = useCallback(async (showLoader = true) => {
        if (showLoader) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            const response = await api("/dashboard/doctor");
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

    const updateAppointment = async (appointmentId, status) => {
        const confirmation = {
            approved: "Approve this appointment?",
            declined: "Decline this appointment?",
            completed: "Mark this appointment as completed?"
        };

        if (!window.confirm(confirmation[status])) return;

        setUpdatingId(appointmentId);
        setActionMessage("");
        setError("");

        try {
            const response = await api(
                `/appointments/${appointmentId}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status })
                }
            );

            setActionMessage(response.message || "Appointment updated successfully.");

            await loadDashboard(false);

        } catch (err) {
            setError(err.message || "Unable to update appointment.");
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <div className="doctor-loading">
                Loading your dashboard...
            </div>
        );
    }

    if (!dashboard) {
        return (
            <div className="doctor-error">
                <p>{error || "Dashboard information is unavailable."}</p>
                <button onClick={() => loadDashboard()}>
                    Try again
                </button>
            </div>
        );
    }

    const stats = dashboard.statistics || {};
    const appointments = dashboard.upcoming_appointments || [];

    const statCards = [
        {
            title: "Total Appointments",
            value: stats.total,
            icon: ClipboardList,
            color: "blue"
        },
        {
            title: "Pending Requests",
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
            title: "Today's Appointments",
            value: stats.today,
            icon: CalendarDays,
            color: "purple"
        }
    ];

    return (
        <div className="doctor-dashboard">

            <div className="page-heading">
                <div>
                    <span className="page-eyebrow">DOCTOR PORTAL</span>
                    <h1>Doctor Dashboard</h1>
                    <p>Manage your appointments and patient visits.</p>
                </div>

                <button
                    className="doctor-refresh-button"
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
                <div className="doctor-alert doctor-alert-error">
                    {error}
                </div>
            )}

            {actionMessage && (
                <div className="doctor-alert doctor-alert-success">
                    {actionMessage}
                </div>
            )}

            <div className="doctor-stat-grid">
                {statCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="doctor-stat-card" key={card.title}>
                            <div className={`doctor-stat-icon ${card.color}`}>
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

            <div className="doctor-section-heading">
                <div>
                    <h2>Upcoming Appointments</h2>
                    <p>Review and manage your scheduled patient visits.</p>
                </div>

                <span className="appointment-count">
                    {appointments.length} displayed
                </span>
            </div>

            {appointments.length > 0 ? (
                <div className="doctor-appointment-list">
                    {appointments.map((appointment) => (
                        <div
                            className="doctor-appointment-card"
                            key={appointment.id}
                        >
                            <div className="appointment-card-top">
                                <div className="patient-identity">
                                    <div className="patient-profile-avatar">
                                        <UserRound size={22} />
                                    </div>

                                    <div>
                                        <h3>{appointment.patient_name}</h3>
                                        <span>
                                            Patient #{appointment.patient_user_id}
                                        </span>
                                    </div>
                                </div>

                                <span
                                    className={`status-badge status-${appointment.status}`}
                                >
                                    {appointment.status}
                                </span>
                            </div>

                            <div className="appointment-patient-details">
                                <div>
                                    <span>Appointment date</span>
                                    <strong>
                                        {formatDate(appointment.appointment_date)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Appointment time</span>
                                    <strong>
                                        {formatTime(appointment.appointment_time)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Patient phone</span>
                                    <strong>
                                        {appointment.patient_phone || "Not provided"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Date of birth</span>
                                    <strong>
                                        {formatDate(appointment.date_of_birth)}
                                    </strong>
                                </div>
                            </div>

                            <div className="appointment-reason">
                                <span>Reason for appointment</span>
                                <p>
                                    {appointment.reason || "No reason provided."}
                                </p>
                            </div>

                            <div className="appointment-card-actions">
                                {appointment.status === "pending" && (
                                    <>
                                        <button
                                            className="doctor-action-button approve-button"
                                            disabled={updatingId === appointment.id}
                                            onClick={() =>
                                                updateAppointment(
                                                    appointment.id,
                                                    "approved"
                                                )
                                            }
                                        >
                                            <Check size={16} />
                                            Approve
                                        </button>

                                        <button
                                            className="doctor-action-button decline-button"
                                            disabled={updatingId === appointment.id}
                                            onClick={() =>
                                                updateAppointment(
                                                    appointment.id,
                                                    "declined"
                                                )
                                            }
                                        >
                                            <X size={16} />
                                            Decline
                                        </button>
                                    </>
                                )}

                                {appointment.status === "approved" && (
                                    <button
                                        className="doctor-action-button complete-button"
                                        disabled={updatingId === appointment.id}
                                        onClick={() =>
                                            updateAppointment(
                                                appointment.id,
                                                "completed"
                                            )
                                        }
                                    >
                                        <CheckCircle2 size={16} />
                                        Mark as completed
                                    </button>
                                )}

                                {updatingId === appointment.id && (
                                    <span className="updating-text">
                                        Updating...
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="doctor-empty-state">
                    <div>
                        <CalendarDays size={30} />
                    </div>
                    <h3>No upcoming appointments</h3>
                    <p>
                        You currently have no pending or approved
                        appointments scheduled.
                    </p>
                </div>
            )}
        </div>
    );
};

export default DoctorDashboard;