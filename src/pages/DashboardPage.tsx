import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Terminal, Users, FileText, AlertTriangle, Activity, Calendar, Layout,
    ArrowRight, Clock, Star, Zap, CheckCircle, Database, Building,
    IndianRupee, ChevronRight, Play, Pause, MoreVertical, Briefcase, Link,
    ChevronDown, CreditCard, Laptop, TrendingUp, Monitor, HeartHandshake
} from 'lucide-react';
import api from '../api/axios';
import ProfileStatsSlideshow from '../components/DashboardSlideshow';
import PerformanceGraph from '../components/PerformanceGraph';
import AttendanceWidget from '../components/AttendanceWidget';

import QuickActionsStack from '../components/QuickActionsStack';
import SuperAdminDashboard from './SuperAdminDashboard';
import AdminDashboard from './AdminDashboard';


// ==========================================
// SHARED COMPONENTS (High Density)
// ==========================================

const StatPill = ({ label, value, color = "bg-black", textColor = "text-white" }: any) => (
    <div className={`px-3 py-2 rounded-[16px] ${color} ${textColor} flex flex-col items-center justify-center min-w-[70px]`}>
        <span className="text-lg font-light tracking-tighter">{value}</span>
        <span className="text-[8px] uppercase font-bold tracking-widest opacity-60">{label}</span>
    </div>
);

const AccordionItem = ({ label, icon: Icon }: any) => (
    <div className="flex items-center justify-between p-2 bg-white/40 rounded-lg cursor-pointer hover:bg-white/60 transition-colors group">
        <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-slate-600">
                <Icon className="w-3 h-3" />
            </div>
            <span className="font-bold text-slate-700 text-xs">{label}</span>
        </div>
        <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-900" />
    </div>
);

const TaskItem = ({ title, time, checked = false }: any) => (
    <div className="flex items-center gap-2.5 p-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer group">
        <div className={`w-3.5 h-3.5 rounded-full border-[1.5px] flex items-center justify-center transition-colors
            ${checked ? 'bg-accent-yellow border-accent-yellow' : 'border-gray-600 group-hover:border-gray-400'}
        `}>
            {checked && <CheckCircle className="w-2 h-2 text-black" />}
        </div>
        <div className="flex-1">
            <h4 className={`text-[11px] font-bold ${checked ? 'text-gray-500 line-through' : 'text-gray-200'}`}>{title}</h4>
            <p className="text-[9px] text-gray-500">{time}</p>
        </div>
        <div className={`w-1 h-1 rounded-full ${checked ? 'bg-green-500' : 'bg-gray-600'}`}></div>
    </div>
);

// ==========================================
// EMPLOYEE DASHBOARD (COMPACT / HIGH DENSITY)
// ==========================================

// ==========================================
// NOTIFICATION WIDGET
// ==========================================

