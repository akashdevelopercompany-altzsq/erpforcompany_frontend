import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Role, Gender } from '../types';
import type { Leave, LeaveBalance, Employee } from '../types';

const LeavePage: React.FC = () => {
    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [allLeaves, setAllLeaves] = useState<Leave[]>([]);
    const [balances, setBalances] = useState<LeaveBalance[]>([]);
    const [activeTab, setActiveTab] = useState<'my-leaves' | 'apply' | 'work-from-home' | 'approvals' | 'total-today' | 'leave-approvals' | 'wfh-approvals' | 'total-wfh'>('my-leaves');
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [employee, setEmployee] = useState<Employee | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        type: 'SICK',
        startDate: '',
        endDate: '',
        reason: '',
    });

    // State for WFH Form
    const [wfhData, setWfhData] = useState({
        startDate: '',
        endDate: '',
        reason: '',
    });

    const fetchLeaves = async () => {
        try {
            const [myLeavesRes, userRes, balanceRes] = await Promise.all([
                api.get('/leave/me'),
                api.get('/profile/me'),
                api.get('/leave/balance')
            ]);
            setLeaves(myLeavesRes.data);
            setUserRole(userRes.data.role);
            setEmployee(userRes.data.employee);
            setBalances(balanceRes.data);

            if (userRes.data.role !== Role.EMPLOYEE) {
                const allLeavesRes = await api.get('/leave/all');
                setAllLeaves(allLeavesRes.data);
                // Set default tab for Admin/Super Admin
                if (userRes.data.role !== Role.EMPLOYEE && activeTab === 'my-leaves') {
                    setActiveTab('total-today');
                }
            }
        } catch (error) {
            console.error('Failed to fetch leaves', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.reason.length < 50) {
            toast.error(`Reason must be at least 50 characters long. Current: ${formData.reason.length}`);
            return;
        }
        try {
            await api.post('/leave/apply', formData);
            toast.success('Leave application submitted');
            setFormData({ type: 'SICK', startDate: '', endDate: '', reason: '' });
            setActiveTab('my-leaves');
            fetchLeaves();
        } catch (error: any) {
            console.error('Failed to apply leave', error);
            toast.error(error.response?.data?.message || 'Failed to apply for leave');
        }
    };

    const handleWFHSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!wfhData.startDate || !wfhData.endDate) {
            toast.error('Please select start and end dates');
            return;
        }

        try {
            await api.post('/leave/apply', {
                type: 'WORK_FROM_HOME',
                startDate: wfhData.startDate,
                endDate: wfhData.endDate,
                reason: wfhData.reason || 'Work From Home Request',
            });
            toast.success('Work From Home request submitted');
            setActiveTab('my-leaves');
            setWfhData({ startDate: '', endDate: '', reason: '' });
            fetchLeaves();
        } catch (error: any) {
            console.error('Failed to apply WFH', error);
            toast.error(error.response?.data?.message || 'Failed to submit request');
        }
    };

    const handleStatusUpdate = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        try {
            await api.patch(`/leave/${id}/status`, { status });
            fetchLeaves();
        } catch (error) {
            console.error('Failed to update status', error);
            toast.error('Failed to update leave status');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'text-green-600 bg-green-50 border-green-200';
            case 'REJECTED': return 'text-red-600 bg-red-50 border-red-200';
            default: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        }
    };

    const BG_COLOR = "bg-transparent text-slate-800 dark:text-slate-100 font-sans selection:bg-cyan-500/30";
    const isSuperAdmin = userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN;
    const isAdmin = userRole === Role.ADMIN;

    const NEUMORPHIC_INSET = isAdmin
        ? "flex bg-white/20 border border-white/30 rounded-full p-1 gap-1.5 shadow-sm"
        : (userRole === Role.SUPER_ADMIN
            ? "bg-[#EAEFEF] dark:bg-[#151515] rounded-2xl shadow-[inset_2px_2px_5px_#bebebe,inset_2px_2px_5px_#ffffff] dark:shadow-neu-pressed-dark border border-white/50 dark:border-white/5"
            : "flex bg-slate-100/50 rounded-xl p-1 gap-1 border border-slate-200/50");

    const getCardStyle = () => {
        if (isAdmin) {
            return "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005]";
        }
        if (userRole === Role.SUPER_ADMIN) {
            return "super-admin-card border border-white/40 dark:border-white/5 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark transition-all duration-300 hover:translate-y-1 hover:shadow-[0_10px_20px_rgba(0,0,0,0.1)]";
        }
        return "emp-card p-8 relative overflow-hidden group";
    };

    const getButtonStyle = (isActive: boolean) => {
        if (isAdmin) {
            if (isActive) {
                return `px-5 py-1.5 rounded-full font-black text-[10px] bg-blue-500 text-white shadow-sm uppercase tracking-wider`;
            }
            return `px-5 py-1.5 rounded-full font-bold text-[10px] text-slate-600 dark:text-slate-300 hover:bg-white/20 uppercase tracking-wider transition-all duration-200`;
        }
        if (userRole === Role.SUPER_ADMIN) {
            if (isActive) {
                return `px-6 py-2.5 rounded-xl font-bold text-sm bg-[#E5E5E5] dark:bg-[#151515] text-cyan-600 dark:text-cyan-400 shadow-[inset_4px_4px_8px_#bebebe,inset_4px_4px_8px_#ffffff] dark:shadow-neu-pressed-dark transition-all duration-200 border border-white/50 dark:border-white/5`;
            }
            return `px-6 py-2.5 rounded-xl font-bold text-sm bg-[#E5E5E5] dark:bg-[#151515] text-gray-500 dark:text-slate-400 shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:text-cyan-600 dark:hover:text-cyan-400 transition-all duration-200 border border-white/50 dark:border-white/5 hover:translate-y-0.5`;
        }
        if (isActive) {
            return "emp-btn-primary px-6 py-2.5";
        }
        return "px-6 py-2.5 rounded-xl font-bold text-sm text-slate-500 hover:text-slate-800 transition-all duration-200";
    };

    const getInputStyle = () => {
        if (isAdmin) {
            return "w-full p-3 rounded-full border border-white/40 bg-white/20 focus:bg-white/45 transition-all outline-none font-bold text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400";
        }
        if (userRole === Role.SUPER_ADMIN) {
            return `w-full rounded-xl border-none bg-[#EAEFEF] dark:bg-[#0F0F0F] shadow-[inset_2px_2px_5px_#bebebe,inset_2px_2px_5px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_4px_4px_8px_#c5c9ce,inset_4px_4px_8px_#ffffff] dark:focus:shadow-neu-pressed-dark text-gray-700 dark:text-slate-200 p-3 outline-none transition-all`;
        }
        return "emp-input";
    };

    const getSubmitButtonStyle = () => {
        if (isAdmin) {
            return "w-full flex justify-center py-3 px-4 rounded-full text-xs font-bold text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 shadow-sm transition-all hover:scale-102 cursor-pointer";
        }
        if (userRole === Role.SUPER_ADMIN) {
            return `w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-bold text-cyan-600 dark:text-cyan-400 bg-[#E5E5E5] dark:bg-[#151515] shadow-[6px_6px_12px_#c5c9ce,6px_6px_12px_#ffffff] dark:shadow-neu-dark hover:shadow-[4px_4px_8px_#c5c9ce,4px_4px_8px_#ffffff] dark:hover:shadow-neu-dark active:shadow-[inset_4px_4px_8px_#c5c9ce,inset_4px_4px_8px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all duration-200 ease-out focus:outline-none border border-white/50 dark:border-white/5`;
        }
        return "emp-btn-primary w-full py-3.5";
    };

    // Helper to Filter Data
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkIsToday = (start: string, end: string) => {
        const s = new Date(start); s.setHours(0, 0, 0, 0);
        const e = new Date(end); e.setHours(0, 0, 0, 0);
        return today >= s && today <= e;
    };

    const leavesOnLeaveToday = allLeaves.filter(l => l.status === 'APPROVED' && checkIsToday(l.startDate, l.endDate));
    const pendingLeaveApprovals = allLeaves.filter(l => l.status === 'PENDING' && l.type !== 'WORK_FROM_HOME');
    const pendingWFHApprovals = allLeaves.filter(l => l.status === 'PENDING' && l.type === 'WORK_FROM_HOME');
    const totalWFHTaken = allLeaves.filter(l => l.status === 'APPROVED' && l.type === 'WORK_FROM_HOME');

    const groupLeavesByDepartment = (leavesToGroup: Leave[]) => {
        const grouped: { [key: string]: Leave[] } = {};
        leavesToGroup.forEach(leave => {
            const deptName = leave.department?.name || 'Unknown Department';
            if (!grouped[deptName]) {
                grouped[deptName] = [];
            }
            grouped[deptName].push(leave);
        });
        return grouped;
    };

    const renderLeaveList = (leavesToRender: Leave[], emptyMessage: string) => {
        const grouped = groupLeavesByDepartment(leavesToRender);
        const deptNames = Object.keys(grouped);

        if (leavesToRender.length === 0) {
            return (
                <div className={isAdmin
                    ? "text-center py-12 rounded-[24px] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] shadow-[0_12px_36px_rgba(80,120,255,0.04)]"
                    : `text-center py-12 rounded-3xl ${userRole === Role.SUPER_ADMIN ? 'shadow-[inset_4px_4px_8px_#c5c9ce,inset_4px_4px_8px_#ffffff] dark:shadow-neu-pressed-dark' : 'bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 border-dashed'}`
                }>
                    <p className="text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-widest">{emptyMessage}</p>
                </div>
            );
        }

        return (
            <div className="grid gap-6">
                {deptNames.map(dept => (
                    <div key={dept} className="space-y-4">
                        <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight mb-4 flex items-center gap-2 pl-1">
                            <span className="w-1 h-5 rounded-full bg-blue-500 shadow-sm"></span>
                            {dept}
                        </h3>
                        <div className="grid gap-4">
                            {grouped[dept].map(leave => (
                                <div key={leave.id} className={`${getCardStyle()}`}>
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <span className="font-extrabold text-slate-800 dark:text-slate-100 text-base">{leave.employee?.firstName} {leave.employee?.lastName}</span>
                                                <span className="text-slate-300 dark:text-slate-500 font-bold">•</span>
                                                <span className="text-slate-500 dark:text-slate-300 font-bold text-xs uppercase tracking-wider">{leave.type.replace(/_/g, ' ')}</span>
                                                {leave.isAutoApproved && (
                                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                                                        AUTO-APPROVED
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mb-3 leading-none">
                                                {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                            </p>
                                            <div className="flex gap-2 mb-3">
                                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-white/20 border border-white/30 px-2 py-0.5 rounded-md">
                                                    Balance: {leave.employee?.leaveBalances?.find((b: any) => b.type === leave.type)?.remaining ?? 'N/A'} / {leave.employee?.leaveBalances?.find((b: any) => b.type === leave.type)?.total ?? 'N/A'}
                                                </span>
                                            </div>
                                            <p className={isAdmin 
                                                ? "text-slate-600 dark:text-slate-300 p-3 rounded-xl text-xs inline-block bg-white/20 border border-white/30 font-semibold"
                                                : `text-slate-700 dark:text-slate-300 p-3 rounded-xl text-sm inline-block ${userRole === Role.SUPER_ADMIN ? `bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:shadow-neu-pressed-dark` : 'bg-white/50 dark:bg-white/5 border border-white/40 dark:border-white/5'}`
                                            }>
                                                {leave.reason}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-3 shrink-0">
                                            <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold border uppercase ${getStatusColor(leave.status)}`}>
                                                {leave.status}
                                            </span>
                                            {leave.status === 'PENDING' && (
                                                <div className="flex gap-2 mt-1">
                                                    <button
                                                        onClick={() => handleStatusUpdate(leave.id, 'APPROVED')}
                                                        className={isAdmin
                                                            ? "p-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all shadow-sm cursor-pointer"
                                                            : `p-2 transition-colors ${userRole === Role.SUPER_ADMIN ? 'text-green-600 dark:text-green-400 bg-[#E5E5E5] dark:bg-[#151515] shadow-[4px_4px_8px_#c5c9ce,4px_4px_8px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#c5c9ce,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark rounded-xl' : 'text-green-600 bg-green-50 hover:bg-green-100 rounded-xl border border-green-200'}`
                                                        }
                                                        title="Approve"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(leave.id, 'REJECTED')}
                                                        className={isAdmin
                                                            ? "p-2 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-all shadow-sm cursor-pointer"
                                                            : `p-2 transition-colors ${userRole === Role.SUPER_ADMIN ? 'text-red-600 dark:text-red-400 bg-[#E5E5E5] dark:bg-[#151515] shadow-[4px_4px_8px_#c5c9ce,4px_4px_8px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#c5c9ce,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark rounded-xl' : 'text-red-600 bg-red-50 hover:bg-red-100 rounded-xl border border-red-200'}`
                                                        }
                                                        title="Reject"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-transparent">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
        </div>
    );

    return (
        <div className={isAdmin ? "space-y-6 pb-24 bg-transparent font-sans select-none" : `space-y-8 pb-20 relative ${userRole === Role.SUPER_ADMIN ? '' : 'emp-page p-8 -m-8'}`}>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className={isAdmin ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight" : `text-3xl font-bold tracking-tight flex items-center gap-2 ${userRole === Role.SUPER_ADMIN ? 'text-slate-700 dark:text-slate-100' : 'text-slate-800 dark:text-slate-100'}`}>Leave Management</h1>
                </div>
            </div>

            {/* SUMMARY CARDS */}
            {isSuperAdmin && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className={`${getCardStyle()} p-4.5 flex flex-col items-center justify-center text-center`}>
                        <h3 className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wide mb-1 leading-none">On Leave Today</h3>
                        <span className="text-2xl font-black text-slate-700 dark:text-slate-200 leading-none mt-1">{leavesOnLeaveToday.length}</span>
                    </div>
                    <div className={`${getCardStyle()} p-4.5 flex flex-col items-center justify-center text-center`}>
                        <h3 className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wide mb-1 leading-none">Leave Approvals</h3>
                        <span className="text-2xl font-black text-orange-500 mt-1 leading-none">{pendingLeaveApprovals.length}</span>
                    </div>
                    <div className={`${getCardStyle()} p-4.5 flex flex-col items-center justify-center text-center`}>
                        <h3 className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wide mb-1 leading-none">WFH Approvals</h3>
                        <span className="text-2xl font-black text-purple-500 mt-1 leading-none">{pendingWFHApprovals.length}</span>
                    </div>
                    <div className={`${getCardStyle()} p-4.5 flex flex-col items-center justify-center text-center`}>
                        <h3 className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wide mb-1 leading-none">Active WFH Today</h3>
                        <span className="text-2xl font-black text-teal-500 mt-1 leading-none">
                            {totalWFHTaken.filter(l => checkIsToday(l.startDate, l.endDate)).length}
                        </span>
                    </div>
                </div>
            )}

            {/* Tabs for Navigation */}
            <div className={NEUMORPHIC_INSET + " w-fit mb-6"}>
                {userRole === Role.EMPLOYEE && (
                    <>
                        <button onClick={() => setActiveTab('my-leaves')} className={getButtonStyle(activeTab === 'my-leaves')}>My Leaves</button>
                        <button onClick={() => setActiveTab('apply')} className={getButtonStyle(activeTab === 'apply')}>Apply Leave</button>
                        <button onClick={() => setActiveTab('work-from-home')} className={getButtonStyle(activeTab === 'work-from-home')}>Work From Home</button>
                    </>
                )}
                {userRole !== Role.EMPLOYEE && (
                    <>
                        <button onClick={() => setActiveTab('total-today')} className={getButtonStyle(activeTab === 'total-today')}>On Leave ({leavesOnLeaveToday.length})</button>
                        <button onClick={() => setActiveTab('leave-approvals')} className={getButtonStyle(activeTab === 'leave-approvals')}>Leave Approvals ({pendingLeaveApprovals.length})</button>
                        <button onClick={() => setActiveTab('wfh-approvals')} className={getButtonStyle(activeTab === 'wfh-approvals')}>WFH Approvals ({pendingWFHApprovals.length})</button>
                        <button onClick={() => setActiveTab('total-wfh')} className={getButtonStyle(activeTab === 'total-wfh')}>WFH History ({totalWFHTaken.length})</button>
                    </>
                )}
            </div>

            {/* TAB CONTENTS */}
            <div className="space-y-6">
                {activeTab === 'my-leaves' && (
                    <div className="grid gap-4">
                        {/* Leave Balance Header */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {balances.map((b) => (
                                <div key={b.id} className={getCardStyle() + " p-4 text-center flex flex-col justify-center"}>
                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none mb-1.5">{b.type.replace(/_/g, ' ')}</h4>
                                    <span className="text-xl font-black text-slate-800 dark:text-slate-200 leading-none">{b.remaining} / {b.total}</span>
                                    <p className="text-[9px] text-slate-400 mt-1 leading-none">Days Remaining</p>
                                </div>
                            ))}
                        </div>

                        {/* Leave History List */}
                        <div className="space-y-4 mt-2">
                            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight pl-1">Leave History</h3>
                            {leaves.length === 0 ? (
                                <div className={isAdmin
                                    ? "text-center py-12 rounded-[24px] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] shadow-[0_12px_36px_rgba(80,120,255,0.04)]"
                                    : "text-center py-12 rounded-3xl bg-white/40 dark:bg-white/5 border border-dashed border-white/45"
                                }>
                                    <p className="text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-widest">No leave history found.</p>
                                </div>
                            ) : (
                                <div className="grid gap-4">
                                    {leaves.map((leave) => (
                                        <div key={leave.id} className={getCardStyle() + " p-5"}>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="font-extrabold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider">{leave.type.replace(/_/g, ' ')}</span>
                                                    <p className="text-[10px] text-slate-400 font-medium mt-1">
                                                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                                    </p>
                                                    <p className="text-slate-600 dark:text-slate-300 text-xs p-3 rounded-xl mt-3 bg-white/20 border border-white/30 font-semibold inline-block">{leave.reason}</p>
                                                </div>
                                                <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold border uppercase shrink-0 ${getStatusColor(leave.status)}`}>
                                                    {leave.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'apply' && (
                    <div className={getCardStyle() + " max-w-xl mx-auto p-6"}>
                        <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight mb-4">Apply for Leave</h3>
                        <form onSubmit={handleApply} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Leave Type</label>
                                <select
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    className={getInputStyle()}
                                >
                                    <option value="SICK">Sick Leave</option>
                                    <option value="CASUAL">Casual Leave</option>
                                    <option value="MATERNITY" disabled={employee?.gender === Gender.MALE}>Maternity Leave</option>
                                    <option value="PATERNITY" disabled={employee?.gender === Gender.FEMALE}>Paternity Leave</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        className={getInputStyle()}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">End Date</label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                        className={getInputStyle()}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Reason (Min 50 chars)</label>
                                <textarea
                                    placeholder="Please provide a detailed reason for leave..."
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                    className={getInputStyle() + " h-28 resize-none rounded-2xl"}
                                    required
                                />
                                <span className="text-[9px] text-slate-400 font-bold block text-right pr-1">Current: {formData.reason.length} / 50 characters minimum</span>
                            </div>
                            <button type="submit" className={getSubmitButtonStyle()}>
                                Submit Application
                            </button>
                        </form>
                    </div>
                )}

                {activeTab === 'work-from-home' && (
                    <div className={getCardStyle() + " max-w-xl mx-auto p-6"}>
                        <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight mb-4">Request Work From Home</h3>
                        <form onSubmit={handleWFHSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={wfhData.startDate}
                                        onChange={e => setWfhData({ ...wfhData, startDate: e.target.value })}
                                        className={getInputStyle()}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">End Date</label>
                                    <input
                                        type="date"
                                        value={wfhData.endDate}
                                        onChange={e => setWfhData({ ...wfhData, endDate: e.target.value })}
                                        className={getInputStyle()}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Reason / Brief Summary</label>
                                <textarea
                                    placeholder="Describe your WFH requirements..."
                                    value={wfhData.reason}
                                    onChange={e => setWfhData({ ...wfhData, reason: e.target.value })}
                                    className={getInputStyle() + " h-28 resize-none rounded-2xl"}
                                    required
                                />
                            </div>
                            <button type="submit" className={getSubmitButtonStyle()}>
                                Submit WFH Request
                            </button>
                        </form>
                    </div>
                )}

                {/* SUPER ADMIN OR ADMIN TABS */}
                {activeTab === 'total-today' && renderLeaveList(leavesOnLeaveToday, "No employees are on leave today.")}
                {activeTab === 'leave-approvals' && renderLeaveList(pendingLeaveApprovals, "No pending leave approvals.")}
                {activeTab === 'wfh-approvals' && renderLeaveList(pendingWFHApprovals, "No pending WFH approvals.")}
                {activeTab === 'total-wfh' && renderLeaveList(totalWFHTaken, "No WFH records found.")}
            </div>
        </div>
    );
};

export default LeavePage;
