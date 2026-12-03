import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, User, Mail, Phone, LockKeyhole } from "lucide-react";
import api from "../../services/api";

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        password: "",
        date_of_birth: "",
        gender: "",
        address: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api("/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    ...formData,
                    phone: formData.phone || null,
                    date_of_birth: formData.date_of_birth || null,
                    gender: formData.gender || null,
                    address: formData.address || null
                })
            });

            setSuccess(response.message || "Account created successfully.");

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (err) {
            setError(err.message || "Unable to create your account.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-brand-panel">
                <div className="auth-brand">
                    <div className="brand-icon">
                        <Activity size={25} />
                    </div>
                    <span>Zuri Healthcare</span>
                </div>

                <div className="auth-brand-content">
                    <span className="auth-eyebrow">
                        JOIN ZURI HEALTHCARE
                    </span>

                    <h1>
                        Your healthcare
                        <span> starts here.</span>
                    </h1>

                    <p>
                        Create your patient account to connect with
                        healthcare professionals and manage your
                        appointments conveniently.
                    </p>
                </div>

                <div className="auth-brand-footer">
                    <span>Trusted care. Better experiences.</span>
                    <span>© {new Date().getFullYear()} Zuri Healthcare</span>
                </div>
            </div>

            <div className="auth-form-panel register-panel">
                <div className="auth-form-container">
                    <div className="auth-mobile-brand">
                        <div className="brand-icon">
                            <Activity size={23} />
                        </div>
                        <span>Zuri Healthcare</span>
                    </div>

                    <div className="auth-heading">
                        <span className="auth-eyebrow">
                            PATIENT REGISTRATION
                        </span>
                        <h2>Create your account</h2>
                        <p>Fill in your details to get started.</p>
                    </div>

                    {error && (
                        <div className="auth-error">{error}</div>
                    )}

                    {success && (
                        <div className="auth-success">{success}</div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="full_name">Full name</label>
                            <div className="input-wrapper">
                                <User size={18} />
                                <input
                                    id="full_name"
                                    name="full_name"
                                    placeholder="Your full name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email address</label>
                            <div className="input-wrapper">
                                <Mail size={18} />
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="phone">Phone number</label>
                            <div className="input-wrapper">
                                <Phone size={18} />
                                <input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    placeholder="Your phone number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="date_of_birth">Date of birth</label>
                                <input
                                    className="plain-input"
                                    id="date_of_birth"
                                    type="date"
                                    name="date_of_birth"
                                    value={formData.date_of_birth}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="gender">Gender</label>
                                <select
                                    className="plain-input"
                                    id="gender"
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                >
                                    <option value="">Select</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                    <option value="prefer_not_to_say">
                                        Prefer not to say
                                    </option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="address">Address</label>
                            <input
                                className="plain-input"
                                id="address"
                                name="address"
                                placeholder="Your residential address"
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="input-wrapper">
                                <LockKeyhole size={18} />
                                <input
                                    id="password"
                                    type="password"
                                    name="password"
                                    placeholder="Create a password"
                                    minLength={8}
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <small className="field-hint">
                                Use at least 8 characters.
                            </small>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <div className="auth-bottom-text">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;