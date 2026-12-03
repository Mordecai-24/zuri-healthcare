
import { useEffect, useState } from "react";
import {
    Users,
    Search,
    UserRound,
    Pencil,
    Power,
    Eye,
    X,
    RefreshCw,
    UserCheck,
    UserX,
    CalendarDays,
    Mail,
    Phone,
    MapPin
} from "lucide-react";

import api from "../../services/api";
import "../../styles/manage-patients.css";

const emptyForm = {
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    address: ""
};

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    const [editingPatient, setEditingPatient] = useState(null);
    const [selectedPatient, setSelectedPatient] = useState(null);

    const [form, setForm] = useState(emptyForm);

    const loadPatients = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api("/patients");

            setPatients(response.patients || []);

        } catch (err) {
            setError(err.message || "Unable to load patients.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPatients();
    }, []);

    const filteredPatients = patients.filter((patient) => {
        const term = search.toLowerCase();

        return (
            patient.full_name?.toLowerCase().includes(term) ||
            patient.email?.toLowerCase().includes(term) ||
            patient.phone?.toLowerCase().includes(term)
        );
    });

    const activePatients = patients.filter(
        (patient) => patient.account_status === "active"
    ).length;

    const inactivePatients = patients.filter(
        (patient) => patient.account_status === "inactive"
    ).length;

    const formatDate = (value) => {
        if (!value) return "Not provided";

        const dateString = String(value).slice(0, 10);
        const [year, month, day] = dateString.split("-").map(Number);

        if (!year || !month || !day) return "Not provided";

        return new Date(year, month - 1, day).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const openEditForm = (patient) => {
        setEditingPatient(patient);

        setForm({
            full_name: patient.full_name || "",
            email: patient.email || "",
            phone: patient.phone || "",
            date_of_birth: patient.date_of_birth
                ? String(patient.date_of_birth).slice(0, 10)
                : "",
            gender: patient.gender || "",
            address: patient.address || ""
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;

        setShowForm(false);
        setEditingPatient(null);
        setForm(emptyForm);
        setError("");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((current) => ({
            ...current,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            setSaving(true);

            const payload = {
                full_name: form.full_name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim() || null,
                date_of_birth: form.date_of_birth || null,
                gender: form.gender || null,
                address: form.address.trim() || null
            };

            await api(`/patients/${editingPatient.id}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });

            setShowForm(false);
            setEditingPatient(null);
            setForm(emptyForm);

            setSuccess("Patient information updated successfully.");

            await loadPatients();

        } catch (err) {
            setError(err.message || "Unable to update patient information.");
        } finally {
            setSaving(false);
        }
    };

    const openPatientDetails = async (patient) => {
        try {
            setError("");
            setSelectedPatient(patient);
            setShowDetails(true);

            const response = await api(`/patients/${patient.id}`);

            setSelectedPatient(response.patient || patient);

        } catch (err) {
            setError(err.message || "Unable to load patient details.");
        }
    };

    const togglePatientStatus = async (patient) => {
        const nextStatus =
            patient.account_status === "active" ? "inactive" : "active";

        const confirmed = window.confirm(
            `Are you sure you want to ${nextStatus === "active" ? "activate" : "deactivate"} ${patient.full_name}'s account?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(patient.id);
            setError("");
            setSuccess("");

            await api(`/patients/${patient.id}/status`, {
                method: "PATCH",
                body: JSON.stringify({
                    account_status: nextStatus
                })
            });

            setSuccess(
                `${patient.full_name}'s account has been ${nextStatus === "active" ? "activated" : "deactivated"}.`
            );

            await loadPatients();

        } catch (err) {
            setError(err.message || "Unable to update patient account.");
        } finally {
            setUpdatingId(null);
        }
    };

    const closeDetails = () => {
        setShowDetails(false);
        setSelectedPatient(null);
    };

    return (
        <div className="manage-patients-page">

            <div className="manage-patients-header">
                <div>
                    <span className="page-eyebrow">
                        ADMINISTRATION
                    </span>

                    <h1>Manage Patients</h1>

                    <p>
                        View registered patients and manage their accounts.
                    </p>
                </div>

                <button
                    className="patients-refresh-button"
                    onClick={loadPatients}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {success && (
                <div className="patient-notice patient-success">
                    {success}
                    <button onClick={() => setSuccess("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {error && !showForm && !showDetails && (
                <div className="patient-notice patient-error">
                    {error}
                    <button onClick={() => setError("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="manage-patients-stats">
                <div className="manage-patient-stat">
                    <div className="manage-patient-stat-icon">
                        <Users size={22} />
                    </div>
                    <div>
                        <span>Total Patients</span>
                        <strong>{patients.length}</strong>
                    </div>
                </div>

                <div className="manage-patient-stat">
                    <div className="manage-patient-stat-icon patient-active-icon">
                        <UserCheck size={22} />
                    </div>
                    <div>
                        <span>Active Accounts</span>
                        <strong>{activePatients}</strong>
                    </div>
                </div>

                <div className="manage-patient-stat">
                    <div className="manage-patient-stat-icon patient-inactive-icon">
                        <UserX size={22} />
                    </div>
                    <div>
                        <span>Inactive Accounts</span>
                        <strong>{inactivePatients}</strong>
                    </div>
                </div>
            </div>

            <div className="manage-patients-panel">

                <div className="manage-patients-panel-header">
                    <div>
                        <h2>Patient Directory</h2>
                        <p>All registered patient accounts</p>
                    </div>
                </div>

                <div className="manage-patients-search">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="Search by name, email or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="manage-patients-empty">
                        <RefreshCw size={25} className="patients-spin" />
                        <p>Loading patients...</p>
                    </div>
                ) : filteredPatients.length === 0 ? (
                    <div className="manage-patients-empty">
                        <Users size={32} />

                        <h3>
                            {patients.length === 0
                                ? "No patients registered"
                                : "No matching patients"}
                        </h3>

                        <p>
                            {patients.length === 0
                                ? "Registered patients will appear here."
                                : "Try searching with another name or email."}
                        </p>
                    </div>
                ) : (
                    <div className="manage-patients-table-wrapper">
                        <table className="manage-patients-table">
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Phone</th>
                                    <th>Gender</th>
                                    <th>Date of Birth</th>
                                    <th>Account Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPatients.map((patient) => (
                                    <tr key={patient.id}>
                                        <td>
                                            <div className="manage-patient-identity">
                                                <div className="manage-patient-avatar">
                                                    <UserRound size={19} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {patient.full_name}
                                                    </strong>
                                                    <span>{patient.email}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{patient.phone || "—"}</td>

                                        <td>
                                            {patient.gender
                                                ? patient.gender.replaceAll("_", " ")
                                                : "—"}
                                        </td>

                                        <td>
                                            {formatDate(patient.date_of_birth)}
                                        </td>

                                        <td>
                                            <span
                                                className={`patient-account-status ${patient.account_status}`}
                                            >
                                                {patient.account_status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="patient-table-actions">
                                                <button
                                                    className="patient-view-action"
                                                    title="View patient"
                                                    onClick={() =>
                                                        openPatientDetails(patient)
                                                    }
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    className="patient-edit-action"
                                                    title="Edit patient"
                                                    onClick={() =>
                                                        openEditForm(patient)
                                                    }
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className={
                                                        patient.account_status === "active"
                                                            ? "patient-deactivate-action"
                                                            : "patient-activate-action"
                                                    }
                                                    title={
                                                        patient.account_status === "active"
                                                            ? "Deactivate patient"
                                                            : "Activate patient"
                                                    }
                                                    disabled={
                                                        updatingId === patient.id
                                                    }
                                                    onClick={() =>
                                                        togglePatientStatus(patient)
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

                <div className="manage-patients-table-footer">
                    Showing {filteredPatients.length} of {patients.length} patients
                </div>
            </div>

            {showForm && (
                <div className="patient-modal-overlay">
                    <div className="patient-modal" role="dialog" aria-modal="true">

                        <div className="patient-modal-header">
                            <div>
                                <h2>Edit Patient</h2>
                                <p>Update the patient's personal information.</p>
                            </div>

                            <button
                                className="patient-modal-close"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {error && (
                            <div className="patient-notice patient-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="patient-form">

                            <div className="patient-form-grid">

                                <div className="patient-form-field">
                                    <label>Full Name *</label>
                                    <input
                                        name="full_name"
                                        value={form.full_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="patient-form-field">
                                    <label>Email Address *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="patient-form-field">
                                    <label>Phone Number</label>
                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="patient-form-field">
                                    <label>Date of Birth</label>
                                    <input
                                        type="date"
                                        name="date_of_birth"
                                        value={form.date_of_birth}
                                        onChange={handleChange}
                                        max={new Date().toLocaleDateString("en-CA")}
                                    />
                                </div>

                                <div className="patient-form-field">
                                    <label>Gender</label>
                                    <select
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                        <option value="prefer_not_to_say">
                                            Prefer not to say
                                        </option>
                                    </select>
                                </div>

                                <div className="patient-form-field full-width">
                                    <label>Address</label>
                                    <textarea
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        rows="3"
                                        placeholder="Patient's residential address"
                                    />
                                </div>

                            </div>

                            <div className="patient-form-actions">
                                <button
                                    type="button"
                                    className="patient-form-cancel"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="patient-form-submit"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {showDetails && selectedPatient && (
                <div className="patient-modal-overlay">
                    <div className="patient-modal patient-details-modal" role="dialog" aria-modal="true">

                        <div className="patient-modal-header">
                            <div>
                                <h2>Patient Details</h2>
                                <p>Patient profile information</p>
                            </div>

                            <button
                                className="patient-modal-close"
                                onClick={closeDetails}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="patient-details-content">

                            <div className="patient-details-profile">
                                <div className="patient-details-avatar">
                                    <UserRound size={30} />
                                </div>

                                <div>
                                    <h3>{selectedPatient.full_name}</h3>
                                    <span
                                        className={`patient-account-status ${selectedPatient.account_status}`}
                                    >
                                        {selectedPatient.account_status}
                                    </span>
                                </div>
                            </div>

                            <div className="patient-detail-row">
                                <Mail size={18} />
                                <div>
                                    <span>Email Address</span>
                                    <strong>{selectedPatient.email || "Not provided"}</strong>
                                </div>
                            </div>

                            <div className="patient-detail-row">
                                <Phone size={18} />
                                <div>
                                    <span>Phone Number</span>
                                    <strong>{selectedPatient.phone || "Not provided"}</strong>
                                </div>
                            </div>

                            <div className="patient-detail-row">
                                <CalendarDays size={18} />
                                <div>
                                    <span>Date of Birth</span>
                                    <strong>
                                        {formatDate(selectedPatient.date_of_birth)}
                                    </strong>
                                </div>
                            </div>

                            <div className="patient-detail-row">
                                <UserRound size={18} />
                                <div>
                                    <span>Gender</span>
                                    <strong>
                                        {selectedPatient.gender
                                            ? selectedPatient.gender.replaceAll("_", " ")
                                            : "Not provided"}
                                    </strong>
                                </div>
                            </div>

                            <div className="patient-detail-row">
                                <MapPin size={18} />
                                <div>
                                    <span>Address</span>
                                    <strong>
                                        {selectedPatient.address || "Not provided"}
                                    </strong>
                                </div>
                            </div>

                            <div className="patient-detail-row">
                                <CalendarDays size={18} />
                                <div>
                                    <span>Registration Date</span>
                                    <strong>
                                        {formatDate(selectedPatient.created_at)}
                                    </strong>
                                </div>
                            </div>

                            <div className="patient-details-actions">
                                <button
                                    className="patient-form-cancel"
                                    onClick={closeDetails}
                                >
                                    Close
                                </button>

                                <button
                                    className="patient-form-submit"
                                    onClick={() => {
                                        closeDetails();
                                        openEditForm(selectedPatient);
                                    }}
                                >
                                    <Pencil size={15} />
                                    Edit Patient
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Patients;
