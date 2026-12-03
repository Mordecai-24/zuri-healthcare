
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Search,
    RefreshCw,
    Eye,
    X,
    Clock3,
    UserRound,
    Stethoscope,
    CheckCircle2,
    XCircle,
    Ban,
    ClipboardList
} from "lucide-react";

import api from "../../services/api";
import "../../styles/manage-appointments.css";

const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const formatTime = (time) => {
    if (!time) return "—";

    const [hours, minutes] = String(time).slice(0, 5).split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-KE", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
};

const statusLabel = (status) => {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
};

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");

    const loadAppointments = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api("/appointments");
            setAppointments(response.appointments || []);
        } catch (err) {
            setError(err.message || "Unable to load appointments.");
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
                appointment.patient_name,
                appointment.patient_email,
                appointment.patient_phone,
                appointment.doctor_name,
                appointment.doctor_specialty,
                appointment.reason,
                appointment.id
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

    const updateStatus = async (appointment, status) => {
        const action = statusLabel(status).toLowerCase();

        if (!window.confirm(`Are you sure you want to ${action} this appointment?`)) {
            return;
        }

        setUpdatingId(appointment.id);
        setError("");
        setSuccessMessage("");

        try {
            const response = await api(`/appointments/${appointment.id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status })
            });

            setAppointments((current) =>
                current.map((item) =>
                    item.id === appointment.id
                        ? {
                            ...item,
                            status,
                            doctor_response:
                                response.appointment?.doctor_response ??
                                item.doctor_response
                        }
                        : item
                )
            );

            setSelectedAppointment((current) =>
                current?.id === appointment.id
                    ? { ...current, status }
                    : current
            );

            setSuccessMessage(`Appointment ${action} successfully.`);
        } catch (err) {
            setError(err.message || "Unable to update appointment.");
        } finally {
            setUpdatingId(null);
        }
    };

    const getPatientName = (appointment) =>
        appointment.patient_name || "Unknown patient";

    const getDoctorName = (appointment) =>
        appointment.doctor_name || "Unassigned doctor";

    return (
        <div className="manage-appointments">
            <div className="appointments-page-header">
                <div>
                    <span className="appointments-eyebrow">Administration</span>
                    <h1>Appointments</h1>
                    <p>View and manage patient appointments.</p>
                </div>

                <button
                    className="appointments-refresh-button"
                    onClick={loadAppointments}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="appointments-alert appointments-alert-error">
                    {error}
                </div>
            )}

            {successMessage && (
                <div className="appointments-alert appointments-alert-success">
                    {successMessage}
                    <button onClick={() => setSuccessMessage("")}>
                        <X size={15} />
                    </button>
                </div>
            )}

            <div className="appointments-stat-grid">
                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon">
                        <CalendarDays size={21} />
                    </div>
                    <div>
                        <span>Total appointments</span>
                        <strong>{counts.total}</strong>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon pending-icon">
                        <Clock3 size={21} />
                    </div>
                    <div>
                        <span>Pending</span>
                        <strong>{counts.pending}</strong>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon approved-icon">
                        <CheckCircle2 size={21} />
                    </div>
                    <div>
                        <span>Approved</span>
                        <strong>{counts.approved}</strong>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon completed-icon">
                        <ClipboardList size={21} />
                    </div>
                    <div>
                        <span>Completed</span>
                        <strong>{counts.completed}</strong>
                    </div>
                </div>

                <div className="appointments-stat-card">
                    <div className="appointments-stat-icon declined-icon">
                        <XCircle size={21} />
                    </div>
                    <div>
                        <span>Declined</span>
                        <strong>{counts.declined}</strong>
                    </div>
                </div>
            </div>

            <section className="appointments-table-section">
                <div className="appointments-table-heading">
                    <div>
                        <h2>Appointment records</h2>
                        <p>Review appointment information and update statuses.</p>
                    </div>

                    <span className="appointments-record-count">
                        {filteredAppointments.length} records
                    </span>
                </div>

                <div className="appointments-toolbar">
                    <div className="appointments-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search patient, doctor or reason..."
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
                    <div className="appointments-empty-state">
                        <RefreshCw className="appointments-loading-icon" size={25} />
                        <p>Loading appointments...</p>
                    </div>
                ) : filteredAppointments.length === 0 ? (
                    <div className="appointments-empty-state">
                        <CalendarDays size={34} />
                        <h3>No appointments found</h3>
                        <p>Appointments matching your search will appear here.</p>
                    </div>
                ) : (
                    <div className="appointments-table-wrapper">
                        <table className="appointments-table">
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Date & time</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAppointments.map((appointment) => (
                                    <tr key={appointment.id}>
                                        <td>
                                            <div className="appointment-person-cell">
                                                <div className="appointment-avatar">
                                                    <UserRound size={17} />
                                                </div>
                                                <div>
                                                    <strong>{getPatientName(appointment)}</strong>
                                                    <span>{appointment.patient_email || "No email"}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="appointment-doctor-cell">
                                                <strong>{getDoctorName(appointment)}</strong>
                                                <span>{appointment.doctor_specialty || "—"}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="appointment-date-cell">
                                                <strong>{formatDate(appointment.appointment_date)}</strong>
                                                <span>{formatTime(appointment.appointment_time)}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="appointment-reason">
                                                {appointment.reason || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`appointment-status status-${appointment.status}`}>
                                                {statusLabel(appointment.status)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="appointment-row-actions">
                                                <button
                                                    className="appointment-view-button"
                                                    title="View appointment"
                                                    onClick={() => setSelectedAppointment(appointment)}
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {appointment.status === "pending" && (
                                                    <>
                                                        <button
                                                            className="appointment-approve-button"
                                                            title="Approve appointment"
                                                            disabled={updatingId === appointment.id}
                                                            onClick={() => updateStatus(appointment, "approved")}
                                                        >
                                                            <CheckCircle2 size={17} />
                                                        </button>

                                                        <button
                                                            className="appointment-decline-button"
                                                            title="Decline appointment"
                                                            disabled={updatingId === appointment.id}
                                                            onClick={() => updateStatus(appointment, "declined")}
                                                        >
                                                            <XCircle size={17} />
                                                        </button>
                                                    </>
                                                )}

                                                {appointment.status === "approved" && (
                                                    <button
                                                        className="appointment-complete-button"
                                                        title="Mark as completed"
                                                        disabled={updatingId === appointment.id}
                                                        onClick={() => updateStatus(appointment, "completed")}
                                                    >
                                                        <ClipboardList size={17} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {selectedAppointment && (
                <div
                    className="appointments-modal-overlay"
                    onClick={() => setSelectedAppointment(null)}
                >
                    <div
                        className="appointments-details-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="appointments-modal-header">
                            <div>
                                <span>Appointment details</span>
                                <h2>Appointment #{selectedAppointment.id}</h2>
                            </div>

                            <button
                                className="appointments-modal-close"
                                onClick={() => setSelectedAppointment(null)}
                                aria-label="Close appointment details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="appointments-modal-body">
                            <div className="appointment-detail-status">
                                <span className={`appointment-status status-${selectedAppointment.status}`}>
                                    {statusLabel(selectedAppointment.status)}
                                </span>
                            </div>

                            <div className="appointment-detail-group">
                                <h3><UserRound size={17} /> Patient information</h3>
                                <p><strong>Name:</strong> {getPatientName(selectedAppointment)}</p>
                                <p><strong>Email:</strong> {selectedAppointment.patient_email || "—"}</p>
                                <p><strong>Phone:</strong> {selectedAppointment.patient_phone || "—"}</p>
                            </div>

                            <div className="appointment-detail-group">
                                <h3><Stethoscope size={17} /> Doctor information</h3>
                                <p><strong>Name:</strong> {getDoctorName(selectedAppointment)}</p>
                                <p><strong>Specialty:</strong> {selectedAppointment.doctor_specialty || "—"}</p>
                            </div>

                            <div className="appointment-detail-group">
                                <h3><CalendarDays size={17} /> Appointment schedule</h3>
                                <p><strong>Date:</strong> {formatDate(selectedAppointment.appointment_date)}</p>
                                <p><strong>Time:</strong> {formatTime(selectedAppointment.appointment_time)}</p>
                            </div>

                            <div className="appointment-detail-group">
                                <h3><ClipboardList size={17} /> Appointment reason</h3>
                                <p>{selectedAppointment.reason || "No reason provided."}</p>
                            </div>

                            {selectedAppointment.doctor_response && (
                                <div className="appointment-detail-group">
                                    <h3>Response</h3>
                                    <p>{selectedAppointment.doctor_response}</p>
                                </div>
                            )}
                        </div>

                        {selectedAppointment.status === "pending" && (
                            <div className="appointments-modal-actions">
                                <button
                                    className="appointment-modal-approve"
                                    disabled={updatingId === selectedAppointment.id}
                                    onClick={() => updateStatus(selectedAppointment, "approved")}
                                >
                                    <CheckCircle2 size={17} />
                                    Approve
                                </button>

                                <button
                                    className="appointment-modal-decline"
                                    disabled={updatingId === selectedAppointment.id}
                                    onClick={() => updateStatus(selectedAppointment, "declined")}
                                >
                                    <XCircle size={17} />
                                    Decline
                                </button>
                            </div>
                        )}

                        {selectedAppointment.status === "approved" && (
                            <div className="appointments-modal-actions">
                                <button
                                    className="appointment-modal-approve"
                                    disabled={updatingId === selectedAppointment.id}
                                    onClick={() => updateStatus(selectedAppointment, "completed")}
                                >
                                    <ClipboardList size={17} />
                                    Mark completed
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Appointments;
