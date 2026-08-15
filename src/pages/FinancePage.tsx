import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import api from '../api/axios';
import { IndianRupee, FileText, Send, Upload, Download, ShieldCheck, FileCheck, Eye, Heart, Wallet, Stethoscope, TrendingUp, Bus, Landmark, Users, Briefcase, GraduationCap, X } from 'lucide-react';
import toast from 'react-hot-toast';

const FinancePage: React.FC = () => {
    const { user } = useAuth();
    const isSuperAdmin = user?.role === Role.SUPER_ADMIN || (user?.role === Role.ADMIN && user?.department?.name?.toLowerCase()?.includes('finance'));

    const CARD_STYLE = isSuperAdmin
        ? "bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300 hover:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark"
        : "emp-card p-8 relative overflow-visible";

    const BUTTON_STYLE = isSuperAdmin
        ? "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center"
        : "emp-btn-primary px-6 py-3.5 text-xs uppercase tracking-widest whitespace-nowrap";

    const INPUT_STYLE = isSuperAdmin
        ? "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark"
        : "emp-input";

    const ICON_BOX_STYLE = isSuperAdmin
        ? "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5"
        : "w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50 shadow-sm text-cyan-600 border border-white/50";

    const [loading, setLoading] = useState(true);

    // Employee/Admin State
    const [tickets, setTickets] = useState<any[]>([]);
    const [showTicketModal, setShowTicketModal] = useState(false);
    const [ticketForm, setTicketForm] = useState({ subject: '', description: '' });
    const [ticketCategory, setTicketCategory] = useState<'FINANCE' | 'INSURANCE'>('FINANCE');
    const [showFullSalary, setShowFullSalary] = useState(false);

    // Super Admin State
    const [reports, setReports] = useState<any[]>([]); // Finance Reports
    const [courseRequests, setCourseRequests] = useState<any[]>([]); // Course Payments
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadForm, setUploadForm] = useState({ title: '', type: 'MONTHLY', periodStart: '', periodEnd: '' });
    const [reportFile, setReportFile] = useState<File | null>(null);

    useEffect(() => {
        fetchData();
    }, [user]);

    const fetchData = async () => {
        try {
            const isFinanceAdmin = user?.role === Role.ADMIN && user?.department?.name?.toLowerCase()?.includes('finance');

            if (user?.role === Role.SUPER_ADMIN || isFinanceAdmin) {
                const res = await api.get('/finance/reports');
                setReports(res.data);

                // Fetch pending course payments
                try {
                    const courseRes = await api.get('/development/requests?status=APPROVED');
                    // Filter for those with paymentUrl and not yet PAID
                    const pendingPayments = courseRes.data.filter((r: any) => r.paymentUrl && r.paymentStatus !== 'PAID');
                    setCourseRequests(pendingPayments);
                } catch (err) {
                    console.error("Failed to fetch course requests", err);
                }
            }

            if (user?.role !== Role.SUPER_ADMIN) {
                const res = await api.get('/tickets');
                setTickets(res.data.filter((t: any) => t.category === 'FINANCE' || t.category === 'PAYROLL' || t.category === 'INSURANCE'));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/tickets', { ...ticketForm, category: ticketCategory });
            toast.success(`Support request submitted to ${ticketCategory === 'FINANCE' ? 'Finance' : 'Insurance'} Team`);
            setShowTicketModal(false);
            setTicketForm({ subject: '', description: '' });
            fetchData();
        } catch (error) {
            toast.error('Failed to submit ticket');
        }
    };

    const openTicketModal = (category: 'FINANCE' | 'INSURANCE') => {
        setTicketCategory(category);
        setShowTicketModal(true);
    };

    const handleUploadReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reportFile) return toast.error('Please select a file');

        toast.error("Upload feature requires backend update for file handling. Please check implementation plan.");
    };

    if (loading) return (
        <div className="flex items-center justify-center p-8">
            <div className="text-cyan-600 font-black animate-pulse">Loading Finance Data...</div>
        </div>
    );

    return (
        <div className={isSuperAdmin ? "p-8 pb-20" : "emp-page p-8 pb-20"}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight">
                        FINANCE MANAGEMENT
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-bold mt-1">Manage salaries, benefits, and financial reports</p>
                </div>


                {(user?.role === Role.EMPLOYEE || user?.role === Role.ADMIN) && (
                    <div className="flex gap-4">
                        <button
                            onClick={() => openTicketModal('FINANCE')}
                            className={BUTTON_STYLE}
                        >
                            <Send className="w-4 h-4" />
                            Contact Finance
                        </button>

                        <button
                            onClick={() => openTicketModal('INSURANCE')}
                            className={BUTTON_STYLE}
                        >
                            <ShieldCheck className="w-4 h-4" />
                            Contact Insurance
                        </button>
                    </div>
                )}
            </div>

            {/* SUPER ADMIN & FINANCE ADMIN VIEW (Neumorphic Finance Dashboard) */}
            {(user?.role === Role.SUPER_ADMIN || (user?.role === Role.ADMIN && user?.department?.name?.toLowerCase()?.includes('finance'))) && (
                <div className="space-y-8">

                    {/* Header Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {/* Total Revenue */}
                        <div className={CARD_STYLE}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">Total Revenue Generated</p>
                                    <h3 className="text-2xl font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                        <IndianRupee className="w-6 h-6 text-cyan-500" />
                                        <span>4,85,20,000</span>
                                    </h3>
                                    <span className="text-[10px] font-black text-emerald-600 mt-2 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg inline-block uppercase tracking-wider">+12.5% from last month</span>
                                </div>
                                <div className={ICON_BOX_STYLE}>
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                            </div>
                        </div>

                        {/* Total Course Amount */}
                        <div className={CARD_STYLE}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">Total Amount for Courses</p>
                                    <h3 className="text-2xl font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                        <IndianRupee className="w-6 h-6 text-cyan-500" />
                                        <span>18,45,000</span>
                                    </h3>
                                    <span className="text-[10px] font-black text-blue-600 mt-2 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-lg inline-block uppercase tracking-wider">Training & Development</span>
                                </div>
                                <div className={ICON_BOX_STYLE}>
                                    <GraduationCap className="w-5 h-5" />
                                </div>
                            </div>
                        </div>

                        {/* Total Transport Spend */}
                        <div className={CARD_STYLE}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">Total Transport Spend</p>
                                    <h3 className="text-2xl font-black text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                        <IndianRupee className="w-6 h-6 text-cyan-500" />
                                        <span>12,30,000</span>
                                    </h3>
                                    <span className="text-[10px] font-black text-orange-600 mt-2 px-2 py-1 bg-orange-100 dark:bg-orange-900/30 rounded-lg inline-block uppercase tracking-wider">Monthly Fleet Costs</span>
                                </div>
                                <div className={ICON_BOX_STYLE}>
                                    <Bus className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Employee Salaries & Benefits */}
                        <div className={CARD_STYLE}>
                            <h3 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-6 flex items-center gap-2">
                                <Users className="w-5 h-5 text-cyan-600" />
                                Employee Salary & Benefits
                            </h3>
                            <div className="space-y-6">
                                <div className="flex justify-between items-center p-4 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                            <Wallet className="w-4 h-4" />
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Total Salaries Disbursed</span>
                                    </div>
                                    <span className="font-black text-slate-700 dark:text-slate-200 flex items-center"><IndianRupee className="w-3 h-3 mr-1" /> 1,25,00,000</span>
                                </div>

                                <div className="flex justify-between items-center p-4 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-purple-500 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                            <Briefcase className="w-4 h-4" />
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Provident Fund (PF)</span>
                                    </div>
                                    <span className="font-black text-slate-700 dark:text-slate-200 flex items-center"><IndianRupee className="w-3 h-3 mr-1" /> 15,00,000</span>
                                </div>

                                <div className="flex justify-between items-center p-4 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-red-500 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                            <Stethoscope className="w-4 h-4" />
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">ESI Contribution</span>
                                    </div>
                                    <span className="font-black text-slate-700 dark:text-slate-200 flex items-center"><IndianRupee className="w-3 h-3 mr-1" /> 4,50,000</span>
                                </div>
                            </div>
                        </div>

                        {/* Insurance & Other Financials */}
                        <div className={CARD_STYLE}>
                            <h3 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-6 flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-blue-500" />
                                Insurance & Coverage
                            </h3>
                            <div className="space-y-6">
                                <div className="flex justify-between items-center p-4 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-red-500 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                            <Heart className="w-4 h-4" />
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Health Insurance Premium</span>
                                    </div>
                                    <span className="font-black text-slate-700 dark:text-slate-200 flex items-center"><IndianRupee className="w-3 h-3 mr-1" /> 22,00,000</span>
                                </div>

                                <div className="space-y-4 mt-4">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Coverage Stats</p>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-4 rounded-2xl bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-center border border-white/40 dark:border-white/5">
                                            <div className="text-2xl font-black text-slate-700 dark:text-slate-200">850+</div>
                                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1">Employees Covered</div>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-center border border-white/40 dark:border-white/5">
                                            <div className="text-2xl font-black text-slate-700 dark:text-slate-200">98%</div>
                                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1">Claim Settlement Ratio</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Reports */}
                    <div className={CARD_STYLE}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-black text-slate-700 dark:text-slate-200">Recent Financial Reports</h3>
                            {user?.role === Role.ADMIN && user?.department?.name?.toLowerCase()?.includes('finance') && (
                                <button
                                    onClick={() => setShowUploadModal(true)}
                                    className={BUTTON_STYLE}
                                >
                                    <Upload className="w-4 h-4" />
                                    Upload Report
                                </button>
                            )}
                        </div>

                        <div className="space-y-4">
                            {reports.map((report) => (
                                <div key={report.id} className="p-4 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515] flex justify-between items-center border border-white/40 dark:border-white/5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm">{report.title}</h3>
                                            <div className="flex gap-3 text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-1">
                                                <span className="uppercase tracking-wider">{report.type}</span>
                                                <span>{new Date(report.periodStart).toLocaleDateString()} - {new Date(report.periodEnd).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <a
                                        href={`https://erpforcompany-backend-rfhy.onrender.com/${report.fileUrl}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={BUTTON_STYLE + " py-2 px-4 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark"}
                                    >
                                        <Download className="w-3.5 h-3.5" /> Download
                                    </a>
                                </div>
                            ))}
                            {reports.length === 0 && <div className="text-center py-6 text-sm text-slate-400 font-bold italic">No financial reports found.</div>}
                        </div>
                    </div>
                </div>
            )}

            {/* EMPLOYEE / ADMIN VIEW */}
            {(user?.role === Role.EMPLOYEE || user?.role === Role.ADMIN) && (
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Salary Card */}
                    <div className="lg:col-span-1 space-y-8">
                        <div
                            className={`${CARD_STYLE} cursor-pointer hover:border-cyan-500/30 group`}
                            onClick={() => setShowFullSalary(!showFullSalary)}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-black text-slate-700 dark:text-slate-200">Salary Details</h2>
                                <Eye className={`w-4 h-4 text-slate-400 ${showFullSalary ? 'text-cyan-500' : ''} transition-colors`} />
                            </div>

                            <div className="space-y-6">
                                <div className="pb-4 border-b border-black/5 dark:border-white/5">
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">Total CTC</p>
                                    <div className="text-3xl font-black text-slate-800 dark:text-slate-100 flex items-center">
                                        <IndianRupee className="w-6 h-6 mr-1 text-cyan-500" />
                                        {user?.employee?.salary?.toLocaleString() || '0.00'}
                                    </div>
                                </div>

                                <div className="pb-4 border-b border-black/5 dark:border-white/5">
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">
                                        {showFullSalary ? "Full Monthly Salary" : "Hands-on Salary (Est.)"}
                                    </p>
                                    <div className={`text-2xl font-black flex items-center ${showFullSalary ? 'text-slate-800 dark:text-slate-200' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                        <IndianRupee className="w-5 h-5 mr-1" />
                                        {showFullSalary
                                            ? ((user?.employee?.salary || 0) / 12).toLocaleString('en-IN', { maximumFractionDigits: 0 })
                                            : ((user?.employee?.salary || 0) * 0.88 - 500).toLocaleString('en-IN', { maximumFractionDigits: 0 })
                                        }
                                        {!showFullSalary && <span className="text-[10px] text-slate-400 ml-2 font-black uppercase tracking-wider opacity-60">(88% - Deductions)</span>}
                                    </div>
                                </div>

                                <div className={`space-y-3 transition-all duration-300 overflow-hidden ${showFullSalary ? 'opacity-100 max-h-40' : 'opacity-0 max-h-0'}`}>
                                    <div className="flex justify-between items-center text-xs font-bold">
                                        <span className="text-slate-500 dark:text-slate-400">Provident Fund (PF)</span>
                                        <span className="text-slate-700 dark:text-slate-200">₹{((user?.employee?.salary || 0) * 0.12).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs font-bold">
                                        <span className="text-slate-500 dark:text-slate-400">Insurance Deduction</span>
                                        <span className="text-slate-700 dark:text-slate-200">₹500</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs font-bold pt-2 border-t border-black/5 dark:border-white/5">
                                        <span className="text-slate-500 dark:text-slate-400">Professional Tax</span>
                                        <span className="text-slate-700 dark:text-slate-200">₹200</span>
                                    </div>
                                </div>
                                {!showFullSalary && (
                                    <div className="text-center">
                                        <p className="text-[10px] text-cyan-600 font-black uppercase tracking-widest">Click card for breakdown</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={CARD_STYLE}>
                            <h3 className="font-black text-slate-700 dark:text-slate-200 mb-4 text-sm uppercase tracking-wider">Insurance & Benefits</h3>
                            <div className="space-y-4">
                                <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Health Insurance: Active</span>
                                </div>
                                <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">ESI: Eligible</span>
                                </div>
                                <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Provident Fund: Active</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Support & Documents Section */}
                    <div className="lg:col-span-2 space-y-8">
                        <div>
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 mb-6">Finance Support</h2>
                            <div className="grid gap-4">
                                {tickets.map(ticket => (
                                    <div key={ticket.id} className={`p-6 rounded-[20px] border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5 hover:border-cyan-500/30' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/80'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm">{ticket.subject}</h3>
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${ticket.status === 'RESOLVED' ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900' :
                                                ticket.status === 'OPEN' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                                }`}>
                                                {ticket.status}
                                            </span>
                                        </div>
                                        <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-3">{ticket.description}</p>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                            Created: {new Date(ticket.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))}
                                {tickets.length === 0 && (
                                    <div className={`text-center py-10 rounded-[30px] border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-inner'}`}>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm font-bold">No active finance queries.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Financial Documents Section */}
                        <div className="pt-4">
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 flex items-center gap-2 mb-6">
                                <FileCheck className="w-5 h-5 text-slate-500" />
                                Financial Documents & Info
                            </h2>
                            <div className="grid md:grid-cols-3 gap-6">
                                {/* Health Insurance */}
                                <div className={CARD_STYLE + " group hover:scale-[1.02]"}>
                                    <div className={ICON_BOX_STYLE + " mb-4 group-hover:scale-95"}>
                                        <Heart className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-black text-slate-700 dark:text-slate-200 mb-1 text-sm">Health Insurance</h3>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-6">Policy No: HI-2024-8839</p>

                                    <div className="space-y-3">
                                        {[
                                            { name: 'Policy Document', size: '2.4 MB' },
                                            { name: 'E-Card 2024', size: '1.1 MB' },
                                            { name: 'Network Hospitals', size: '850 KB' }
                                        ].map((doc, i) => (
                                            <div key={i} className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer group/item ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark hover:bg-slate-200 dark:hover:bg-[#252525]' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/80 hover:-translate-y-0.5'}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-cyan-600 dark:text-cyan-400">
                                                        <FileText className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-700 dark:text-slate-200 leading-tight uppercase tracking-wide">{doc.name}</p>
                                                        <p className="text-[9px] text-slate-400 font-bold">{doc.size}</p>
                                                    </div>
                                                </div>
                                                <button className="text-slate-400 hover:text-cyan-600 transition-colors" title="Download">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Provident Fund */}
                                <div className={CARD_STYLE + " group hover:scale-[1.02]"}>
                                    <div className={ICON_BOX_STYLE + " mb-4 group-hover:scale-95"}>
                                        <Wallet className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-black text-slate-700 dark:text-slate-200 mb-1 text-sm">Provident Fund</h3>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-6">UAN: 100904328812</p>

                                    <div className="space-y-3">
                                        {[
                                            { name: 'PF Regulations', size: '3.1 MB' },
                                            { name: 'UAN Card', size: '500 KB' },
                                            { name: 'Form 11', size: '1.2 MB' }
                                        ].map((doc, i) => (
                                            <div key={i} className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer group/item ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark hover:bg-slate-200 dark:hover:bg-[#252525]' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/80 hover:-translate-y-0.5'}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-cyan-600 dark:text-cyan-400">
                                                        <FileText className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-700 dark:text-slate-200 leading-tight uppercase tracking-wide">{doc.name}</p>
                                                        <p className="text-[9px] text-slate-400 font-bold">{doc.size}</p>
                                                    </div>
                                                </div>
                                                <button className="text-slate-400 hover:text-cyan-600 transition-colors" title="Download">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* ESI Info */}
                                <div className={CARD_STYLE + " group hover:scale-[1.02]"}>
                                    <div className={ICON_BOX_STYLE + " mb-4 group-hover:scale-95"}>
                                        <Stethoscope className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-black text-slate-700 dark:text-slate-200 mb-1 text-sm">ESI Information</h3>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-6">IP No: 5600123881</p>

                                    <div className="space-y-3">
                                        {[
                                            { name: 'ESI Benefits', size: '1.8 MB' },
                                            { name: 'Member Card', size: '900 KB' },
                                            { name: 'Dispensary List', size: '2.2 MB' }
                                        ].map((doc, i) => (
                                            <div key={i} className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer group/item ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark hover:bg-slate-200 dark:hover:bg-[#252525]' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/80 hover:-translate-y-0.5'}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="text-cyan-600 dark:text-cyan-400">
                                                        <FileText className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-700 dark:text-slate-200 leading-tight uppercase tracking-wide">{doc.name}</p>
                                                        <p className="text-[9px] text-slate-400 font-bold">{doc.size}</p>
                                                    </div>
                                                </div>
                                                <button className="text-slate-400 hover:text-cyan-600 transition-colors" title="Download">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Ticket Modal */}
            {showTicketModal && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowTicketModal(false)}
                >
                    <div
                        className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-md rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 uppercase tracking-tight">Contact {ticketCategory === 'FINANCE' ? 'Finance' : 'Insurance'}</h2>
                            <button
                                onClick={() => setShowTicketModal(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateTicket} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1">Subject</label>
                                <input
                                    type="text"
                                    className={INPUT_STYLE}
                                    value={ticketForm.subject}
                                    onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })}
                                    required
                                    placeholder="e.g. Salary Discrepancy"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1">Description</label>
                                <textarea
                                    className={`${INPUT_STYLE} resize-none`}
                                    rows={4}
                                    value={ticketForm.description}
                                    onChange={e => setTicketForm({ ...ticketForm, description: e.target.value })}
                                    required
                                    placeholder="Describe your issue..."
                                ></textarea>
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowTicketModal(false)}
                                    className="px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={BUTTON_STYLE + " flex-1"}
                                >
                                    Submit Ticket
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Upload Report Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                    <div className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-md rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 uppercase tracking-tight">Upload Report</h2>
                            <button onClick={() => setShowUploadModal(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-bold mb-6 text-center">Upload feature requires backend connection. <br />Please check implementation plan.</p>
                        <button onClick={() => setShowUploadModal(false)} className={BUTTON_STYLE + " w-full"}>Close</button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default FinancePage;
