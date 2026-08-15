import React, { useState } from 'react';
import {
    FileText,
    TrendingUp,
    Calendar,
    Monitor,
    HeartHandshake,
    Users,
    Plus,
    CheckCircle,
    Star,
    Zap,
    ChevronDown,
    X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActionsStack = ({ dashboardData, chartData = [] }: any) => {
    const navigate = useNavigate();

    // Helper to generate SVG path from chartData
    const generateGraphPath = (data: any[]) => {
        if (!data || data.length === 0) return "M0 30 Q 50 30 100 30 V 40 H 0 Z"; // Default flat line

        // Normalize values to fit 0-100 width and 0-40 height (with some padding)
        const width = 100;
        const height = 40;
        const maxVal = Math.max(...data.map(d => d.value || 0), 10); // Standard max or dynamic

        let path = `M 0 ${height} `; // Start bottom-left

        const stepX = width / (data.length - 1 || 1);

        data.forEach((d, i) => {
            const x = i * stepX;
            // Invert Y because SVG 0 is top. Max value should be near top (e.g., y=5), 0 at bottom (y=HEIGHT)
            // Let's us graph height area 25px (from y=15 to y=40)
            const normalizedY = height - ((d.value / maxVal) * 25);

            // Simple line to point
            if (i === 0) path += `L ${x} ${normalizedY} `;
            else {
                // Smooth curve (simple bezier approximation)
                const prevX = (i - 1) * stepX;
                const prevY = height - ((data[i - 1].value / maxVal) * 25);
                const cp1x = prevX + (stepX / 2);
                const cp1y = prevY;
                const cp2x = x - (stepX / 2);
                const cp2y = normalizedY;
                path += `C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${normalizedY} `;
            }
        });

        path += `V ${height} H 0 Z`; // Close path to bottom-left
        return path;
    };

    const performancePath = generateGraphPath(chartData);

    // ACTION CONTENT DATA
    const actions = [
        {
            id: 'report',
            icon: FileText,
            label: 'Daily Report',
            path: '/tasks',
            meta: 'Task created:',
            desc: 'Submit deliverables',
            footer: 'Tue, 14 Mar',
            theme: 'group-hover:text-blue-600',
            bgClick: 'bg-blue-50',
            renderContent: () => (
                <div className="relative w-full flex flex-col justify-start gap-2 pt-2 pb-2">
                    <div className="flex items-center gap-2 mb-2 px-1">
                        <CheckCircle className="w-3.5 h-3.5 text-blue-500" />
                        <span className="text-[10px] font-bold text-slate-700">Status: Pending</span>
                    </div>
                </div>
            )
        },
        {
            id: 'perf',
            icon: TrendingUp,
            label: 'Performance',
            path: '/performance',
            meta: 'Analysis ready:',
            desc: 'Monthly metrics',
            footer: 'Updated 2h ago',
            theme: 'group-hover:text-amber-600',
            bgClick: 'bg-amber-50',
            renderContent: () => (
                <div className="relative w-full flex flex-col gap-3 pb-8">
                    <div className="z-10 relative pt-2 px-1 space-y-2">
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-600 font-medium">This Month Report</span>
                            <span className="font-bold text-slate-800 bg-white/50 px-1.5 py-0.5 rounded shadow-sm backdrop-blur-sm">View</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-600 font-medium">Hike Status</span>
                            <span className="font-bold text-emerald-600 bg-white/50 px-1.5 py-0.5 rounded shadow-sm backdrop-blur-sm">Eligible</span>
                        </div>
                    </div>
                    {/* SVG Wave Graph */}
                    <div className="absolute bottom-0 left-[-4px] right-[-4px] h-14 opacity-90 pointer-events-none">
                        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full h-full drop-shadow-sm">
                            <defs>
                                <linearGradient id="gradPerf" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" style={{ stopColor: '#f59e0b', stopOpacity: 0.5 }} />
                                    <stop offset="100%" style={{ stopColor: '#f59e0b', stopOpacity: 0.1 }} />
                                </linearGradient>
                            </defs>
                            <path d={performancePath} fill="url(#gradPerf)" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>
                </div>
            )
        },
        {
            id: 'leave',
            icon: Calendar,
            label: 'Leave Req',
            path: '/leaves',
            meta: 'Balance check:',
            desc: 'Apply for leave',
            footer: '12 Tokens Left',
            theme: 'group-hover:text-pink-600',
            bgClick: 'bg-pink-50',
            renderContent: () => (
                <div className="relative w-full flex flex-col gap-2 pb-6">
                    <div className="z-10 relative pt-2 px-1 space-y-2">
                        <div className="flex justify-between items-center text-[9px]">
                            <span className="text-slate-600">Pending Leaves</span>
                            <span className="font-bold text-orange-500">{dashboardData?.pendingLeaves || 2}</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px]">
                            <span className="text-slate-600">Approved Leaves</span>
                            <span className="font-bold text-green-600">{dashboardData?.approvedLeaves || 5}</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px]">
                            <span className="text-slate-600">Remaining Tokens</span>
                            <span className="font-bold text-pink-600">{dashboardData?.leavesUsed ? (12 - dashboardData.leavesUsed) : 12}</span>
                        </div>
                    </div>
                    {/* Mini Bar Chart BG */}
                    <div className="absolute bottom-0 right-[-10px] w-28 h-10 opacity-20 flex items-end justify-end gap-1 px-2 pb-1">
                        <div className="w-2 bg-pink-500 h-[40%] rounded-t-sm"></div>
                        <div className="w-2 bg-pink-500 h-[70%] rounded-t-sm"></div>
                        <div className="w-2 bg-pink-500 h-[30%] rounded-t-sm"></div>
                        <div className="w-2 bg-pink-500 h-[90%] rounded-t-sm"></div>
                        <div className="w-2 bg-pink-500 h-[50%] rounded-t-sm"></div>
                    </div>
                </div>
            )
        },
        {
            id: 'it',
            icon: Monitor,
            label: 'IT Support',
            path: '/support',
            meta: 'Ticket update:',
            desc: 'HW/SW Help',
            footer: '#TK-4922',
            theme: 'group-hover:text-orange-600',
            bgClick: 'bg-orange-50',
            renderContent: () => (
                <div className="relative w-full flex flex-col gap-2 pb-4">
                    <div className="z-10 relative pt-2 px-1 space-y-2">
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-600 font-medium">No Ticket Raised</span>
                            <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-600 font-medium">Ticket Status</span>
                            <span className="font-bold text-slate-400">--</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'well',
            icon: HeartHandshake,
            label: 'Wellness Hub',
            path: '/wellness',
            meta: 'Health tip:',
            desc: 'Consultation',
            footer: 'Dr. Sarah',
            theme: 'group-hover:text-emerald-600',
            bgClick: 'bg-emerald-50',
            renderContent: () => (
                <div className="relative w-full flex flex-col gap-3 pb-8">
                    <div className="z-10 relative pt-2 px-1 space-y-2">
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-600 font-medium">Consultant</span>
                            <span className="font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Available</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-600 font-medium">Session</span>
                            <span className="font-bold text-slate-800">Booked</span>
                        </div>
                    </div>
                    {/* Heartbeat Graph */}
                    <div className="absolute bottom-0 left-[-4px] right-[-4px] h-12 opacity-80 pointer-events-none">
                        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full h-full drop-shadow-sm">
                            <defs>
                                <linearGradient id="gradWell" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" style={{ stopColor: '#10b981', stopOpacity: 0.4 }} />
                                    <stop offset="100%" style={{ stopColor: '#10b981', stopOpacity: 0.1 }} />
                                </linearGradient>
                            </defs>
                            <path d="M0 35 L 20 35 L 30 15 L 40 35 L 60 35 L 70 25 L 80 35 L 100 35 V 40 H 0 Z" fill="url(#gradWell)" stroke="#10b981" strokeWidth="1.5" strokeLinejoin="round" />
                        </svg>
                    </div>
                </div>
            )
        },
        {
            id: 'profile',
            icon: Users,
            label: 'My Profile',
            path: '/profile',
            meta: 'Profile status:',
            desc: 'Update details',
            footer: '85% Completed',
            theme: 'group-hover:text-cyan-600',
            bgClick: 'bg-cyan-50',
            renderContent: () => (
                <div className="relative w-full flex flex-col gap-2 pt-2 pb-2">
                    <div className="flex justify-between items-center mb-1 px-1">
                        <span className="text-[10px] font-bold text-slate-700">Profile Completion</span>
                        <span className="text-[9px] font-bold text-cyan-600">85%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100/80 rounded-full overflow-hidden border border-slate-100">
                        <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 w-[85%] rounded-full shadow-[0_0_10px_rgba(34,211,238,0.4)] relative"
                        >
                            <div className="absolute top-0 bottom-0 right-0 w-full animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full"></div>
                        </div>
                    </div>
                </div>
            )
        }
    ];

    return (
        <div className="emp-card p-5 overflow-visible">
            {/* Widget Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-slate-900" />
                    Quick Actions
                </h3>
            </div>

            {/* Grid Container */}
            <div className="grid grid-cols-2 gap-3">
                {actions.map((item) => (
                    <div key={item.id} className="relative min-h-[60px] w-full z-0">
                        <div
                            onClick={() => navigate(item.path)}
                            className={`
                                relative w-full
                                group
                                bg-white
                                rounded-2xl p-3
                                cursor-pointer
                                transition-all duration-300 ease-out
                                shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]
                                border border-slate-100 border-b-[3px]
                                hover:border-b-[4px] hover:border-slate-200
                                hover:shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_10px_10px_-5px_rgba(0,0,0,0.04)]
                                hover:scale-[1.02]
                                overflow-hidden
                                max-h-[60px] hover:max-h-[500px]
                                flex flex-col z-10
                                hover-glitch-fix
                            `}
                        >
                            <div className="flex items-center justify-between w-full h-[36px] shrink-0">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {/* Icon Pill - Reduced size slightly to give text more room */}
                                    <div className={`
                                        w-8 h-8 rounded-full flex items-center justify-center shrink-0
                                        bg-white shadow-sm transition-colors duration-300
                                        ${item.bgClick}
                                    `}>
                                        <item.icon className={`w-3.5 h-3.5 text-slate-400 transition-colors duration-300 ${item.theme}`} />
                                    </div>

                                    {/* Labels */}
                                    <div className="flex flex-col justify-center flex-1 min-w-0" style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}>
                                        <span className="text-[10px] font-bold text-slate-700 leading-tight block w-full whitespace-normal break-words">
                                            {item.label}
                                        </span>
                                        <span className="text-[9px] font-medium text-slate-400 group-hover:text-slate-500 transition-colors truncate">
                                            {item.desc}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Icon (Rotates on hover) - Repositioned to bottom right */}
                            <div className={`
                                absolute bottom-2 right-2
                                w-5 h-5 rounded-full flex items-center justify-center
                                bg-slate-100 text-slate-400
                                group-hover:bg-slate-800 group-hover:text-white
                                transition-all duration-300
                                group-hover:rotate-180
                                z-20
                            `}>
                                <ChevronDown className="w-3 h-3 absolute transition-all duration-300 group-hover:opacity-0 group-hover:scale-50" />
                                <X className="w-3 h-3 absolute transition-all duration-300 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100" />
                            </div>

                            {/* Expanded Content (Details) */}
                            <div className="
                                flex-1 min-h-0 w-full
                                opacity-0 group-hover:opacity-100
                                translate-y-2 group-hover:translate-y-0
                                transition-all duration-300 delay-75
                            ">
                                {item.renderContent()}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default QuickActionsStack;
