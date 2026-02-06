import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStudentAuthStore } from "../../store/useStudentAuthStore"; // adjust path
import './StudentLogin.css';
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { API_CONFIG } from "../../common/config";

export const StudentLogin = ({ onClose }) => {
    const [loginForm, setLoginForm] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const loginToStore = useStudentAuthStore((s) => s.login);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch(`${API_CONFIG.BASE_URL}/api/student-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginForm),
            });

            const data = await res.json();
            console.log(data);

            if (!data.success) {
                setError(data.message);
                return;
            }

            // Save to Zustand store (jwt might be undefined for now)
            loginToStore(data.student || loginForm, data.jwt || null);

            navigate('/instructions');

        } catch (err) {
            console.error('Login error:', err);
            setError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sl-overlay">
            <div className="sl-container">
                <button onClick={onClose} className="sl-close">×</button>
                <div className="sl-icon">🔑</div>
                <h2 className="sl-title">Student Login</h2>
                <p className="sl-desc">Enter your details to start the quiz!</p>

                <form onSubmit={handleLoginSubmit} className="sl-form">
                    {error && (
                        <div style={{
                            backgroundColor: '#fee',
                            border: '1px solid #fcc',
                            borderRadius: '8px',
                            padding: '12px',
                            marginBottom: '15px',
                            color: '#c00',
                            fontSize: '14px',
                            textAlign: 'center'
                        }}>
                            {error}
                        </div>
                    )}

                    <div className="sl-group">
                        <label className="sl-label">Username</label>
                        <input
                            type="text"
                            placeholder="Your username"
                            className="sl-input"
                            required
                            value={loginForm.username}
                            onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                            disabled={loading}
                        />
                    </div>

                    <div className="sl-group relative">
                        <label className="sl-label">Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            className="sl-input pr-10"
                            required
                            value={loginForm.password}
                            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                            disabled={loading}
                        />
                        <button
                            type="button"
                            className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? (
                                <IoEyeOffOutline className="w-5 h-5" />
                            ) : (
                                <IoEyeOutline className="w-5 h-5" />
                            )}
                        </button>
                    </div>

                    <button
                        type="submit"
                        className="sl-btn btn-hover-effect"
                        disabled={loading}
                        style={{ opacity: loading ? 0.7 : 1 }}
                    >
                        {loading ? 'Logging in...' : 'Login & Start Exam'}
                    </button>
                </form>

                <p className="text-center text-gray-600 text-xs mt-4">
                    Login credentials were sent to your school email
                </p>
            </div>
        </div>
    );
};
