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
            // Step 1: Validate credentials
            const authRes = await fetch('http://localhost:1337/api/student-quiz-registrations/validate-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: loginForm.username,
                    password: loginForm.password
                })
            });

            const authData = await authRes.json();

            if (!authRes.ok || !authData.valid) {
                setError(authData.message || 'Invalid username or password');
                setLoading(false);
                return;
            }

            // Step 2: Get student's school with exam slot
            const studentRes = await fetch(
                `http://localhost:1337/api/student-quiz-registrations?filters[username][$eq]=${loginForm.username}&populate=*`
            );

            const studentData = await studentRes.json();
            const student = studentData.data[0];
            console.log('stuend', student)
            // Step 3: Fetch school with exam slot
            let school = null;
            let examSlot = null;

            if (student) {
                const schoolRes = await fetch(
                    `http://localhost:1337/api/schools-quiz-registrations?populate=exam_slot&filters[students][documentId][$eq]=${student.documentId}`
                );
                const schoolData = await schoolRes.json();
                school = schoolData.data[0]; // get first school object
                examSlot = school?.exam_slot;
                console.log('data', schoolData, 'school', school, 'slot', examSlot);
            }

            if (!school || !examSlot) {
                setError('No exam slot found for your school. Please contact support.');
                setLoading(false);
                return;
            }

            // Step 4: Validate exam slot timing
            const now = new Date();
            const examDate = new Date(examSlot.exam_date);

            // Combine date with start and end times
            const [startHour, startMin] = examSlot.slot_start_time.split(':').map(Number);
            const [endHour, endMin] = examSlot.slot_end_time.split(':').map(Number);

            const slotStart = new Date(examDate);
            slotStart.setHours(startHour, startMin, 0, 0);

            const slotEnd = new Date(examDate);
            slotEnd.setHours(endHour, endMin, 0, 0);

            // Check if current time is within the slot
            if (now < slotStart) {
                const startTime = slotStart.toLocaleString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                setError(`Your exam hasn't started yet. It begins on ${startTime}`);
                setLoading(false);
                return;
            }

            if (now > slotEnd) {
                setError('Your exam slot has ended. Please contact your school administrator.');
                setLoading(false);
                return;
            }

            // Step 5: Login successful - store data and navigate
            const studentInfo = {
                id: authData.studentId,
                documentId: authData.documentId,
                fullname: authData.fullname,
                username: authData.username,
                isDisabled: authData.isDisabled,
                disabilityDescription: authData.disabilityDescription,
                schoolName: school.name,
                examSlot: {
                    date: examSlot.exam_date,
                    startTime: examSlot.slot_start_time,
                    endTime: examSlot.slot_end_time
                }
            };

            // Store in sessionStorage
            sessionStorage.setItem('studentAuth', JSON.stringify(studentInfo));
            sessionStorage.setItem('loginTime', new Date().toISOString());

            console.log('Login successful:', studentInfo);

            // Navigate to instructions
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