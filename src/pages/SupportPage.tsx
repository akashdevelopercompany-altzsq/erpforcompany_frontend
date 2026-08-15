import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, Plus, CheckCircle, XCircle, HeartHandshake, Monitor, Trash2, Paperclip, Upload, Calendar, Clock, AlertTriangle, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Role } from '../types';
import type { SupportTicket } from '../types';

const SupportPage: React.FC = () => {
    const location = useLocation();
    // Tab State: 'it' or 'wellness'
    const [activeTab, setActiveTab] = useState<'it' | 'wellness'>(location.state?.activeTab || 'it');

    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        subject: '',
        description: '',
        priority: 'MEDIUM',
        category: 'IT_SUPPORT',
        appointmentDate: '', // New field for wellness
        appointmentTime: ''  // New field for wellness
    });
    const [file, setFile] = useState<File | null>(null);

    // Report Modal State
    const [showReportModal, setShowReportModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
    const [reportContent, setReportContent] = useState('');
    const [isCritical, setIsCritical] = useState(false);

    const fetchTickets = async () => {
        try {
            const userRes = await api.get('/profile/me');
            setUserRole(userRes.data.role);

            const response = await api.get('/tickets');
            setTickets(response.data);
        } catch (error) {
            console.error('Failed to fetch tickets', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    // Filter tickets based on active tab
    const filteredTickets = tickets.filter(ticket => {
        // Finance/Payroll tickets MUST ONLY appear in Finance Page
        if (ticket.category === 'FINANCE' || ticket.category === 'PAYROLL') return false;

        if (activeTab === 'wellness') {
            return ticket.category === 'WELLNESS' || ticket.subject?.includes('Wellness');
        } else {
            // "IT Support" tab captures everything else (IT, HR, Facility, Other) EXCEPT Wellness
            return ticket.category !== 'WELLNESS' && !ticket.subject?.includes('Wellness');
        }
    });

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = new FormData();

            if (activeTab === 'wellness') {
                data.append('subject', `Wellness Session: ${formData.category}`);
                data.append('description', `${formData.description}\n\nRequested Date: ${formData.appointmentDate}\nRequested Time: ${formData.appointmentTime}`);
                data.append('category', 'WELLNESS');
            } else {
                data.append('subject', formData.subject);
                data.append('description', formData.description);
                data.append('category', formData.category);
            }

            data.append('priority', formData.priority);
            if (file) data.append('file', file);

            await api.post('/tickets', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(activeTab === 'wellness' ? 'Session booked successfully' : 'Ticket created successfully');
            setShowCreateModal(false);
            setFormData({ subject: '', description: '', priority: 'MEDIUM', category: 'IT_SUPPORT', appointmentDate: '', appointmentTime: '' });
            setFile(null);
            fetchTickets();
        } catch (error) {
            console.error('Failed to create ticket', error);
            toast.error('Failed to submit request');
        }
    };

    const handleDeleteTicket = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.delete(`/tickets/${id}`);
            fetchTickets();
        } catch (error) {
            console.error('Failed to delete ticket', error);
            toast.error('Failed to delete item');
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            await api.patch(`/tickets/${id}/status`, { status });
            fetchTickets();
        } catch (error) {
            console.error('Failed to update ticket status', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'RESOLVED': return 'text-green-600 bg-green-50 border-green-200';
            case 'REJECTED': return 'text-red-600 bg-red-50 border-red-200';
            case 'IN_PROGRESS': return 'text-blue-600 bg-blue-50 border-blue-200';
            default: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        }
    };

    // Close modal on outside click
    const handleBackdropClick = (e: React.MouseEvent, closer: () => void) => {
        if (e.target === e.currentTarget) closer();
    };

    const handleReportSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTicket) return;

        try {
            await api.post(`/tickets/${selectedTicket.id}/report`, {
                content: reportContent,
                isCritical
            });
            toast.success('Report submitted successfully');
            setShowReportModal(false);
            setReportContent('');
            setIsCritical(false);
            fetchTickets();
        } catch (error) {
            console.error('Failed to submit report', error);
            toast.error('Failed to submit report');
        }
    };

    // Admin State
    const [adminActiveTab, setAdminActiveTab] = useState<'it' | 'wellness'>('it');
    const [selectedAdminTicket, setSelectedAdminTicket] = useState<SupportTicket | null>(null);
    // const [isOpenReportModal, setIsOpenReportModal] = useState(false); // Removed
    // const [adminReportContent, setAdminReportContent] = useState(''); // Removed
    // const [healthStatus, setHealthStatus] = useState('STABLE'); // Removed

    // Filter and Group Tickets for Admin
    const getGroupedTickets = () => {
        const filtered = tickets.filter(t => {
            if (adminActiveTab === 'wellness') {
                return t.category === 'WELLNESS' || t.subject?.includes('Wellness');
            } else {
                return t.category !== 'WELLNESS' && t.category !== 'FINANCE' && t.category !== 'PAYROLL' && !t.subject?.includes('Wellness');
            }
        });

        // Group by Department
        const grouped: { [key: string]: SupportTicket[] } = {};
        filtered.forEach(t => {
            const dept = t.employee?.user?.department?.name || 'Unassigned';
            if (!grouped[dept]) grouped[dept] = [];
            grouped[dept].push(t);
        });
        return grouped;
    };

    const groupedTickets = getGroupedTickets();

    // Admin Report Submission Logic Removed for Super Admin as per request
    // Reports are now handled by relevant departments.
    // Keeping state if needed for viewing details in future, but removing submission handlers.

    if (loading) return <div>Loading...</div>;

    // --- SUPER ADMIN / ADMIN VIEW ---
    if (userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN) {
        return (
            <div className="min-h-screen pb-20 bg-transparent p-0 font-sans text-slate-700">
                {/* Header */}
                <div className="flex justify-between items-center mb-10 px-1">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter text-slate-800 dark:text-slate-100 uppercase drop-shadow-sm">Support Center</h1>
                        <p className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Manage IT requests and wellness sessions</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex p-2 super-admin-card rounded-2xl w-fit shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 mb-8">
                    <button
                        onClick={() => setAdminActiveTab('it')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 border border-transparent ${adminActiveTab === 'it'
                            ? 'bg-[#EAEFEF] dark:bg-[#252525] text-cyan-700 dark:text-cyan-400 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5'
                            : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        <Monitor className="w-4 h-4" /> IT Support
                    </button>
                    <button
                        onClick={() => setAdminActiveTab('wellness')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 border border-transparent ${adminActiveTab === 'wellness'
                            ? 'bg-[#EAEFEF] dark:bg-[#252525] text-pink-600 dark:text-pink-400 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5'
                            : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        <HeartHandshake className="w-4 h-4" /> Wellness Hub
                    </button>
                </div>

                {/* Grouped Lists */}
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {Object.keys(groupedTickets).length > 0 ? (
                        Object.entries(groupedTickets).map(([dept, deptTickets]) => (
                            <div key={dept} className="super-admin-card rounded-[30px] p-8 shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5">
                                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-3 uppercase tracking-tight">
                                    <span className="w-1.5 h-8 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"></span>
                                    {dept} Department
                                    <span className="ml-2 px-3 py-1 rounded-lg bg-[#EAEFEF] dark:bg-[#151515] text-[10px] text-slate-600 dark:text-slate-400 font-bold shadow-inner border border-white/10">{deptTickets.length}</span>
                                </h3>

                                <div className="space-y-4">
                                    {deptTickets.map(ticket => (
                                        <div key={ticket.id} className="relative bg-[#EAEFEF] dark:bg-[#151515] p-6 rounded-[20px] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5 transition-all duration-300 border border-white/40 dark:border-white/5 group">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider shadow-sm ${ticket.priority === 'CRITICAL' ? 'bg-red-500 text-white shadow-red-500/30' :
                                                            ticket.priority === 'HIGH' ? 'bg-orange-500 text-white shadow-orange-500/30' :
                                                                'bg-cyan-600 text-white shadow-cyan-600/30'
                                                            }`}>
                                                            {ticket.priority}
                                                        </span>
                                                        <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg tracking-tight">{ticket.subject}</h4>
                                                    </div>
                                                    <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-4 pl-1">{ticket.description}</p>

                                                    <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">
                                                        <span className="flex items-center gap-1.5"><User size={12} className="text-cyan-500" /> {ticket.employee?.firstName} {ticket.employee?.lastName}</span>
                                                        <span className="flex items-center gap-1.5"><Calendar size={12} className="text-orange-500" /> {new Date(ticket.createdAt).toLocaleDateString()}</span>
                                                        {activeTab === 'wellness' && (
                                                            <span className="flex items-center gap-1.5 text-pink-500"><HeartHandshake size={12} /> Consultant: Dr. Smith (Assigned)</span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-3 min-w-[140px]">
                                                    <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider text-center border shadow-sm ${ticket.status === 'RESOLVED' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' :
                                                        ticket.status === 'REJECTED' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' :
                                                            'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
                                                        }`}>
                                                        {ticket.status.replace('_', ' ')}
                                                    </div>

                                                    {ticket.resolution ? (
                                                        <div className="px-4 py-2 rounded-xl bg-[#E5E5E5] dark:bg-[#0F0F0F] text-emerald-600 dark:text-emerald-400 font-bold text-[10px] border border-white/20 shadow-inner flex items-center justify-center gap-1.5 uppercase tracking-wider">
                                                            <CheckCircle size={12} /> Reported
                                                        </div>
                                                    ) : (
                                                        <div className="px-4 py-2 rounded-xl bg-[#E5E5E5] dark:bg-[#0F0F0F] text-slate-400 dark:text-slate-500 font-bold text-[10px] border border-white/20 shadow-inner flex items-center justify-center gap-1.5 uppercase tracking-wider">
                                                            <Clock size={12} /> Pending
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Show Existing Report if available */}
                                            {ticket.resolution && (
                                                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/5">
                                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
                                                        {adminActiveTab === 'wellness' ? 'Recent Session Report' : 'Resolution Report'}
                                                    </p>
                                                    <div className="p-4 rounded-xl bg-[#E5E5E5] dark:bg-[#0F0F0F] shadow-inner text-slate-600 dark:text-slate-300 text-sm font-medium">
                                                        {ticket.resolution}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-20 rounded-[30px] super-admin-card shadow-[0_10px_30px_rgba(0,0,0,0.1)] dark:shadow-neu-dark">
                            <p className="text-slate-400 dark:text-slate-600 font-bold text-xs uppercase tracking-widest">
                                No {adminActiveTab === 'it' ? 'IT tickets' : 'wellness sessions'} found.
                            </p>
                        </div>
                    )}
                </div>

                { /* Admin Report Modal Removed - Read Only View */}
            </div>
        );
    }

    // --- EMPLOYEE VIEW (Existing) ---
    return (
        <div className="space-y-8 pb-20 font-sans">
            {/* Header & Tabs */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Support Center</h1>
                    <p className="text-slate-500 font-medium">Manage your technical issues and wellness needs.</p>
                </div>

                <div className="flex gap-4 p-1.5">
                    <button
                        onClick={() => setActiveTab('it')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === 'it'
                            ? 'bg-[#7BBDE8] text-white shadow-[0_4px_0_#5fa4d3] translate-y-[-2px]'
                            : 'bg-white text-slate-500 shadow-[0_4px_0_#e2e8f0] hover:translate-y-[-1px] hover:shadow-[0_5px_0_#e2e8f0]'}`}
                    >
                        <Monitor className="w-4 h-4" />
                        IT Support
                    </button>
                    <button
                        onClick={() => setActiveTab('wellness')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === 'wellness'
                            ? 'bg-[#7BBDE8] text-white shadow-[0_4px_0_#5fa4d3] translate-y-[-2px]'
                            : 'bg-white text-slate-500 shadow-[0_4px_0_#e2e8f0] hover:translate-y-[-1px] hover:shadow-[0_5px_0_#e2e8f0]'}`}
                    >
                        <HeartHandshake className="w-4 h-4" />
                        Wellness
                    </button>
                </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center bg-white/40 backdrop-blur-xl p-6 rounded-[28px] border border-white/60 shadow-sm">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${activeTab === 'wellness' ? 'bg-pink-100 text-pink-500' : 'bg-blue-100 text-blue-500'}`}>
                        {activeTab === 'it' ? <Monitor className="w-6 h-6" /> : <HeartHandshake className="w-6 h-6" />}
                    </div>
                    {activeTab === 'it' ? 'My Tickets' : 'My Sessions'}
                </h2>
                <button
                    onClick={() => {
                        setFormData(prev => ({ ...prev, category: activeTab === 'wellness' ? 'STRESS_MANAGEMENT' : 'IT_SUPPORT' }));
                        setShowCreateModal(true);
                    }}
                    className="flex items-center px-6 py-3 rounded-xl font-bold text-sm text-slate-700 bg-slate-200 shadow-[0_4px_0_#cbd5e1] hover:shadow-[0_6px_0_#cbd5e1] active:shadow-none active:translate-y-1 hover:-translate-y-0.5 transition-all duration-300 uppercase tracking-wider"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    {activeTab === 'wellness' ? 'Book Session' : 'Raise Ticket'}
                </button>
            </div>

            <div className="space-y-6">
                {filteredTickets.map((ticket) => (
                    <div key={ticket.id} className="relative bg-white/60 backdrop-blur-xl p-6 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300 group">
                        <div className="flex justify-between items-start">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <h3 className="text-xl font-bold text-slate-800">{ticket.subject}</h3>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase border shadow-sm ${getStatusColor(ticket.status)}`}>
                                        {ticket.status}
                                    </span>
                                    {ticket.priority && (
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase border shadow-sm ${ticket.priority === 'CRITICAL' ? 'bg-red-100 text-red-700 border-red-200 animate-pulse' :
                                            ticket.priority === 'HIGH' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                ticket.priority === 'MEDIUM' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                                                    'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            }`}>
                                            {ticket.priority}
                                        </span>
                                    )}
                                </div>
                                <div className="mb-4 bg-white p-4 rounded-2xl shadow-[0_4px_12px_rgb(0,0,0,0.03)] border border-slate-100/80">
                                    <p className="text-slate-600 text-sm font-medium leading-relaxed whitespace-pre-wrap">{ticket.description}</p>

                                    {/* Resolution Display if resolved */}
                                    {ticket.resolution && (
                                        <div className="mt-4 pt-4 border-t border-slate-100">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Resolution / Report</p>
                                            <p className="text-emerald-700 text-sm font-medium">{ticket.resolution}</p>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                                    <span className="flex items-center bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                                        <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                                        Created: {new Date(ticket.createdAt).toLocaleDateString()}
                                    </span>
                                    {(ticket.employee && (
                                        <span className="flex items-center bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-2"></div>
                                            by {ticket.employee.firstName} {ticket.employee.lastName}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 ml-4">
                                { /* Admin Actions removed from here as they are handled in Admin View */}

                                {/* Delete Button */}
                                {((userRole === Role.EMPLOYEE && ticket.status === 'OPEN')) && (
                                    <button
                                        onClick={() => handleDeleteTicket(ticket.id)}
                                        className="p-3 text-slate-400 hover:text-red-500 bg-transparent hover:bg-white rounded-xl transition-all hover:shadow-sm self-end"
                                        title="Delete Ticket"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {filteredTickets.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 bg-white/40 rounded-[32px] border border-white/60 border-dashed text-slate-400">
                        <div className="bg-white p-4 rounded-full shadow-lg mb-4">
                            {activeTab === 'it' ? <Monitor className="w-8 h-8 text-slate-300" /> : <HeartHandshake className="w-8 h-8 text-slate-300" />}
                        </div>
                        <p className="text-slate-500 font-bold text-lg">
                            {activeTab === 'it' ? 'No support tickets found' : 'No booked sessions found'}
                        </p>
                        <p className="text-slate-400 text-sm mt-1">
                            {activeTab === 'it' ? 'Raise a ticket to get help from IT' : 'Book your first wellness session today'}
                        </p>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all"
                    onClick={(e) => handleBackdropClick(e, () => setShowCreateModal(false))}
                >
                    <div className="bg-white p-8 rounded-[32px] shadow-2xl w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 max-h-[85vh] overflow-y-auto no-scrollbar">
                        <div className="relative mb-8 text-center">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                                    {activeTab === 'wellness' ? 'Book Wellness Session' : 'Raise Support Ticket'}
                                </h2>
                                <p className="text-slate-500 text-sm font-medium mt-1">
                                    {activeTab === 'wellness' ? 'Prioritize your mental health' : 'Get help with your issues'}
                                </p>
                            </div>
                            <button onClick={() => setShowCreateModal(false)} className="absolute top-0 right-0 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                                <XCircle className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateTicket} className="space-y-6">

                            {/* IT Support - Subject */}
                            {activeTab === 'it' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Subject</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none transition-all"
                                        placeholder="Brief issue summary..."
                                    />
                                </div>
                            )}

                            {/* Wellness - Session Type & Date/Time */}
                            {activeTab === 'wellness' ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Session Type</label>
                                        <div className="relative">
                                            <select
                                                value={formData.category} // Reusing category field
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="STRESS_MANAGEMENT">Stress Management</option>
                                                <option value="MENTAL_HEALTH">Mental Health Check-in</option>
                                                <option value="WORK_LIFE_BALANCE">Work-Life Balance Coaching</option>
                                                <option value="CAREER_COUNSELING">Career Counseling</option>
                                                <option value="MINDFULNESS">Mindfulness Session</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Date</label>
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    required
                                                    value={formData.appointmentDate}
                                                    onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                                                    className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Time</label>
                                            <div className="relative">
                                                <input
                                                    type="time"
                                                    required
                                                    value={formData.appointmentTime}
                                                    onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
                                                    className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
                                        <div className="relative">
                                            <select
                                                value={formData.priority}
                                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                                className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="LOW">Low - Routine Check-in</option>
                                                <option value="MEDIUM">Medium - Standard Session</option>
                                                <option value="HIGH">High - Urgent Concern</option>
                                                <option value="CRITICAL">Critical - Immediate Distress</option>
                                            </select>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                                        <div className="relative">
                                            <select
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="IT_SUPPORT">IT Support</option>
                                                <option value="HR_QUERY">HR Query</option>
                                                <option value="FACILITY">Facility</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
                                        <div className="relative">
                                            <select
                                                value={formData.priority}
                                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                                className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="LOW">Low</option>
                                                <option value="MEDIUM">Medium</option>
                                                <option value="HIGH">High</option>
                                                <option value="CRITICAL">Critical</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                    {activeTab === 'wellness' ? 'Notes / Concerns' : 'Description'}
                                </label>
                                <textarea
                                    rows={4}
                                    required
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-3.5 text-sm font-medium text-slate-700 outline-none resize-none"
                                    placeholder={activeTab === 'wellness' ? "Briefly share what you'd like to discuss..." : "Describe the error or request details..."}
                                />
                            </div>

                            {!formData.appointmentDate && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Attachment (Optional)</label>
                                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center bg-slate-50/50 hover:bg-slate-100 transition-colors cursor-pointer relative group">
                                        <Upload className="w-8 h-8 text-slate-300 mx-auto mb-2 group-hover:text-neon-blue transition-colors" />
                                        <span className="text-xs font-bold text-slate-400 group-hover:text-slate-600">
                                            {file ? file.name : 'Click to upload'}
                                        </span>
                                        <input
                                            type="file"
                                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end pt-4">
                                <button
                                    type="submit"
                                    className="px-8 py-3.5 rounded-xl font-bold text-white bg-[#7BBDE8] shadow-[0_4px_0_#5fa4d3] active:shadow-none active:translate-y-1 hover:-translate-y-0.5 transition-all uppercase tracking-wider text-sm"
                                >
                                    {activeTab === 'wellness' ? 'Confirm Booking' : 'Submit Ticket'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )
            }

            {/* Wellness Report Modal */}
            {
                showReportModal && (
                    <div
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all"
                        onClick={(e) => handleBackdropClick(e, () => setShowReportModal(false))}
                    >
                        <div className="bg-white p-8 rounded-[32px] shadow-2xl w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200 max-h-[85vh] overflow-y-auto no-scrollbar">
                            <div className="relative mb-8 text-center">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">Session Report</h2>
                                    <p className="text-slate-500 text-sm font-medium mt-1">Submit your consultant notes</p>
                                </div>
                                <button onClick={() => setShowReportModal(false)} className="absolute top-0 right-0 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                                    <XCircle className="w-5 h-5 text-slate-500" />
                                </button>
                            </div>
                            <form onSubmit={handleReportSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Report / Observations</label>
                                    <textarea
                                        rows={6}
                                        required
                                        value={reportContent}
                                        onChange={(e) => setReportContent(e.target.value)}
                                        className="w-full rounded-2xl border-slate-200 bg-slate-50/50 shadow-inner focus:border-neon-blue focus:ring-neon-blue p-4 text-sm font-medium text-slate-700 outline-none resize-none"
                                        placeholder="Write your session report here..."
                                    />
                                </div>

                                <div className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl border border-red-100">
                                    <input
                                        type="checkbox"
                                        id="critical"
                                        checked={isCritical}
                                        onChange={(e) => setIsCritical(e.target.checked)}
                                        className="w-5 h-5 rounded-md border-red-300 text-red-600 focus:ring-red-500"
                                    />
                                    <label htmlFor="critical" className="text-sm font-bold text-red-700 select-none cursor-pointer">
                                        Flag as Critical Concern (Notify Super Admin)
                                    </label>
                                </div>

                                <div className="flex justify-end pt-2">
                                    <button
                                        type="submit"
                                        className="px-8 py-3.5 bg-emerald-500 text-white rounded-xl font-bold shadow-[0_4px_0_#059669] hover:shadow-[0_6px_0_#059669] active:shadow-none active:translate-y-1 hover:-translate-y-0.5 transition-all text-sm uppercase tracking-wider"
                                    >
                                        Submit Report
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default SupportPage;
