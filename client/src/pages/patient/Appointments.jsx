import { useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    Stethoscope,
    RefreshCw,
    XCircle,
    CalendarCheck,
    AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import "../../styles/appointments.css";

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);
    const [filter, setFilter] = useState("all");

    const loadAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api("/appointments/my-appointments");

            setAppointments(response.appointments || []);

        } catch (err) {
            setError(
                err.message || "Unable to retrieve your appointments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const handleCancel = async (appointmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment request?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(appointmentId);
            setError("");

            const response = await api(
                `/appointments/${appointmentId}/cancel`,
                {
                    method: "PATCH"
                }
            );

            setAppointments((current) =>
                current.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, status: "cancelled" }
                        : appointment
                )
            );

            if (response.message) {
                // The updated appointment is already reflected on the page.
            }

        } catch (err) {
            setError(err.message || "Unable to cancel this appointment.");
        } finally {
            setCancellingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const dateString = String(date).slice(0, 10);
        const [year, month, day] = dateString.split("-").map(Number);

        return new Date(year, month - 1, day).toLocaleDateString(
            "en-KE",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    };

    const formatTime = (time) => {
        if (!time) return "Time unavailable";

        const [hours, minutes] = String(time).slice(0, 5).split(":");
        const date = new Date();

        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-KE", {
            hour: "numeric",
            minute: "2-digit"
        });
    };

    const filteredAppointments = appointments.filter((appointment) => {
        if (filter === "all") return true;

        return appointment.status === filter;
    });

    const getStatusLabel = (status) => {
        const labels = {
            pending: "Pending",
            approved: "Approved",
            declined: "Declined",
            cancelled: "Cancelled",
            completed: "Completed"
        };

        return labels[status] || status;
    };

    return (
        <div className="appointments-page">

            <div className="appointments-page-header">
                <div>
                    <span className="page-eyebrow">
                        YOUR HEALTHCARE
                    </span>

                    <h1>My Appointments</h1>

                    <p>
                        View and manage your consultation requests.
                    </p>
                </div>

                <Link
                    to="/patient/book-appointment"
                    className="new-appointment-button"
                >
                    <CalendarCheck size={18} />
                    Book Appointment
                </Link>
            </div>

            <div className="appointments-summary">
                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon">
                        <CalendarDays size={21} />
                    </div>

                    <div>
                        <span>Total Appointments</span>
                        <strong>{appointments.length}</strong>
                    </div>
                </div>

                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon pending-icon">
                        <Clock size={21} />
                    </div>

                    <div>
                        <span>Pending</span>
                        <strong>
                            {
                                appointments.filter(
                                    (item) => item.status === "pending"
                                ).length
                            }
                        </strong>
                    </div>
                </div>

                <div className="appointment-summary-card">
                    <div className="appointment-summary-icon approved-icon">
                        <CalendarCheck size={21} />
                    </div>

                    <div>
                        <span>Approved</span>
                        <strong>
                            {
                                appointments.filter(
                                    (item) => item.status === "approved"
                                ).length
                            }
                        </strong>
                    </div>
                </div>
            </div>

            <div className="appointments-list-section">

                <div className="appointments-list-heading">
                    <h2>Appointment History</h2>

                    <button
                        className="refresh-appointments-button"
                        onClick={loadAppointments}
                        disabled={loading}
                        title="Refresh appointments"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                <div className="appointment-filters">
                    {[
                        { value: "all", label: "All" },
                        { value: "pending", label: "Pending" },
                        { value: "approved", label: "Approved" },
                        { value: "completed", label: "Completed" },
                        { value: "declined", label: "Declined" },
                        { value: "cancelled", label: "Cancelled" }
                    ].map((item) => (
                        <button
                            key={item.value}
                            className={
                                filter === item.value
                                    ? "appointment-filter active"
                                    : "appointment-filter"
                            }
                            onClick={() => setFilter(item.value)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="appointments-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {loading && (
                    <div className="appointments-empty">
                        <RefreshCw
                            size={25}
                            className="appointments-loading-icon"
                        />
                        <p>Loading your appointments...</p>
                    </div>
                )}

                {!loading && !error && filteredAppointments.length === 0 && (
                    <div className="appointments-empty">
                        <CalendarDays size={35} />

                        <h3>
                            {appointments.length === 0
                                ? "No appointments yet"
                                : "No appointments found"}
                        </h3>

                        <p>
                            {appointments.length === 0
                                ? "Your appointment requests will appear here."
                                : "There are no appointments under this status."}
                        </p>

                        {appointments.length === 0 && (
                            <Link to="/patient/doctors">
                                Browse Doctors
                            </Link>
                        )}
                    </div>
                )}

                {!loading && filteredAppointments.length > 0 && (
                    <div className="appointments-list">
                        {filteredAppointments.map((appointment) => (
                            <article
                                className="appointment-history-card"
                                key={appointment.id}
                            >
                                <div className="appointment-history-top">
                                    <div className="appointment-doctor-avatar">
                                        <Stethoscope size={23} />
                                    </div>

                                    <div className="appointment-doctor-info">
                                        <h3>
                                            {appointment.doctor_name}
                                        </h3>

                                        <p>
                                            {appointment.specialty ||
                                                "Medical consultation"}
                                        </p>
                                    </div>

                                    <span
                                        className={`appointment-status status-${appointment.status}`}
                                    >
                                        {getStatusLabel(appointment.status)}
                                    </span>
                                </div>

                                <div className="appointment-history-details">
                                    <div>
                                        <CalendarDays size={17} />

                                        <span>
                                            {formatDate(
                                                appointment.appointment_date
                                            )}
                                        </span>
                                    </div>

                                    <div>
                                        <Clock size={17} />

                                        <span>
                                            {formatTime(
                                                appointment.appointment_time
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {appointment.reason && (
                                    <div className="appointment-reason">
                                        <strong>Reason for visit</strong>
                                        <p>{appointment.reason}</p>
                                    </div>
                                )}

                                {appointment.doctor_response && (
                                    <div className="appointment-response">
                                        <strong>Doctor's response</strong>
                                        <p>{appointment.doctor_response}</p>
                                    </div>
                                )}

                                <div className="appointment-history-footer">
                                    <span>
                                        Requested on{" "}
                                        {formatDate(appointment.created_at)}
                                    </span>

                                    {appointment.status === "pending" && (
                                        <button
                                            className="cancel-appointment-button"
                                            onClick={() =>
                                                handleCancel(appointment.id)
                                            }
                                            disabled={
                                                cancellingId === appointment.id
                                            }
                                        >
                                            <XCircle size={16} />

                                            {cancellingId === appointment.id
                                                ? "Cancelling..."
                                                : "Cancel Request"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default Appointments;