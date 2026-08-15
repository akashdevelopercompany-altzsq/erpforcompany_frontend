import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
    Activity, Clock, Calendar, CheckCircle, MoreHorizontal,
    TrendingUp, ArrowUpRight, ArrowDownRight, Users,
    Briefcase, FileText, ChevronDown, CalendarCheck, Info,
    Building, Monitor, HeartHandshake, Truck, LifeBuoy,
    Banknote, Scale, Megaphone, Play, Pause, Sliders, Loader
} from 'lucide-react';
import MeetingDetailsModal, { type Meeting } from './MeetingDetailsModal';
import RemindersModal, { type Reminder } from './RemindersModal';
import MeetingsListModal from './MeetingsListModal';

// Styles
const CARD_STYLE = "super-admin-card rounded-[30px] p-8 relative overflow-visible group transition-all duration-300 hover:translate-y-0.5 border border-neu-border bg-neu-bg";

const generateColorPalette = (count: number) => {
    return Array.from({ length: count }, (_, i) => {
        // Warm Spectrum: Pink (335) -> Red -> Orange -> Yellow (60 [420])
        // "Highest value should be dominated" (Index 0 = Pink/Red) -> "Lowest should be low fade" (Index N = Yellow/Light)
        const totalSpread = 85; // 335 to 420
        const step = count > 1 ? totalSpread / (count - 1) : 0;
        let hue = 335 + (i * step);
        if (hue > 360) hue -= 360;

        // Lightness: 50% (Rich) -> 80% (Pale/Fade)
        const lightness = 50 + (i * (30 / Math.max(count - 1, 1)));

        return `hsl(${Math.round(hue)}, 95%, ${Math.round(lightness)}%)`;
    });
};

