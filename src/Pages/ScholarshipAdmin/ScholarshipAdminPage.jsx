import React, { useEffect, useState } from 'react';
import { API_CONFIG } from '../../common/config';
import LoadingSpinner from '../../Components/Common/LoadingSpinner';
import { useAdminAuthStore } from '../../store/useAdminAuthStore';
import { useNavigate } from 'react-router-dom';
import { TfiReload } from "react-icons/tfi";
import { FaGraduationCap, FaEnvelope, FaPhone, FaSchool, FaSignOutAlt, FaExclamationTriangle, FaDownload, FaUser, FaImage, FaMapMarkerAlt } from "react-icons/fa";

const PAGE_SIZE = 10;

const ScholarshipAdminPage = () => {
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);

    const logout = useAdminAuthStore((state) => state.logout);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSubmissions(page);
    }, [page]);

    const fetchSubmissions = async (pageNumber) => {
        setLoading(true);
        setError(false);
        try {
            // Updated Endpoint: /api/scholarship-submissions
            const res = await fetch(
                `${API_CONFIG.BASE_URL}/api/scholarship-submissions` +
                `?populate=pack_image` + 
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

    if (loading && data.length === 0) return <LoadingSpinner />;

    return (
        <div className="max-w-[1200px] mx-auto mt-8 px-6 pb-20 font-kelloggs">
            
            <div className="flex flex-col items-center text-center mb-8 border-b pb-6 gap-6">
                <div>
                  <h1 className="text-5xl font-extrabold text-kelloggs-red tracking-tight">
                      Scholarship Admin
                  </h1>
                  <p className="text-gray-500 mt-3 text-lg">View submitted scholarship applications</p>
                </div>

                <div className="flex gap-4">
                     <button
                        className="flex items-center gap-2 px-6 py-3 btn-hover-effect font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        onClick={() => navigate('/quiz/admin')}
                    >
                         Quiz Admin
                    </button>
                    <button
                        className="flex items-center gap-2 px-6 py-3 btn-hover-effect font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        onClick={() => {
                            logout();
                            navigate('/quiz/admin/auth');
                        }}
                    >
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            </div>

            <div className="flex justify-end mb-6">
                <button
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition"
                    onClick={() => fetchSubmissions(page)}
                >
                    <TfiReload className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {error ? (
                 <div className="text-center py-20 bg-red-50 rounded-3xl border border-red-200">
                    <div className="text-red-500 text-6xl mb-4"><FaExclamationTriangle className="mx-auto"/></div>
                    <div className="text-red-700 font-bold text-xl">Failed to load data</div>
                    <button onClick={() => fetchSubmissions(page)} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full">Retry</button>
                </div>
            ) : data.length === 0 && !loading ? (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                    <div className="text-gray-400 text-6xl mb-4"><FaGraduationCap className="mx-auto"/></div>
                    <div className="text-gray-600 font-bold text-xl">No applications found yet.</div>
                </div>
            ) : (
                <div className="grid gap-6">
                    {data.map((item) => {
                        const app = item.attributes || item; // Handle both structure types just in case
                        return (
                            <div key={item.id} className="border border-gray-200 rounded-2xl shadow-sm bg-white overflow-hidden hover:shadow-md transition p-6">
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="p-2 bg-red-50 rounded-lg shadow-sm text-kelloggs-red">
                                                <FaUser size={18} />
                                            </span>
                                            <h2 className="font-bold text-2xl text-gray-900">
                                                {app.full_name}
                                            </h2>
                                            <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500 font-bold">Age: {app.age}</span>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-600 ml-1">
                                            <p className="flex items-center gap-2"><FaEnvelope className="text-gray-400"/> {app.email}</p>
                                            <p className="flex items-center gap-2"><FaPhone className="text-gray-400"/> {app.contact_number}</p>
                                            <p className="flex items-center gap-2"><FaSchool className="text-gray-400"/> {app.school_name}</p>
                                            <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-gray-400"/> {app.city}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col gap-2 justify-center min-w-[200px]">
                                        <div className="text-xs text-gray-400 text-right">Submitted: {new Date(app.createdAt).toLocaleDateString()}</div>
                                        
                                        {/* Display Image Thumbnail if available */}
                                        {app.pack_image?.data?.attributes?.url && (
                                            <div className="flex justify-end">
                                              <a 
                                                  href={app.pack_image.data.attributes.url.startsWith('/') ? `${API_CONFIG.BASE_URL}${app.pack_image.data.attributes.url}` : app.pack_image.data.attributes.url}
                                                  target="_blank" 
                                                  rel="noreferrer"
                                                  className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 font-bold text-sm rounded-lg hover:bg-green-100 text-center transition border border-green-200"
                                              >
                                                  <FaImage /> View Pack Image
                                              </a>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {app.essay && (
                                    <div className="mt-4 p-4 bg-gray-50 rounded-xl text-sm text-gray-700 italic border border-gray-100">
                                        <span className="font-bold text-gray-400 not-italic block mb-1 text-xs uppercase tracking-wider">Essay Submission</span>
                                        "{app.essay}"
                                    </div>
                                )}
                            </div>
                        );
                    })}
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
        </div>
    );
};

export default ScholarshipAdminPage;
