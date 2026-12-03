import "../../styles/auth.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await login(
                formData.email,
                formData.password
            );

            if (user.role === "admin") {
                navigate("/admin/dashboard");
            } else if (user.role === "doctor") {
                navigate("/doctor/dashboard");
            } else {
                navigate("/patient/dashboard");
            }

        } catch (err) {
            setError(err.message || "Unable to log in. Please try again.");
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
                        YOUR HEALTH, OUR PRIORITY
                    </span>

                    <h1>
                        Healthcare made
                        <span> simpler.</span>
                    </h1>

                    <p>
                        Manage appointments, connect with healthcare
                        professionals and access your healthcare
                        services in one convenient place.
                    </p>
                </div>

                <div className="auth-brand-footer">
                    <span>Trusted care. Better experiences.</span>
                    <span>© {new Date().getFullYear()} Zuri Healthcare</span>
                </div>
            </div>

            <div className="auth-form-panel">
                <div className="auth-form-container">
                    <div className="auth-mobile-brand">
                        <div className="brand-icon">
                            <Activity size={23} />
                        </div>
                        <span>Zuri Healthcare</span>
                    </div>

                    <div className="auth-heading">
                        <span className="auth-eyebrow">
                            WELCOME BACK
                        </span>
                        <h2>Sign in to your account</h2>
                        <p>
                            Enter your details below to access your account.
                        </p>
                    </div>

                    {error && (
                        <div className="auth-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Email address</label>

                            <div className="input-wrapper">
                                <Mail size={18} />
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>

                            <div className="input-wrapper">
                                <LockKeyhole size={18} />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <div className="auth-bottom-text">
                        Don't have an account?{" "}
                        <Link to="/register">Create an account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;