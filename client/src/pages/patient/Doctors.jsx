
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Stethoscope,
    Search,
    CalendarPlus,
    UserRound,
    BriefcaseMedical
} from "lucide-react";

import api from "../../services/api";
import "../../styles/doctors.css";

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [specialty, setSpecialty] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDoctors = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api("/doctors/available");

                setDoctors(response.doctors || []);
                setFilteredDoctors(response.doctors || []);
            } catch (err) {
                setError(err.message || "Unable to load doctors.");
            } finally {
                setLoading(false);
            }
        };

        loadDoctors();
    }, []);

    useEffect(() => {
        const searchTerm = search.trim().toLowerCase();

        const results = doctors.filter((doctor) => {
            const matchesSearch =
                doctor.full_name.toLowerCase().includes(searchTerm) ||
                doctor.specialty.toLowerCase().includes(searchTerm) ||
                (doctor.qualification || "").toLowerCase().includes(searchTerm);

            const matchesSpecialty =
                specialty === "all" || doctor.specialty === specialty;

            return matchesSearch && matchesSpecialty;
        });

        setFilteredDoctors(results);
    }, [search, specialty, doctors]);

    const specialties = [
        ...new Set(doctors.map((doctor) => doctor.specialty))
    ].sort();

    const formatFee = (fee) =>
        Number(fee).toLocaleString("en-KE", {
            style: "currency",
            currency: "KES",
            maximumFractionDigits: 0
        });

    return (
        <div className="doctors-page">
            <div className="doctors-page-header">
                <div>
                    <span className="page-eyebrow">OUR MEDICAL TEAM</span>
                    <h1>Find a doctor</h1>
                    <p>
                        Browse our available doctors and choose the right
                        specialist for your healthcare needs.
                    </p>
                </div>

                <div className="doctors-header-icon">
                    <Stethoscope size={32} />
                </div>
            </div>

            <div className="doctors-filter-panel">
                <div className="doctors-search">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search by doctor or specialty..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <select
                    value={specialty}
                    onChange={(event) => setSpecialty(event.target.value)}
                >
                    <option value="all">All specialties</option>
                    {specialties.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            {loading && (
                <div className="doctors-message">
                    Loading available doctors...
                </div>
            )}

            {!loading && error && (
                <div className="doctors-message doctors-error">
                    {error}
                </div>
            )}

            {!loading && !error && filteredDoctors.length === 0 && (
                <div className="doctors-empty">
                    <Stethoscope size={38} />
                    <h3>No doctors found</h3>
                    <p>
                        Try another search or check back later for available
                        doctors.
                    </p>
                </div>
            )}

            {!loading && !error && filteredDoctors.length > 0 && (
                <>
                    <div className="doctors-results-heading">
                        <span>
                            {filteredDoctors.length} doctor
                            {filteredDoctors.length !== 1 ? "s" : ""} available
                        </span>
                    </div>

                    <div className="doctors-grid">
                        {filteredDoctors.map((doctor) => (
                            <article
                                className="doctor-card"
                                key={doctor.id}
                            >
                                <div className="doctor-card-top">
                                    <div className="doctor-avatar">
                                        <UserRound size={30} />
                                    </div>

                                    <span className="doctor-availability">
                                        Available
                                    </span>
                                </div>

                                <h3>{doctor.full_name}</h3>

                                <p className="doctor-specialty">
                                    {doctor.specialty}
                                </p>

                                {doctor.qualification && (
                                    <p className="doctor-qualification">
                                        {doctor.qualification}
                                    </p>
                                )}

                                <div className="doctor-card-details">
                                    <div>
                                        <BriefcaseMedical size={17} />
                                        <span>
                                            {doctor.years_experience} years
                                            experience
                                        </span>
                                    </div>

                                    <div className="doctor-fee">
                                        <span>Consultation fee</span>
                                        <strong>
                                            {formatFee(doctor.consultation_fee)}
                                        </strong>
                                    </div>
                                </div>

                                {doctor.bio && (
                                    <p className="doctor-bio">
                                        {doctor.bio}
                                    </p>
                                )}

                                <Link
                                    to="/patient/book-appointment"
                                    state={{ doctor }}
                                    className="doctor-book-button"
                                >
                                    <CalendarPlus size={17} />
                                    Book appointment
                                </Link>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default Doctors;
