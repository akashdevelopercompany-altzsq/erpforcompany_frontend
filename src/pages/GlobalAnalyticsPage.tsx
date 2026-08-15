import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { FileText, Download, TrendingUp, Users, CheckCircle, Clock, Layers, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import { Role } from '../types';

// Custom Tooltip for Charts
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/90 dark:bg-[#151515]/95 p-3 rounded-xl border border-white/45 dark:border-white/10 shadow-sm backdrop-blur-md">
                <p className="font-extrabold text-slate-800 dark:text-slate-200 mb-1 uppercase tracking-wider text-[10px]">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <p key={index} style={{ color: entry.color || '#3b82f6' }} className="text-[10px] font-bold uppercase tracking-wide">
                        {entry.name}: {entry.value}%
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const GlobalAnalyticsPage: React.FC = () => {
    const navigate = useNavigate();
    const [mounted, setMounted] = useState(false);
    const [userRole, setUserRole] = useState<Role | null>(null);

    useEffect(() => {
        setMounted(true);
        const fetchUser = async () => {
            try {
                const res = await api.get('/profile/me');
                setUserRole(res.data.role);
            } catch (err) {
                console.error("Failed to fetch user in analytics", err);
            }
        };
        fetchUser();
    }, []);

    // Mock Projects List for Selector
    const [projects] = useState([
        { id: '1', title: 'Website Redesign' },
        { id: '2', title: 'Mobile App' },
        { id: '3', title: 'Marketing Campaign' },
        { id: '4', title: 'Cloud Migration' }
    ]);

    // Reports State
    const [reports] = useState([
        { id: 1, title: 'Annual Project Summary', date: '2025', type: 'PDF' },
        { id: 2, title: 'Department Expenses', date: 'Q4 2025', type: 'XLSX' },
        { id: 3, title: 'Employee Performance Review', date: 'Jan 2026', type: 'PDF' },
        { id: 4, title: 'Resource Allocation Report', date: '2025', type: 'CSV' },
    ]);

    // Performance Analysis State
    const [perfFilter, setPerfFilter] = useState('Weekly');
    const [perfData, setPerfData] = useState({
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        values: [45, 52, 49, 60, 55, 65, 70]
    });

    // Update Performance Data on Filter Change
    useEffect(() => {
        if (perfFilter === 'Monthly') {
            setPerfData({
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                values: [55, 70, 60, 85]
            });
        } else if (perfFilter === 'Yearly') {
            setPerfData({
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                values: [40, 50, 65, 60, 75, 80, 70, 85, 90, 85, 95, 80]
            });
        } else {
            // Weekly (Default)
            setPerfData({
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                values: [45, 52, 49, 60, 55, 65, 70]
            });
        }
    }, [perfFilter]);

    // Generate Graph Points
    const generateGraphPoints = () => {
        const { values } = perfData;
        const width = 100;
        const step = width / (values.length - 1);

        const points = values.map((v, i) => `${i * step},${100 - v}`).join(' ');
        const areaPath = `M0,100 ${values.map((v, i) => `L${i * step},${100 - v}`).join(' ')} L100,100 Z`;

        return { points, areaPath };
    };

    const { points, areaPath } = generateGraphPoints();

    // Project Analytics State
    const [showProjectMenu, setShowProjectMenu] = useState(false);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0].id);
    const [projectStatusData, setProjectStatusData] = useState<any[]>([]);

    // Department Performance Data
    const [deptPerformanceData] = useState([
        { name: 'IT', performance: 92 },
        { name: 'HR', performance: 88 },
        { name: 'Sales', performance: 95 },
        { name: 'Finance', performance: 85 },
        { name: 'Marketing', performance: 78 },
        { name: 'Design', performance: 90 },
    ]);

    const isAdmin = userRole === Role.ADMIN;

    // Fetch Project Details
    useEffect(() => {
        const generateDemoPieData = (pid: string | null) => {
            const seed = pid ? pid.charCodeAt(0) + pid.charCodeAt(pid.length - 1) : 0;
            const completed = 30 + (seed % 20);
            const inProgress = 40 + (seed % 15);
            const pending = 20 - (seed % 10);
            const onHold = 100 - completed - inProgress - pending;

            return [
                { name: 'Completed', value: completed, color: isAdmin ? '#3b82f6' : '#06b6d4' },
                { name: 'In Progress', value: inProgress, color: isAdmin ? '#6366f1' : '#22d3ee' },
                { name: 'Pending', value: pending, color: isAdmin ? '#f59e0b' : '#0891b2' },
                { name: 'On Hold', value: Math.max(0, onHold), color: isAdmin ? '#ef4444' : '#164e63' }
            ];
        };

        setProjectStatusData(generateDemoPieData(selectedProjectId));
    }, [selectedProjectId, userRole]);

    // Dynamic Style Settings
    const CARD_STYLE = isAdmin
        ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005] hover:-translate-y-0.5"
        : "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300";

    const RECESSED_CARD_STYLE = isAdmin
        ? "bg-white/20 border border-white/30 rounded-xl p-4 overflow-hidden relative"
        : "bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[inset_10px_10px_20px_#bebebe,inset_10px_10px_20px_#ffffff] dark:shadow-neu-pressed-dark border border-white/40 dark:border-white/5 p-4 relative overflow-hidden transition-all duration-300";

    const BUTTON_STYLE = isAdmin
        ? "px-5 py-2.5 bg-blue-500/10 hover:bg-blue-500 text-blue-600 hover:text-white border border-blue-500/20 rounded-full font-black text-xs transition-all uppercase tracking-widest flex items-center gap-2 justify-center shadow-sm cursor-pointer"
        : "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center";

    const ICON_BOX_STYLE = isAdmin
        ? "w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-sm"
        : "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5";

    const SMALL_BUTTON_STYLE = isAdmin
        ? "px-3.5 py-1.5 bg-white/20 hover:bg-white/40 border border-white/45 text-slate-700 dark:text-slate-200 rounded-lg font-bold text-[10px] hover:translate-y-[-0.5px] transition-all uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        : "px-4 py-2 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-xl font-bold text-[10px] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:translate-y-[-1px] active:translate-y-[1px] active:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all uppercase tracking-wider flex items-center justify-center gap-2";

    return (
        <div className={isAdmin ? "space-y-6 pb-24 bg-transparent font-sans select-none" : "p-8 pb-20"}>
            {/* Header Section */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className={isAdmin ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight" : "text-4xl font-black text-slate-700 dark:text-white tracking-tighter uppercase drop-shadow-sm"}>
                        Global Analytics
                    </h1>
                    <p className={isAdmin ? "text-slate-500 dark:text-slate-400 mt-1 font-semibold text-[10px] tracking-wide" : "text-sm text-slate-500 dark:text-slate-200 font-bold mt-1"}>Overview of company performance and projects.</p>
                </div>
                <div className="flex gap-4">
                    <button className={BUTTON_STYLE}>
                        <Download className="w-4 h-4" />
                        Export All Data
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-6 pb-12">
                {/* ROW 1: Project Analytics + Dept Activities + Perf Analysis */}
                <div className="flex flex-col lg:flex-row gap-6 min-h-[340px]">
                    {/* 1. PROJECT ANALYTICS */}
                    <div className={`${CARD_STYLE} flex-1 shrink-0 flex flex-col min-h-[300px]`}>
                        <div className="shrink-0 flex items-center justify-between gap-4 z-10 mb-4">
                            <div className="flex items-center gap-3">
                                <div className={ICON_BOX_STYLE}>
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                                <h3 className={isAdmin ? "font-extrabold text-slate-800 dark:text-white text-sm uppercase tracking-tight" : "font-black text-slate-700 dark:text-white text-[18px] text-nowrap uppercase tracking-tight"}>Project Analytics</h3>
                            </div>

                            <div className="relative ml-auto">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowProjectMenu(!showProjectMenu); }}
                                    className={SMALL_BUTTON_STYLE}
                                >
                                    {selectedProjectId ? projects.find((p: any) => p.id === selectedProjectId)?.title : 'Select Project'}
                                    <ChevronDown className="w-3.5 h-3.5" />
                                </button>

                                {showProjectMenu && (
                                    <div className={isAdmin
                                        ? "absolute right-0 top-full mt-2 w-48 max-h-48 overflow-y-auto bg-white/95 dark:bg-[#151515]/95 border border-white/45 dark:border-white/10 rounded-2xl shadow-lg z-50 p-1.5 backdrop-blur-md"
                                        : "absolute right-0 top-full mt-2 w-48 max-h-48 overflow-y-auto bg-[#E5E5E5] dark:bg-[#151515] border border-white/50 dark:border-white/10 rounded-2xl shadow-[10px_10px_30px_rgba(0,0,0,0.155),5px_5px_20px_rgba(255,255,255,0.9)] dark:shadow-neu-dark z-50 p-2"
                                    }>
                                        {projects.map((p: any) => (
                                            <div
                                                key={p.id}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedProjectId(p.id);
                                                    setShowProjectMenu(false);
                                                }}
                                                className={isAdmin
                                                    ? "px-3 py-2 mb-1 hover:bg-slate-100 dark:hover:bg-[#252525] rounded-xl cursor-pointer text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:text-blue-500 transition-all uppercase tracking-wide"
                                                    : "px-3 py-2 mb-1 hover:bg-slate-200 dark:hover:bg-[#252525] rounded-xl cursor-pointer text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:text-cyan-600 truncate transition-all uppercase tracking-wide"
                                                }
                                            >
                                                {p.title}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={`${RECESSED_CARD_STYLE} flex-1 min-h-[220px]`}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={projectStatusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={70}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {projectStatusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} style={{ filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.15))' }} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend
                                        verticalAlign="bottom"
                                        height={36}
                                        iconType="circle"
                                        iconSize={6}
                                        formatter={(value) => <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 ml-1 uppercase tracking-wider">{value}</span>}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* 2. DEPARTMENT ACTIVITIES */}
                    <div className={`${CARD_STYLE} flex-1 shrink-0 flex flex-col justify-between min-w-0 min-h-[300px]`}>
                        <div className="shrink-0 flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={ICON_BOX_STYLE}>
                                    <Users className="w-5 h-5" />
                                </div>
                                <h3 className={isAdmin ? "font-extrabold text-slate-800 dark:text-white text-sm uppercase tracking-tight" : "font-black text-slate-700 dark:text-white text-[18px] uppercase tracking-tight"}>Dept Activities</h3>
                            </div>
                        </div>

                        <div className={`${RECESSED_CARD_STYLE} flex-1 w-full min-h-[220px]`}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={deptPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={16}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.2} />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                                        axisLine={false}
                                        tickLine={false}
                                        dy={10}
                                    />
                                    <YAxis
                                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                    <Bar
                                        dataKey="performance"
                                        radius={[4, 4, 4, 4]}
                                        stroke="none"
                                        filter="drop-shadow(2px 2px 4px rgba(0,0,0,0.15))"
                                    >
                                        {deptPerformanceData.map((entry, index) => (
                                            <Cell 
                                                key={`cell-${index}`} 
                                                fill={isAdmin 
                                                    ? ['#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#10b981', '#14b8a6'][index % 6]
                                                    : ['#06b6d4', '#22d3ee', '#0891b2', '#164e63', '#67e8f9', '#0e7490'][index % 6]
                                                } 
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* 3. PERFORMANCE ANALYSIS */}
                    <div className={`${CARD_STYLE} flex-[1.5] shrink-0 flex flex-col min-h-[300px]`}>
                        <div className="shrink-0 flex items-center justify-between mb-4">
                            <h3 className={isAdmin ? "font-extrabold text-slate-800 dark:text-white text-sm uppercase tracking-tight" : "font-black text-slate-700 dark:text-white text-[18px] uppercase tracking-tight"}>Performance Analysis</h3>
                            <div className={isAdmin
                                ? "flex bg-white/20 border border-white/30 rounded-full p-1 gap-1.5 h-fit shadow-sm"
                                : "flex bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark rounded-xl p-1 gap-1 h-fit border border-white/20 dark:border-white/5"
                            }>
                                {['Weekly', 'Monthly', 'Yearly'].map((filter) => (
                                    <button
                                        key={filter}
                                        onClick={(e) => { e.stopPropagation(); setPerfFilter(filter); }}
                                        className={perfFilter === filter
                                            ? (isAdmin
                                                ? "px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-wider bg-blue-500 text-white shadow-sm"
                                                : "px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all border border-transparent uppercase tracking-wider bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark")
                                            : (isAdmin
                                                ? "px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-white/20 transition-all duration-200"
                                                : "text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400")
                                        }
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 w-full relative flex flex-col justify-end overflow-hidden pb-1">
                            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 pb-4">
                                {[0, 50, 100].map((val, i) => (
                                    <div key={i} className="w-full h-px bg-slate-400 border-t border-dashed border-slate-400 relative"></div>
                                ))}
                            </div>

                            <div className="w-full h-full flex items-end justify-between gap-1 relative z-10 pl-1 pb-4">
                                {perfData.values.map((v, i) => (
                                    <div key={i} className="flex flex-col items-center flex-1 relative h-full justify-end group">
                                        <div 
                                            className={isAdmin
                                                ? "w-2.5 h-2.5 rounded-full bg-blue-500 border border-white shadow-sm transition-all duration-500 ease-out group-hover:scale-125 z-20"
                                                : "w-3 h-3 rounded-full bg-cyan-500 border border-white shadow-[3px_3px_6px_#b8b9be,3px_3px_6px_#ffffff] transition-all duration-500 ease-out group-hover:scale-125 z-20"
                                            } 
                                            style={{ marginBottom: `calc(${mounted ? v : 0}% - 6px)` }}
                                        ></div>
                                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-300 absolute -bottom-6 truncate w-full text-center uppercase tracking-wider">{perfData.labels[i]}</span>
                                    </div>
                                ))}
                            </div>

                            <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-0 pl-1 pb-4" viewBox="0 0 100 100" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={isAdmin ? "#3b82f6" : "#06b6d4"} stopOpacity="0.4" />
                                        <stop offset="100%" stopColor={isAdmin ? "#3b82f6" : "#06b6d4"} stopOpacity="0" />
                                    </linearGradient>
                                </defs>
                                <path d={areaPath} fill="url(#gradientArea)" stroke="none" className="transition-all duration-500 ease-out" />
                                <polyline
                                    points={points}
                                    fill="none"
                                    stroke={isAdmin ? "#3b82f6" : "#06b6d4"}
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="drop-shadow-sm transition-all duration-500 ease-out"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* 2. Analytics Reports Section */}
                <div className={`${CARD_STYLE} w-full mb-4`}>
                    <div className="flex items-center gap-3 mb-8">
                        <div className={ICON_BOX_STYLE}>
                            <FileText className="w-5 h-5" />
                        </div>
                        <h2 className={isAdmin ? "text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight" : "text-xl font-black text-slate-700 dark:text-white uppercase tracking-tight"}>Analytics Reports</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {reports.map((report) => (
                            <div 
                                key={report.id} 
                                className={isAdmin
                                    ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005] hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(80,120,255,0.08)] cursor-pointer group"
                                    : `${CARD_STYLE} !p-6 !shadow-[10px_10px_20px_#bebebe,10px_10px_20px_#ffffff] dark:!shadow-neu-dark hover:!shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:!shadow-neu-pressed-dark cursor-pointer group`
                                }
                            >
                                <div className="flex items-start justify-between mb-6">
                                    <div className={isAdmin
                                        ? "p-2.5 rounded-xl bg-white/20 border border-white/30"
                                        : "p-3 rounded-2xl bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark"
                                    }>
                                        <FileText className={isAdmin ? "w-5 h-5 text-blue-500" : "w-6 h-6 text-cyan-600 dark:text-cyan-400"} />
                                    </div>
                                    <span className={isAdmin
                                        ? "text-[9.5px] font-bold px-2 py-0.5 rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-sm"
                                        : "text-[10px] font-black px-2 py-1 rounded-lg bg-[#E5E5E5] dark:bg-[#151515] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400"
                                    }>
                                        {report.type}
                                    </span>
                                </div>

                                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm mb-1.5 line-clamp-2 min-h-[40px] uppercase tracking-wide leading-tight">{report.title}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-6">{report.date}</p>

                                <button className={SMALL_BUTTON_STYLE + " w-full"}>
                                    <Download className="w-3.5 h-3.5" />
                                    Download
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                        { label: 'Avg Task Time', value: '4.2h', icon: Clock },
                        { label: 'Completion Rate', value: '94%', icon: CheckCircle },
                        { label: 'Active Projects', value: '24', icon: TrendingUp },
                        { label: 'Total Reports', value: '156', icon: Layers },
                    ].map((stat, i) => (
                        <div key={i} className={`${CARD_STYLE} flex items-center justify-between !p-6 hover:scale-[1.02] group`}>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                <p className={isAdmin 
                                    ? "text-2xl font-black text-slate-800 dark:text-white group-hover:text-blue-500 transition-colors"
                                    : "text-2xl font-black text-slate-700 dark:text-white group-hover:text-cyan-600 transition-colors"
                                }>{stat.value}</p>
                            </div>
                            <stat.icon className={isAdmin
                                ? "w-7 h-7 text-blue-500/50 group-hover:text-blue-500 group-hover:scale-110 rotate-0 group-hover:rotate-12 transition-all duration-300"
                                : "w-8 h-8 text-cyan-500/50 group-hover:text-cyan-500 group-hover:scale-110 rotate-0 group-hover:rotate-12 transition-all duration-300"
                            } />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GlobalAnalyticsPage;
