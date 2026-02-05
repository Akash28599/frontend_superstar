import React, { useEffect, useState } from 'react';
import { API_CONFIG } from '../../common/config';
import LoadingSpinner from '../../Components/Common/LoadingSpinner';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { useNavigate } from 'react-router-dom';
import { TfiReload } from "react-icons/tfi";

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
                `http://localhost:1337/api/schools-quiz-registrations` +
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
            <div className="mt-52 text-center text-kelloggs-red font-bold">
                Failed to load registrations
            </div>
        );

    return (
        <div className="max-w-[1200px] mx-auto mt-44 px-6 pb-20">

            <div className="flex justify-end gap-2">
                <button
                    className="px-4 py-2 bg-kelloggs-gold text-black font-bold rounded-md hover:bg-yellow-600 "
                    onClick={() => {
                        fetchRegistrations(page)
                    }}
                >
                    <TfiReload/>
                </button>
                <button
                    className="px-4 py-2 bg-kelloggs-red text-white rounded-md hover:bg-kelloggs-red"
                    onClick={() => {
                        logout();
                        navigate('/admin/login');
                    }}
                >
                    Logout
                </button>
            </div>
            <h1 className="text-3xl font-extrabold mb-8">
                Quiz Registrations
            </h1>

            {data.length === 0 && (
                <div className="text-gray-600 font-semibold">
                    No registrations found
                </div>
            )}

            {data.map((registration) => (
                <div
                    key={registration.id}
                    className="mb-8 border rounded-xl shadow-sm bg-white"
                >
                    <div className="p-5 border-b bg-gray-50 rounded-t-xl">
                        <div className="font-bold text-lg">
                            {registration.name}
                        </div>
                        <div className="text-sm text-gray-600">
                            {registration.email} • {registration.contact_number}
                        </div>
                        <div className="text-sm text-gray-500">
                            {registration.address}
                        </div>
                    </div>
                    {registration.exam_slot && (
                        <div className="mt-2 text-sm text-gray-700">
                            <span className="font-semibold">Exam Date:</span>{' '}
                            {registration.exam_slot.exam_date}
                            <span className="mx-2">•</span>
                            <span className="font-semibold">Time:</span>{' '}
                            {registration.exam_slot.slot_start_time} – {registration.exam_slot.slot_end_time}
                            <span className="mx-2">•</span>
                            <span className="font-semibold">Students:</span>{' '}
                            {registration.exam_slot.students_count}
                        </div>
                    )}

                    <div className="p-5 overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-left text-sm">
                                    <th className="p-3 border">Student Name</th>
                                    <th className="p-3 border">Username</th>
                                    <th className="p-3 border">Disabled</th>
                                    <th className="p-3 border">Disability</th>
                                    <th className="p-3 border">Birth Certificate</th>
                                </tr>
                            </thead>
                            <tbody>
                                {registration.students?.length > 0 ? (

                                    registration.students.map((student) => (
                                        <tr key={student.id} className="text-sm">
                                            <td className="p-3 border font-semibold">
                                                {student.fullname}
                                            </td>
                                            <td className="p-3 border">
                                                {student.username}
                                            </td>
                                            <td className="p-3 border">
                                                {student.is_disabled ? 'Yes' : 'No'}
                                            </td>
                                            <td className="p-3 border">
                                                {student.disability_description || '-'}
                                            </td>
                                            <td className="p-3 border">
                                                {student.birth_certificate?.url ? (
                                                    <a
                                                        href={student.birth_certificate.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-blue-600 underline font-semibold"
                                                    >
                                                        View
                                                    </a>
                                                ) : (
                                                    '-'
                                                )}
                                            </td>
                                        </tr>
                                    ))) : (
                                    <tr>
                                        <td colSpan={5} className="p-4 text-center text-gray-500">
                                            No students linked
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>
                    </div>
                </div>
            ))}

            {/* PAGINATION */}
            {pagination && (
                <div className="flex justify-between items-center mt-10">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-5 py-2 rounded-lg font-bold bg-gray-200 disabled:opacity-40"
                    >
                        Previous
                    </button>

                    <div className="font-semibold text-gray-700">
                        Page {pagination.page} of {pagination.pageCount}
                    </div>

                    <button
                        disabled={page === pagination.pageCount}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-5 py-2 rounded-lg font-bold bg-gray-200 disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default QuizAdminPage;