const NotificationWidget = ({ notifications = [], navigate }: any) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    // Default mock notification if empty
    const displayNotifications = notifications.length > 0 ? notifications : [
        {
            type: 'Welcome',
            title: 'Welcome!',
            message: 'No new notifications.',
            icon: CheckCircle,
            color: 'text-slate-500',
            bg: 'bg-slate-50'
        }
    ];

    useEffect(() => {
        if (displayNotifications.length <= 1) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % displayNotifications.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [displayNotifications.length]);

    const current = displayNotifications[currentIndex];

    // Icon Mapping Helper
    const getIconInfo = (type: string) => {
        switch (type) {
            case 'WARNING': return { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50' };
            case 'ERROR': return { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50' };
            case 'SUCCESS': return { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' };
            case 'INFO': return { icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50' };
            default: return { icon: Star, color: 'text-indigo-500', bg: 'bg-indigo-50' };
        }
    };

    const { icon: Icon, color, bg } = current.icon ? current : getIconInfo(current.type);

    return (
        <div
            className="emp-card px-5 py-4 h-[110px] flex flex-col justify-center relative overflow-hidden group cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
            onClick={() => navigate('/notifications')}
        >
            <div className="w-full flex items-start gap-3 animate-in fade-in slide-in-from-right-4 duration-500 key={currentIndex}">
                <div className={`p-2.5 rounded-xl ${bg} ${color} shadow-sm shrink-0 mt-0.5`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <span className={`text-[9px] font-black uppercase tracking-widest ${color} opacity-90 block mb-1`}>{current.title || current.type}</span>
                    <p className="text-xs font-bold text-slate-700 leading-snug line-clamp-2">{current.body || current.message}</p>
                </div>
            </div>

            {/* Dots Indicator */}
            <div className="absolute bottom-2 left-0 w-full flex justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {displayNotifications.map((_: any, idx: number) => (
                    <div key={idx} className={`h-1 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-4 bg-slate-800' : 'w-1.5 bg-slate-200'}`}></div>
                ))}
            </div>
        </div>
    );
};

// ==========================================
// EMPLOYEE DASHBOARD (COMPACT / HIGH DENSITY)
// ==========================================

const EmployeeDashboard = ({ user, dashboardData, navigate }: any) => {
    const [chartPeriod, setChartPeriod] = useState('Weekly');
    const [chartData, setChartData] = useState<any[]>([]);
    const [customLabels, setCustomLabels] = useState<string[] | undefined>(undefined);

    const [notifications, setNotifications] = useState<any[]>([]);
    const [learningResources, setLearningResources] = useState<any[]>([]);
    const [tasks, setTasks] = useState<any[]>([]);

    useEffect(() => {
        const fetchNotifications = async () => {
            // Keep real notification fetch or mock if needed
            try {
                const res = await api.get('/notifications/me');
                setNotifications(res.data);
            } catch (error) { console.error(error); }
        };
        const fetchLearning = async () => {
            try {
                const res = await api.get('/development/my-resources');
                setLearningResources(res.data);
            } catch (error) {
                console.error("Failed to fetch learning resources", error);
            }
        };
        const fetchTasks = async () => {
            // Mock Data
            setTasks([
                { title: 'Review Q4 Report', status: 'COMPLETED' },
                { title: 'Client Meeting Prep', status: 'IN_PROGRESS' },
                { title: 'Update Documentation', status: 'PENDING' }
            ]);
        };

        fetchNotifications();
        fetchLearning();
        fetchTasks();
    }, []);

    // ... existing hooks ...

    const [efficiencyPeriod, setEfficiencyPeriod] = useState('This Month');
    const [efficiencyScore, setEfficiencyScore] = useState(100);

    useEffect(() => {
        // Mock Data for Visual Testing
        if (chartPeriod === 'Weekly') {
            setChartData([
                { label: 'Mon', value: 4.5, displayValue: '4.5', subLabel: 'Mon' },
                { label: 'Tue', value: 6.8, displayValue: '6.8', subLabel: 'Tue' },
                { label: 'Wed', value: 5.2, displayValue: '5.2', subLabel: 'Wed' },
                { label: 'Thu', value: 8.5, displayValue: '8.5', subLabel: 'Thu' },
                { label: 'Fri', value: 7.2, displayValue: '7.2', subLabel: 'Fri' },
                { label: 'Sat', value: 9.0, displayValue: '9.0', subLabel: 'Sat' },
                { label: 'Sun', value: 8.5, displayValue: '8.5', subLabel: 'Sun' }
            ]);
            setCustomLabels(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
        } else {
            // Mock Monthly
            setChartData([
                { label: 'Week 1', value: 5.0, displayValue: '5.0', subLabel: 'Week 1' },
                { label: 'Week 2', value: 7.5, displayValue: '7.5', subLabel: 'Week 2' },
                { label: 'Week 3', value: 6.5, displayValue: '6.5', subLabel: 'Week 3' },
                { label: 'Week 4', value: 8.8, displayValue: '8.8', subLabel: 'Week 4' }
            ]);
            setCustomLabels(['Week 1', 'Week 2', 'Week 3', 'Week 4']);
        }
    }, [chartPeriod]);

    // Fetch Efficiency Data (Score)
    useEffect(() => {
        // Mock Data for Animation Test
        setTimeout(() => {
            setEfficiencyScore(86);
        }, 500); // Slight delay to let 100% initial state render first? 
        // Actually initial state is 100, then we set it to 86.
        // It will animate 100 -> 86.
    }, [efficiencyPeriod]);

    const displayedEfficiency = efficiencyScore; // Use real score

    const BTN_3D_ACTIVE = "bg-[#7BBDE8] text-white border-b-4 border-[#5fa4d3] shadow-lg scale-105 active:border-b-0 active:translate-y-1";

    return (
        <div className="space-y-4 animate-in fade-in duration-500">
            <style>{`
                @keyframes expandWidth { 
                    from { width: 0; } 
                }
            `}</style>
            {/* Header + Top Stats */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-2 -mt-5">
                <div>
                    <h1 className="text-3xl font-bold text-base-deep tracking-tight">
                        Welcome in, <span className="font-bold text-slate-600">{user?.firstName || 'User'}</span>
                    </h1>

                </div>

                {/* Attendance Widget - Top Right (Aligned with Welcome) */}
                <div className="hidden md:block">
                    <AttendanceWidget />
                </div>
            </div>

            {/* BENTO GRID */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 xl:gap-6">

                {/* COL 1: PROFILE & ACCORDION (Width 4) */}
                <div className="md:col-span-4 space-y-4">
                    {/* Redesigned Profile Card (Verona Style - Liquid Glass) */}
                    <div className="h-64 w-full emp-card relative flex flex-col group p-6">

                        <div className="flex items-start gap-6">
                            {/* Profile Image - Slightly overlapping or just distinct */}
                            <div className="shrink-0 relative">
                                <div className="w-20 h-20 rounded-full p-1 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] -mt-2 ml-2">
                                    <div className="w-full h-full rounded-full bg-slate-100 overflow-hidden" style={{ transform: 'translateZ(0)', isolation: 'isolate' }}>
                                        {user?.profileImage ? (
                                            <img
                                                src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`}
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.onerror = null;
                                                    target.src = `https://ui-avatars.com/api/?name=${user?.firstName}&background=random`;
                                                }}
                                                className="w-full h-full object-cover"

                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-300">{user?.firstName?.charAt(0)}</div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Header Info */}
                            <div className="pt-1">
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">{user?.firstName || 'User Name'}</h2>
                                <span className="inline-block mt-1 px-3 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full uppercase tracking-wider shadow-sm border border-blue-100">
                                    {user?.employee?.jobTitle || 'UI & UX DEVELOPER'}
                                </span>
                            </div>
                        </div>

                        {/* Motivational Quote */}
                        <div className="mt-4 pl-2 pr-4 relative z-10">
                            <p className="text-sm text-slate-500 font-medium italic leading-relaxed relative">
                                <span className="text-3xl text-slate-200 absolute -top-3 -left-2 font-serif">"</span>
                                Don't watch the clock; do what it does. Keep going.
                                <span className="text-xs text-slate-400 font-bold not-italic block mt-1 ml-1">— Sam Levenson</span>
                            </p>
                        </div>

                        {/* Actions Footer */}
                        <div className="mt-auto w-full flex items-center gap-3 pt-2">
                            {/* Show My Task */}
                            <button
                                className="flex-1 bg-[#7BBDE8] text-white h-11 rounded-full font-bold flex items-center justify-center gap-2 transition-all border-b-4 border-[#5fa4d3] shadow-[0_4px_0_rgb(95,164,211)] hover:shadow-[0_6px_0_rgb(95,164,211)] hover:-translate-y-1 active:border-b-0 active:translate-y-1 active:shadow-none group"
                                onClick={() => navigate('/tasks')}
                            >
                                <span>+</span> Show My Task
                            </button>

                            {/* Chat Button */}
                            <button
                                onClick={() => navigate('/teams')}
                                className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-slate-600 shadow-[0_8px_16px_-4px_rgba(0,0,0,0.1)] border border-slate-100 hover:shadow-[0_12px_24px_-4px_rgba(0,0,0,0.15)] hover:scale-110 hover:-translate-y-1 transition-all duration-300 active:scale-90 group relative"
                                title="Chat / Conversations"
                            >
                                <div className="absolute inset-0 bg-blue-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative z-10 group-hover:text-blue-600 transition-colors"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                            </button>

                            {/* Documents Button */}
                            <button
                                onClick={() => navigate('/documents')}
                                className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-slate-600 shadow-[0_8px_16px_-4px_rgba(0,0,0,0.1)] border border-slate-100 hover:shadow-[0_12px_24px_-4px_rgba(0,0,0,0.15)] hover:scale-110 hover:-translate-y-1 transition-all duration-300 active:scale-90 group relative"
                                title="Documents"
                            >
                                <div className="absolute inset-0 bg-orange-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <FileText className="w-5 h-5 relative z-10 group-hover:text-orange-500 transition-colors" />
                            </button>
                        </div>
                    </div>



                    {/* Learning Progress (Moved here) */}
                    <div
                        className="emp-card p-5 flex flex-col relative overflow-hidden h-[220px] cursor-pointer hover:shadow-xl hover:scale-[1.01] transition-all duration-300 group"
                        onClick={() => navigate('/development')}
                    >
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
                                <Laptop className="w-5 h-5 text-slate-900" />
                                Learning Progress
                            </h3>
                            <button className="text-[9px] bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-full text-blue-600 font-bold transition-colors">
                                View All
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
                            {learningResources.length > 0 ? learningResources.slice(0, 4).map((course, idx) => {
                                let progress = 0;
                                if (course.status === 'COMPLETED') progress = 100;
                                else if (course.status === 'IN_PROGRESS' || course.status === 'APPROVED') progress = 45;
                                else if (course.status === 'ASSIGNED') progress = 10;

                                const statusLabel = course.status === 'COMPLETED' ? 'Completed' : (course.status === 'IN_PROGRESS' ? 'Ongoing' : 'Pending');

                                return (
                                    <div key={idx} className="group/item animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-backwards" style={{ animationDelay: `${idx * 150}ms` }}>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-[10px] font-bold text-slate-700 truncate max-w-[120px]">{course.title}</span>
                                            <span className="text-[8px] font-extrabold uppercase tracking-wider text-blue-500">
                                                {statusLabel === 'Completed' ? '100%' : statusLabel === 'Pending' ? 'Start' : `${progress}%`}
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full bg-blue-50 rounded-full overflow-hidden relative">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 ease-out bg-[#7BBDE8] shadow-[0_0_10px_rgba(123,189,232,0.3)] relative ${progress === 100 ? 'animate-pulse' : ''}`}
                                                style={{
                                                    width: `${progress}%`,
                                                    animation: 'expandWidth 1.5s ease-out forwards'
                                                }}
                                            >
                                                {progress === 100 && (
                                                    <div className="absolute inset-0 bg-sky "></div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            }) : (
                                <div className="text-center py-4 text-xs text-slate-400">
                                    No active courses.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* COL 2: CHARTS & TIMERS (Width 5) */}
                < div className="md:col-span-5 space-y-4" >
                    {/* Row 1: Progress & Timer */}
                    < div className="grid grid-cols-2 gap-4 h-48" >
                        {/* Task Status Widget */}
                        < div
                            className="emp-card p-5 flex flex-col relative overflow-hidden h-full cursor-pointer hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] transition-all duration-300 hover:scale-[1.02] group"
                            onClick={() => navigate('/tasks')}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-slate-900" />
                                    Task Status
                                </h3>
                                <div className="w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                                    <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-emerald-600" />
                                </div>
                            </div>

                            <div className="flex-1 space-y-2.5 overflow-y-auto no-scrollbar">
                                {tasks.length > 0 ? tasks.slice(0, 5).map((task, idx) => {
                                    let statusColor = "text-orange-500";
                                    let statusBg = "bg-orange-50";
                                    let statusLabel = "Pending";

                                    if (task.status === 'COMPLETED') {
                                        statusColor = "text-emerald-600";
                                        statusBg = "bg-emerald-50";
                                        statusLabel = "Completed";
                                    } else if (task.status === 'IN_PROGRESS') {
                                        statusColor = "text-blue-600";
                                        statusBg = "bg-blue-50";
                                        statusLabel = "Ongoing";
                                    }

                                    return (
                                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 group-hover:border-emerald-100/50 transition-colors">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${task.status === 'COMPLETED' ? 'bg-emerald-500' : task.status === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-orange-400'}`}></div>
                                                <span className="text-[10px] font-bold text-slate-700 truncate">{task.title}</span>
                                            </div>
                                            <span className={`text-[8px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${statusBg} ${statusColor}`}>
                                                {statusLabel}
                                            </span>
                                        </div>
                                    );
                                }) : (
                                    <div className="text-center py-4 text-xs text-slate-400">
                                        No active tasks.
                                    </div>
                                )}
                            </div>
                        </div>


                        {/* Efficiency Overview */}
                        <div
                            className="emp-card p-4 flex flex-col justify-between relative cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
                            onClick={() => navigate('/performance')}
                        >
                            {/* Header Row aligned with Progress Card */}
                            <div className="flex justify-between items-start z-10">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                                        <Activity className="w-5 h-5 text-accent-main" /> Efficiency
                                    </h3>
                                    {/* Compact Period Toggle */}
                                    <div className="flex bg-slate-100/80 rounded-lg p-0.5" onClick={(e) => e.stopPropagation()}>
                                        {['This Month', 'Last Month', 'Yearly'].map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setEfficiencyPeriod(p)}
                                                className={`px-1.5 py-0.5 text-[8px] font-bold rounded-md transition-all whitespace-nowrap ${efficiencyPeriod === p
                                                    ? 'bg-[#7BBDE8] text-white shadow-md border-b-2 border-[#5fa4d3] active:border-b-0 active:translate-y-0.5'
                                                    : 'text-slate-500 hover:text-base-deep hover:bg-white'
                                                    }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 -rotate-45 text-slate-400" />
                            </div>

                            {/* Scaled Gauge */}
                            <div className="absolute inset-0 pt-14 flex items-center justify-center pointer-events-none">
                                <div className="w-28 h-28 relative flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 224 224">
                                        <circle cx="112" cy="112" r="90" stroke="#E2E8F0" strokeWidth="16" fill="transparent" opacity="0.5" />
                                        <circle
                                            cx="112" cy="112" r="90"
                                            stroke="#7BBDE8"
                                            strokeWidth="16"
                                            fill="transparent"
                                            strokeDasharray={565}
                                            strokeDashoffset={565 * (1 - (displayedEfficiency / 100))}
                                            strokeLinecap="round"
                                            className="drop-shadow-sm transition-all duration-1000 ease-out"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-black text-base-deep tracking-tighter">{displayedEfficiency}%</span>
                                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Score</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Performance Graph (Replacing Calendar) */}
                    <div
                        className="emp-card p-5 flex flex-col h-[300px] cursor-pointer hover:shadow-xl hover:scale-[1.01] transition-all duration-300"
                        onClick={() => navigate('/performance')}
                    >
                        <div className="flex items-center justify-start gap-4 mb-4">
                            <h3 className="text-lg font-bold text-base-deep flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-accent-main" /> Performance Analysis
                            </h3>
                            <div className="flex bg-slate-100/50 rounded-xl p-1 gap-1 border border-slate-200/50" onClick={(e) => e.stopPropagation()}>
                                {['Weekly', 'Monthly', 'Yearly'].map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setChartPeriod(p)}
                                        className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all transform duration-150 ${chartPeriod === p
                                            ? BTN_3D_ACTIVE
                                            : 'text-slate-500 hover:text-base-deep hover:bg-white'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex-1 w-full overflow-hidden">
                            <PerformanceGraph data={chartData} period={chartPeriod} customXLabels={customLabels} />
                        </div>
                    </div>
                </div>

                {/* COL 3: STATS & LIST (Width 3) */}
                <div className="md:col-span-3 space-y-4">
                    {/* Infinite Notification Widget (Replaces Onboarding) */}
                    <NotificationWidget dashboardData={dashboardData} navigate={navigate} />

                    {/* Quick Actions Stack */}
                    <QuickActionsStack dashboardData={dashboardData} chartData={chartData} />
                </div>

            </div>
        </div>
    );
};

// ==========================================
// ADMIN DASHBOARD (Imported from pages/AdminDashboard)
// ==========================================


// ==========================================
// MAIN PAGE COMPONENT
// ==========================================

const DashboardPage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const userRes = await api.get('/profile/me');
                setUser(userRes.data);

                // MOCK DATA for Crextio Demo
                setDashboardData({
                    pendingTasks: 4,
                    leavesUsed: 5,
                    totalEmployees: 42,
                    totalDepartments: 6,
                    todaysTasks: 2,
                    pendingLeaves: 1
                });
            } catch (error) {
                console.error("Dashboard Load Error", error);
                const localUser = localStorage.getItem('user');
                if (localUser) setUser(JSON.parse(localUser));
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) return null; // or loading spinner

    return (
        <div className="w-full max-w-[1600px] mx-auto pb-12">
            {user?.role === 'SUPER_ADMIN'
                ? <SuperAdminDashboard user={user} dashboardData={dashboardData || {}} />
                : user?.role === 'ADMIN'
                    ? <AdminDashboard user={user} dashboardData={dashboardData || {}} navigate={navigate} />
                    : <EmployeeDashboard user={user} dashboardData={dashboardData || {}} navigate={navigate} />
            }
        </div>
    );
};

export default DashboardPage;
