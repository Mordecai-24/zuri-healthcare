
import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Stethoscope,
    Pencil,
    Power,
    X,
    RefreshCw,
    Users,
    UserCheck,
    UserX
} from "lucide-react";

import api from "../../services/api";
import "../../styles/manage-doctors.css";

const emptyForm = {
    full_name: "",
    email: "",
    phone: "",
    password: "",
    specialty: "",
    qualification: "",
    license_number: "",
    years_experience: 0,
    consultation_fee: "",
    bio: "",
    is_accepting_patients: true
};

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const loadDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api("/doctors");
            setDoctors(response.doctors || []);

        } catch (err) {
            setError(err.message || "Unable to load doctors.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDoctors();
    }, []);

    const filteredDoctors = doctors.filter((doctor) => {
        const term = search.toLowerCase();

        return (
            doctor.full_name?.toLowerCase().includes(term) ||
            doctor.email?.toLowerCase().includes(term) ||
            doctor.specialty?.toLowerCase().includes(term) ||
            doctor.license_number?.toLowerCase().includes(term)
        );
    });

    const activeDoctors = doctors.filter(
        (doctor) => doctor.account_status === "active"
    ).length;

    const inactiveDoctors = doctors.filter(
        (doctor) => doctor.account_status === "inactive"
    ).length;

    const openAddForm = () => {
        setEditingDoctor(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (doctor) => {
        setEditingDoctor(doctor);

        setForm({
            full_name: doctor.full_name || "",
            email: doctor.email || "",
            phone: doctor.phone || "",
            password: "",
            specialty: doctor.specialty || "",
            qualification: doctor.qualification || "",
            license_number: doctor.license_number || "",
            years_experience: doctor.years_experience ?? 0,
            consultation_fee: doctor.consultation_fee ?? "",
            bio: doctor.bio || "",
            is_accepting_patients: Boolean(
                doctor.is_accepting_patients
            )
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;

        setShowForm(false);
        setEditingDoctor(null);
        setForm(emptyForm);
        setError("");
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!editingDoctor && !form.password.trim()) {
            setError("Please provide a temporary password for the doctor.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                full_name: form.full_name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim() || null,
                specialty: form.specialty.trim(),
                qualification: form.qualification.trim() || null,
                license_number: form.license_number.trim(),
                years_experience: Number(form.years_experience),
                consultation_fee: Number(form.consultation_fee),
                bio: form.bio.trim() || null
            };

            if (editingDoctor) {
                payload.is_accepting_patients =
                    form.is_accepting_patients;

                await api(`/doctors/${editingDoctor.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });

                setSuccess("Doctor details updated successfully.");

            } else {
                payload.password = form.password;

                await api("/doctors", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

                setSuccess("Doctor account created successfully.");
            }

            setShowForm(false);
            setEditingDoctor(null);
            setForm(emptyForm);

            await loadDoctors();

        } catch (err) {
            setError(err.message || "Unable to save doctor details.");
        } finally {
            setSaving(false);
        }
    };

    const toggleDoctorStatus = async (doctor) => {
        const nextStatus =
            doctor.account_status === "active" ? "inactive" : "active";

        const confirmed = window.confirm(
            `Are you sure you want to ${nextStatus === "active" ? "activate" : "deactivate"} ${doctor.full_name}'s account?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(doctor.id);
            setError("");
            setSuccess("");

            await api(`/doctors/${doctor.id}/status`, {
                method: "PATCH",
                body: JSON.stringify({
                    account_status: nextStatus
                })
            });

            setSuccess(
                `${doctor.full_name}'s account has been ${nextStatus === "active" ? "activated" : "deactivated"}.`
            );

            await loadDoctors();

        } catch (err) {
            setError(err.message || "Unable to update doctor status.");
        } finally {
            setUpdatingId(null);
        }
    };

    const formatFee = (fee) => {
        return Number(fee || 0).toLocaleString("en-KE");
    };

    return (
        <div className="manage-doctors-page">

            <div className="manage-doctors-header">
                <div>
                    <span className="page-eyebrow">
                        ADMINISTRATION
                    </span>

                    <h1>Manage Doctors</h1>

                    <p>
                        Add doctors, update their profiles and manage
                        their account status.
                    </p>
                </div>

                <button
                    className="add-doctor-button"
                    onClick={openAddForm}
                >
                    <Plus size={18} />
                    Add Doctor
                </button>
            </div>

            {success && (
                <div className="doctor-notice doctor-success">
                    {success}
                    <button onClick={() => setSuccess("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {error && !showForm && (
                <div className="doctor-notice doctor-error">
                    {error}
                    <button onClick={() => setError("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="manage-doctors-stats">
                <div className="manage-doctor-stat">
                    <div className="manage-doctor-stat-icon">
                        <Stethoscope size={22} />
                    </div>
                    <div>
                        <span>Total Doctors</span>
                        <strong>{doctors.length}</strong>
                    </div>
                </div>

                <div className="manage-doctor-stat">
                    <div className="manage-doctor-stat-icon active-stat-icon">
                        <UserCheck size={22} />
                    </div>
                    <div>
                        <span>Active Accounts</span>
                        <strong>{activeDoctors}</strong>
                    </div>
                </div>

                <div className="manage-doctor-stat">
                    <div className="manage-doctor-stat-icon inactive-stat-icon">
                        <UserX size={22} />
                    </div>
                    <div>
                        <span>Inactive Accounts</span>
                        <strong>{inactiveDoctors}</strong>
                    </div>
                </div>
            </div>

            <div className="manage-doctors-panel">

                <div className="manage-doctors-panel-header">
                    <div>
                        <h2>Doctor Directory</h2>
                        <p>All registered doctors in the system</p>
                    </div>

                    <button
                        className="doctors-refresh-button"
                        onClick={loadDoctors}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                <div className="manage-doctors-search">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="Search name, email, specialty or license..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="manage-doctors-empty">
                        <RefreshCw size={25} className="doctors-spin" />
                        <p>Loading doctors...</p>
                    </div>
                ) : filteredDoctors.length === 0 ? (
                    <div className="manage-doctors-empty">
                        <Users size={32} />

                        <h3>
                            {doctors.length === 0
                                ? "No doctors registered"
                                : "No matching doctors"}
                        </h3>

                        <p>
                            {doctors.length === 0
                                ? "Add your first doctor to get started."
                                : "Try another search term."}
                        </p>
                    </div>
                ) : (
                    <div className="manage-doctors-table-wrapper">
                        <table className="manage-doctors-table">
                            <thead>
                                <tr>
                                    <th>Doctor</th>
                                    <th>Specialty</th>
                                    <th>Experience</th>
                                    <th>Consultation Fee</th>
                                    <th>Account</th>
                                    <th>Availability</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredDoctors.map((doctor) => (
                                    <tr key={doctor.id}>
                                        <td>
                                            <div className="manage-doctor-identity">
                                                <div className="manage-doctor-avatar">
                                                    <Stethoscope size={19} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {doctor.full_name}
                                                    </strong>
                                                    <span>{doctor.email}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{doctor.specialty}</td>

                                        <td>
                                            {doctor.years_experience} years
                                        </td>

                                        <td>
                                            KSh {formatFee(
                                                doctor.consultation_fee
                                            )}
                                        </td>

                                        <td>
                                            <span
                                                className={`doctor-account-status ${doctor.account_status}`}
                                            >
                                                {doctor.account_status}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`doctor-availability-status ${doctor.is_accepting_patients ? "accepting" : "not-accepting"}`}
                                            >
                                                {doctor.is_accepting_patients
                                                    ? "Accepting"
                                                    : "Unavailable"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="doctor-table-actions">
                                                <button
                                                    className="doctor-edit-action"
                                                    title="Edit doctor"
                                                    onClick={() =>
                                                        openEditForm(doctor)
                                                    }
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className={
                                                        doctor.account_status === "active"
                                                            ? "doctor-deactivate-action"
                                                            : "doctor-activate-action"
                                                    }
                                                    title={
                                                        doctor.account_status === "active"
                                                            ? "Deactivate doctor"
                                                            : "Activate doctor"
                                                    }
                                                    disabled={
                                                        updatingId === doctor.id
                                                    }
                                                    onClick={() =>
                                                        toggleDoctorStatus(doctor)
                                                    }
                                                >
                                                    <Power size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="manage-doctors-table-footer">
                    Showing {filteredDoctors.length} of {doctors.length} doctors
                </div>
            </div>

            {showForm && (
                <div className="doctor-modal-overlay">
                    <div
                        className="doctor-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="doctor-form-title"
                    >
                        <div className="doctor-modal-header">
                            <div>
                                <h2 id="doctor-form-title">
                                    {editingDoctor
                                        ? "Edit Doctor"
                                        : "Add New Doctor"}
                                </h2>

                                <p>
                                    {editingDoctor
                                        ? "Update the doctor's profile information."
                                        : "Create a new doctor account."}
                                </p>
                            </div>

                            <button
                                className="doctor-modal-close"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {error && (
                            <div className="doctor-notice doctor-error">
                                {error}
                            </div>
                        )}

                        <form
                            className="doctor-form"
                            onSubmit={handleSubmit}
                        >
                            <div className="doctor-form-grid">

                                <div className="doctor-form-field">
                                    <label>Full Name *</label>
                                    <input
                                        name="full_name"
                                        value={form.full_name}
                                        onChange={handleChange}
                                        placeholder="e.g. Dr. Jane Wanjiku"
                                        required
                                    />
                                </div>

                                <div className="doctor-form-field">
                                    <label>Email Address *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="doctor@example.com"
                                        required
                                    />
                                </div>

                                <div className="doctor-form-field">
                                    <label>Phone Number</label>
                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="e.g. 0712345678"
                                    />
                                </div>

                                {!editingDoctor && (
                                    <div className="doctor-form-field">
                                        <label>Temporary Password *</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            minLength={8}
                                            autoComplete="new-password"
                                            placeholder="Create a temporary password"
                                            required
                                        />
                                    </div>
                                )}

                                <div className="doctor-form-field">
                                    <label>Specialty *</label>
                                    <input
                                        name="specialty"
                                        value={form.specialty}
                                        onChange={handleChange}
                                        placeholder="e.g. Cardiology"
                                        required
                                    />
                                </div>

                                <div className="doctor-form-field">
                                    <label>Qualification</label>
                                    <input
                                        name="qualification"
                                        value={form.qualification}
                                        onChange={handleChange}
                                        placeholder="e.g. MBChB, MMed"
                                    />
                                </div>

                                <div className="doctor-form-field">
                                    <label>License Number *</label>
                                    <input
                                        name="license_number"
                                        value={form.license_number}
                                        onChange={handleChange}
                                        placeholder="Medical license number"
                                        required
                                    />
                                </div>

                                <div className="doctor-form-field">
                                    <label>Years of Experience</label>
                                    <input
                                        type="number"
                                        name="years_experience"
                                        value={form.years_experience}
                                        onChange={handleChange}
                                        min="0"
                                        max="99"
                                    />
                                </div>

                                <div className="doctor-form-field">
                                    <label>Consultation Fee (KSh) *</label>
                                    <input
                                        type="number"
                                        name="consultation_fee"
                                        value={form.consultation_fee}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        placeholder="e.g. 3000"
                                        required
                                    />
                                </div>

                                <div className="doctor-form-field full-width">
                                    <label>Professional Bio</label>
                                    <textarea
                                        name="bio"
                                        value={form.bio}
                                        onChange={handleChange}
                                        rows="4"
                                        placeholder="Briefly describe the doctor's professional background..."
                                    />
                                </div>

                                {editingDoctor && (
                                    <div className="doctor-form-field full-width">
                                        <label className="doctor-checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="is_accepting_patients"
                                                checked={form.is_accepting_patients}
                                                onChange={handleChange}
                                            />
                                            Doctor is accepting new appointments
                                        </label>
                                    </div>
                                )}

                            </div>

                            <div className="doctor-form-actions">
                                <button
                                    type="button"
                                    className="doctor-form-cancel"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="doctor-form-submit"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingDoctor
                                            ? "Save Changes"
                                            : "Create Doctor Account"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Doctors;