const SuperAdminOverview = ({ user, dashboardData, departmentCount, projectCount, leaveCount, todayTasks, onAssignTaskClient, meetings, onNewMeeting, projects }: any) => {
    const navigate = useNavigate();
    const [mounted, setMounted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setMounted(true);
        const timer = setTimeout(() => setIsLoading(false), 1000); // Simulate loading animation
        return () => clearTimeout(timer);
    }, []);

    const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
    const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);

    const handleMeetingClick = (meeting: any) => {
        setSelectedMeeting(meeting);
        setIsMeetingModalOpen(true);
    };

    // Meetings List Modal State
    const [isMeetingsListModalOpen, setIsMeetingsListModalOpen] = useState(false);

    // Reminders Modal State
    const [isRemindersModalOpen, setIsRemindersModalOpen] = useState(false);

    // Mock Reminders Data
    const remindersList: Reminder[] = [
        { t: 'DATA TEST', p: 'H', c: 'text-cyan-700 bg-cyan-100 dark:text-cyan-200 dark:bg-cyan-900/30', time: '09:30 AM' },
        { t: 'REPORT', p: 'M', c: 'text-sky-600 bg-sky-100 dark:text-sky-200 dark:bg-sky-900/30', time: '10:30 AM' },
        { t: 'MEET', p: 'L', c: 'text-blue-500 bg-blue-100 dark:text-blue-200 dark:bg-blue-900/30', time: '02:00 PM' },
    ];

    // Scroll States for conditional Fading
    const [meetingsScrolled, setMeetingsScrolled] = useState(false);
    const [quickActionsScrolled, setQuickActionsScrolled] = useState(false);
    const [tasksScrolled, setTasksScrolled] = useState(false);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>, setter: (v: boolean) => void) => {
        const target = e.currentTarget;
        setter(target.scrollTop > 10);
    };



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

    // Generate Graph Points (Employee Dashboard Style)
    const generateGraphPoints = () => {
        const { values } = perfData;
        const width = 100;
        const height = 100;
        const step = width / (values.length - 1);

        // Calculate points string for Polyline
        const points = values.map((v, i) => `${i * step},${100 - v}`).join(' ');

        // Calculate Path d command for Area (Close the loop)
        const areaPath = `M0,100 ${values.map((v, i) => `L${i * step},${100 - v}`).join(' ')} L100,100 Z`;

        return { points, areaPath };
    };

    const { points, areaPath } = generateGraphPoints();

    // Project Analytics State
    const [showProjectMenu, setShowProjectMenu] = useState(false);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [projectDetails, setProjectDetails] = useState<any>(null);
    const [projectStats, setProjectStats] = useState<{
        approved: number;
        pending: number;
        rejected: number;
        approvedCount: number;
        pendingCount: number;
        rejectedCount: number;
        deptStats?: any[];
    }>({ approved: 0, pending: 0, rejected: 0, approvedCount: 0, pendingCount: 0, rejectedCount: 0, deptStats: [] });

    // Select first project by default
    useEffect(() => {
        if (projects && projects.length > 0 && !selectedProjectId) {
            setSelectedProjectId(projects[0].id);
        }
    }, [projects]);

    // Fetch Project Details & Calc Stats By Department
    useEffect(() => {
        const generateDemoData = (pid: string | null) => {
            const seed = pid ? pid.charCodeAt(0) + pid.charCodeAt(pid.length - 1) : 0;
            const departments = ['IT', 'Design', 'Marketing', 'Sales', 'Ops'];

            // 1. Generate Raw Data
            const rawData = departments.map((name, i) => {
                const total = 5 + ((seed + i * 7) % 15);
                const approved = Math.floor(total * (0.4 + ((seed + i * 3) % 50) / 100));
                const rejected = Math.floor((total - approved) * 0.2);
                const pending = total - approved - rejected;
                const percentage = Math.round((approved / total) * 100);
                return { name, total, approved, rejected, pending, percentage };
            });

            // 2. Sort by Percentage Descending (Highest to Lowest)
            rawData.sort((a, b) => b.percentage - a.percentage);

            // 3. Assign Colors (Dominant Orange -> Lowest)
            const palette = generateColorPalette(rawData.length);
            return rawData.map((data, i) => ({
                ...data,
                color: palette[i]
            }));
        };

        const fetchDetails = async () => {
            if (!selectedProjectId) return;
            try {
                const res = await api.get(`/projects/${selectedProjectId}`);
                setProjectDetails(res.data);

                // Group Reports by Department
                if (res.data.reports && res.data.reports.length > 0) {
                    const deptMap = new Map();

                    res.data.reports.forEach((r: any) => {
                        const deptName = r.employee?.user?.department?.name || 'Unassigned';
                        if (!deptMap.has(deptName)) {
                            deptMap.set(deptName, { total: 0, approved: 0, pending: 0, rejected: 0 });
                        }
                        const stats = deptMap.get(deptName);
                        stats.total++;
                        if (r.status === 'APPROVED' || r.status === 'VERIFIED_L2') stats.approved++;
                        else if (r.status === 'REJECTED') stats.rejected++;
                        else stats.pending++;
                    });

                    // 1. Calculate Stats
                    let deptStats = Array.from(deptMap.entries()).map(([name, stats]: any) => {
                        const percentage = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;
                        return { name, ...stats, percentage };
                    });

                    // 2. Sort by Percentage Descending
                    deptStats.sort((a: any, b: any) => b.percentage - a.percentage);

                    // 3. Assign Colors
                    const palette = generateColorPalette(deptStats.length);
                    deptStats = deptStats.map((stat: any, index: number) => ({
                        ...stat,
                        color: palette[index]
                    }));

                    setProjectStats({ deptStats } as any);
                } else {
                    // Fallback to Demo Data if no reports
                    setProjectStats({ deptStats: generateDemoData(selectedProjectId) } as any);
                }
            } catch (error) {
                console.error("Failed to fetch project details", error);
                setProjectStats({ deptStats: generateDemoData(selectedProjectId) } as any);
            }
        };

        fetchDetails();
    }, [selectedProjectId]);

    if (isLoading) {
        return (
            <div className="flex h-[80vh] w-full items-center justify-center">
                <Loader className="w-10 h-10 text-cyan-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-[34px] pb-4">
            <style>{`
                :root {
                    --chart-shadow: #a3b1c6;
                    --chart-highlight: #ffffff;
                    --chart-inset-shadow: #a3b1c6;
                }
                .dark {
                    --chart-shadow: #000000;
                    --chart-highlight: #2a2a2a;
                    --chart-inset-shadow: #000000;
                }
                html.dark {
                    --chart-shadow: #000000;
                    --chart-highlight: #2a2a2a;
                    --chart-inset-shadow: #000000;
                }
            `}</style>

            {/* =======================
                TOP ROW (4 Cards)
               ======================= */}
            <div className={`flex flex-col lg:flex-row gap-[34px] h-auto lg:h-[340px] flex-shrink-0`}>

                {/* WRAPPER: MAJOR BLOCK (Cols 1-3) - (76.4% - 24.45px) */}
                <div className="basis-[calc(76.4%_-_17px)] shrink-0 flex flex-col lg:flex-row gap-[34px] h-full min-h-0">

                    {/* COLUMN 1: ANALYTICS + TOTAL DEPT */}
                    <div className="flex flex-col gap-[34px] h-full lg:basis-[calc(33.3333%_-_22.67px)] shrink-0">
                        {/* 1.1 PROJECT ANALYTICS */}
                        <div
                            onClick={() => navigate('/admin/analytics')}
                            className={`${CARD_STYLE} !p-[13px] min-h-[200px] h-auto flex flex-col relative cursor-pointer group hover:shadow-neu-pressed-sm transition-all duration-300`}
                        >
                            <div className="shrink-0 flex items-center justify-between gap-4 relative z-50 mb-[13px]">
                                <h3 className="font-bold text-[18px] text-nowrap sa-card-title dark:text-dark-heading">Project Analytics</h3>

                                {/* Select Project Button */}
                                <div className="relative ml-auto">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setShowProjectMenu(!showProjectMenu); }}
                                        className="flex items-center gap-2 text-[10px] font-bold text-neu-text-muted bg-neu-bg 
                                    shadow-neu-flat-sm
                                    hover:shadow-neu-flat
                                    active:shadow-neu-pressed-sm
                                    hover:-translate-y-0.5
                                    px-3 py-1.5 rounded-lg transition-all border border-neu-border"
                                    >
                                        {selectedProjectId ? projects?.find((p: any) => p.id === selectedProjectId)?.title.substring(0, 8) + '...' : 'Select'}
                                        <ChevronDown className="w-3 h-3 text-[#8fd8f9]" />
                                    </button>

                                    {showProjectMenu && (
                                        <div className="absolute right-0 top-full mt-2 w-40 max-h-48 overflow-y-auto bg-neu-bg/95 backdrop-blur-xl border border-neu-border rounded-2xl shadow-neu-flat z-50 p-2">
                                            {projects && projects.length > 0 ? projects.map((p: any) => (
                                                <div
                                                    key={p.id}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedProjectId(p.id);
                                                        setShowProjectMenu(false);
                                                    }}
                                                    className="px-2 py-2 mb-1 hover:bg-neu-surface hover:shadow-neu-pressed-sm rounded-xl cursor-pointer text-[7px] font-bold text-neu-text-muted hover:text-[#8fd8f9] truncate transition-all"
                                                >
                                                    {p.title}
                                                </div>
                                            )) : (
                                                <div className="px-2 py-1 text-[7px] text-slate-500 dark:text-slate-400 font-bold text-center">No Projects</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* 2. MAIN CONTENT: Legends (Left) - Chart (Center) - Legends (Right) */}
                            <div className="flex-1 shrink-0 flex items-center justify-between relative min-h-0 py-2 px-1">

                                {/* LEFT LEGENDS */}
                                <div className="flex flex-col gap-1.5 justify-center flex-1 max-w-[30%]">
                                    {projectStats?.deptStats?.slice(0, Math.ceil((projectStats?.deptStats?.length || 0) / 2)).map((dept: any, i: number) => (
                                        <div key={i} className="flex items-center gap-1.5 justify-start">
                                            <div className="w-1.5 h-1.5 rounded-full shadow-sm shrink-0" style={{ backgroundColor: dept.color }}></div>
                                            <span className="text-[9px] font-bold text-slate-500 dark:text-slate-200 truncate leading-tight">
                                                {dept.name} <span className="opacity-70 text-[8px] block">{dept.percentage}%</span>
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* CENTER CHART */}
                                <div className="shrink-0 relative h-[130px] w-[130px] flex items-center justify-center group cursor-pointer hover:scale-105 transition-transform duration-500 ease-out mx-auto z-10">
                                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                        <defs>
                                            <filter id="metallic-shadow" x="-50%" y="-50%" width="200%" height="200%">
                                                <feDropShadow dx="3" dy="3" stdDeviation="3" floodColor="var(--chart-shadow)" floodOpacity="0.6" />
                                                <feDropShadow dx="-3" dy="-3" stdDeviation="3" floodColor="var(--chart-highlight)" floodOpacity="0.8" />
                                            </filter>
                                            <filter id="metallic-inset" x="-20%" y="-20%" width="140%" height="140%">
                                                <feFlood floodColor="var(--chart-inset-shadow)" floodOpacity="0.5" result="shadow" />
                                                <feComposite in2="SourceGraphic" in="shadow" operator="in" />
                                                <feOffset dx="2" dy="2" />
                                                <feGaussianBlur stdDeviation="2" />
                                                <feComposite in2="SourceGraphic" operator="atop" />
                                            </filter>
                                        </defs>

                                        {projectStats?.deptStats && projectStats.deptStats.length > 0 ? (
                                            projectStats.deptStats.map((dept: any, index: number) => {
                                                const count = projectStats.deptStats?.length || 1;
                                                const maxRadius = 42;
                                                const step = count > 5 ? 30 / count : 5;
                                                const stroke = count > 5 ? Math.max(2, 20 / count) : 4;

                                                const radius = maxRadius - (index * step);
                                                if (radius <= 0) return null;

                                                const circumference = 2 * Math.PI * radius;
                                                const dashArray = (dept.percentage / 100) * circumference;

                                                return (
                                                    <React.Fragment key={index}>
                                                        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth={stroke + 2} className="stroke-[#BFC9D1] dark:stroke-[#333] drop-shadow-[1px_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-[1px_1px_2px_rgba(0,0,0,0.5)]" style={{ filter: 'inset(2px 2px 5px rgba(0,0,0,0.2))' }} />
                                                        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth={stroke + 2} className="stroke-[#BFC9D1] dark:stroke-[#333]" style={{ filter: 'url(#metallic-inset)' }} />
                                                        <circle
                                                            cx="50"
                                                            cy="50"
                                                            r={radius}
                                                            fill="none"
                                                            stroke={dept.color}
                                                            strokeWidth={stroke}
                                                            strokeDasharray={`${circumference}`}
                                                            strokeDashoffset={mounted ? circumference - dashArray : circumference}
                                                            strokeLinecap="round"
                                                            className="transition-all duration-1000 ease-out"
                                                            style={{ filter: 'url(#metallic-shadow)' }}
                                                        />
                                                    </React.Fragment>
                                                );
                                            })
                                        ) : (
                                            <circle cx="50" cy="50" r="40" fill="none" stroke="#bebebe" strokeWidth="6" />
                                        )}
                                    </svg>

                                    {/* Total Stat (Centered) */}
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <span className="text-[10px] font-black text-slate-800 dark:text-white drop-shadow-[1px_1px_0px_rgba(0,0,0,0.5)]">
                                            {Math.round(projectStats?.deptStats?.reduce((acc: number, curr: any) => acc + curr.percentage, 0) / (projectStats?.deptStats?.length || 1))}%
                                        </span>
                                        <span className="text-[6px] font-bold text-slate-500 dark:text-slate-200 uppercase tracking-wider">Total</span>
                                    </div>
                                </div>

                                {/* RIGHT LEGENDS */}
                                <div className="flex flex-col gap-1.5 justify-center flex-1 max-w-[30%]">
                                    {projectStats?.deptStats?.slice(Math.ceil((projectStats?.deptStats?.length || 0) / 2)).map((dept: any, i: number) => (
                                        <div key={i} className="flex items-center gap-1.5 justify-end text-right">
                                            <span className="text-[9px] font-bold text-slate-500 dark:text-slate-200 truncate leading-tight">
                                                {dept.name} <span className="opacity-70 text-[8px] block">{dept.percentage}%</span>
                                            </span>
                                            <div className="w-1.5 h-1.5 rounded-full shadow-sm shrink-0" style={{ backgroundColor: dept.color }}></div>
                                        </div>
                                    ))}
                                </div>

                            </div>
                        </div>

                        {/* 2.1 TOTAL DEPARTMENTS (Moved) */}
                        <div
                            onClick={() => navigate('/departments')}
                            className={`${CARD_STYLE} !p-[8px] flex-1 flex flex-col justify-between relative group cursor-pointer transition-all duration-300 hover:shadow-neu-pressed-sm`}
                        >
                            <h3 className="font-bold text-[18px] border-l-[4px] border-orange-500 pl-3 mt-1 relative z-10 transition-colors flex items-center gap-2 sa-card-title dark:text-white">
                                Total Department
                                <Building className="w-5 h-5 text-[#8fd8f9]" />
                            </h3>
                            <div className="flex items-end justify-end relative z-10">
                                <div className="w-14 h-14 rounded-full sa-kpi-circle flex items-center justify-center">
                                    <span className="text-[20px] font-black text-orange-500 dark:text-orange-400 group-hover:scale-110 transition-transform">{departmentCount || 0}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* COLUMN 2: TASKS + TOTAL PROJECTS */}
                    <div className="flex flex-col gap-[34px] h-full lg:basis-[calc(33.3333%_-_22.67px)] shrink-0">
                        {/* 1.2 TODAY'S TASKS */}
                        <div
                            onClick={() => navigate('/tasks')}
                            className={`${CARD_STYLE} !p-[13px] min-h-[200px] h-auto flex flex-col cursor-pointer group hover:shadow-neu-pressed-sm transition-all duration-300`}
                        >
                            <div className="shrink-0 flex items-center justify-between mb-[13px]">
                                <h3 className="font-bold text-[18px] sa-card-title dark:text-white">
                                    Today's tasks
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="sa-pill text-orange-500 dark:text-orange-400 px-3 py-1 rounded-xl text-[11px] font-extrabold">{todayTasks?.length || 0}</span>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onAssignTaskClient(); }}
                                        className="flex items-center gap-2 text-[10px] font-bold sa-action-btn 
                                    shadow-neu-flat-sm
                                    hover:shadow-neu-flat
                                    active:shadow-neu-pressed-sm
                                    hover:-translate-y-0.5
                                    px-3 py-1.5 rounded-lg transition-all border border-neu-border text-neu-text-muted"
                                    >
                                        Assign Task
                                    </button>
                                </div>
                            </div>
                            <div
                                onScroll={(e) => handleScroll(e, setTasksScrolled)}
                                className={`flex-1 flex flex-col overflow-y-auto pr-1 space-y-4 relative min-h-0 max-h-[200px] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4 pt-2 overscroll-contain transition-all duration-300 ${tasksScrolled ? '[mask-image:linear-gradient(to_bottom,transparent_0%,black_15%,black_85%,transparent_100%)]' : '[mask-image:linear-gradient(to_bottom,black_0%,black_85%,transparent_100%)]'}`}
                            >
                                {todayTasks && todayTasks.length > 0 ? (
                                    todayTasks.map((task: any, i: number) => {
                                        const isUrgent = task.priority === 'URGENT';
                                        return (
                                            <div key={i} className="flex items-center justify-between p-2 shadow-neu-flat-sm border border-neu-border rounded-xl hover:shadow-neu-pressed-sm hover:translate-y-0.5 transition-all duration-300 group cursor-pointer bg-neu-bg">

                                                {/* Left: Avatar & Info */}
                                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                                    {/* Avatar Box - Neumorphic Inset */}
                                                    <div className="w-8 h-8 rounded-xl sa-avatar-box flex items-center justify-center flex-shrink-0 p-0.5 border border-white/30">
                                                        {task.employee?.photo ? (
                                                            <img src={task.employee.photo} alt="" className="w-full h-full rounded-lg object-cover" />
                                                        ) : (
                                                            <span className="text-[7px] font-black text-slate-500 dark:text-dark-heading">
                                                                {task.employee?.firstName?.[0]}{task.employee?.lastName?.[0]}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Text Info */}
                                                    <div className="flex flex-col min-w-0 flex-1">
                                                        <h4 className="font-bold text-slate-800 dark:text-dark-heading text-[11px] truncate leading-tight transition-colors">
                                                            {task.title}
                                                        </h4>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            <span className="text-[10px] font-bold text-slate-500 dark:text-dark-body flex items-center gap-1">
                                                                <Clock className="w-2.5 h-2.5" />
                                                                {task.dueDate ? new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Right: Status Pill Metallic */}
                                                <div className={`
                                            px-2 py-0.5 rounded-lg text-[7px] font-black tracking-wide uppercase shadow-[2px_2px_4px_#bebebe,2px_2px_4px_#ffffff] dark:shadow-neu-dark border border-white/60 dark:border-white/10 ml-2 flex-shrink-0
                                            ${isUrgent
                                                        ? 'text-red-500 bg-red-100 dark:bg-dark-surface-hover dark:shadow-neu-pressed-dark dark:text-dark-heading'
                                                        : (task.priority === 'HIGH' ? 'text-orange-500 bg-orange-100 dark:bg-dark-surface-hover dark:shadow-neu-pressed-dark dark:text-dark-heading' : 'text-blue-100 bg-blue-100 dark:bg-dark-surface-hover dark:shadow-neu-pressed-dark dark:text-dark-heading')}
                                        `}>
                                                    {isUrgent ? 'URGENT' : (task.priority || 'NORMAL')}
                                                </div>
                                            </div>
                                        )
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-400 py-6">
                                        <CalendarCheck className="w-10 h-10 opacity-20 mb-2" />
                                        <span className="text-[8px] font-bold opacity-50">All caught up!</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2.2 TOTAL PROJECTS (Moved) */}
                        <div
                            onClick={() => navigate('/projects')}
                            className={`${CARD_STYLE} !p-[8px] flex-1 flex flex-col justify-between relative group cursor-pointer transition-all duration-300 hover:shadow-neu-pressed-sm`}
                        >
                            <h3 className="font-bold text-[18px] border-l-[4px] border-orange-500 pl-3 mt-1 relative z-10 transition-colors flex items-center gap-2 sa-card-title dark:text-white">
                                Total Projects
                                <Briefcase className="w-5 h-5 text-[#8fd8f9]" />
                            </h3>
                            <div className="flex items-end justify-end relative z-10">
                                <div className="w-14 h-14 rounded-full sa-kpi-circle flex items-center justify-center">
                                    <span className="text-[20px] font-black text-orange-500 dark:text-orange-400 group-hover:scale-110 transition-transform">{projectCount || 0}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* COLUMN 3: MEETINGS + TOTAL LEAVE */}
                    <div className="flex flex-col gap-[34px] h-full lg:basis-[calc(33.3333%_-_22.67px)] shrink-0">
                        {/* 1.3 TODAY'S MEETINGS */}
                        <div className={`${CARD_STYLE} !p-[13px] min-h-[200px] h-auto flex flex-col`}>
                            <div className="shrink-0 flex items-center justify-between mb-[13px]">
                                <h3 className="font-bold text-[18px] sa-card-title dark:text-dark-heading">
                                    Today's meetings
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="sa-pill text-orange-500 dark:text-orange-400 px-3 py-1 rounded-xl text-[11px] font-extrabold">{meetings?.length || 0}</span>
                                    <button
                                        onClick={() => setIsMeetingsListModalOpen(true)}
                                        className="flex items-center gap-2 text-[10px] font-bold sa-action-btn 
                                    shadow-neu-flat-sm
                                    hover:shadow-neu-flat
                                    active:shadow-neu-pressed-sm
                                    hover:-translate-y-0.5
                                    px-3 py-1.5 rounded-lg transition-all border border-neu-border text-neu-text-muted">View All </button>
                                </div>
                            </div>
                            <div
                                onScroll={(e) => handleScroll(e, setMeetingsScrolled)}
                                className={`flex-1 grid grid-cols-2 gap-4 overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] content-start pb-4 pt-2 overscroll-contain transition-all duration-300 ${meetingsScrolled ? '[mask-image:linear-gradient(to_bottom,transparent_0%,black_15%,black_85%,transparent_100%)]' : '[mask-image:linear-gradient(to_bottom,black_0%,black_85%,transparent_100%)]'}`}
                            >
                                {meetings && meetings.map((m: any, i: number) => {
                                    const d = new Date(m.scheduledAt);
                                    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

                                    return (
                                        <div
                                            key={i}
                                            onClick={(e) => { e.stopPropagation(); handleMeetingClick(m); }}
                                            className="relative flex flex-col justify-between p-2 rounded-[20px] cursor-pointer group transition-all duration-300 shadow-neu-flat-sm hover:shadow-neu-pressed-sm hover:translate-y-0.5 bg-neu-bg h-auto min-h-[80px]"
                                        >
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-[7px] font-black text-orange-600">{time}</span>
                                            </div>
                                            <p className="text-[11px] font-bold text-slate-800 dark:text-dark-heading leading-tight mt-1 truncate" title={m.title}>{m.title}</p>
                                            <div className="flex -space-x-1.5 mt-2 pl-1">
                                                {m.attendees?.slice(0, 3).map((att: any, idx: number) => (
                                                    <div key={idx} className="w-5 h-5 rounded-lg sa-avatar-box border border-white dark:border-dark-border shadow-[2px_2px_4px_#bebebe,2px_2px_4px_#ffffff] dark:shadow-neu-dark flex items-center justify-center text-slate-600 dark:text-dark-heading font-bold text-[7px] z-10">
                                                        {att.employee.firstName[0]}
                                                    </div>
                                                ))}
                                                {m.attendees?.length > 3 && (
                                                    <div className="w-5 h-5 rounded-lg sa-avatar-box border border-white shadow-[2px_2px_4px_#bebebe,2px_2px_4px_#ffffff] flex items-center justify-center text-slate-500 dark:text-white font-bold text-[7px] z-0">
                                                        +{m.attendees.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}

                                {/* Create New Meeting Button */}
                                <div
                                    onClick={onNewMeeting}
                                    className="relative flex flex-col items-center justify-center gap-2 p-2 rounded-[20px] border border-neu-border cursor-pointer group transition-all duration-300 shadow-neu-flat-sm hover:shadow-neu-pressed-sm hover:translate-y-0.5 bg-neu-bg h-auto min-h-[80px]"
                                >
                                    <div className="w-8 h-8 rounded-xl sa-avatar-box shadow-[inset_0px_2px_4px_#aaaaaa] flex items-center justify-center text-slate-500 dark:text-white group-hover:text-orange-600 transition-colors border border-white/30 group-hover:scale-105">
                                        <span className="text-xl font-bold leading-none mb-0.5">+</span>
                                    </div>
                                    <span className="text-[7px] font-bold text-slate-500 dark:text-dark-heading group-hover:text-slate-600 dark:group-hover:text-white transition-colors">Schedule</span>
                                </div>
                            </div>
                        </div>

                        {/* 2.3 TOTAL LEAVE (Moved) */}
                        <div
                            onClick={() => navigate('/leaves')}
                            className={`${CARD_STYLE} !p-[8px] flex-1 flex flex-col justify-between relative group cursor-pointer transition-all duration-300 hover:shadow-neu-pressed-sm`}
                        >
                            <h3 className="font-bold text-[18px] border-l-[4px] border-orange-500 pl-3 mt-1 relative z-10 transition-colors flex items-center gap-2 sa-card-title dark:text-dark-heading">
                                Total Leave
                                <Calendar className="w-5 h-5 text-[#8fd8f9]" />
                            </h3>
                            <div className="flex items-end justify-end relative z-10">
                                <div className="w-14 h-14 rounded-full sa-kpi-circle flex items-center justify-center">
                                    <span className="text-[20px] font-black text-orange-500 dark:text-orange-400 group-hover:scale-110 transition-transform">{leaveCount || 0}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
                {/* END WRAPPER */}

                {/* 1.4 PROJECT LINE UP (B = A / 1.618) where A = Performance Analysis (38.2%) -> B = 23.6% */}
                <div
                    onClick={() => navigate('/projects')}
                    className={`${CARD_STYLE} !p-[21px] basis-[calc(23.6%_-_17px)] shrink-0 h-full min-h-0 min-w-0 flex flex-col cursor-pointer group hover:shadow-neu-pressed-sm transition-all duration-300 overflow-hidden`}
                >
                    <div className="flex items-center justify-between mb-[21px]">
                        <h3 className="font-bold text-[18px] sa-card-title dark:text-dark-heading">Project Line Up</h3>
                        <button className="flex items-center gap-1 text-[7px] font-bold text-slate-500 dark:text-cyan-300 bg-[#E5E5E5] dark:bg-dark-surface shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark px-2 py-1 rounded-lg border border-white/40 dark:border-dark-border hover:-translate-y-0.5 transition-all">
                            <Clock className="w-2.5 h-2.5" /> Timeline
                        </button>
                    </div>
                    <div className="flex-1 flex flex-col px-1 py-1 overflow-hidden relative min-h-0 container-scroll">
                        {/* 2. Vertical Timeline Rail - Moved to Right (61.8%) */}
                        <div className="absolute left-[55%] top-4 bottom-4 w-[1px] bg-gradient-to-b from-transparent via-[#bebebe] to-transparent z-0"></div>

                        <div className="relative z-10 overflow-y-auto h-full py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-1">
                            {projects && projects.length > 0 ? (
                                projects.map((p: any, i: number) => {
                                    const status = i === 0 ? 'Current' : (i === 1 ? 'Next' : 'Upcoming');
                                    // Monochromatic Colors
                                    const color = i === 0 ? 'bg-cyan-500 border-cyan-200' : (i === 1 ? 'bg-sky-400 border-sky-200' : 'bg-blue-300 border-blue-200');
                                    const textColor = 'text-slate-600 bg-slate-100 dark:text-dark-heading dark:bg-dark-surface-hover dark:shadow-neu-pressed-dark';

                                    // 3. Golden Spacing Progression
                                    const marginBottom = i === 0 ? 'mb-10' : 'mb-6';

                                    return (
                                        <div key={p.id || i} className={`flex w-full items-center relative ${marginBottom} group cursor-pointer`}>

                                            {/* LEFT: Content (61.8%) - Project Card */}
                                            {/* Padding Right = Golden Unit (32px) */}
                                            <div className="basis-[55%] shrink-0 pr-[13px] min-w-0 flex flex-col items-end">
                                                <div className="min-h-[60px] flex flex-col justify-center p-2 rounded-xl shadow-[0px_6px_12px_#bebebe] dark:shadow-neu-dark group-hover:shadow-[inset_0px_3px_6px_#aaaaaa] dark:group-hover:shadow-neu-pressed-dark group-hover:translate-y-0.5 transition-all duration-300 sa-timeline-card relative text-right w-full bg-transparent dark:bg-dark-surface border border-transparent dark:border-dark-border">
                                                    <h4 className="text-[11px] font-bold text-white dark:text-dark-heading truncate leading-tight transition-colors">
                                                        {p.title}
                                                    </h4>
                                                    <div className="flex items-center justify-end gap-1 mt-1 opacity-60">
                                                        <span className="text-[5px] font-bold text-slate-500 dark:text-dark-heading mr-1">...</span>
                                                        <div className="flex -space-x-1">
                                                            <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600 border border-white dark:border-white/10"></div>
                                                            <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600 border border-white dark:border-white/10"></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* CENTER: Node - On the Rail (61.8%) */}
                                            <div className={`absolute left-[55%] -translate-x-1/2 w-3 h-3 rounded-full ${color} border border-white dark:border-white/20 shadow-[2px_2px_4px_#bebebe,2px_2px_4px_#ffffff] dark:shadow-neu-dark z-20 flex items-center justify-center transition-transform duration-300 group-hover:scale-125`}>
                                                {i === 0 && <div className="absolute -inset-1 rounded-full bg-cyan-400 opacity-30 animate-ping"></div>}
                                                <div className="w-1 h-1 bg-white/60 rounded-full"></div>
                                            </div>

                                            {/* RIGHT: Status (38.2%) - Status & Date */}
                                            {/* Padding Left = Base Unit (15px) */}
                                            <div className="basis-[45%] shrink-0 pl-[13px] flex flex-col items-start justify-center">
                                                <span className={`text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-xl mb-1 ${textColor} shadow-[inset_0px_2px_4px_#aaaaaa]`}>
                                                    {status}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-500 dark:text-dark-body bg-[#E5E5E5] dark:bg-dark-surface shadow-[inset_0px_2px_4px_#aaaaaa] px-2 py-0.5 rounded-lg">
                                                    {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>

                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center text-[8px] text-slate-500 dark:text-slate-400 font-bold py-10">No Projects</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <MeetingDetailsModal
                isOpen={isMeetingModalOpen}
                onClose={() => setIsMeetingModalOpen(false)}
                meeting={selectedMeeting}
                theme="neumorphic"
                onReschedule={(id, newStart) => {
                    console.log(`Rescheduling meeting ${id} to ${newStart}`);
                    alert(`Meeting rescheduled to ${new Date(newStart).toLocaleString()}. Notification sent to all attendees.`);
                    setIsMeetingModalOpen(false);
                }}
                onCancel={(id) => {
                    console.log(`Cancelled meeting ${id}`);
                    alert("Meeting cancelled. Notification sent to all attendees.");
                    setIsMeetingModalOpen(false);
                }}
            />

            <RemindersModal
                isOpen={isRemindersModalOpen}
                onClose={() => setIsRemindersModalOpen(false)}
                reminders={remindersList}
            />

            <MeetingsListModal
                isOpen={isMeetingsListModalOpen}
                onClose={() => setIsMeetingsListModalOpen(false)}
                meetings={meetings || []}
            />

            {/* =======================
                BOTTOM SECTION (Flex)
               ======================= */}
            {/* =======================
                BOTTOM SECTION (Flex)
               ======================= */}
            {/* =======================
                BOTTOM SECTION (Flex)
               ======================= */}
            <div className="flex flex-col lg:flex-row gap-[34px] h-auto lg:h-[216px] flex-shrink-0">

                {/* LEFT BLOCK (Width ~61.8% - 17px) - Expanded to fit 3 Project-Analytics-Sized Cards */}
                <div className="basis-[calc(61.8%_-_17px)] shrink-0 flex flex-row gap-[13px] h-full min-h-0">

                    {/* 3. Reminders (1/3 of Expanded Block) - Moved to Front */}
                    <div className={`${CARD_STYLE} !p-[13px] flex-1 shrink-0 flex flex-col min-h-0 min-w-0`}>
                        <div className="shrink-0 flex items-center justify-between mb-2">
                            <h3 className="font-bold text-[18px] truncate sa-card-title dark:text-dark-heading">Reminders</h3>
                            <button
                                onClick={() => setIsRemindersModalOpen(true)}
                                className="flex items-center gap-2 text-[10px] font-bold sa-action-btn
                                shadow-neu-flat-sm 
                                hover:shadow-neu-flat
                                active:shadow-neu-pressed-sm
                                hover:-translate-y-0.5
                                px-3 py-1.5 rounded-lg transition-all border border-neu-border text-neu-text-muted"
                            >
                                View All
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pt-1 pb-1">
                            {remindersList.map((r, i) => (
                                <div key={i} className="flex items-center justify-between sa-reminder-item p-1.5 rounded-lg border border-neu-border shadow-neu-flat-sm hover:shadow-neu-pressed-sm hover:translate-y-0.5 transition-all duration-300 cursor-pointer relative z-10 w-full">
                                    <div className="min-w-0 flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-500 dark:text-white font-['Poppins',_sans-serif]">{r.time}</span>
                                        <p className="text-[11px] font-bold text-text-white dark:text-white truncate">{r.t}</p>
                                    </div>
                                    <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.c}`}>{r.p}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 2. Quick Actions (1/3 of Expanded Block) */}
                    <div className={`${CARD_STYLE} !p-[13px] flex-1 shrink-0 flex flex-col min-h-0 min-w-0`}>
                        <div className="shrink-0 flex items-center justify-between mb-2">
                            <h3 className="font-bold text-[18px] truncate sa-card-title dark:text-dark-heading">Quick Actions</h3>
                        </div>
                        <div className="flex-1 grid grid-cols-2 gap-2 overflow-y-auto pr-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pt-1 pb-1 content-start">
                            {[
                                { label: 'Leaves', icon: CalendarCheck, color: 'text-[#8fd8f9]', action: () => navigate('/leaves', { state: { activeTab: 'approvals' } }) },
                                { label: 'Support', icon: Monitor, color: 'text-[#8fd8f9]', action: () => navigate('/support', { state: { activeTab: 'it' } }) },
                                { label: 'Wellness', icon: HeartHandshake, color: 'text-[#8fd8f9]', action: () => navigate('/support', { state: { activeTab: 'wellness' } }) },
                                { label: 'Transport', icon: Truck, color: 'text-[#8fd8f9]', action: () => navigate('/transport') },
                                { label: 'SOS', icon: LifeBuoy, color: 'text-cyan-700', action: () => navigate('/admin/sos') },
                                { label: 'Finance', icon: Banknote, color: 'text-sky-500', action: () => navigate('/finance') },
                            ].map((item, index) => (
                                <div
                                    key={index}
                                    onClick={item.action}
                                    className={`flex flex-col items-center justify-center p-2 rounded-[20px] cursor-pointer group transition-all duration-300 shadow-neu-flat-sm hover:shadow-neu-pressed-sm hover:translate-y-0.5 bg-neu-bg`}
                                >
                                    <item.icon className={`w-4 h-4 ${item.color}`} />
                                    <span className="text-[10px] font-bold text-slate-600 dark:text-dark-body truncate mt-1.5">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 1. Department Activities (1/3 of Expanded Block) - Moved to End */}
                    <div
                        onClick={() => navigate('/admin/analytics')}
                        className={`${CARD_STYLE} !p-[13px] flex-1 shrink-0 flex flex-col justify-between cursor-pointer group hover:shadow-neu-pressed-sm transition-all duration-300 min-w-0`}
                    >
                        <div className="shrink-0 flex items-center justify-between mb-2">
                            <h3 className="font-bold text-[18px] drop-shadow-sm truncate sa-card-title dark:text-dark-heading">Dept Activities</h3>
                        </div>

                        {/* Bar Chart Container - Compact */}
                        <div className="flex-1 shrink-0 flex items-end justify-between gap-1 px-0.5 pb-1">
                            {[
                                { dept: 'IT', perf: 92, skill: 78 },
                                { dept: 'HR', perf: 68, skill: 85 },
                                { dept: 'SALE', perf: 95, skill: 65 },
                                { dept: 'MKT', perf: 82, skill: 88 },
                            ].map((item, i) => (
                                <div key={i} className="flex flex-col items-center gap-1 group flex-1 h-full justify-end relative">
                                    <div className="flex gap-1 items-end justify-center w-full h-full min-h-[40px] relative">
                                        {/* Performance Trench */}
                                        <div className="relative w-2 h-full bg-[#E2E8F0] dark:bg-dark-surface-hover rounded-full shadow-[inset_0px_1px_3px_#bebebe] dark:shadow-[inset_0px_1px_3px_rgba(0,0,0,0.5)]">
                                            <div className="absolute inset-0 rounded-full overflow-hidden">
                                                <div className="absolute bottom-0 w-full rounded-full transition-all duration-500 bg-cyan-500" style={{ height: `${item.perf}%` }}></div>
                                            </div>
                                        </div>
                                        {/* Skill Trench */}
                                        <div className="relative w-2 h-full bg-[#E2E8F0] dark:bg-dark-surface-hover rounded-full shadow-[inset_0px_1px_3px_#bebebe] dark:shadow-[inset_0px_1px_3px_rgba(0,0,0,0.5)]">
                                            <div className="absolute inset-0 rounded-full overflow-hidden">
                                                <div className="absolute bottom-0 w-full rounded-full transition-all duration-500 bg-orange-500" style={{ height: `${item.skill}%` }}></div>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-500 dark:text-dark-muted">{item.dept}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>

                {/* RIGHT BLOCK (Width ~38.2% - 17px) - Performance Analysis Reduced */}
                <div className="basis-[calc(38.2%_-_17px)] shrink-0 flex flex-col gap-[34px] h-full min-h-0">

                    {/* 3.1 PERFORMANCE ANALYSIS */}
                    <div
                        onClick={() => navigate('/admin/analytics')}
                        className={`${CARD_STYLE} !p-[21px] w-full lg:h-[216px] shrink-0 flex flex-col min-h-0 cursor-pointer group hover:shadow-[inset_0px_2px_4px_#aaaaaa] transition-all duration-300`}
                    >
                        {/* Header & Controls (Auto Height) */}
                        <div className="shrink-0 flex items-center justify-between mb-4">
                            <h3 className="font-bold text-[18px] drop-shadow-sm truncate sa-card-title">Performance Analysis</h3>
                            <div className="flex sa-filter-container rounded-xl p-1 gap-1 h-fit">
                                {['Weekly', 'Monthly', 'Yearly'].map((filter) => (
                                    <button
                                        key={filter}
                                        onClick={(e) => { e.stopPropagation(); setPerfFilter(filter); }}
                                        className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all border border-transparent ${perfFilter === filter
                                            ? 'sa-active-filter'
                                            : 'text-slate-500 dark:text-dark-muted shadow-[0px_3px_6px_#bebebe] dark:shadow-neu-dark hover:-translate-y-0.5 border-white/40 dark:border-dark-border'
                                            }`}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {/* Chart Container (Fills Remaining Space) */}
                        <div className="flex-1 w-full relative flex flex-col justify-end overflow-hidden pb-1">
                            {/* Grid Lines */}
                            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 pb-4">
                                {[0, 50, 100].map((val, i) => (
                                    <div key={i} className="w-full h-px bg-slate-300 border-t border-dashed border-slate-300 relative"></div>
                                ))}
                            </div>

                            {/* Data Points (Bars) */}
                            <div className="w-full h-full flex items-end justify-between gap-1 relative z-10 pl-1 pb-4">
                                {perfData.values.map((v, i) => (
                                    <div key={i} className="flex flex-col items-center flex-1 relative h-full justify-end group">
                                        {/* Bead */}
                                        <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 border border-white shadow-[0px_3px_6px_#bebebe] transition-transform duration-300 group-hover:scale-125 z-20" style={{ marginBottom: `calc(${v}% - 6px)` }}></div>
                                        {/* Label */}
                                        <span className="text-[10px] font-bold text-slate-500 dark:text-dark-muted absolute -bottom-6">{perfData.labels[i]}</span>
                                    </div>
                                ))}
                            </div>

                            {/* SVG Line */}
                            <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-0 pl-1 pb-4" viewBox="0 0 100 100" preserveAspectRatio="none">
                                <path d={areaPath} fill="none" stroke="none" />
                                <polyline
                                    points={points}
                                    fill="none"
                                    stroke="#06b6d4"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="drop-shadow-sm"
                                />
                            </svg>
                        </div>
                    </div>

                </div>
            </div>
        </div >
    );
};

export default SuperAdminOverview;
