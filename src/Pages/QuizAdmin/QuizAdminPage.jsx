import React, { useEffect, useState } from 'react';
import { API_CONFIG } from '../../common/config';
import LoadingSpinner from '../../Components/Common/LoadingSpinner';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { useNavigate } from 'react-router-dom';
import { TfiReload } from "react-icons/tfi";
import { FaSchool, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt, FaClock, FaUserGraduate, FaFilePdf, FaSignOutAlt } from "react-icons/fa";

const PAGE_SIZE = 10;

const QuizAdminPage = () => {
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);
    const logout = useAdminAuthStore((state) => state.logout);
    const navigate = useNavigate()
    useEffect(() => {
        fetchRegistrations(page);
    }, [page]);

    const fetchRegistrations = async (pageNumber) => {
        setLoading(true);
        setError(false);

        try {
            const res = await fetch(
                `${API_CONFIG.BASE_URL}/api/schools-quiz-registrations` +
                `?populate[students][populate]=*` +
                `&populate[exam_slot][populate]=*` +
                `&pagination[page]=${pageNumber}` +
                `&pagination[pageSize]=${PAGE_SIZE}`,
                {
                    headers: {
                        Authorization: `Bearer ${API_CONFIG.API_ACCESS_TOKEN}`,
                    },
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

    if (loading) return <LoadingSpinner />;
    if (error)
        return (
            <div className="mt-52 text-center text-kelloggs-red font-bold text-xl">
                Failed to load registrations.
                <button 
                  onClick={() => fetchRegistrations(page)}
                  className="block mx-auto mt-4 px-6 py-2 bg-kelloggs-red text-white rounded-full hover:bg-red-700 transition"
                >
                  Try Again
                </button>
            </div>
        );

    return (
        <div className="max-w-[1200px] mx-auto mt-32 px-6 pb-20 font-sans">
            
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 border-b pb-6">
                <div>
                  <h1 className="text-4xl font-extrabold text-kelloggs-red tracking-tight">
                      Quiz Registrations
                  </h1>
                  <p className="text-gray-500 mt-2">Manage school registrations and student details</p>
                </div>

                <div className="flex gap-3 mt-4 md:mt-0">
                    <button
                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-md focus:ring-2 focus:ring-blue-300"
                        onClick={() => navigate('/quiz/admin/waitlist')}
                    >
                         Waitlist
                    </button>
                    <button
                        className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition focus:ring-2 focus:ring-gray-300"
                        onClick={() => fetchRegistrations(page)}
                        title="Reload Data"
                    >
                        <TfiReload className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>
                    <button
                        className="flex items-center gap-2 px-5 py-2.5 bg-kelloggs-red text-white font-bold rounded-xl hover:bg-red-700 transition shadow-md focus:ring-2 focus:ring-red-300"
                        onClick={() => {
                            logout();
                            navigate('/admin/login');
                        }}
                    >
                        <FaSignOutAlt />
                        Logout
                    </button>
                </div>
            </div>

            {data.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <div className="text-gray-400 text-6xl mb-4"><FaSchool className="mx-auto"/></div>
                    <div className="text-gray-600 font-bold text-xl">No registrations found</div>
                </div>
            )}

            <div className="space-y-8">
            {data.map((registration) => (
                <div
                    key={registration.id}
                    className="border border-gray-200 rounded-2xl shadow-sm bg-white overflow-hidden hover:shadow-md transition-shadow duration-300"
                >
                    {/* Header Section */}
                    <div className="p-6 bg-gradient-to-r from-red-50 to-white border-l-8 border-kelloggs-red flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="p-2 bg-white rounded-lg shadow-sm text-kelloggs-red">
                                    <FaSchool size={20} />
                                </span>
                                <h2 className="font-bold text-2xl text-gray-900">
                                    {registration.name}
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 mt-4 text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                    <FaEnvelope className="text-gray-400" />
                                    {registration.email}
                                </div>
                                <div className="flex items-center gap-2">
                                    <FaPhone className="text-gray-400" />
                                    {registration.contact_number}
                                </div>
                                <div className="flex items-center gap-2 col-span-1 md:col-span-2">
                                    <FaMapMarkerAlt className="text-gray-400" />
                                    {registration.address}
                                </div>
                            </div>
                        </div>

                        {/* Exam Slot Ticket */}
                        {registration.exam_slot ? (
                            <div className="bg-white border rounded-xl p-4 min-w-[300px] shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-kelloggs-gold opacity-10 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Exam Slot Details</h3>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 text-gray-800">
                                        <FaCalendarAlt className="text-kelloggs-red" />
                                        <span className="font-bold">{registration.exam_slot.exam_date}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-800">
                                        <FaClock className="text-kelloggs-gold" />
                                        <span>{registration.exam_slot.slot_start_time} – {registration.exam_slot.slot_end_time}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-800 border-t pt-2 mt-2">
                                        <FaUserGraduate className="text-blue-500" />
                                        <span className="text-sm font-medium">Registered Students: <span className="font-bold text-lg">{registration.exam_slot.students_count}</span></span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                             <div className="bg-gray-50 border border-dashed rounded-xl p-6 flex flex-col justify-center items-center text-gray-400 min-w-[200px]">
                                <FaCalendarAlt size={24} className="mb-2 opacity-50"/>
                                <span className="text-sm font-medium">No Slot Selected</span>
                             </div>
                        )}
                    </div>

                    {/* Students Table */}
                    <div className="p-6">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <span className="w-1 h-6 bg-kelloggs-gold rounded-full block"></span>
                            Registered Students
                        </h3>
                        <div className="overflow-x-auto rounded-xl border border-gray-200">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-kelloggs-red text-white text-sm uppercase tracking-wider">
                                        <th className="p-4 font-bold border-b border-red-700">Student Name</th>
                                        <th className="p-4 font-bold border-b border-red-700">Username</th>
                                        <th className="p-4 font-bold border-b border-red-700 text-center">Disabled</th>
                                        <th className="p-4 font-bold border-b border-red-700">Disability Details</th>
                                        <th className="p-4 font-bold border-b border-red-700 text-center">Document</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {registration.students?.length > 0 ? (
                                        registration.students.map((student, idx) => (
                                            <tr key={student.id} className="hover:bg-red-50/50 transition-colors text-sm text-gray-700">
                                                <td className="p-4 font-bold text-gray-900">
                                                    {student.fullname}
                                                </td>
                                                <td className="p-4 font-mono text-gray-600 bg-gray-50/50">
                                                    {student.username}
                                                </td>
                                                <td className="p-4 text-center">
                                                    {student.is_disabled ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                                                            Yes
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                                                            No
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    {student.disability_description ? (
                                                        <span className="text-gray-900">{student.disability_description}</span>
                                                    ) : (
                                                        <span className="text-gray-400 italic">-</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-center">
                                                    {student.birth_certificate?.url ? (
                                                        <a
                                                            href={student.birth_certificate.url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 text-kelloggs-red hover:text-red-700 font-bold hover:underline"
                                                        >
                                                            <FaFilePdf /> View
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-300">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-gray-500 italic bg-gray-50">
                                                No students linked to this registration yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ))}
            </div>

            {/* PAGINATION */}
            {pagination && pagination.pageCount > 1 && (
                <div className="flex justify-center items-center mt-12 gap-4">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-6 py-2.5 rounded-xl font-bold bg-white border border-gray-300 shadow-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                        Previous
                    </button>

                    <span className="font-semibold text-gray-600 bg-gray-100 px-4 py-2 rounded-lg">
                        Page {pagination.page} of {pagination.pageCount}
                    </span>

                    <button
                        disabled={page === pagination.pageCount}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-6 py-2.5 rounded-xl font-bold bg-kelloggs-gold text-black shadow-md hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default QuizAdminPage;
