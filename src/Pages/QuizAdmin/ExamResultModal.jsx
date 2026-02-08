import React from 'react';
import { FaTimes, FaExclamationTriangle, FaCheckCircle, FaClock, FaStar } from 'react-icons/fa';

const ExamResultModal = ({ result, onClose, studentName }) => {
    if (!result) return null;

    const formatTime = (isoString) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleString('en-NG', {
            dateStyle: 'medium',
            timeStyle: 'medium'
        });
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '-';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    // Parse warnings if JSON string
    let warnings = [];
    let warningsCount = 0;
    try {
        const parsed = typeof result.warnings === 'string' ? JSON.parse(result.warnings) : (result.warnings || []);
        if (Array.isArray(parsed)) {
            warnings = parsed;
            warningsCount = parsed.length;
        } else if (parsed && typeof parsed === 'object') {
            warnings = parsed.logs || [];
            warningsCount = parsed.count || warnings.length || 0;
        }
    } catch (e) {
        warnings = [];
    }

    // Parse answers
    let answers = [];
    try {
        const parsed = typeof result.answers === 'string' ? JSON.parse(result.answers) : (result.answers || {});
        // Support both array (rich) and object (legacy) formats
        if (Array.isArray(parsed)) {
            answers = parsed;
        } else {
             // Convert legacy object to array for display
            answers = Object.entries(parsed).map(([key, val]) => ({ questionId: key, selectedOption: val }));
        }
    } catch (e) {
        answers = [];
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-fadeIn">
                
                {/* Header */}
                <div className="bg-kelloggs-red text-white p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <FaCheckCircle className="text-yellow-400" />
                            Exam Result: {studentName}
                        </h2>
                        <p className="text-white/80 mt-1 text-sm">
                            Completed on: {formatTime(result.completion_time || result.updatedAt)}
                        </p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-white/20 rounded-full transition"
                    >
                        <FaTimes size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 overflow-y-auto flex-1 bg-gray-50">
                    
                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                            <div className="text-gray-500 font-bold uppercase text-xs tracking-wider mb-2">Score</div>
                            <div className="text-5xl font-extrabold text-kelloggs-red">{result.score || 0}</div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                            <div className="text-gray-500 font-bold uppercase text-xs tracking-wider mb-2">Duration</div>
                            <div className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <FaClock className="text-blue-500" size={18} />
                                {formatDuration(result.duration_seconds)}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                            <div className="text-gray-500 font-bold uppercase text-xs tracking-wider mb-2">Status</div>
                            <div className={`px-4 py-1 rounded-full text-sm font-bold uppercase ${
                                result.status === 'completed' ? 'bg-green-100 text-green-700' : 
                                result.status === 'disqualified' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                                {result.status}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                            <div className="text-gray-500 font-bold uppercase text-xs tracking-wider mb-2">Proctor Warnings</div>
                            <div className={`text-2xl font-bold flex items-center gap-2 ${warningsCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                <FaExclamationTriangle size={20} />
                                {warningsCount}
                            </div>
                        </div>
                    </div>

                    {/* Warnings Section */}
                    {warnings.length > 0 && (
                        <div className="mb-8">
                            <h3 className="font-bold text-lg mb-4 text-red-600 flex items-center gap-2">
                                <FaExclamationTriangle /> Proctoring Alerts
                            </h3>
                            <div className="bg-red-50 border border-red-200 rounded-xl overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-red-100 text-red-800">
                                        <tr>
                                            <th className="p-3 font-bold">Time</th>
                                            <th className="p-3 font-bold">Warning Type</th>
                                            <th className="p-3 font-bold">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-red-200">
                                        {warnings.map((w, idx) => (
                                            <tr key={idx} className="hover:bg-red-100/50">
                                                <td className="p-3 text-gray-700">{formatTime(w.timestamp)}</td>
                                                <td className="p-3 font-bold text-red-700">{w.type}</td>
                                                <td className="p-3 text-gray-600">{w.message || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Answers Summary table */}
                    <div>
                        <h3 className="font-bold text-lg mb-4 text-blue-900 flex items-center gap-2">
                            <FaStar className="text-yellow-400" /> Answer Summary
                        </h3>
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <div className="p-4 bg-gray-50 border-b border-gray-200">
                                <p className="text-gray-600">Total Questions: <span className="font-bold text-black">{answers.length}</span></p>
                            </div>
                            
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-100 text-gray-700 font-bold uppercase text-xs">
                                    <tr>
                                        <th className="p-3 w-10">#</th>
                                        <th className="p-3">Question</th>
                                        <th className="p-3">Selected Answer</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {answers.map((ans, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="p-3 text-gray-400">{idx + 1}</td>
                                            <td className="p-3 font-medium text-gray-800">
                                                {ans.questionText || `Question ${ans.questionId}`}
                                            </td>
                                            <td className="p-3">
                                                {ans.selectedOption ? (
                                                    <span className="font-bold text-blue-600">{ans.selectedOption}</span>
                                                ) : (
                                                    <span className="text-gray-400 italic">Skipped</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {answers.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="p-6 text-center text-gray-500 italic">
                                                No answers recorded.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="bg-gray-100 p-4 flex justify-end">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold rounded-lg transition"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExamResultModal;
