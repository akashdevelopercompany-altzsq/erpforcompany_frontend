import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { Calendar, CheckCircle, Clock, Home, FileText, Send, AlertCircle } from 'lucide-react';

/* ===============================
   SHARED GLASS CARD STYLE
================================ */
const GLASS_CARD =
    `relative overflow-hidden rounded-[22px]
   bg-gradient-to-br from-white/80 via-white/65 to-slate-200/55
   backdrop-blur-[18px] backdrop-saturate-150
   border border-white/50
   shadow-[0_18px_40px_rgba(15,23,42,0.14)]
   transition-[transform,box-shadow] duration-300 ease-out
   will-change-transform antialiased
   hover:shadow-[0_32px_64px_rgba(15,23,42,0.22)]`;

const EDGE_GLOW =
    `absolute inset-0 rounded-[22px] ring-1 ring-white/40 pointer-events-none`;

const INNER_PANEL =
    `bg-slate-100/60 rounded-2xl border border-white/40 shadow-inner`;

const INPUT_STYLE =
    `w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all`;

const BTN_PRIMARY =
    `px-6 py-3 rounded-xl font-bold bg-[#C1E8FF] text-slate-900 shadow-lg hover:scale-105 hover:bg-[#BAE6FD] transition transform-gpu flex items-center gap-2`;

const TAB_BTN = (active: boolean) =>
    `px-6 py-3 rounded-xl font-bold transition-all duration-200 flex items-center gap-2 ${active
        ? 'bg-[#BAE6FD] text-slate-900 shadow-md'
        : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
    }`;

const LeaveSection: React.FC = () => {
    const [leaves, setLeaves] = useState<any[]>([]);
    const [balances, setBalances] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'APPROVED' | 'REQUEST' | 'WFH'>('APPROVED');

    // Form Data
    const [formData, setFormData] = useState({
        type: 'CASUAL',
        startDate: '',
        endDate: '',
        reason: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [leavesRes, balancesRes] = await Promise.all([
                client.get('/leave/me'),
                client.get('/tokens/my-balances'),
            ]);
            setLeaves(leavesRes.data);
            setBalances(balancesRes.data);
        } catch (error) {
            console.error('Error fetching data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent, isWFH = false) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                type: isWFH ? 'WORK_FROM_HOME' : formData.type
            };
            await client.post('/leave/apply', payload);
            fetchData();
            setFormData({ type: 'CASUAL', startDate: '', endDate: '', reason: '' });
            alert(isWFH ? 'Work From Home request submitted' : 'Leave requested successfully');
            if (isWFH) setActiveTab('APPROVED'); // Switch to approved to see logic or stay? user didn't specify. Stay is fine.
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error requesting leave');
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading leave data...</div>;

    const approvedLeaves = leaves.filter(l => l.status === 'APPROVED');

    return (
        <div className="space-y-8">
            {/* Balances Overview - Always Visible or maybe just for context */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {balances.map((b: any) => (
                    <div key={b.id} className={`${GLASS_CARD} p-6 flex flex-col items-center justify-center`}>
                        <div className={EDGE_GLOW} />
                        <h3 className="font-semibold text-slate-600 mb-2">{b.leaveType}</h3>
                        <span className="text-3xl font-black text-slate-900">{b.remaining}</span>
                        <span className="text-xs text-slate-500 uppercase mt-1">Available</span>
                    </div>
                ))}
            </div>

            {/* Navigation Tabs */}
            <div className={`${GLASS_CARD} p-2 inline-flex gap-2`}>
                <div className={EDGE_GLOW} />
                <button
                    onClick={() => setActiveTab('APPROVED')}
                    className={TAB_BTN(activeTab === 'APPROVED')}
                >
                    <CheckCircle className="w-5 h-5" /> Approved Leaves
                </button>
                <button
                    onClick={() => setActiveTab('REQUEST')}
                    className={TAB_BTN(activeTab === 'REQUEST')}
                >
                    <FileText className="w-5 h-5" /> Request Leave
                </button>
                <button
                    onClick={() => setActiveTab('WFH')}
                    className={TAB_BTN(activeTab === 'WFH')}
                >
                    <Home className="w-5 h-5" /> Work From Home
                </button>
            </div>

            {/* TAB CONTENT */}
            <div className={`${GLASS_CARD} p-8 min-h-[400px]`}>
                <div className={EDGE_GLOW} />

                {/* 1. APPROVED LEAVES TAB */}
                {activeTab === 'APPROVED' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-slate-900">Approved Leaves</h2>
                            {approvedLeaves.length === 0 && (
                                <span className="text-slate-500 text-sm">No approved leaves found</span>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500 text-sm uppercase tracking-wider">
                                        <th className="py-4 px-4 font-semibold">Type</th>
                                        <th className="py-4 px-4 font-semibold">Duration</th>
                                        <th className="py-4 px-4 font-semibold">Dates</th>
                                        <th className="py-4 px-4 font-semibold">Reason</th>
                                        <th className="py-4 px-4 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="text-slate-700">
                                    {approvedLeaves.map((leave) => (
                                        <tr key={leave.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition">
                                            <td className="py-4 px-4 font-medium">{leave.type}</td>
                                            <td className="py-4 px-4">
                                                {Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1} Days
                                            </td>
                                            <td className="py-4 px-4 text-sm text-slate-500">
                                                {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                            </td>
                                            <td className="py-4 px-4 text-sm truncate max-w-xs" title={leave.reason}>
                                                {leave.reason}
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    Approved
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* 2. REQUEST LEAVE TAB */}
                {activeTab === 'REQUEST' && (
                    <div className="max-w-2xl mx-auto">
                        <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Send className="w-6 h-6 text-blue-500" /> New Leave Request
                        </h2>
                        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Leave Type</label>
                                    <select
                                        className={INPUT_STYLE}
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        required
                                    >
                                        <option value="CASUAL">Casual Leave</option>
                                        <option value="SICK">Sick Leave</option>
                                        <option value="PERMISSION">Permission</option>
                                        <option value="LOSS_OF_PAY">Loss of Pay (LOP)</option>
                                        <option value="MENSTRUATION">Menstruation Leave</option>
                                        {/* Exclude WFH here as it has its own tab */}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Reason</label>
                                    <input
                                        type="text"
                                        placeholder="Brief reason..."
                                        className={INPUT_STYLE}
                                        value={formData.reason}
                                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Start Date</label>
                                    <input
                                        type="date"
                                        className={INPUT_STYLE}
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">End Date</label>
                                    <input
                                        type="date"
                                        className={INPUT_STYLE}
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button type="submit" className={BTN_PRIMARY}>
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* 3. WORK FROM HOME TAB */}
                {activeTab === 'WFH' && (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-start gap-3">
                            <Home className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-blue-900">Work From Home Policy</h3>
                                <p className="text-sm text-blue-800/80 mt-1">
                                    Ensure you have a stable internet connection and remain available during work hours.
                                </p>
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mb-6">Apply for Work From Home</h2>
                        <form onSubmit={(e) => handleSubmit(e, true)} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Reason</label>
                                    <input
                                        type="text"
                                        placeholder="Why are you working from home?"
                                        className={INPUT_STYLE}
                                        value={formData.reason}
                                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Start Date</label>
                                    <input
                                        type="date"
                                        className={INPUT_STYLE}
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">End Date</label>
                                    <input
                                        type="date"
                                        className={INPUT_STYLE}
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button type="submit" className={BTN_PRIMARY}>
                                    Apply for WFH
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeaveSection;
