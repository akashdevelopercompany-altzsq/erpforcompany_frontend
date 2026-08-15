import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Scale, FileText, Shield, AlertCircle, ShieldCheck, CheckCircle, Download, Upload, Trash2, FileCheck, Building2, Landmark, TrendingUp, Clock, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

// Neumorphic Style Constants - Updated to match Super Admin Dashboard (Dark Shadows Only)
// Neumorphic Style Constants - Updated to match Super Admin Dashboard (Dark Shadows Only)
// Neumorphic Style Constants - Updated to match Super Admin Dashboard (Dark Shadows Only)
const CARD_STYLE = "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 relative overflow-visible transition-all duration-300 hover:translate-y-1 hover:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:hover:shadow-[inset_0_4px_10px_rgba(0,0,0,0.4)]";

// 3D Button Style from PerformancePage (Blue Theme)
const BUTTON_3D_STYLE = "flex items-center justify-center px-6 py-2.5 rounded-xl text-sm font-bold text-slate-950 bg-[#7BBDE8] text-white shadow-[0_6px_20px_rgba(123,189,232,0.35)] hover:bg-[#5fa4d3] hover:shadow-[0_10px_28px_rgba(123,189,232,0.5)] transition-all duration-200 ease-out border-b-4 border-[#5fa4d3] active:border-b-0 active:translate-y-1 hover:-translate-y-0.5 focus:outline-none";

// Neumorphic Button for List Items (kept as is for list containers, but removed active scale to be subtle)
const NEUMORPHIC_BUTTON = "bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-[-2px] active:translate-y-0 active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all duration-200 border border-white/40 dark:border-white/5";

const INPUT_STYLE = "bg-[#EAEFEF] dark:bg-[#0a0a0a] border-0 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark transition-all outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600";
const INSET_CONTAINER_STYLE = "bg-[#E5E5E5] dark:bg-[#1f1f1f] rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/20 dark:border-white/5 p-4";

// Toggle Bar Style from SuperAdminDashboard (Inset Neumorphic)
const TOGGLE_CONTAINER = "flex bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark rounded-xl p-1 gap-1 h-fit w-fit";
const TOGGLE_ACTIVE = "bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/30 dark:border-white/5 border border-transparent";
const TOGGLE_INACTIVE = "text-slate-500 dark:text-slate-500 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:-translate-y-0.5 border-white/40 dark:border-white/5 border border-transparent hover:text-cyan-600 dark:hover:text-cyan-400";



// Shared Icon Box Style (Cyan/Blue Theme)
// Shared Icon Box Style (Blue Theme Only as requested)
const ICON_BOX_BLUE = "w-14 h-14 rounded-xl bg-[#7BBDE8] flex items-center justify-center text-white shadow-[0_4px_10px_rgba(123,189,232,0.4)]";


interface LegalStats {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
}

interface LegalTicket {
    id: string;
    subject: string;
    description: string;
    status: string;
    priority: string;
    createdAt: string;
    employee: {
        firstName: string;
        lastName: string;
        user: {
            email: string;
            department: {
                name: string;
            } | null;
        };
    };
    resolvedBy?: {
        email: string;
        role: string;
    } | null;
    resolution?: string | null;
}

interface CompanyDocument {
    id: string;
    title: string;
    category: string;
    fileUrl?: string;
    uploadedAt: Date | string;
}

interface GovernmentDocument {
    id: string;
    title: string;
    category: string;
    fileUrl?: string;
    uploadedAt: Date | string;
    expiryDate?: Date | string | null;
}

