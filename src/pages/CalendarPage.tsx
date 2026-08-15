import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CalendarPage = () => {
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState<any[]>([]);
    const [leaves, setLeaves] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCalendarData();
    }, [currentDate]);

    const fetchCalendarData = async () => {
        setLoading(true);
        try {
            const startStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString();
            const endStr = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString();

            const [eventsRes, leavesRes] = await Promise.all([
                api.get(`/calendar/public?start=${startStr}&end=${endStr}`),
                api.get('/leaves/my-leaves')
            ]);
            setEvents(eventsRes.data);
            setLeaves(leavesRes.data);
        } catch (error) {
            console.error("Calendar fetch error", error);
        } finally {
            setLoading(false);
        }
    };

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0-6 Sun-Sat

    // Helper to check for events on a day
    const getDayInfo = (day: number) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const dayEvents = events.filter(e => new Date(e.date).getDate() === day);
        const dayLeaves = leaves.filter(l => {
            const start = new Date(l.startDate);
            const end = l.endDate ? new Date(l.endDate) : start;
            return date >= new Date(start.setHours(0, 0, 0, 0)) && date <= new Date(end.setHours(23, 59, 59, 999));
        });
        return { dayEvents, dayLeaves };
    };

    const renderCalendarGrid = () => {
        const cells = [];
        // Empty cells
        for (let i = 0; i < firstDayOfMonth; i++) {
            cells.push(<div key={`empty-${i}`} className="min-h-[80px] bg-gray-50/20"></div>);
        }

        // Day cells
        for (let day = 1; day <= daysInMonth; day++) {
            const { dayEvents, dayLeaves } = getDayInfo(day);
            const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear();
            const isWeekend = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).getDay() === 0 || new Date(currentDate.getFullYear(), currentDate.getMonth(), day).getDay() === 6;

            cells.push(
                <div key={day} className={`min-h-[100px] p-2 border-t border-l border-gray-200 dark:border-white/5 relative group transition-colors hover:bg-gray-50/80 dark:hover:bg-[#1f1f1f] ${isToday ? 'bg-cyan-50/50 dark:bg-cyan-900/10' : ''} ${isWeekend ? 'bg-gray-100/30 dark:bg-[#1a1a1a]' : ''}`}>
                    <div className="flex justify-between items-start">
                        <span className={`text-xs font-black w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-200 dark:shadow-none' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'}`}>
                            {day}
                        </span>

                        <div className="flex flex-col gap-1 items-end">
                            {/* Dots for subtle indication */}
                            {dayEvents.length > 0 && <div className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Company Event"></div>}
                            {dayLeaves.length > 0 && <div className="w-1.5 h-1.5 rounded-full bg-red-400" title="Leave"></div>}
                        </div>
                    </div>

                    <div className="mt-1 space-y-0.5">
                        {/* Compact Events */}
                        {dayEvents.map((e, idx) => (
                            <div key={`evt-${idx}`} className={`text-[9px] px-1 py-0.5 rounded truncate font-medium ${e.type === 'HOLIDAY' ? 'bg-amber-100/80 text-amber-700' : 'bg-purple-100/80 text-purple-700'}`}>
                                {e.title}
                            </div>
                        ))}
                        {/* Compact Leaves */}
                        {dayLeaves.map((l, idx) => (
                            <div key={`lv-${idx}`} className={`text-[9px] px-1 py-0.5 rounded truncate font-medium ${l.status === 'APPROVED' ? 'bg-emerald-100/80 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                {l.type}
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return cells;
    };

    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in-up bg-[#F5F7FA] dark:bg-[#101010] min-h-screen transition-colors duration-300">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Calendar</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-bold">Company events & schedule</p>
                </div>
                {user?.role !== 'EMPLOYEE' && (
                    <button className="bg-neon-blue text-slate-900 px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 hover:bg-[#A0D8FF] transition-colors shadow-lg shadow-neon-blue/20">
                        <Plus className="w-3 h-3" /> Event
                    </button>
                )}
            </div>

            {/* Calendar Widget */}
            <div className={user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN' ? "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 overflow-hidden p-6 relative" : "emp-card overflow-hidden p-6 relative"}>
                {/* Header */}
                <div className="px-6 py-4 flex justify-between items-center border-b border-gray-200 dark:border-white/10">
                    <button onClick={prevMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-[#252525] rounded-full transition-colors text-slate-500 dark:text-slate-400 font-bold"><ChevronLeft className="w-5 h-5" /></button>
                    <h2 className="text-lg font-black text-slate-700 dark:text-white uppercase tracking-wider">
                        {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                    </h2>
                    <button onClick={nextMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-[#252525] rounded-full transition-colors text-slate-500 dark:text-slate-400 font-bold"><ChevronRight onClick={nextMonth} /></button>
                </div>

                {/* Days Header */}
                <div className="grid grid-cols-7 border-b border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-[#1a1a1a]">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="py-2 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">{d}</div>
                    ))}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-7 bg-white dark:bg-[#151515]">
                    {renderCalendarGrid()}
                </div>
            </div>

            {/* Legend - Compact */}
            <div className="flex gap-4 justify-center">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-amber-400 rounded-full"></span>
                    <span className="text-xs text-gray-500">Holiday</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                    <span className="text-xs text-gray-500">Leave</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    <span className="text-xs text-gray-500">Today</span>
                </div>
            </div>
        </div>
    );
};

export default CalendarPage;
