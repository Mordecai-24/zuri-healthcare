
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock3,
    Search,
    RefreshCw,
    Eye,
    X,
    Stethoscope,
    UserRound,
    XCircle,
    ClipboardList
} from "lucide-react";

import api from "../../services/api";
import "../../styles/my-appointments.css";

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(`${String(date).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const formatTime = (time) => {
    if (!time) return "—";

    const [hours, minutes] = String(time).slice(0, 5).split(":");
    const parsed = new Date();

    parsed.setHours(Number(hours), Number(minutes), 0, 0);

    return parsed.toLocaleTimeString("en-KE", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
};

const MyAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [cancellingId, setCancellingId] = useState(null);

    const loadAppointments = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api("/appointments/my-appointments");
            setAppointments(response.appointments || []);
        } catch (err) {
            setError(err.message || "Unable to load your appointments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const filteredAppointments = useMemo(() => {
        const term = search.trim().toLowerCase();

        return appointments.filter((appointment) => {
            const matchesStatus =
                statusFilter === "all" ||
                appointment.status === statusFilter;

            const searchableText = [
                appointment.doctor_name,
                appointment.doctor_specialty,
                appointment.reason,
                appointment.status
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return matchesStatus && searchableText.includes(term);
        });
    }, [appointments, search, statusFilter]);

    const counts = useMemo(() => ({
        total: appointments.length,
        pending: appointments.filter((item) => item.status === "pending").length,
        approved: appointments.filter((item) => item.status === "approved").length,
        completed: appointments.filter((item) => item.status === "completed").length,
        declined: appointments.filter((item) => item.status === "declined").length
    }), [appointments]);

    const cancelAppointment = async (appointment) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment request?"
        );

        if (!confirmed) return;

        setCancellingId(appointment.id);
        setError("");
        setSuccess("");

        try {
            await api(`/appointments/${appointment.id}/cancel`, {
                method: "PATCH"
            });

            setAppointments((current) =>
                current.map((item) =>
                    item.id === appointment.id
                        ? { ...item, status: "cancelled" }
                        : item
                )
            );

            setSelectedAppointment((current) =>
                current?.id === appointment.id
                    ? { ...current, status: "cancelled" }
                    : current
            );

            setSuccess("Your appointment request has been cancelled.");
        } catch (err) {
            setError(err.message || "Unable to cancel this appointment.");
        } finally {
            setCancellingId(null);
        }
    };

    const statusLabel = (status) => {
        if (!status) return "Unknown";
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    return (
        <div className="my-appointments-page">
            <div className="my-appointments-header">
                <div>
                    <span className="my-appointments-eyebrow">Patient services</span>
                    <h1>My appointments</h1>
                    <p>View and manage your healthcare appointments.</p>
                </div>

                <button
                    className="my-appointments-refresh"
                    onClick={loadAppointments}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="my-appointments-alert my-appointments-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="my-appointments-alert my-appointments-success">
                    <span>{success}</span>
                    <button onClick={() => setSuccess("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="my-appointments-stats">
                <div className="my-appointment-stat">
                    <span>Total appointments</span>
                    <strong>{counts.total}</strong>
                </div>

                <div className="my-appointment-stat">
                    <span>Pending</span>
                    <strong>{counts.pending}</strong>
                </div>

                <div className="my-appointment-stat">
                    <span>Approved</span>
                    <strong>{counts.approved}</strong>
                </div>

                <div className="my-appointment-stat">
                    <span>Completed</span>
                    <strong>{counts.completed}</strong>
                </div>

                <div className="my-appointment-stat">
                    <span>Declined</span>
                    <strong>{counts.declined}</strong>
                </div>
            </div>

            <section className="my-appointments-section">
                <div className="my-appointments-section-heading">
                    <div>
                        <h2>Appointment history</h2>
                        <p>All your appointment requests in one place.</p>
                    </div>

                    <span>{filteredAppointments.length} records</span>
                </div>

                <div className="my-appointments-toolbar">
                    <div className="my-appointments-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search doctor or reason..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        aria-label="Filter appointments by status"
                    >
                        <option value="all">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="declined">Declined</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                {loading ? (
                    <div className="my-appointments-empty">
                        <RefreshCw size={27} className="my-appointments-spinner" />
                        <p>Loading your appointments...</p>
                    </div>
                ) : filteredAppointments.length === 0 ? (
                    <div className="my-appointments-empty">
                        <CalendarDays size={35} />
                        <h3>No appointments found</h3>
                        <p>
                            {appointments.length === 0
                                ? "You have not booked any appointments yet."
                                : "Try changing your search or status filter."}
                        </p>
                    </div>
                ) : (
                    <div className="my-appointments-list">
                        {filteredAppointments.map((appointment) => (
                            <article
                                className="my-appointment-card"
                                key={appointment.id}
                            >
                                <div className="my-appointment-card-main">
                                    <div className="my-appointment-doctor-icon">
                                        <Stethoscope size={22} />
                                    </div>

                                    <div className="my-appointment-information">
                                        <h3>
                                            {appointment.doctor_name || "Doctor"}
                                        </h3>

                                        <span className="my-appointment-specialty">
                                            {appointment.doctor_specialty || "General practice"}
                                        </span>

                                        <div className="my-appointment-meta">
                                            <span>
                                                <CalendarDays size={15} />
                                                {formatDate(appointment.appointment_date)}
                                            </span>

                                            <span>
                                                <Clock3 size={15} />
                                                {formatTime(appointment.appointment_time)}
                                            </span>
                                        </div>

                                        <p className="my-appointment-reason">
                                            <strong>Reason:</strong>{" "}
                                            {appointment.reason || "Not provided"}
                                        </p>
                                    </div>
                                </div>

                                <div className="my-appointment-card-actions">
                                    <span
                                        className={`my-appointment-status status-${appointment.status}`}
                                    >
                                        {statusLabel(appointment.status)}
                                    </span>

                                    <button
                                        className="my-appointment-view-button"
                                        onClick={() => setSelectedAppointment(appointment)}
                                    >
                                        <Eye size={16} />
                                        Details
                                    </button>

                                    {appointment.status === "pending" && (
                                        <button
                                            className="my-appointment-cancel-button"
                                            disabled={cancellingId === appointment.id}
                                            onClick={() => cancelAppointment(appointment)}
                                        >
                                            <XCircle size={16} />
                                            {cancellingId === appointment.id
                                                ? "Cancelling..."
                                                : "Cancel"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {selectedAppointment && (
                <div
                    className="my-appointment-modal-overlay"
                    onClick={() => setSelectedAppointment(null)}
                >
                    <div
                        className="my-appointment-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="my-appointment-modal-header">
                            <div>
                                <span>Appointment details</span>
                                <h2>Appointment #{selectedAppointment.id}</h2>
                            </div>

                            <button
                                onClick={() => setSelectedAppointment(null)}
                                aria-label="Close details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="my-appointment-modal-body">
                            <div className="my-appointment-detail-status">
                                <span
                                    className={`my-appointment-status status-${selectedAppointment.status}`}
                                >
                                    {statusLabel(selectedAppointment.status)}
                                </span>
                            </div>

                            <div className="my-appointment-detail-group">
                                <h3><Stethoscope size={17} /> Doctor information</h3>
                                <p>
                                    <strong>Name:</strong>{" "}
                                    {selectedAppointment.doctor_name || "—"}
                                </p>
                                <p>
                                    <strong>Specialty:</strong>{" "}
                                    {selectedAppointment.doctor_specialty || "—"}
                                </p>
                            </div>

                            <div className="my-appointment-detail-group">
                                <h3><CalendarDays size={17} /> Schedule</h3>
                                <p>
                                    <strong>Date:</strong>{" "}
                                    {formatDate(selectedAppointment.appointment_date)}
                                </p>
                                <p>
                                    <strong>Time:</strong>{" "}
                                    {formatTime(selectedAppointment.appointment_time)}
                                </p>
                            </div>

                            <div className="my-appointment-detail-group">
                                <h3><ClipboardList size={17} /> Reason for appointment</h3>
                                <p>{selectedAppointment.reason || "Not provided."}</p>
                            </div>

                            {selectedAppointment.doctor_response && (
                                <div className="my-appointment-detail-group">
                                    <h3>Doctor's response</h3>
                                    <p>{selectedAppointment.doctor_response}</p>
                                </div>
                            )}

                            {selectedAppointment.reviewed_at && (
                                <div className="my-appointment-detail-group">
                                    <h3>Review date</h3>
                                    <p>{formatDate(selectedAppointment.reviewed_at)}</p>
                                </div>
                            )}
                        </div>

                        {selectedAppointment.status === "pending" && (
                            <div className="my-appointment-modal-actions">
                                <button
                                    className="my-appointment-cancel-button"
                                    disabled={cancellingId === selectedAppointment.id}
                                    onClick={() => cancelAppointment(selectedAppointment)}
                                >
                                    <XCircle size={16} />
                                    Cancel appointment
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyAppointments;
