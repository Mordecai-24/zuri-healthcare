
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock3,
    Search,
    Eye,
    CheckCircle,
    XCircle,
    Check,
    UserRound,
    Phone,
    Mail,
    RefreshCw,
    X,
    ClipboardList
} from "lucide-react";

import api from "../../services/api";
import "../../styles/doctor-appointments.css";

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [doctorResponse, setDoctorResponse] = useState("");
    const [updating, setUpdating] = useState(false);
    const [notice, setNotice] = useState("");

    const loadAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api("/appointments/doctor");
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
        return appointments.filter((appointment) => {
            const matchesFilter =
                filter === "all" || appointment.status === filter;

            const searchText = [
                appointment.patient_name,
                appointment.patient_email,
                appointment.patient_phone,
                appointment.reason,
                appointment.status
            ].join(" ").toLowerCase();

            return matchesFilter &&
                searchText.includes(search.toLowerCase());
        });
    }, [appointments, filter, search]);

    const counts = {
        all: appointments.length,
        pending: appointments.filter(a => a.status === "pending").length,
        approved: appointments.filter(a => a.status === "approved").length,
        completed: appointments.filter(a => a.status === "completed").length,
        declined: appointments.filter(a => a.status === "declined").length
    };

    const openDetails = (appointment) => {
        setSelectedAppointment(appointment);
        setDoctorResponse(appointment.doctor_response || "");
        setNotice("");
    };

    const updateStatus = async (status) => {
        if (!selectedAppointment) return;

        try {
            setUpdating(true);
            setNotice("");

            const response = await api(
                `/appointments/${selectedAppointment.id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status,
                        doctor_response: doctorResponse.trim() || null
                    })
                }
            );

            setNotice(response.message || "Appointment updated successfully.");

            await loadAppointments();

            setSelectedAppointment(null);
            setDoctorResponse("");

        } catch (err) {
            setNotice(err.message || "Unable to update appointment.");
        } finally {
            setUpdating(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not provided";

        const value = String(date).slice(0, 10);
        const [year, month, day] = value.split("-");

        return new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        ).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const formatTime = (time) => {
        if (!time) return "Not provided";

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
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    return (
        <div className="doctor-appointments-page">

            <div className="doctor-appointments-header">
                <div>
                    <span className="doctor-page-eyebrow">PATIENT CARE</span>
                    <h1>Appointments</h1>
                    <p>Review and manage your patient appointments.</p>
                </div>

                <button
                    className="doctor-refresh-button"
                    onClick={loadAppointments}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {notice && (
                <div className="doctor-appointment-notice">
                    {notice}
                </div>
            )}

            <div className="doctor-appointment-stats">
                <div className="doctor-appointment-stat">
                    <span>Total appointments</span>
                    <strong>{counts.all}</strong>
                </div>

                <div className="doctor-appointment-stat pending">
                    <span>Pending</span>
                    <strong>{counts.pending}</strong>
                </div>

                <div className="doctor-appointment-stat approved">
                    <span>Approved</span>
                    <strong>{counts.approved}</strong>
                </div>

                <div className="doctor-appointment-stat completed">
                    <span>Completed</span>
                    <strong>{counts.completed}</strong>
                </div>

                <div className="doctor-appointment-stat declined">
                    <span>Declined</span>
                    <strong>{counts.declined}</strong>
                </div>
            </div>

            <div className="doctor-appointments-toolbar">
                <div className="doctor-appointment-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search patients or appointments..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="all">All appointments</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                    <option value="declined">Declined</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            <div className="doctor-appointments-table-card">
                <div className="doctor-appointments-table-heading">
                    <div>
                        <h2>Appointment requests</h2>
                        <p>Appointments assigned to you</p>
                    </div>

                    <span>{filteredAppointments.length} records</span>
                </div>

                {loading ? (
                    <div className="doctor-appointments-state">
                        Loading appointments...
                    </div>
                ) : error ? (
                    <div className="doctor-appointments-state error">
                        <p>{error}</p>
                        <button onClick={loadAppointments}>Try again</button>
                    </div>
                ) : filteredAppointments.length === 0 ? (
                    <div className="doctor-appointments-state">
                        <ClipboardList size={38} />
                        <h3>No appointments found</h3>
                        <p>
                            There are no appointments matching your search.
                        </p>
                    </div>
                ) : (
                    <div className="doctor-appointments-table-wrapper">
                        <table className="doctor-appointments-table">
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAppointments.map((appointment) => (
                                    <tr key={appointment.id}>
                                        <td>
                                            <div className="doctor-patient-cell">
                                                <div className="doctor-patient-avatar">
                                                    <UserRound size={18} />
                                                </div>
                                                <div>
                                                    <strong>
                                                        {appointment.patient_name}
                                                    </strong>
                                                    <span>
                                                        {appointment.patient_email}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            {formatDate(appointment.appointment_date)}
                                        </td>

                                        <td>
                                            {formatTime(appointment.appointment_time)}
                                        </td>

                                        <td className="doctor-reason-cell">
                                            {appointment.reason || "Not specified"}
                                        </td>

                                        <td>
                                            <span className={`doctor-appointment-status ${appointment.status}`}>
                                                {statusLabel(appointment.status)}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="doctor-view-appointment"
                                                onClick={() => openDetails(appointment)}
                                            >
                                                <Eye size={16} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedAppointment && (
                <div
                    className="doctor-appointment-modal-overlay"
                    onClick={() => !updating && setSelectedAppointment(null)}
                >
                    <div
                        className="doctor-appointment-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="doctor-appointment-modal-header">
                            <div>
                                <span>APPOINTMENT DETAILS</span>
                                <h2>Patient appointment</h2>
                            </div>

                            <button
                                onClick={() => setSelectedAppointment(null)}
                                disabled={updating}
                                aria-label="Close"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="doctor-appointment-modal-body">

                            <div className="doctor-modal-patient">
                                <div className="doctor-modal-avatar">
                                    <UserRound size={26} />
                                </div>
                                <div>
                                    <h3>{selectedAppointment.patient_name}</h3>
                                    <span>Patient</span>
                                </div>
                            </div>

                            <div className="doctor-modal-contact">
                                <div>
                                    <Mail size={17} />
                                    <span>
                                        {selectedAppointment.patient_email || "No email provided"}
                                    </span>
                                </div>

                                <div>
                                    <Phone size={17} />
                                    <span>
                                        {selectedAppointment.patient_phone || "No phone provided"}
                                    </span>
                                </div>
                            </div>

                            <div className="doctor-modal-appointment-info">
                                <div>
                                    <CalendarDays size={19} />
                                    <span>
                                        <small>Appointment date</small>
                                        <strong>
                                            {formatDate(selectedAppointment.appointment_date)}
                                        </strong>
                                    </span>
                                </div>

                                <div>
                                    <Clock3 size={19} />
                                    <span>
                                        <small>Appointment time</small>
                                        <strong>
                                            {formatTime(selectedAppointment.appointment_time)}
                                        </strong>
                                    </span>
                                </div>
                            </div>

                            <div className="doctor-modal-reason">
                                <label>Reason for appointment</label>
                                <p>
                                    {selectedAppointment.reason || "No reason provided."}
                                </p>
                            </div>

                            <div className="doctor-modal-response">
                                <label htmlFor="doctorResponse">
                                    Your response or notes
                                </label>

                                <textarea
                                    id="doctorResponse"
                                    rows="3"
                                    placeholder="Write a message for the patient (optional)..."
                                    value={doctorResponse}
                                    onChange={(e) => setDoctorResponse(e.target.value)}
                                    disabled={
                                        updating ||
                                        !["pending", "approved"].includes(selectedAppointment.status)
                                    }
                                />
                            </div>

                            <div className="doctor-modal-current-status">
                                Current status:
                                <span className={`doctor-appointment-status ${selectedAppointment.status}`}>
                                    {statusLabel(selectedAppointment.status)}
                                </span>
                            </div>

                            {["pending", "approved"].includes(selectedAppointment.status) && (
                                <div className="doctor-modal-actions">
                                    {selectedAppointment.status === "pending" && (
                                        <>
                                            <button
                                                className="doctor-decline-button"
                                                onClick={() => updateStatus("declined")}
                                                disabled={updating}
                                            >
                                                <XCircle size={17} />
                                                Decline
                                            </button>

                                            <button
                                                className="doctor-approve-button"
                                                onClick={() => updateStatus("approved")}
                                                disabled={updating}
                                            >
                                                <CheckCircle size={17} />
                                                Approve appointment
                                            </button>
                                        </>
                                    )}

                                    {selectedAppointment.status === "approved" && (
                                        <button
                                            className="doctor-complete-button"
                                            onClick={() => updateStatus("completed")}
                                            disabled={updating}
                                        >
                                            <Check size={17} />
                                            Mark as completed
                                        </button>
                                    )}
                                </div>
                            )}

                            {updating && (
                                <p className="doctor-modal-updating">
                                    Updating appointment...
                                </p>
                            )}

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default DoctorAppointments;
