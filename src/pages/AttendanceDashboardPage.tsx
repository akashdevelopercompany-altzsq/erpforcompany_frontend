import React, { useState, useEffect } from 'react';
import { Clock, Calendar as CalendarIcon, User as UserIcon, Building, ShieldCheck, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { Role } from '../types';

interface Employee {
    id: string;
    firstName: string;
    lastName: string;
}

interface Department {
    id: string;
    name: string;
}

interface User {
    id: string;
    email: string;
    role: Role;
    employee?: Employee;
    department?: Department;
}

interface AttendanceLog {
    id: string;
    userId: string;
    date: string;
    status: string;
    checkIn: string | null;
    checkOut: string | null;
    user: User;
}

const AttendanceDashboardPage: React.FC = () => {
    const [logs, setLogs] = useState<AttendanceLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<Role | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch profile to get role
                const profileRes = await api.get('/profile/me');
                const role = profileRes.data.role;
                setUserRole(role);

                // Fetch attendance logs
                const logsRes = await api.get('/attendance/logs');
                setLogs(logsRes.data);
            } catch (error) {
                console.error('Failed to fetch attendance dashboard data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const calculateDuration = (checkIn: string | null, checkOut: string | null) => {
        if (!checkIn || !checkOut) return 'N/A';
        const mins = Math.floor((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 60000);
        const hours = Math.floor(mins / 60);
        const minutes = mins % 60;
        return `${hours}h ${minutes}m`;
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    };

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PRESENT': return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20';
            case 'ABSENT': return 'text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/20';
            case 'LATE': return 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20';
            case 'HALF_DAY': return 'text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-500/10 dark:border-purple-500/20';
            case 'ON_LEAVE': return 'text-sky-600 bg-sky-50 border-sky-200 dark:bg-sky-500/10 dark:border-sky-500/20';
            default: return 'text-slate-600 bg-slate-50 border-slate-200 dark:bg-slate-500/10 dark:border-slate-500/20';
        }
    };

    const isSuperAdmin = userRole === Role.SUPER_ADMIN;
    const isAdmin = userRole === Role.ADMIN;

    const BG_COLOR = "bg-transparent min-h-screen text-slate-800 dark:text-slate-100 font-sans selection:bg-cyan-500/30";

    const getCardStyle = () => {
        if (isAdmin) {
            return "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005]";
        }
        if (isSuperAdmin) {
            return "super-admin-card border border-white/40 dark:border-white/5 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark transition-all duration-300 hover:translate-y-1 hover:shadow-[0_10px_20px_rgba(0,0,0,0.1)] p-6 relative overflow-hidden bg-[#EAEFEF] dark:bg-[#151515]";
        }
        return "p-6 relative overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200";
    };

    const groupLogsByDepartment = () => {
        const grouped: { [key: string]: AttendanceLog[] } = {};
        logs.forEach(log => {
            const deptName = log.user?.department?.name || 'Unknown Department';
            if (!grouped[deptName]) {
                grouped[deptName] = [];
            }
            grouped[deptName].push(log);
        });
        return grouped;
    };

    const renderLogTable = (logData: AttendanceLog[]) => {
        if (logData.length === 0) {
            return (
                <div className="text-center py-12 rounded-[24px] border border-dashed border-slate-300 dark:border-slate-700 bg-black/5 dark:bg-white/5">
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No attendance records found.</p>
                </div>
            );
        }

        return (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-slate-200/50 dark:border-white/10">
                            <th className="py-3 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Employee</th>
                            <th className="py-3 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Date</th>
                            <th className="py-3 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
                            <th className="py-3 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Check In</th>
                            <th className="py-3 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Check Out</th>
                            <th className="py-3 px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logData.map((log) => (
                            <tr key={log.id} className="border-b border-slate-100/50 dark:border-white/5 last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                <td className="py-3 px-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-xs text-slate-600 dark:text-slate-300">
                                            {log.user?.employee?.firstName?.charAt(0) || 'U'}
                                        </div>
                                        <div>
                                            <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                                                {log.user?.employee?.firstName} {log.user?.employee?.lastName}
                                            </p>
                                            <p className="text-[10px] text-slate-500 font-medium">{log.user?.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-3 px-4">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        <CalendarIcon className="w-3.5 h-3.5 opacity-70" />
                                        {formatDate(log.date)}
                                    </div>
                                </td>
                                <td className="py-3 px-4">
                                    <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold border uppercase shrink-0 ${getStatusColor(log.status)}`}>
                                        {log.status}
                                    </span>
                                </td>
                                <td className="py-3 px-4">
                                    {log.checkIn ? (
                                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                            {formatTime(log.checkIn)}
                                        </div>
                                    ) : <span className="text-xs text-slate-400">-</span>}
                                </td>
                                <td className="py-3 px-4">
                                    {log.checkOut ? (
                                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            <Clock className="w-3.5 h-3.5 text-amber-500" />
                                            {formatTime(log.checkOut)}
                                        </div>
                                    ) : <span className="text-xs text-slate-400">-</span>}
                                </td>
                                <td className="py-3 px-4">
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                        {calculateDuration(log.checkIn, log.checkOut)}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent"></div>
            </div>
        );
    }

    const groupedLogs = groupLogsByDepartment();

    return (
        <div className={isAdmin ? "space-y-6 pb-24 bg-transparent font-sans" : `space-y-8 relative pb-20 ${isSuperAdmin ? '' : 'p-8'}`}>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className={isAdmin ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2" : `text-3xl font-bold tracking-tight flex items-center gap-3 ${isSuperAdmin ? 'text-slate-700 dark:text-slate-100' : 'text-slate-800 dark:text-slate-100'}`}>
                        <ShieldCheck className="w-8 h-8 text-cyan-500" />
                        Attendance Dashboard
                    </h1>
                    <p className="text-sm font-semibold text-slate-500 mt-1 tracking-wide">Monitor employee login and logout times seamlessly.</p>
                </div>
            </div>

            {/* SUPER ADMIN VIEW - GROUPED BY DEPARTMENT */}
            {isSuperAdmin && (
                <div className="space-y-8">
                    {Object.keys(groupedLogs).map((dept) => (
                        <div key={dept} className="space-y-4">
                            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2 pl-1">
                                <Building className="w-5 h-5 text-blue-500" />
                                {dept}
                            </h2>
                            <div className={getCardStyle()}>
                                {renderLogTable(groupedLogs[dept])}
                            </div>
                        </div>
                    ))}
                    {Object.keys(groupedLogs).length === 0 && (
                        <div className={getCardStyle()}>
                            {renderLogTable([])}
                        </div>
                    )}
                </div>
            )}

            {/* ADMIN VIEW - SINGLE DEPARTMENT LOGS */}
            {isAdmin && (
                <div className={getCardStyle()}>
                    {renderLogTable(logs)}
                </div>
            )}

            {/* EMPLOYEE VIEW - FALLBACK */}
            {!isSuperAdmin && !isAdmin && (
                <div className={getCardStyle()}>
                    {renderLogTable(logs)}
                </div>
            )}
        </div>
    );
};

export default AttendanceDashboardPage;
