import React, { useState } from 'react';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { useNavigate } from 'react-router-dom';
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { API_CONFIG } from '../../common/config';

const QuizAdminLogin = () => {
    const loginToStore = useAdminAuthStore((s) => s.login);

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
        const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate()
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${API_CONFIG.BASE_URL}/api/auth/local`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    identifier,
                    password,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.error?.message || 'Login failed');
            }

            loginToStore(data.user, data.jwt);
            navigate('/quiz/admin')
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form
                onSubmit={handleLogin}
                className="bg-white p-8 rounded-xl shadow-lg w-[360px]"
            >
                <h2 className="text-2xl font-bold mb-6 text-center">
                    Quiz Admin Login
                </h2>

                {error && (
                    <div className="mb-4 text-kelloggs-red text-sm font-semibold">
                        {error}
                    </div>
                )}

                <input
                    type="email"
                    placeholder="Admin Email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full mb-4 px-4 py-3 border rounded-lg focus:outline-none"
                    required
                />

                <div className="sl-group relative">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full mb-6 px-4 py-3 border rounded-lg focus:outline-none"
                        required
                        disabled={loading}
                    />
                    <button
                        type="button"
                        className="absolute right-3 top-[20%] text-gray-400 hover:text-gray-600"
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
                    disabled={loading}
                    className="w-full bg-kelloggs-red text-white py-3 rounded-lg font-bold disabled:opacity-60"
                >
                    {loading ? 'Logging in…' : 'Login'}
                </button>
            </form>
        </div>
    );
};

export default QuizAdminLogin;