const SuperAdminLegalPage = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'tickets' | 'reports'>('tickets');
    const [stats, setStats] = useState<LegalStats>({ total: 0, open: 0, inProgress: 0, resolved: 0 });
    const [tickets, setTickets] = useState<LegalTicket[]>([]);
    const [reports, setReports] = useState<LegalTicket[]>([]);
    const [companyDocs, setCompanyDocs] = useState<CompanyDocument[]>([]);
    const [govDocs, setGovDocs] = useState<GovernmentDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [showUploadModal, setShowUploadModal] = useState<'company' | 'government' | null>(null);
    const [uploadForm, setUploadForm] = useState({ title: '', category: '', file: null as File | null });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, reportsRes, companyRes, govRes] = await Promise.all([
                api.get('/tickets/legal/stats'),
                api.get('/tickets/legal/reports'),
                api.get('/documents/company/legal'),
                api.get('/documents/government')
            ]);

            setStats(statsRes.data);
            setTickets(statsRes.data.tickets || []);
            setReports(reportsRes.data);
            setCompanyDocs(companyRes.data);
            setGovDocs(govRes.data);
        } catch (error) {
            console.error('Error fetching legal data:', error);
            toast.error('Failed to load legal data');
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadForm.file) {
            toast.error('Please select a file');
            return;
        }

        const formData = new FormData();
        formData.append('title', uploadForm.title);
        formData.append('category', uploadForm.category);
        formData.append('file', uploadForm.file);

        try {
            const endpoint = showUploadModal === 'company' ? '/documents/company/legal' : '/documents/government';
            await api.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Document uploaded successfully');
            setShowUploadModal(null);
            setUploadForm({ title: '', category: '', file: null });
            fetchData();
        } catch (error) {
            toast.error('Failed to upload document');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'OPEN': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'IN_PROGRESS': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'RESOLVED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'REJECTED': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority.toUpperCase()) {
            case 'HIGH': return 'bg-red-100 text-red-700';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700';
            case 'LOW': return 'bg-green-100 text-green-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    const isExpiringSoon = (expiryDate: Date | string | null | undefined) => {
        if (!expiryDate) return false;
        const expiry = new Date(expiryDate);
        const today = new Date();
        const diffDays = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 30 && diffDays >= 0;
    };

    const isExpired = (expiryDate: Date | string | null | undefined) => {
        if (!expiryDate) return false;
        const expiry = new Date(expiryDate);
        return expiry < new Date();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#BFC9D1] dark:bg-[#050505] flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-cyan-400 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-8 pb-24">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-4 mb-2">
                    <div className="w-16 h-16 rounded-2xl bg-[#7BBDE8] flex items-center justify-center text-white shadow-[0_6px_20px_rgba(123,189,232,0.4)]">
                        <Scale size={32} className="drop-shadow-md" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                            LEGAL & COMPLIANCE
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 font-bold mt-1">Manage legal tickets, company documents, and government compliance</p>
                    </div>
                </div>
            </div>

            {/* Stats Cards - Updated to match Dashboard Icon Colors (Blue Theme Only) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Tickets */}
                <div className={`${CARD_STYLE} p-6`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className={ICON_BOX_BLUE}>
                            <FileText size={24} />
                        </div>
                        <TrendingUp className="w-6 h-6 text-[#7BBDE8]" />
                    </div>
                    <div className="text-3xl font-black text-slate-800 dark:text-white mb-1">{stats.total}</div>
                    <div className="text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Total Tickets Raised</div>
                </div>

                {/* Open Tickets */}
                <div className={`${CARD_STYLE} p-6`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className={ICON_BOX_BLUE}>
                            <AlertCircle size={24} />
                        </div>
                        <Clock className="w-6 h-6 text-[#7BBDE8]" />
                    </div>
                    <div className="text-3xl font-black text-slate-800 dark:text-white mb-1">{stats.open}</div>
                    <div className="text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Open Tickets</div>
                </div>

                {/* In Progress */}
                <div className={`${CARD_STYLE} p-6`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className={ICON_BOX_BLUE}>
                            <Shield size={24} />
                        </div>
                        <TrendingUp className="w-6 h-6 text-[#7BBDE8]" />
                    </div>
                    <div className="text-3xl font-black text-slate-800 dark:text-white mb-1">{stats.inProgress}</div>
                    <div className="text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">In Progress</div>
                </div>

                {/* Resolved */}
                <div className={`${CARD_STYLE} p-6`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className={ICON_BOX_BLUE}>
                            <CheckCircle size={24} />
                        </div>
                        <ShieldCheck className="w-6 h-6 text-[#7BBDE8]" />
                    </div>
                    <div className="text-3xl font-black text-slate-800 dark:text-white mb-1">{stats.resolved}</div>
                    <div className="text-sm font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Resolved</div>
                </div>
            </div>

            {/* Tabs Section */}
            <div className={`${CARD_STYLE} p-8 mb-8`}>
                {/* Tab Headers */}
                {/* Tab Headers - Performance Toggle Style */}
                <div className={TOGGLE_CONTAINER + " mb-6"}>
                    <button
                        onClick={() => setActiveTab('tickets')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'tickets' ? TOGGLE_ACTIVE : TOGGLE_INACTIVE}`}
                    >
                        Tickets
                    </button>
                    <button
                        onClick={() => setActiveTab('reports')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'reports' ? TOGGLE_ACTIVE : TOGGLE_INACTIVE}`}
                    >
                        Reports
                    </button>
                </div>

                {/* Tab Content */}
                <div className={INSET_CONTAINER_STYLE}>
                    {activeTab === 'tickets' && (
                        <div className="space-y-4">
                            {tickets.length === 0 ? (
                                <div className="text-center py-12 text-slate-500">
                                    <AlertCircle className="w-16 h-16 mx-auto mb-4 text-slate-500" />
                                    <p className="font-bold">No legal tickets found</p>
                                </div>
                            ) : (
                                tickets.map((ticket) => (
                                    <div key={ticket.id} className={`${NEUMORPHIC_BUTTON} p-6 rounded-2xl`}>
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-bold text-slate-800 dark:text-white text-lg">{ticket.subject}</h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(ticket.status)}`}>
                                                        {ticket.status.replace('_', ' ')}
                                                    </span>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityColor(ticket.priority)}`}>
                                                        {ticket.priority}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{ticket.description}</p>
                                                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                                    <span className="font-bold">
                                                        {ticket.employee.firstName} {ticket.employee.lastName}
                                                    </span>
                                                    <span>•</span>
                                                    <span>{ticket.employee.user.department?.name || 'No Department'}</span>
                                                    <span>•</span>
                                                    <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'reports' && (
                        <div className="space-y-4">
                            {reports.length === 0 ? (
                                <div className="text-center py-12 text-slate-500">
                                    <FileCheck className="w-16 h-16 mx-auto mb-4 text-slate-500" />
                                    <p className="font-bold">No reports available</p>
                                </div>
                            ) : (
                                reports.map((report) => (
                                    <div key={report.id} className={`${NEUMORPHIC_BUTTON} p-6 rounded-2xl`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-bold text-slate-800 dark:text-white text-lg">{report.subject}</h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(report.status)}`}>
                                                        {report.status.replace('_', ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{report.description}</p>
                                                {report.resolution && (
                                                    <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 mb-3">
                                                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">Resolution:</p>
                                                        <p className="text-sm text-emerald-800 dark:text-emerald-200">{report.resolution}</p>
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                                    <span className="font-bold">
                                                        {report.employee.firstName} {report.employee.lastName}
                                                    </span>
                                                    <span>•</span>
                                                    <span>{report.employee.user.department?.name || 'No Department'}</span>
                                                    {report.resolvedBy && (
                                                        <>
                                                            <span>•</span>
                                                            <span>Resolved by: {report.resolvedBy.email}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Company Legal Documents */}
            <div className={`${CARD_STYLE} p-8 mb-8`}>
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white shadow-md">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
                                COMPANY LEGAL DOCUMENTS
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300 font-bold">Company policies, agreements, and legal templates</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowUploadModal('company')}
                        className={BUTTON_3D_STYLE}
                    >
                        <Upload size={18} className="mr-2" />
                        Upload Document
                    </button>
                </div>

                <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${INSET_CONTAINER_STYLE}`}>
                    {companyDocs.map((doc) => (
                        <div key={doc.id} className={`${NEUMORPHIC_BUTTON} p-5 rounded-2xl group hover:shadow-[8px_8px_16px_#bebebe,-8px_-8px_16px_#ffffff] bg-[#F0F0F0] dark:bg-[#202020]`}>
                            <div className="flex items-start justify-between mb-3">
                                <div className="w-10 h-10 rounded-lg bg-[#7BBDE8] flex items-center justify-center text-white shadow-md">
                                    <FileText size={20} />
                                </div>
                                <button className="text-slate-600 dark:text-slate-400 hover:text-[#7BBDE8] transition-colors">
                                    <Download size={18} />
                                </button>
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-1 line-clamp-2">{doc.title}</h3>
                            <div className="flex items-center justify-between mt-3">
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">
                                    {doc.category}
                                </span>
                                <span className="text-xs text-slate-500">
                                    {new Date(doc.uploadedAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Government Documents */}
            <div className={`${CARD_STYLE} p-8`}>
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-400 to-indigo-500 flex items-center justify-center text-white shadow-md">
                            <Landmark size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
                                GOVERNMENT DOCUMENTS
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300 font-bold">Licenses, registrations, and compliance certificates</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowUploadModal('government')}
                        className={BUTTON_3D_STYLE}
                    >
                        <Upload size={18} className="mr-2" />
                        Upload Document
                    </button>
                </div>

                <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${INSET_CONTAINER_STYLE}`}>
                    {govDocs.map((doc) => (
                        <div key={doc.id} className={`${NEUMORPHIC_BUTTON} p-5 rounded-2xl group hover:shadow-[8px_8px_16px_#bebebe,-8px_-8px_16px_#ffffff] bg-[#F0F0F0] dark:bg-[#202020]`}>
                            <div className="flex items-start justify-between mb-3">
                                <div className="w-10 h-10 rounded-lg bg-[#7BBDE8] flex items-center justify-center text-white shadow-md">
                                    <Landmark size={20} />
                                </div>
                                <button className="text-slate-600 dark:text-slate-400 hover:text-[#7BBDE8] transition-colors">
                                    <Download size={18} />
                                </button>
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-2 line-clamp-2">{doc.title}</h3>

                            {/* Expiry Warning */}
                            {doc.expiryDate && (
                                <div className={`mb-3 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${isExpired(doc.expiryDate)
                                    ? 'bg-red-100 text-red-700'
                                    : isExpiringSoon(doc.expiryDate)
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'bg-emerald-100 text-emerald-700'
                                    }`}>
                                    {isExpired(doc.expiryDate) ? (
                                        <>
                                            <XCircle size={12} />
                                            Expired
                                        </>
                                    ) : isExpiringSoon(doc.expiryDate) ? (
                                        <>
                                            <AlertCircle size={12} />
                                            Expiring Soon
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={12} />
                                            Valid
                                        </>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center justify-between mt-3">
                                <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold">
                                    {doc.category}
                                </span>
                                <span className="text-xs text-slate-500">
                                    {doc.expiryDate ? `Exp: ${new Date(doc.expiryDate).toLocaleDateString()}` : 'No Expiry'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={() => setShowUploadModal(null)}
                >
                    <div
                        className={`${CARD_STYLE} p-8 w-full max-w-md`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-6">
                            Upload {showUploadModal === 'company' ? 'Company' : 'Government'} Document
                        </h2>

                        <form onSubmit={handleUpload} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Document Title</label>
                                <input
                                    type="text"
                                    className={`${INPUT_STYLE} w-full p-3 text-sm`}
                                    value={uploadForm.title}
                                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                                    required
                                    placeholder="e.g., Trade License 2024"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Category</label>
                                <input
                                    type="text"
                                    className={`${INPUT_STYLE} w-full p-3 text-sm`}
                                    value={uploadForm.category}
                                    onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                                    required
                                    placeholder="e.g., Tax, Labor, Business"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">File</label>
                                <input
                                    type="file"
                                    className={`${INPUT_STYLE} w-full p-3 text-sm`}
                                    onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                                    required
                                    accept=".pdf,.doc,.docx"
                                />
                            </div>

                            <div className="flex justify-end gap-4 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(null)}
                                    className={`${NEUMORPHIC_BUTTON} px-6 py-3 rounded-xl font-bold text-sm text-slate-700 dark:text-slate-300`}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={BUTTON_3D_STYLE + " w-1/2"}
                                >
                                    Upload
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminLegalPage;
