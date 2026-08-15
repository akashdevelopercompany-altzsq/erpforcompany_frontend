import React, { useState, useEffect } from 'react';
import { 
    Users, CheckCircle, Folder, Calendar, Clock, TrendingUp,
    ChevronDown, Megaphone, ChevronRight, UserCheck, UserX, AlertTriangle,
    Database, ArrowUpRight, ArrowDownRight, Briefcase, Plus, FileText,
    Send, HelpCircle, Star, Sun, Cloud, Thermometer, MessageSquare, Bell,
    Zap, Activity, ShieldAlert, Award
} from 'lucide-react';
import api from '../api/axios';

interface AdminDashboardProps {
    user: any;
    dashboardData: any;
    navigate: any;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, dashboardData: initialDashboardData, navigate }) => {
    // Dropdown periods
    const [taskPeriod, setTaskPeriod] = useState('This Month');
    const [projectPeriod, setProjectPeriod] = useState('This Month');
    const [leavePeriod, setLeavePeriod] = useState('This Month');
    const [attendancePeriod, setAttendancePeriod] = useState('This Week');
    const [performersPeriod, setPerformersPeriod] = useState('This Month');
    const [trendPeriod, setTrendPeriod] = useState('This Month');

    // Dynamic stats state from endpoint
    const [dynamicStats, setDynamicStats] = useState<any>(null);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/profile/dashboard');
                setDynamicStats(response.data);
            } catch (err) {
                console.error("Dashboard Stats Fetch failed", err);
            } finally {
                setLoadingStats(false);
            }
        };
        fetchStats();
    }, []);

    const departmentName = user?.department?.name || 'IT Department';

    // Helper to format values merging prop/API and fallbacks
    const empCount = dynamicStats?.totalEmployees || initialDashboardData?.totalEmployees || 42;

    // KPI stats mock merging dynamic values
    const kpis = [
        {
            title: 'Total Employees',
            value: empCount.toString(),
            trend: '↑ 10.9% from last month',
            trendColor: 'text-emerald-500',
            icon: Users,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            title: 'Active Projects',
            value: '8',
            trend: '4 Completed • 4 In Progress',
            trendColor: 'text-slate-400 dark:text-slate-500',
            icon: Folder,
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        {
            title: 'Task Completion',
            value: '76%',
            trend: '256 Completed • 80 Pending',
            trendColor: 'text-emerald-500',
            icon: CheckCircle,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        {
            title: 'Attendance Today',
            value: '90.5%',
            trend: '38 Present • 2 Absent • 2 Late',
            trendColor: 'text-slate-400 dark:text-slate-500',
            icon: Clock,
            color: 'text-teal-500',
            bg: 'bg-teal-500/10'
        },
        {
            title: 'Leave Requests',
            value: '12',
            trend: '6 Pending • 6 Approved',
            trendColor: 'text-rose-400',
            icon: Calendar,
            color: 'text-purple-500',
            bg: 'bg-purple-500/10'
        },
        {
            title: 'Department Productivity',
            value: '86%',
            trend: '↑ 2.7% from last week',
            trendColor: 'text-emerald-500',
            icon: TrendingUp,
            color: 'text-amber-500',
            bg: 'bg-amber-500/10'
        }
    ];

    // Projects
    const projects = [
        { name: 'Website Redesign', progress: 75, color: 'from-blue-500 to-cyan-400', pct: 75 },
        { name: 'Internal Dashboard', progress: 60, color: 'from-indigo-500 to-purple-400', pct: 60 },
        { name: 'Mobile App Revamp', progress: 40, color: 'from-rose-500 to-pink-400', pct: 40 },
        { name: 'AI Automation Tool', progress: 20, color: 'from-emerald-500 to-teal-400', pct: 20 },
    ];

    // Meetings
    const meetings = [
        { id: 1, title: 'Weekly Sync Meeting', time: '10:00 - 10:30 AM', duration: 'In 10m', status: 'ACTIVE', category: 'Tech' },
        { id: 2, title: 'Sprint Planning', time: '02:00 - 03:00 PM', duration: 'In 4h 10m', status: 'UPCOMING', category: 'Operations' }
    ];

    // Performers
    const performers = [
        { name: 'Arun Prakash', role: 'Completed 28 tasks', score: '98%', avatar: 'AP', color: 'bg-blue-500' },
        { name: 'Priya Dharshini', role: 'Completed 24 tasks', score: '96%', avatar: 'PD', color: 'bg-emerald-500' },
        { name: 'Vignesh M', role: 'Completed 21 tasks', score: '94%', avatar: 'VM', color: 'bg-amber-500' }
    ];

    // Activities
    const activities = [
        { text: 'Task "Database Optimization" completed by Arun Prakash', time: '1h ago', icon: CheckCircle, iconColor: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { text: 'Leave request submitted by Priya Dharshini', time: '3h ago', icon: Calendar, iconColor: 'text-purple-500', bg: 'bg-purple-500/10' },
        { text: 'Project "Website Redesign" updated by Vignesh M', time: '5h ago', icon: Folder, iconColor: 'text-blue-500', bg: 'bg-blue-500/10' }
    ];

    // Announcements
    const announcements = [
        { title: 'System Maintenance', date: 'Scheduled maintenance on May 18, 2026 10:00 PM', time: '2h ago', tagColor: 'bg-blue-500' },
        { title: 'New HR Policy Update', date: 'Please review the updated hybrid workspace policies.', time: '1d ago', tagColor: 'bg-emerald-500' },
        { title: 'Team Building Event', date: 'Join us for our monthly outing on May 25, 2026.', time: '2d ago', tagColor: 'bg-amber-500' }
    ];

    // Donut segment math - Split Layout
    const radius = 25;
    const circumference = 2 * Math.PI * radius;
    const segments = [
        { percentage: 45, color: '#3b82f6', offset: 0, label: 'Completed' },
        { percentage: 28, color: '#6366f1', offset: 45, label: 'In Progress' },
        { percentage: 18, color: '#f59e0b', offset: 73, label: 'Pending' },
        { percentage: 9, color: '#ef4444', offset: 91, label: 'Overdue' }
    ];

    // Employee Distribution segments - Split Layout
    const distributionRadius = 25;
    const distributionCircumference = 2 * Math.PI * distributionRadius;
    const distributionSegments = [
        { label: 'Developers', percentage: 43, count: 18, color: '#3b82f6', offset: 0 },
        { label: 'Designers', percentage: 16, count: 7, color: '#6366f1', offset: 43 },
        { label: 'QA', percentage: 14, count: 6, color: '#ef4444', offset: 59 },
        { label: 'Others', percentage: 27, count: 11, color: '#10b981', offset: 73 }
    ];

    return (
        <div className="h-full flex flex-col gap-4 overflow-hidden select-none">
            
            {/* ================= KPI CARDS ROW ================= */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 shrink-0">
                {kpis.map((kpi, index) => {
                    const Icon = kpi.icon;
                    return (
                        <div 
                            key={index} 
                            className="p-3.5 flex flex-col justify-between group hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] relative overflow-hidden h-[86px]"
                            style={{ boxShadow: `0 12px 30px rgba(0, 0, 0, 0.02), inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                        >
                            <div className="absolute top-[-30%] left-[-30%] w-[160%] h-[160%] bg-gradient-to-tr from-white/10 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                            
                            <div className="flex justify-between items-center w-full">
                                <span className="text-[11px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider leading-none">{kpi.title}</span>
                                <div className={`p-1.5 rounded-xl ${kpi.bg} ${kpi.color} flex items-center justify-center shrink-0`}>
                                    <Icon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="space-y-0.5 z-10 mt-1">
                                <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-none">{kpi.value}</h3>
                                <p className={`text-[10px] font-bold ${kpi.trendColor} leading-none truncate`}>{kpi.trend}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ================= DASHBOARD LAYOUT GRID ================= */}
            <div className="flex-1 grid grid-rows-3 gap-4 min-h-0 overflow-hidden">
                
                {/* ================= ROW 1 ================= */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 min-h-0 overflow-hidden">
                    
                    {/* Row 1, Col 1: Task Status Overview */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                                <Activity className="w-4 h-4 text-blue-500" />
                                Task Status
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">{taskPeriod}</span>
                        </div>

                        <div className="flex-1 flex items-center justify-between gap-4 min-h-0 py-1.5">
                            <div className="relative flex items-center justify-center w-16 h-16 shrink-0">
                                <svg className="w-16 h-16 transform -rotate-90">
                                    {segments.map((seg, idx) => {
                                        const strokeOffset = circumference * (1 - seg.percentage / 100);
                                        const strokeRotate = (seg.offset / 100) * 360;
                                        return (
                                            <circle
                                                key={idx}
                                                cx="32"
                                                cy="32"
                                                r={radius}
                                                fill="transparent"
                                                stroke={seg.color}
                                                strokeWidth="5.5"
                                                strokeDasharray={circumference}
                                                strokeDashoffset={strokeOffset}
                                                transform={`rotate(${strokeRotate} 32 32)`}
                                            />
                                        );
                                    })}
                                </svg>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <span className="text-base font-black text-slate-800 dark:text-white leading-none">256</span>
                                    <span className="text-[8px] font-bold uppercase text-slate-400 tracking-wider mt-0.5">Total</span>
                                </div>
                            </div>

                            <div className="flex-1 flex flex-col justify-center space-y-1.5 min-w-0 pr-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                                {segments.map((seg, idx) => (
                                    <div key={idx} className="flex items-center justify-between min-w-0 gap-1.5">
                                        <div className="flex items-center gap-1 min-w-0">
                                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }}></span>
                                            <span className="truncate leading-none">{seg.label}</span>
                                        </div>
                                        <span className="font-bold text-slate-800 dark:text-white shrink-0">{seg.percentage}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Row 1, Col 2: Project Progress */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                                <Briefcase className="w-4 h-4 text-indigo-500" />
                                Projects
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">{projectPeriod}</span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2.5 scrollbar-none pr-0.5 py-2">
                            {projects.slice(0, 3).map((proj, idx) => {
                                const acronym = proj.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
                                return (
                                    <div key={idx} className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-white/30 to-white/5 border border-white/40 shadow-sm flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-white shrink-0">
                                            {acronym}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                <span className="truncate mr-1">{proj.name}</span>
                                                <span className="font-bold text-slate-800 dark:text-white">{proj.pct}%</span>
                                            </div>
                                            <div className="w-full h-1.5 rounded-full bg-slate-200/40 overflow-hidden mt-0.5">
                                                <div 
                                                    className={`h-full rounded-full bg-gradient-to-r ${proj.color} transition-all duration-1000`} 
                                                    style={{ width: `${proj.pct}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <a href="/projects" className="text-[10.5px] font-bold text-blue-500 hover:text-blue-600 flex items-center justify-center gap-0.5 pt-1.5 border-t border-slate-200/10 shrink-0">
                            <span>View all projects</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                    </div>

                    {/* Row 1, Col 3: Attendance Overview */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                                <Activity className="w-4 h-4 text-teal-500" />
                                Attendance
                            </h4>
                            <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">{attendancePeriod}</span>
                        </div>

                        <div className="flex-1 flex flex-col justify-center min-h-0 py-1">
                            <div className="relative w-full h-[50px]">
                                <svg className="w-full h-full overflow-visible" viewBox="0 0 240 50" preserveAspectRatio="none">
                                    <line x1="0" y1="10" x2="240" y2="10" stroke="rgba(0,0,0,0.04)" strokeDasharray="3" />
                                    <line x1="0" y1="25" x2="240" y2="25" stroke="rgba(0,0,0,0.04)" strokeDasharray="3" />
                                    <line x1="0" y1="40" x2="240" y2="40" stroke="rgba(0,0,0,0.04)" strokeDasharray="3" />

                                    <path 
                                        d="M 10 32 C 50 20, 70 42, 110 12 C 150 20, 190 38, 230 20 L 230 48 L 10 48 Z" 
                                        fill="url(#attendanceGrad)"
                                    />

                                    <path 
                                        d="M 10 32 C 50 20, 70 42, 110 12 C 150 20, 190 38, 230 20" 
                                        fill="none" 
                                        stroke="#14b8a6" 
                                        strokeWidth="2.5" 
                                        strokeLinecap="round"
                                    />

                                    <circle cx="110" cy="12" r="3" fill="#14b8a6" stroke="#fff" strokeWidth="1.5" />
                                    <circle cx="230" cy="20" r="3" fill="#14b8a6" stroke="#fff" strokeWidth="1.5" />

                                    <defs>
                                        <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.2" />
                                            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.0" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500 border-t border-slate-200/10 pt-1.5 shrink-0">
                            <span>Mon - Sun Index</span>
                            <span className="text-emerald-500">90.5% Present Avg</span>
                        </div>
                    </div>

                    {/* Row 1, Col 4: Upcoming Meetings */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-purple-500" />
                                Meetings
                            </h4>
                            <span className="text-[10px] font-black text-blue-500 bg-blue-50/60 px-2 py-0.5 rounded-full border border-blue-100 shrink-0">Today</span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2 scrollbar-none pr-0.5 py-2">
                            {meetings.map((meet) => (
                                <div key={meet.id} className="p-2 bg-white/20 border border-white/30 rounded-xl flex items-center gap-2.5 hover:bg-white/40 transition-all cursor-pointer">
                                    <div className={`w-1 h-6 rounded-full shrink-0 ${
                                        meet.category === 'Tech' ? 'bg-blue-500' : 'bg-purple-500'
                                    }`}></div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex justify-between items-center text-xs font-semibold text-slate-800 dark:text-white leading-none">
                                            <span className="truncate mr-1">{meet.title}</span>
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded-full shrink-0 font-bold leading-none ${
                                                meet.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'
                                            }`}>{meet.status}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-medium mt-1 leading-none">{meet.time} • {meet.duration}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button onClick={() => navigate('/calendar')} className="w-full py-1 bg-blue-500/10 hover:bg-blue-50 text-blue-700 hover:text-white rounded-[18px] text-[10px] font-bold transition-all border border-blue-500/20 shrink-0 mt-1">
                            Schedule Meeting
                        </button>
                    </div>

                </div>

                {/* ================= ROW 2 ================= */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 min-h-0 overflow-hidden">
                    
                    {/* Row 2, Col 1: Leaves Summary */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-blue-500" />
                                Leaves Summary
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">{leavePeriod}</span>
                        </div>

                        <div className="flex-1 grid grid-cols-2 gap-2.5 min-h-0 py-2">
                            <div 
                                className="bg-amber-500/[0.04] border border-amber-500/15 rounded-xl flex flex-col items-center justify-center p-1 hover:scale-102 transition-transform"
                                style={{ boxShadow: `0 4px 12px rgba(80,120,255,0.01)` }}
                            >
                                <span className="text-xl font-extrabold text-slate-800 dark:text-white leading-none">6</span>
                                <span className="text-[9.5px] font-bold uppercase text-slate-400 dark:text-slate-500 mt-1 tracking-wider">Pending</span>
                            </div>
                            <div className="bg-emerald-500/[0.04] border border-emerald-500/15 rounded-xl flex flex-col items-center justify-center p-1 hover:scale-102 transition-transform">
                                <span className="text-xl font-extrabold text-emerald-500 leading-none">5</span>
                                <span className="text-[9.5px] font-bold uppercase text-slate-400 dark:text-slate-500 mt-1 tracking-wider">Approved</span>
                            </div>
                            <div className="bg-rose-500/[0.04] border border-rose-500/15 rounded-xl flex flex-col items-center justify-center p-1 hover:scale-102 transition-transform">
                                <span className="text-xl font-extrabold text-rose-500 leading-none">1</span>
                                <span className="text-[9.5px] font-bold uppercase text-slate-400 dark:text-slate-500 mt-1 tracking-wider">Rejected</span>
                            </div>
                            <div className="bg-slate-500/[0.04] border border-slate-500/15 rounded-xl flex flex-col items-center justify-center p-1 hover:scale-102 transition-transform">
                                <span className="text-xl font-extrabold text-slate-500 leading-none">0</span>
                                <span className="text-[9.5px] font-bold uppercase text-slate-400 dark:text-slate-500 mt-1 tracking-wider">Cancelled</span>
                            </div>
                        </div>

                        <a href="/leaves" className="text-[10.5px] font-bold text-blue-500 hover:text-blue-600 flex items-center justify-center gap-0.5 pt-1.5 border-t border-slate-200/10 shrink-0">
                            <span>View all leave requests</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                    </div>

                    {/* Row 2, Col 2: Top Performers */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <Award className="w-4 h-4 text-amber-500" />
                                Top Performers
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">{performersPeriod}</span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2.5 scrollbar-none pr-0.5 py-2">
                            {performers.slice(0, 3).map((perf, idx) => (
                                <div key={idx} className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className={`w-7.5 h-7.5 rounded-full ${perf.color} flex items-center justify-center text-white text-[10px] font-bold shrink-0 border border-white shadow-sm relative`}>
                                            <span className="translate-y-[-0.5px]">{perf.avatar}</span>
                                            {idx === 0 && <span className="absolute top-[-3px] right-[-3px] w-2.5 h-2.5 rounded-full bg-amber-400 text-[6px] font-black text-white flex items-center justify-center shadow-sm">1</span>}
                                        </div>
                                        <div className="min-w-0">
                                            <h5 className="text-xs font-semibold text-slate-800 dark:text-white leading-none truncate">{perf.name}</h5>
                                            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-none font-medium">{perf.role}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10.5px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/20 shrink-0">{perf.score}</span>
                                </div>
                            ))}
                        </div>

                        <a href="/performance" className="text-[10.5px] font-bold text-blue-500 hover:text-blue-600 flex items-center justify-center gap-0.5 pt-1.5 border-t border-slate-200/10 shrink-0">
                            <span>View full leaderboard</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                    </div>

                    {/* Row 2, Col 3: Recent Activities */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <Activity className="w-4 h-4 text-purple-500" />
                                Activities
                            </h4>
                            <button className="text-xs font-bold text-blue-500 hover:text-blue-600">View All</button>
                        </div>

                        <div className="flex-1 overflow-y-auto py-2 space-y-2.5 relative scrollbar-none pr-0.5">
                            <div className="absolute left-[9px] top-3.5 bottom-3.5 w-[1.5px] bg-slate-200/15 dark:bg-slate-700/15"></div>
                            {activities.slice(0, 3).map((act, idx) => {
                                const Icon = act.icon;
                                return (
                                    <div key={idx} className="flex gap-2.5 relative z-10 items-start">
                                        <div className={`w-5 h-5 rounded-full ${act.bg} ${act.iconColor} border border-white flex items-center justify-center shrink-0`}>
                                            <Icon className="w-2.5 h-2.5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug break-words">{act.text}</p>
                                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-none mt-0.5 block">{act.time}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Row 2, Col 4: Pending Approvals */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <ShieldAlert className="w-4 h-4 text-rose-500" />
                                Approvals
                            </h4>
                            <button className="text-xs font-bold text-blue-500 hover:text-blue-600">View All</button>
                        </div>

                        <div className="flex-1 flex flex-col justify-center py-2">
                            <div className="p-2.5 bg-gradient-to-tr from-white/20 to-white/5 border border-white/30 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
                                <div className="flex justify-between items-center">
                                    <span className="font-extrabold text-slate-800 dark:text-white truncate mr-1">Priya D.</span>
                                    <span className="text-purple-600 dark:text-purple-400 font-extrabold bg-purple-500/10 px-1.5 py-0.5 rounded text-[10px]">Leave</span>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-1 leading-none font-medium">May 21 - May 22 (2 days)</p>
                                <div className="flex gap-2 mt-2.5">
                                    <button onClick={() => navigate('/leaves')} className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all text-center text-[10px] font-bold shadow-sm">Approve</button>
                                    <button onClick={() => navigate('/leaves')} className="flex-1 py-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 rounded-lg transition-all text-center text-[10px] font-bold">Reject</button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* ================= ROW 3 ================= */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 min-h-0 overflow-hidden">
                    
                    {/* Row 3, Col 1: Department Performance */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <TrendingUp className="w-4 h-4 text-blue-500" />
                                Performance
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">{trendPeriod}</span>
                        </div>

                        <div className="flex-1 flex flex-col justify-center min-h-0 py-1">
                            <div className="relative w-full h-[50px]">
                                <svg className="w-full h-full overflow-visible" viewBox="0 0 240 50" preserveAspectRatio="none">
                                    <line x1="0" y1="10" x2="240" y2="10" stroke="rgba(0,0,0,0.03)" strokeDasharray="3" />
                                    <line x1="0" y1="25" x2="240" y2="25" stroke="rgba(0,0,0,0.03)" strokeDasharray="3" />
                                    <line x1="0" y1="40" x2="240" y2="40" stroke="rgba(0,0,0,0.03)" strokeDasharray="3" />

                                    <path d="M 10 40 C 60 30, 120 45, 180 15 C 200 10, 220 20, 230 12 L 230 48 L 10 48 Z" fill="url(#projGrad)" />
                                    <path d="M 10 30 C 50 40, 100 20, 150 35 C 190 40, 210 25, 230 18 L 230 48 L 10 48 Z" fill="url(#tasksGrad)" />

                                    <path d="M 10 40 C 60 30, 120 45, 180 15 C 200 10, 220 20, 230 12" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
                                    <path d="M 10 30 C 50 40, 100 20, 150 35 C 190 40, 210 25, 230 18" fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" />

                                    <defs>
                                        <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
                                            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                                        </linearGradient>
                                        <linearGradient id="tasksGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
                                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 border-t border-slate-200/10 pt-1.5 shrink-0 flex-wrap gap-1">
                            <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>Projects</span>
                            <span className="flex items-center gap-0.5"><span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>Tasks</span>
                        </div>
                    </div>

                    {/* Row 3, Col 2: Employee Distribution */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <Users className="w-4 h-4 text-blue-500" />
                                Distribution
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">Roles</span>
                        </div>

                        <div className="flex-1 flex items-center justify-between gap-4 min-h-0 py-1.5">
                            <div className="relative flex items-center justify-center w-16 h-16 shrink-0">
                                <svg className="w-16 h-16 transform -rotate-90">
                                    {distributionSegments.map((seg, idx) => {
                                        return (
                                            <circle
                                                key={idx}
                                                cx="32"
                                                cy="32"
                                                r={distributionRadius}
                                                fill="transparent"
                                                stroke={seg.color}
                                                strokeWidth="5.5"
                                                strokeDasharray={distributionCircumference}
                                                strokeDashoffset={distributionCircumference * (1 - seg.percentage / 100)}
                                                transform={`rotate(${(seg.offset / 100) * 360} 32 32)`}
                                            />
                                        );
                                    })}
                                </svg>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <span className="text-base font-black text-slate-800 dark:text-white leading-none">42</span>
                                    <span className="text-[8px] font-bold uppercase text-slate-400 tracking-wider mt-0.5">Total</span>
                                </div>
                            </div>

                            <div className="flex-1 flex flex-col justify-center space-y-1.5 min-w-0 pr-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                                {distributionSegments.map((seg, idx) => (
                                    <div key={idx} className="flex items-center justify-between min-w-0 gap-1.5">
                                        <div className="flex items-center gap-1 min-w-0">
                                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }}></span>
                                            <span className="truncate leading-none">{seg.label}</span>
                                        </div>
                                        <span className="font-bold text-slate-800 dark:text-white shrink-0">{seg.count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Row 3, Col 3: Quick Actions */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <Zap className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                                Quick Actions
                            </h4>
                            <span className="text-[10px] font-black text-slate-400 bg-white/40 px-2 py-0.5 rounded-full border border-white/20">Grid</span>
                        </div>

                        <div className="flex-1 grid grid-cols-4 grid-rows-2 gap-1.5 py-1 min-h-0">
                            <button 
                                onClick={() => navigate('/employees')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <Users className="w-4 h-4 text-blue-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Add Emp</span>
                            </button>
                            <button 
                                onClick={() => navigate('/tasks')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <CheckCircle className="w-4 h-4 text-emerald-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Assign</span>
                            </button>
                            <button 
                                onClick={() => navigate('/projects')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <Folder className="w-4 h-4 text-indigo-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Project</span>
                            </button>
                            <button 
                                onClick={() => navigate('/leaves')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <Calendar className="w-4 h-4 text-purple-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Leave</span>
                            </button>
                            <button 
                                onClick={() => navigate('/admin/analytics')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <FileText className="w-4 h-4 text-pink-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Report</span>
                            </button>
                            <button 
                                onClick={() => navigate('/announcements')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <Megaphone className="w-4 h-4 text-rose-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Notice</span>
                            </button>
                            <button 
                                onClick={() => navigate('/performance')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <TrendingUp className="w-4 h-4 text-teal-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">Perform</span>
                            </button>
                            <button 
                                onClick={() => navigate('/support')} 
                                className="p-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20 bg-white/10 hover:bg-white/30 shadow-sm"
                            >
                                <HelpCircle className="w-4 h-4 text-amber-500" />
                                <span className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">More</span>
                            </button>
                        </div>
                    </div>

                    {/* Row 3, Col 4: Announcements */}
                    <div 
                        className="p-3.5 flex flex-col justify-between shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] min-h-0 overflow-hidden relative"
                        style={{ boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6)` }}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/10 shrink-0">
                            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                                <Megaphone className="w-3.5 h-3.5 text-amber-500" />
                                Notices
                            </h4>
                            <a href="/announcements" className="text-xs font-bold text-blue-500 hover:text-blue-600 shrink-0">View All</a>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-2 scrollbar-none pr-0.5 py-2">
                            {announcements.slice(0, 3).map((ann, idx) => (
                                <div key={idx} className="flex gap-1.5 items-start">
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${ann.tagColor}`}></span>
                                    <div className="min-w-0">
                                        <h5 className="text-xs font-semibold text-slate-800 dark:text-white leading-tight truncate">{ann.title}</h5>
                                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5 font-medium">{ann.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Floating Robot illustration from screenshot */}
                        <div className="absolute bottom-1.5 right-2.5 w-8 h-8 pointer-events-none opacity-80 dark:opacity-60">
                            <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
                                <circle cx="32" cy="32" r="28" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
                                <rect x="20" y="24" width="24" height="18" rx="6" fill="#4F8DFF" />
                                <rect x="25" y="28" width="6" height="5" rx="1.5" fill="#fff" />
                                <rect x="33" y="28" width="6" height="5" rx="1.5" fill="#fff" />
                                <circle cx="28" cy="30.5" r="1.5" fill="#4F8DFF" />
                                <circle cx="36" cy="30.5" r="1.5" fill="#4F8DFF" />
                                <path d="M28 37 C30 39, 34 39, 36 37" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                                <circle cx="32" cy="18" r="3" fill="#8A6CFF" />
                                <line x1="32" y1="24" x2="32" y2="20" stroke="#8A6CFF" strokeWidth="2" />
                            </svg>
                        </div>
                    </div>

                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;
