
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CalendarDays, Clock, Stethoscope, ArrowLeft } from "lucide-react";

import api from "../../services/api";
import "../../styles/booking.css";

const BookAppointment = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const selectedDoctor = location.state?.doctor || null;

    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState(
        selectedDoctor ? String(selectedDoctor.id) : ""
    );

    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    const [reason, setReason] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const loadDoctors = async () => {
            try {
                const response = await api("/doctors/available");
                setDoctors(response.doctors || []);
            } catch (err) {
                setError(err.message || "Unable to load doctors.");
            } finally {
                setLoading(false);
            }
        };

        loadDoctors();
    }, []);

    const selected = doctors.find(
        (doctor) => String(doctor.id) === doctorId
    );

    const today = new Date();
    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!doctorId || !appointmentDate || !appointmentTime) {
            setError("Please select a doctor, date and appointment time.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await api("/appointments", {
                method: "POST",
                body: JSON.stringify({
                    doctor_id: Number(doctorId),
                    appointment_date: appointmentDate,
                    appointment_time: appointmentTime,
                    reason: reason.trim()
                })
            });

            setSuccess(
                response.message || "Your appointment request was submitted."
            );

            setAppointmentDate("");
            setAppointmentTime("");
            setReason("");

        } catch (err) {
            setError(err.message || "Unable to book your appointment.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="booking-page">
            <Link to="/patient/doctors" className="booking-back-link">
                <ArrowLeft size={17} />
                Back to doctors
            </Link>

            <div className="booking-heading">
                <span className="page-eyebrow">APPOINTMENTS</span>
                <h1>Book an appointment</h1>
                <p>
                    Choose your preferred doctor and appointment time.
                    Your request will be sent for confirmation.
                </p>
            </div>

            <div className="booking-layout">
                <form className="booking-form" onSubmit={handleSubmit}>
                    <h2>Appointment details</h2>

                    {error && (
                        <div className="booking-alert booking-alert-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="booking-alert booking-alert-success">
                            {success}
                            <div>
                                <Link to="/patient/appointments">
                                    View my appointments
                                </Link>
                            </div>
                        </div>
                    )}

                    <div className="booking-field">
                        <label htmlFor="doctor">Select doctor</label>

                        <select
                            id="doctor"
                            value={doctorId}
                            onChange={(event) => setDoctorId(event.target.value)}
                            required
                            disabled={loading}
                        >
                            <option value="">
                                {loading ? "Loading doctors..." : "Choose a doctor"}
                            </option>

                            {doctors.map((doctor) => (
                                <option
                                    key={doctor.id}
                                    value={doctor.id}
                                >
                                    {doctor.full_name} — {doctor.specialty}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="booking-field">
                        <label htmlFor="appointment-date">
                            Appointment date
                        </label>

                        <div className="booking-input-icon">
                            <CalendarDays size={18} />
                            <input
                                id="appointment-date"
                                type="date"
                                min={minimumDate}
                                value={appointmentDate}
                                onChange={(event) =>
                                    setAppointmentDate(event.target.value)
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="booking-field">
                        <label htmlFor="appointment-time">
                            Preferred time
                        </label>

                        <div className="booking-input-icon">
                            <Clock size={18} />
                            <input
                                id="appointment-time"
                                type="time"
                                value={appointmentTime}
                                onChange={(event) =>
                                    setAppointmentTime(event.target.value)
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="booking-field">
                        <label htmlFor="reason">
                            Reason for appointment
                            <span className="optional-label">Optional</span>
                        </label>

                        <textarea
                            id="reason"
                            rows="4"
                            maxLength="1000"
                            placeholder="Briefly describe why you would like to see the doctor..."
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="booking-submit-button"
                        disabled={submitting || loading || doctors.length === 0}
                    >
                        {submitting ? "Submitting request..." : "Request appointment"}
                    </button>

                    <p className="booking-note">
                        Your appointment will remain pending until it is
                        reviewed by the doctor or hospital administrator.
                    </p>
                </form>

                <aside className="booking-summary">
                    <div className="booking-summary-icon">
                        <Stethoscope size={25} />
                    </div>

                    <h3>Appointment summary</h3>

                    {selected ? (
                        <>
                            <p className="booking-summary-name">
                                {selected.full_name}
                            </p>
                            <p className="booking-summary-specialty">
                                {selected.specialty}
                            </p>

                            <div className="booking-summary-divider" />

                            <div className="booking-summary-row">
                                <span>Experience</span>
                                <strong>
                                    {selected.years_experience} years
                                </strong>
                            </div>

                            <div className="booking-summary-row">
                                <span>Consultation fee</span>
                                <strong>
                                    KSh {Number(
                                        selected.consultation_fee
                                    ).toLocaleString("en-KE")}
                                </strong>
                            </div>
                        </>
                    ) : (
                        <p className="booking-summary-placeholder">
                            Select a doctor to view their appointment details
                            and consultation fee.
                        </p>
                    )}

                    <div className="booking-summary-divider" />

                    <p className="booking-summary-footnote">
                        Submitting a request does not mean the appointment
                        has been confirmed.
                    </p>
                </aside>
            </div>
        </div>
    );
};

export default BookAppointment;
