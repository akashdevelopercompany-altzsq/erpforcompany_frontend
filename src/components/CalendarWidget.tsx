import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import api from '../api/axios';

// Leave Interface to match Modal
interface Leave {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: 'APPROVED' | 'PENDING' | 'REJECTED';
}

// 1. TAMIL NADU SPECIFIC FALLBACKS (Festivals not always in global lists or needing specific naming)
const TN_STATIC_HOLIDAYS: Record<string, string> = {
    '1-14': 'Pongal',
    '1-15': 'Thiruvalluvar Day',
    '1-16': 'Uzhavar Thirunal',
    '4-14': 'Tamil New Year',
    '8-15': 'Independence Day',
    '10-2': 'Gandhi Jayanthi',
    '12-25': 'Christmas',
};

const CalendarWidget = () => {
    const [showDropdown, setShowDropdown] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    // State to match Modal logic
    const [holidays, setHolidays] = useState<Record<string, string>>({});
    const [companyHolidays, setCompanyHolidays] = useState<Record<string, string>>({}); // New State
    const [leaves, setLeaves] = useState<Record<string, Leave>>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (showDropdown) {
            fetchCalendarData();
        }
    }, [currentDate.getFullYear(), showDropdown]);

    const fetchCalendarData = async () => {
        setLoading(true);
        const year = currentDate.getFullYear();

        try {
            // 1. Fetch Holidays (Calendarific API)
            const API_KEY = '3ZtdgqRCuJeWdsNlUKB5wD7YMu8aROAs';
            // REFINEMENT: Added &location=IN-TN
            const holidayRes = await fetch(`https://calendarific.com/api/v2/holidays?&api_key=${API_KEY}&country=IN&year=${year}&location=IN-TN`);

            const holidayMap: Record<string, string> = {};
            if (holidayRes.ok) {
                const data = await holidayRes.json();
                if (data.response && data.response.holidays) {
                    data.response.holidays.forEach((h: any) => {
                        const isoDate = h.date.iso.split('T')[0];
                        holidayMap[isoDate] = h.name;
                    });
                }
            }
            setHolidays(holidayMap);

            // 2. Fetch User Leaves & Announcements
            const [verifyRes, announcementRes] = await Promise.all([
                api.get('/leave/me'),
                api.get('/announcements')
            ]);
            const leaveMap: Record<string, Leave> = {};

            // FILTER: Only show APPROVED leaves
            verifyRes.data.filter((l: Leave) => l.status === 'APPROVED').forEach((leave: Leave) => {
                let start = new Date(leave.startDate);
                let end = new Date(leave.endDate);

                for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                    // FIX: Use Local Date components
                    const year = d.getFullYear();
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const dateDay = String(d.getDate()).padStart(2, '0');
                    const localIsoDate = `${year}-${month}-${dateDay}`;
                    leaveMap[localIsoDate] = leave;
                }
            });
            setLeaves(leaveMap);

            // 3. Process Company Holidays from Announcements
            const companyHolidayMap: Record<string, string> = {};
            announcementRes.data.forEach((ann: any) => {
                if (ann.title.startsWith('Company Holiday: ')) {
                    const datePart = ann.title.replace('Company Holiday: ', '').trim();
                    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
                        companyHolidayMap[datePart] = ann.body;
                    }
                }
            });
            setCompanyHolidays(companyHolidayMap);

        } catch (error) {
            console.error("Calendar fetch error", error);
        } finally {
            setLoading(false);
        }
    };

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const getDateStatus = (day: number) => {
        const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const dateDay = String(d.getDate()).padStart(2, '0');
        const isoDate = `${year}-${month}-${dateDay}`;
        const shortDate = `${d.getMonth() + 1}-${d.getDate()}`; // "1-14"

        const isSunday = d.getDay() === 0;

        // PRIORITY: LEAVE > COMPANY_HOLIDAY > HOLIDAY > SUNDAY
        if (leaves[isoDate]) {
            return { type: 'LEAVE', label: leaves[isoDate].type, data: leaves[isoDate] };
        }

        // Distinct Company Holiday Type
        if (companyHolidays[isoDate]) {
            return { type: 'COMPANY_HOLIDAY', label: companyHolidays[isoDate] };
        }

        // 1. Check API Data (Precise Date)
        if (holidays[isoDate]) return { type: 'HOLIDAY', label: holidays[isoDate] };

        // 2. Check Static Fallback (Recurring Dates)
        if (TN_STATIC_HOLIDAYS[shortDate]) return { type: 'HOLIDAY', label: TN_STATIC_HOLIDAYS[shortDate] };

        // 3. Sunday Rule
        if (isSunday) return { type: 'HOLIDAY', label: 'Sunday Holiday' };

        return null;
    };

    const prevMonth = (e: React.MouseEvent) => { e.stopPropagation(); setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)); };
    const nextMonth = (e: React.MouseEvent) => { e.stopPropagation(); setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)); };

    const handleDateClick = (day: number) => {
        setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    };

    const selectedStatus = (() => {
        // Ensure selected date matches current view month
        if (selectedDate.getMonth() !== currentDate.getMonth()) return null;
        return getDateStatus(selectedDate.getDate());
    })();

    return (
        <div className="relative">
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-xl transition-all"
                title="Calendar"
            >
                <CalendarDays className="w-6 h-6" />
            </button>

            {showDropdown && createPortal(
                <>
                    <div className="fixed inset-0 z-[60]" onClick={() => setShowDropdown(false)}></div>
                    <div className="fixed top-24 right-6 w-80 bg-white/90 backdrop-blur-3xl rounded-3xl shadow-2xl border border-white/20 z-[70] overflow-hidden animate-in fade-in slide-in-from-top-2 ring-1 ring-black/5">

                        {/* Header */}
                        <div className="p-4 flex justify-between items-center border-b border-gray-100 bg-white/50 backdrop-blur-sm">
                            <button onClick={prevMonth} className="p-1 hover:bg-gray-200 rounded-full transition-colors text-gray-500"><ChevronLeft className="w-4 h-4" /></button>
                            <span className="font-bold text-gray-800 text-sm">
                                {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                            </span>
                            <button onClick={nextMonth} className="p-1 hover:bg-gray-200 rounded-full transition-colors text-gray-500"><ChevronRight className="w-4 h-4" /></button>
                        </div>

                        {/* Grid */}
                        <div className="p-4">
                            <div className="grid grid-cols-7 mb-2">
                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                                    <div key={d} className={`text-center text-[10px] font-bold uppercase ${d === 'Su' ? 'text-red-400' : 'text-gray-400'}`}>{d}</div>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-1">
                                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                                    <div key={`empty-${i}`} className="h-8"></div>
                                ))}
                                {Array.from({ length: daysInMonth }).map((_, i) => {
                                    const day = i + 1;
                                    const status = getDateStatus(day);
                                    const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear();
                                    const isSelected = selectedDate.getDate() === day && selectedDate.getMonth() === currentDate.getMonth();

                                    let bgClass = "hover:bg-gray-100 text-gray-700";

                                    // Visual Priority
                                    if (status?.type === 'HOLIDAY') bgClass = "bg-red-50 text-red-600 border border-red-100 font-bold";
                                    // ORANGE FOR COMPANY HOLIDAYS
                                    if (status?.type === 'COMPANY_HOLIDAY') bgClass = "bg-orange-50 text-orange-600 border border-orange-100 font-bold";

                                    if (status?.type === 'LEAVE') {
                                        bgClass = "bg-green-50 text-green-600 border border-green-100 font-bold";
                                    }
                                    if (isToday) bgClass = "bg-blue-600 text-white shadow-md shadow-blue-200 hover:bg-blue-700";
                                    if (isSelected) bgClass += " ring-2 ring-slate-400 ring-offset-1";

                                    return (
                                        <button
                                            key={day}
                                            onClick={() => handleDateClick(day)}
                                            className={`h-8 w-8 rounded-lg flex flex-col items-center justify-center relative transition-all text-xs font-semibold
                                                ${bgClass}
                                            `}
                                        >
                                            {day}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Selected Date Details */}
                        <div className="bg-gray-50/80 p-4 border-t border-gray-100 min-h-[80px]">

                            {selectedStatus ? (
                                <div>
                                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">
                                        {selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric' })}
                                    </h4>
                                    {selectedStatus.type === 'HOLIDAY' && (
                                        <div className="flex items-center gap-2 text-xs bg-red-50 p-1.5 rounded border border-red-100 text-red-900">
                                            <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                            {selectedStatus.label}
                                        </div>
                                    )}
                                    {selectedStatus.type === 'COMPANY_HOLIDAY' && (
                                        <div className="flex items-center gap-2 text-xs bg-orange-50 p-1.5 rounded border border-orange-100 text-orange-900">
                                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                                            {selectedStatus.label}
                                        </div>
                                    )}
                                    {selectedStatus.type === 'LEAVE' && (
                                        <div className="flex items-center gap-2 text-xs bg-green-50 p-1.5 rounded border border-green-100 text-green-900">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                            {selectedStatus.data?.type.replace(/_/g, ' ')}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400 italic">No events selected.</p>
                            )}
                        </div>
                    </div>
                </>,
                document.body
            )}
        </div>
    );
};

export default CalendarWidget;
