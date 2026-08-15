import React, { useState, useEffect } from 'react';
import { Plus, Star, User as UserIcon, Upload, FileText, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Role } from '../types';
import type { PerformanceReport } from '../types';

const PerformancePage: React.FC = () => {
    const [reviews, setReviews] = useState<PerformanceReport[]>([]);
    const [analysis, setAnalysis] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [period, setPeriod] = useState<'WEEKLY' | 'MONTHLY'>('MONTHLY');

    // Modals
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedReport, setSelectedReport] = useState<PerformanceReport | null>(null);

    // Upload Form State
    const [uploadData, setUploadData] = useState({
        title: '',
        projectName: '',
        periodStart: '',
        periodEnd: '',
    });
    const [reportFile, setReportFile] = useState<File | null>(null);

    // Review Form State
    const [reviewData, setReviewData] = useState({
        rating: 5,
        feedback: ''
    });

    const fetchData = async () => {
        try {
            const userRes = await api.get('/profile/me');
            setUserRole(userRes.data.role);

            const [reviewsRes, analysisRes] = await Promise.all([
                api.get('/performance'),
                api.get(`/performance/analysis?period=${period}`)
            ]);
            setReviews(reviewsRes.data);
            setAnalysis(analysisRes.data);
        } catch (error) {
            console.error('Failed to fetch performance data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [period]);

    const handleUploadReport = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', uploadData.title);
        formData.append('projectName', uploadData.projectName);
        // Ensure dates are ISO strings for backend validation
        formData.append('periodStart', new Date(uploadData.periodStart).toISOString());
        formData.append('periodEnd', new Date(uploadData.periodEnd).toISOString());
        if (reportFile) formData.append('file', reportFile);

        try {
            await api.post('/performance', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Performance report uploaded successfully');
            setShowUploadModal(false);
            setUploadData({ title: '', projectName: '', periodStart: '', periodEnd: '' });
            setReportFile(null);
            fetchData();
        } catch (error) {
            console.error('Failed to upload report', error);
            toast.error('Failed to upload report');
        }
    };

    const handleReviewReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedReport) return;

        try {
            await api.patch(`/performance/${selectedReport.id}`, {
                rating: Number(reviewData.rating),
                feedback: reviewData.feedback
            });
            toast.success('Review submitted successfully');
            setShowReviewModal(false);
            setReviewData({ rating: 5, feedback: '' });
            fetchData();
        } catch (error) {
            console.error('Failed to submit review', error);
            toast.error('Failed to submit review');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-8 pb-20">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Performance Management</h1>

                <button
                    onClick={() => setShowUploadModal(true)}
                    className="
    flex items-center px-6 py-2.5
    rounded-xl
    text-sm font-bold
    text-slate-950
    bg-[#7BBDE8]
    text-white
    shadow-[0_6px_20px_rgba(123,189,232,0.35)]
    hover:bg-[#5fa4d3]
    hover:shadow-[0_10px_28px_rgba(123,189,232,0.5)]
    transition-all duration-200 ease-out
    border-b-4 border-[#5fa4d3] active:border-b-0 active:translate-y-1
    hover:-translate-y-0.5
    focus:outline-none
    focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 focus:ring-offset-slate-900
  "
                >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Report
                </button>

            </div>

            {/* Analysis Section */}
            <div className="flex space-x-2 mb-6 bg-white/40 p-1.5 rounded-xl w-fit backdrop-blur-md border border-white/40">
                {['WEEKLY', 'MONTHLY', 'YEARLY'].map((p) => (
                    <button
                        key={p}
                        onClick={() => setPeriod(p as any)}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${period === p
                            ? 'bg-[#7BBDE8] shadow-md text-white border-b-2 border-[#5fa4d3]'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                            }`}
                    >
                        {p === 'WEEKLY' ? 'Weekly' : p.charAt(0) + p.slice(1).toLowerCase()}
                    </button>
                ))}
            </div>

            {analysis && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/40 hover:shadow-md transition-all duration-300">
                        <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">Average Rating</h3>
                        <div className="text-4xl font-bold text-gray-800 flex items-center">
                            {Number(analysis.averageRating).toFixed(1)}
                            <Star className="w-6 h-6 text-yellow-500 ml-2 fill-current" />
                        </div>
                    </div>
                    <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/40 hover:shadow-md transition-all duration-300">
                        <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">Total Reports</h3>
                        <div className="text-4xl font-bold text-gray-800">{analysis.totalReports}</div>
                    </div>
                    <div className={`bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/40 hover:shadow-md transition-all duration-300 ${analysis.hikeEligibility ? 'border-green-200 bg-green-50/50' : ''}`}>
                        <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wider">Hike Eligibility</h3>
                        <div className="flex items-center">
                            {analysis.hikeEligibility ? (
                                <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-green-100 text-green-700 border border-green-200">
                                    Recommended
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-gray-100 text-gray-500 border border-gray-200">
                                    Not Eligible Yet
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-2 font-medium">Based on {period.toLowerCase()} performance &gt; 8.0</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.map((review) => (
                    <div key={review.id} className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-white/40 hover:shadow-xl transition-all duration-300 relative group">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-1">{review.title}</h3>
                                <p className="text-sm font-medium text-gray-500">
                                    Project: <span className="text-gray-700">{review.projectName}</span>
                                </p>
                                <p className="text-xs font-bold text-gray-400 mt-2 bg-white/50 inline-block px-2 py-1 rounded-lg">
                                    {new Date(review.periodStart).toLocaleDateString()} - {new Date(review.periodEnd).toLocaleDateString()}
                                </p>
                            </div>
                            {review.rating ? (
                                <div className="flex items-center bg-yellow-50 px-4 py-2 rounded-xl border border-yellow-200 shadow-sm">
                                    <Star className="w-5 h-5 text-yellow-500 mr-1.5 fill-current" />
                                    <span className="font-bold text-yellow-700 text-lg">{review.rating}/10</span>
                                </div>
                            ) : (
                                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-bold uppercase tracking-wide">Pending Review</span>
                            )}
                        </div>

                        {review.fileUrl && (
                            <a
                                href={`https://erpforcompany-backend-rfhy.onrender.com/${review.fileUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline mb-4 bg-blue-50 px-3 py-2 rounded-xl transition-colors"
                            >
                                <FileText className="w-4 h-4 mr-2" /> View Report
                            </a>
                        )}

                        {review.feedback && (
                            <div className="bg-white/40 p-4 rounded-2xl text-sm text-gray-600 mt-2 border border-white/50">
                                <span className="font-bold text-gray-700 block mb-2 uppercase text-xs tracking-wider">Feedback</span>
                                <p className="leading-relaxed">{review.feedback}</p>
                            </div>
                        )}

                        {/* Admin Action: Review */}
                        {(userRole === Role.ADMIN || userRole === Role.SUPER_ADMIN) && !review.rating && (
                            <button
                                onClick={() => { setSelectedReport(review); setShowReviewModal(true); }}
                                className="mt-6 w-full py-3 bg-white text-blue-600 rounded-xl border border-blue-100 hover:bg-blue-50 font-bold shadow-sm transition-all hover:shadow-md"
                            >
                                Add Review
                            </button>
                        )}
                    </div>
                ))}
                {reviews.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white/40 rounded-3xl border border-white/40 border-dashed">
                        <p className="text-gray-500 font-medium text-lg">No performance reports found.</p>
                    </div>
                )}
            </div>

            {/* Upload Modal - Redesigned */}
            {showUploadModal && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all"
                    onClick={() => setShowUploadModal(false)}
                >
                    <div
                        className="bg-white p-8 rounded-[32px] shadow-2xl w-full max-w-lg animate-in fade-in zoom-in-95 duration-200 border border-white/40"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative mb-8 text-center">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Upload Report</h2>
                                <p className="text-slate-500 text-sm font-medium mt-1">Submit your performance metrics</p>
                            </div>
                            <button onClick={() => setShowUploadModal(false)} className="absolute top-0 right-0 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                                <Plus className="w-5 h-5 text-slate-500 rotate-45" />
                            </button>
                        </div>

                        <form onSubmit={handleUploadReport} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Report Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={uploadData.title}
                                        onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                                        className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-bold text-slate-700 outline-none transition-all"
                                        placeholder="e.g. Q1 2024 Self Assessment"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={uploadData.projectName}
                                        onChange={(e) => setUploadData({ ...uploadData, projectName: e.target.value })}
                                        className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-bold text-slate-700 outline-none transition-all"
                                        placeholder="Project Name"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start Date</label>
                                        <input
                                            type="date"
                                            required
                                            value={uploadData.periodStart}
                                            onChange={(e) => setUploadData({ ...uploadData, periodStart: e.target.value })}
                                            className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-bold text-slate-700 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">End Date</label>
                                        <input
                                            type="date"
                                            required
                                            value={uploadData.periodEnd}
                                            onChange={(e) => setUploadData({ ...uploadData, periodEnd: e.target.value })}
                                            className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-bold text-slate-700 outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Attach File</label>
                                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50/50 hover:bg-slate-100 transition-colors relative flex flex-col items-center justify-center group cursor-pointer">
                                        <input
                                            type="file"
                                            onChange={(e) => setReportFile(e.target.files?.[0] || null)}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <Upload className="w-8 h-8 text-slate-300 mb-2 group-hover:text-neon-blue transition-colors" />
                                        <p className="text-xs font-bold text-slate-500">
                                            {reportFile ? reportFile.name : 'Click to upload files'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    className="w-full py-3.5 bg-[#7BBDE8] text-white rounded-xl font-bold shadow-[0_4px_0_#5fa4d3] hover:shadow-[0_6px_0_#5fa4d3] active:shadow-none active:translate-y-1 hover:-translate-y-0.5 transition-all uppercase tracking-wider text-sm"
                                >
                                    Upload Report
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {showReviewModal && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={() => setShowReviewModal(false)}
                >
                    <div
                        className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/40 w-full max-w-md"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add Review</h2>
                        <form onSubmit={handleReviewReport} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Rating (1-10)</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    required
                                    value={reviewData.rating}
                                    onChange={(e) => setReviewData({ ...reviewData, rating: Number(e.target.value) })}
                                    className="w-full rounded-xl border-gray-200 bg-white/50 shadow-sm focus:border-neon-blue focus:ring-neon-blue p-3 transition-all outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Feedback</label>
                                <textarea
                                    rows={4}
                                    required
                                    value={reviewData.feedback}
                                    onChange={(e) => setReviewData({ ...reviewData, feedback: e.target.value })}
                                    className="w-full rounded-xl border-gray-200 bg-white/50 shadow-sm focus:border-neon-blue focus:ring-neon-blue p-3 transition-all outline-none resize-none"
                                    placeholder="Enter detailed feedback..."
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowReviewModal(false)}
                                    className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-bold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-neon-blue text-white rounded-xl font-bold hover:bg-electric-blue shadow-lg shadow-neon-blue/20 transition-all hover:-translate-y-0.5"
                                >
                                    Submit Review
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div >
    );
};

export default PerformancePage;
