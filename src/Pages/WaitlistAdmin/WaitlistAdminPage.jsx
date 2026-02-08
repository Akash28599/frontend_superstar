import React, { useEffect, useState } from 'react';
import { API_CONFIG } from '../../common/config';
import LoadingSpinner from '../../Components/Common/LoadingSpinner';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { useNavigate } from 'react-router-dom';
import { TfiReload } from "react-icons/tfi";
import { FaUsers, FaEnvelope, FaTag, FaSignOutAlt, FaFilter, FaArrowLeft } from "react-icons/fa";

const PAGE_SIZE = 20;

const WaitlistAdminPage = () => {
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState('all'); // all, quiz, club

    const logout = useAdminAuthStore((state) => state.logout);
    const navigate = useNavigate();

    useEffect(() => {
        fetchWaitlist(page, filter);
    }, [page, filter]);

    const fetchWaitlist = async (pageNumber, currentFilter) => {
        setLoading(true);
        setError(false);

        try {
            let url = `${API_CONFIG.BASE_URL}/api/waitlists?sort=createdAt:desc&pagination[page]=${pageNumber}&pagination[pageSize]=${PAGE_SIZE}`;
            
            if (currentFilter !== 'all') {
                url += `&filters[category][$eq]=${currentFilter}`;
            }

            const res = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${API_CONFIG.API_ACCESS_TOKEN}`,
                },
            });

            if (!res.ok) throw new Error("Failed to fetch");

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

    return (
        <div className="max-w-[1200px] mx-auto mt-8 px-6 pb-20 font-kelloggs">
            
            {/* Header */}
            <div className="flex flex-col items-center text-center mb-10 border-b pb-6 gap-6">
                <div>
                  <h1 className="text-5xl font-extrabold text-kelloggs-red tracking-tight flex items-center gap-3 justify-center">
                      <FaUsers /> Waitlist <span className="text-gray-400 font-light">Manager</span>
                  </h1>
                  <p className="text-gray-500 mt-3 text-lg">View users waiting for Quiz and Club registrations</p>
                </div>

                <div className="flex gap-4">
                    <button
                        className="flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-600 font-bold rounded-full hover:bg-blue-100 transition shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                        onClick={() => navigate('/quiz/admin')}
                    >
                        <FaArrowLeft /> Back to Dashboard
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-full hover:bg-gray-200 transition shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                        onClick={() => fetchWaitlist(page, filter)}
                        title="Reload Data"
                    >
                        <TfiReload className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-3 bg-kelloggs-red text-white font-bold rounded-full hover:bg-red-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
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

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-lg w-fit mx-auto">
                {['all', 'quiz', 'club'].map((f) => (
                    <button
                        key={f}
                        onClick={() => { setFilter(f); setPage(1); }}
                        className={`
                            px-6 py-2 rounded-md font-bold text-sm capitalize transition-all
                            ${filter === f ? 'bg-white text-kelloggs-red shadow-sm' : 'text-gray-500 hover:text-gray-700'}
                        `}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="py-20 flex justify-center"><LoadingSpinner /></div>
            ) : error ? (
                 <div className="text-center py-20 bg-red-50 rounded-3xl border border-red-100 text-red-600 font-bold">
                    Failed to load data. Please try again.
                </div>
            ) : data.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <div className="text-gray-400 text-4xl mb-4"><FaUsers className="mx-auto"/></div>
                    <div className="text-gray-600 font-bold text-lg">No waitlist entries found for "{filter}"</div>
                </div>
            ) : (
                <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                            <tr>
                                <th className="p-5 border-b">Category</th>
                                <th className="p-5 border-b">Name</th>
                                <th className="p-5 border-b">Email</th>
                                <th className="p-5 border-b">Joined Date (Local)</th>
                                <th className="p-5 border-b text-center">Notified</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {data.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-5">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase
                                            ${item.category === 'quiz' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}
                                        `}>
                                            <FaTag size={10} /> {item.category}
                                        </span>
                                    </td>
                                    <td className="p-5 font-bold text-gray-900">{item.name}</td>
                                    <td className="p-5 text-gray-600 font-mono text-sm">
                                        <div className="flex items-center gap-2">
                                            <FaEnvelope className="text-gray-300"/> {item.email}
                                        </div>
                                    </td>
                                    <td className="p-5 text-gray-500 text-sm">
                                        {new Date(item.createdAt).toLocaleDateString()} <span className="text-gray-300 mx-1">|</span> {new Date(item.createdAt).toLocaleTimeString()}
                                    </td>
                                    <td className="p-5 text-center">
                                        {item.is_notified ? (
                                            <span className="text-green-600 font-bold text-xs bg-green-50 px-2 py-1 rounded">YES</span>
                                        ) : (
                                            <span className="text-gray-400 text-xs">No</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination ... */}
            {pagination && pagination.pageCount > 1 && (
                <div className="flex justify-center items-center mt-8 gap-4">
                     <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-4 py-2 rounded-lg font-bold bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Prev
                    </button>
                    <span className="text-sm font-semibold text-gray-600">Page {pagination.page} of {pagination.pageCount}</span>
                    <button
                        disabled={page === pagination.pageCount}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-4 py-2 rounded-lg font-bold bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default WaitlistAdminPage;
