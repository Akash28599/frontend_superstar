import React, { useEffect, useState } from 'react';
import { API_CONFIG } from '../../common/config';
import LoadingSpinner from '../../Components/Common/LoadingSpinner';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { useNavigate } from 'react-router-dom';
import { TfiReload } from "react-icons/tfi";
import { FaSchool, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaUserGraduate, FaFilePdf, FaSignOutAlt, FaCheckCircle, FaExclamationTriangle, FaStar } from "react-icons/fa";
import ExamResultModal from './ExamResultModal';

const PAGE_SIZE = 10;

const QuizAdminPage = () => {
    const [activeTab, setActiveTab] = useState('registrations'); // registrations | results
    const [data, setData] = useState([]); // Stores registrations or results
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);
    const [selectedResult, setSelectedResult] = useState(null); // For modal

    const logout = useAdminAuthStore((state) => state.logout);
    const navigate = useNavigate();

    useEffect(() => {
        if (activeTab === 'registrations') {
            fetchRegistrations(page);
        } else {
            fetchResults(page);
        }
    }, [page, activeTab]);

    const fetchRegistrations = async (pageNumber) => {
        setLoading(true);
        setError(false);
        try {
            const res = await fetch(
                `${API_CONFIG.BASE_URL}/api/schools-quiz-registrations` +
                `?populate[students][populate]=*` +
                `&populate[exam_slot][populate]=*` +
                `&pagination[page]=${pageNumber}` +
                `&pagination[pageSize]=${PAGE_SIZE}` +
                `&sort=createdAt:desc`,
                {
                    headers: { Authorization: `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
                }
            );
            const json = await res.json();
            setData(json.data || []);
            setPagination(json.meta.pagination);
        } catch (err) {
            console.error(err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    const fetchResults = async (pageNumber) => {
        setLoading(true);
        setError(false);
        try {
            // Fetch exam results with student info
            // Note: We need to populate deeper relation: exam_result -> student -> school?
            // Since School <-> Student is a many-to-many via intermediate table, population is tricky.
            // For now, let's get student details.
            const res = await fetch(
                `${API_CONFIG.BASE_URL}/api/exam-results` +
                `?populate[student][populate]=*` + 
                `&pagination[page]=${pageNumber}` +
                `&pagination[pageSize]=${PAGE_SIZE}` +
                `&sort=createdAt:desc`,
                {
                    headers: { Authorization: `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
                }
            );
            const json = await res.json();
            setData(json.data || []);
            setPagination(json.meta.pagination);
        } catch (err) {
            console.error(err);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setPage(1); // Reset to page 1
        setData([]); // Clear data while loading
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '-';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    if (loading && data.length === 0) return <LoadingSpinner />;

    return (
        <div className="max-w-[1200px] mx-auto mt-8 px-6 pb-20 font-kelloggs">
            
            <div className="flex flex-col items-center text-center mb-8 border-b pb-6 gap-6">
                <div>
                  <h1 className="text-5xl font-extrabold text-kelloggs-red tracking-tight">
                      Quiz Admin Portal
                  </h1>
                  <p className="text-gray-500 mt-3 text-lg">Manage registrations & view exam performance</p>
                </div>

                <div className="flex gap-4">
                     <button
                        className="flex items-center gap-2 px-6 py-3 btn-hover-effect font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        onClick={() => navigate('/quiz/admin/waitlist')}
                    >
                         Waitlist Page
                    </button>
                     <button
                        className="flex items-center gap-2 px-6 py-3 btn-hover-effect font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        onClick={() => navigate('/scholarship/admin')}
                    >
                         Scholarship Admin
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-3 btn-hover-effect font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        onClick={() => {
                            logout();
                            navigate('/admin/login');
                        }}
                    >
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            </div>

            {/* TABS */}
            <div className="flex gap-4 mb-8">
                <button
                    onClick={() => handleTabChange('registrations')}
                    className={`px-6 py-3 rounded-xl font-bold transition ${
                        activeTab === 'registrations' 
                        ? 'bg-kelloggs-red text-white shadow-lg transform scale-105' 
                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                    }`}
                >
                    <FaSchool className="inline mr-2 mb-1" /> School Registrations
                </button>
                <button
                    onClick={() => handleTabChange('results')}
                    className={`px-6 py-3 rounded-xl font-bold transition ${
                        activeTab === 'results' 
                        ? 'bg-kelloggs-gold text-white shadow-lg transform scale-105' 
                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                    }`}
                >
                    <FaUserGraduate className="inline mr-2 mb-1" /> Exam Results
                </button>
                <button
                    className="ml-auto flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition"
                    onClick={() => activeTab === 'registrations' ? fetchRegistrations(page) : fetchResults(page)}
                >
                    <TfiReload className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {/* ACTIVE TAB CONTENT */}
            {error ? (
                 <div className="text-center py-20 bg-red-50 rounded-3xl border border-red-200">
                    <div className="text-red-500 text-6xl mb-4"><FaExclamationTriangle className="mx-auto"/></div>
                    <div className="text-red-700 font-bold text-xl">Failed to load data</div>
                    <button onClick={() => activeTab === 'registrations' ? fetchRegistrations(page) : fetchResults(page)} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full">Retry</button>
                </div>
            ) : data.length === 0 && !loading ? (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <div className="text-gray-400 text-6xl mb-4">{activeTab === 'registrations' ? <FaSchool className="mx-auto"/> : <FaUserGraduate className="mx-auto"/>}</div>
                    <div className="text-gray-600 font-bold text-xl">No {activeTab} found yet.</div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* REGISTRATIONS VIEW */}
                    {activeTab === 'registrations' && data.map((registration) => (
                        <div key={registration.id} className="border border-gray-200 rounded-2xl shadow-sm bg-white overflow-hidden hover:shadow-md transition">
                             {/* Header Section */}
                            <div className="p-6 bg-gradient-to-r from-red-50 to-white border-l-8 border-kelloggs-red flex flex-col md:flex-row justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="p-2 bg-white rounded-lg shadow-sm text-kelloggs-red">
                                            <FaSchool size={20} />
                                        </span>
                                        <h2 className="font-bold text-2xl text-gray-900"><span className="text-lg font-normal text-gray-500 mr-2">School Name:</span>{registration.name}</h2>
                                    </div>
                                    <div className="text-sm text-gray-600 space-y-1 ml-11">
                                        <p><FaEnvelope className="inline mr-2 text-gray-400"/> {registration.email}</p>
                                        <p><FaPhone className="inline mr-2 text-gray-400"/> {registration.contact_number}</p>
                                    </div>
                                </div>

                                {/* Exam Slot */}
                                {registration.exam_slot ? (
                                    <div className="bg-white border rounded-xl p-4 min-w-[280px] shadow-sm">
                                        <div className="flex items-center gap-2 mb-2 text-kelloggs-red font-bold text-sm uppercase"><FaCalendarAlt/> Exam Details</div>
                                        <div className="font-bold text-gray-800 flex items-center gap-2 mb-1"><FaCalendarAlt className="text-kelloggs-red"/> {registration.exam_slot.exam_date}</div>
                                        <div className="text-sm text-gray-600 flex items-center gap-2"><FaClock className="text-kelloggs-red"/> {registration.exam_slot.slot_start_time} - {registration.exam_slot.slot_end_time}</div>
                                        <div className="text-xs text-gray-400 mt-2">Registered: {registration.exam_slot.students_count} students</div>
                                    </div>
                                ) : (
                                     <div className="px-6 py-4 bg-gray-50 text-gray-400 rounded-xl border border-dashed flex items-center justify-center text-sm font-bold">No Slot Selected</div>
                                )}
                            </div>

                            {/* Students Table */}
                            <div className="p-6 border-t border-gray-100">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><FaUserGraduate className="text-kelloggs-gold"/> Students</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="bg-gray-50 text-gray-600 uppercase text-xs">
                                                <th className="p-3 rounded-l-lg">Name</th>
                                                <th className="p-3">Username</th>
                                                <th className="p-3">Disability</th>
                                                <th className="p-3 rounded-r-lg text-right">Document</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {registration.students?.map(student => (
                                                <tr key={student.id} className="hover:bg-gray-50">
                                                    <td className="p-3 font-bold text-gray-800">{student.fullname}</td>
                                                    <td className="p-3 font-mono text-gray-500">{student.username}</td>
                                                    <td className="p-3 text-gray-600">{student.is_disabled ? <span className="text-red-500 font-bold">Yes</span> : 'No'}</td>
                                                    <td className="p-3 text-right">
                                                        {student.birth_certificate?.url && (
                                                            <a href={student.birth_certificate.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-bold text-xs flex items-center justify-end gap-1">
                                                                <FaFilePdf/> View
                                                            </a>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* EXAM RESULTS VIEW */}
                    {activeTab === 'results' && (
                        <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
                             <table className="w-full text-left">
                                <thead className="bg-kelloggs-gold text-white text-sm uppercase tracking-wider">
                                    <tr>
                                        <th className="p-5 font-bold">Student Name</th>
                                        <th className="p-5 font-bold">Status</th>
                                        <th className="p-5 font-bold">Score</th>
                                        <th className="p-5 font-bold">Duration</th>
                                        <th className="p-5 font-bold">Submitted At (Local)</th>
                                        <th className="p-5 font-bold text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {data.map((result) => {
                                        const student = result.student || { fullname: 'Unknown Student' };
                                        const statusColor = 
                                            result.status === 'completed' ? 'bg-green-100 text-green-700' :
                                            result.status === 'disqualified' ? 'bg-red-100 text-red-700' :
                                            'bg-yellow-100 text-yellow-700';

                                        return (
                                            <tr key={result.id} className="hover:bg-yellow-50/30 transition-colors group">
                                                <td className="p-5 font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                    {student.fullname}
                                                    <div className="text-xs text-gray-400 font-normal mt-1">{student.username}</div>
                                                </td>
                                                <td className="p-5">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusColor}`}>
                                                        {result.status}
                                                    </span>
                                                </td>
                                                <td className="p-5 font-mono font-bold text-lg text-gray-700">
                                                    {result.score}
                                                </td>
                                                <td className="p-5 text-gray-600 text-sm">
                                                    {formatDuration(result.duration_seconds)}
                                                </td>
                                                <td className="p-5 text-sm text-gray-500">
                                                    {result.completion_time ? new Date(result.completion_time).toLocaleString() : '-'}
                                                </td>
                                                <td className="p-5 text-center">
                                                    <button
                                                        onClick={() => setSelectedResult(result)}
                                                        className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold rounded-lg text-xs transition border border-blue-200"
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* PAGINATION */}
            {pagination && pagination.pageCount > 1 && (
                <div className="flex justify-center items-center mt-12 gap-4">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-4 py-2 rounded-lg font-bold bg-white border hover:bg-gray-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="font-semibold text-gray-600">
                        Page {pagination.page} of {pagination.pageCount}
                    </span>
                    <button
                        disabled={page === pagination.pageCount}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-4 py-2 rounded-lg font-bold bg-white border hover:bg-gray-50 disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* EXAM RESULT MODAL */}
            {selectedResult && (
                <ExamResultModal 
                    result={selectedResult} 
                    studentName={selectedResult.student?.fullname || 'Unknown Student'}
                    onClose={() => setSelectedResult(null)} 
                />
            )}
        </div>
    );
};

export default QuizAdminPage;
