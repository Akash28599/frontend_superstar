import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './StudentLogin.css';

export const StudentLogin = ({ onClose }) => {
    const [loginForm, setLoginForm] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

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
            const res = await fetch('http://localhost:1337/api/student-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginForm),
            });

            const data = await res.json();
            console.log(data)
            if (!data.success) {
                setError(data.message);
                return;
            }

            sessionStorage.setItem('studentAuth', JSON.stringify(data));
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

                    <div className="sl-group">
                        <label className="sl-label">Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="sl-input"
                            required
                            value={loginForm.password}
                            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                            disabled={loading}
                        />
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

                <p style={{
                    fontSize: '12px',
                    color: '#666',
                    marginTop: '15px',
                    textAlign: 'center'
                }}>
                    Login credentials were sent to your school email
                </p>
            </div>
        </div>
    );
};