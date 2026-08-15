import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Info } from 'lucide-react';
import api from '../api/axios';
import type { Announcement } from '../types';

interface CalendarModalProps {
    isOpen: boolean;
    onClose: () => void;
    theme?: 'default' | 'neumorphic';
}

interface Leave {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: 'APPROVED' | 'PENDING' | 'REJECTED';
}

interface CompanyHoliday {
    date: string;
    reason: string;
    announcedBy: string;
}

type CalendarStatus =
    | { type: 'HOLIDAY'; label: string }
    | { type: 'LEAVE'; label: string; data: Leave }
    | { type: 'COMPANY_HOLIDAY'; label: string; data: CompanyHoliday };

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

const CalendarModal: React.FC<CalendarModalProps> = ({ isOpen, onClose, theme = 'default' }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
    const [holidays, setHolidays] = useState<Record<string, string>>({});
    const [leaves, setLeaves] = useState<Record<string, Leave>>({});
    const [companyHolidays, setCompanyHolidays] = useState<Record<string, CompanyHoliday>>({});

    // Fetch Public Holidays & User Leaves & Announcements
    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            const year = currentDate.getFullYear();

            try {
                // 1. Fetch Holidays (Calendarific API)
                const API_KEY = '3ZtdgqRCuJeWdsNlUKB5wD7YMu8aROAs';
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
                verifyRes.data.filter((l: Leave) => l.status === 'APPROVED').forEach((leave: Leave) => {
                    let start = new Date(leave.startDate);
                    let end = new Date(leave.endDate);

                    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                        const year = d.getFullYear();
                        const month = String(d.getMonth() + 1).padStart(2, '0');
                        const dateDay = String(d.getDate()).padStart(2, '0');
                        const localIsoDate = `${year}-${month}-${dateDay}`;
                        leaveMap[localIsoDate] = leave;
                    }
                });
                setLeaves(leaveMap);

                // 3. Process Company Holidays
                const companyHolidayMap: Record<string, CompanyHoliday> = {};
                announcementRes.data.forEach((ann: Announcement) => {
                    if (ann.title.startsWith('Company Holiday: ')) {
                        const datePart = ann.title.replace('Company Holiday: ', '').trim();
                        if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
                            companyHolidayMap[datePart] = {
                                date: datePart,
                                reason: ann.body,
                                announcedBy: ann.createdBy.employee
                                    ? `${ann.createdBy.employee.firstName} ${ann.createdBy.employee.lastName}`
                                    : ann.createdBy.email
                            };
                        }
                    }
                });
                setCompanyHolidays(companyHolidayMap);

            } catch (err) {
                console.warn('Failed to fetch calendar data', err);
            }
        };

        fetchData();
    }, [currentDate.getFullYear(), isOpen]);

    if (!isOpen) return null;

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanks = Array.from({ length: firstDay }, (_, i) => i);

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
        setSelectedDate(null);
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
        setSelectedDate(null);
    };

    const today = new Date();

    const getDateStatus = (day: number): CalendarStatus | null => {
        const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const dateDay = String(d.getDate()).padStart(2, '0');
        const isoDate = `${year}-${month}-${dateDay}`;
        const shortDate = `${d.getMonth() + 1}-${d.getDate()}`;

        const isSunday = d.getDay() === 0;

        // PRIORITY: LEAVE > COMPANY_HOLIDAY > PUBLIC_HOLIDAY > SUNDAY
        if (leaves[isoDate]) {
            return { type: 'LEAVE', label: leaves[isoDate].type, data: leaves[isoDate] };
        }

        if (companyHolidays[isoDate]) {
            return { type: 'COMPANY_HOLIDAY', label: companyHolidays[isoDate].reason, data: companyHolidays[isoDate] };
        }

        if (holidays[isoDate]) return { type: 'HOLIDAY', label: holidays[isoDate] };

        if (TN_STATIC_HOLIDAYS[shortDate]) return { type: 'HOLIDAY', label: TN_STATIC_HOLIDAYS[shortDate] };

        if (isSunday) return { type: 'HOLIDAY', label: 'Sunday Holiday' };

        return null;
    };

    const handleDateClick = (day: number) => {
        setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    };

    const selectedStatus = selectedDate ? getDateStatus(selectedDate.getDate()) : null;

    const isNeumorphic = theme === 'neumorphic';

    return createPortal(
        <>
            <div className="fixed inset-0 z-[60] bg-black/10 backdrop-blur-sm" onClick={onClose}></div>
            <div className={`fixed top-24 right-20 w-80 z-[70] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col font-sans
                ${isNeumorphic
                    ? 'bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 text-slate-600 dark:text-slate-200'
                    : 'bg-white/90 backdrop-blur-3xl rounded-3xl shadow-2xl border border-white/20 ring-1 ring-black/5'
                }`}
            >

                {/* Header */}
                <div className={`p-5 flex justify-between items-center z-10 relative
                    ${isNeumorphic
                        ? 'bg-[#E5E5E5] dark:bg-[#151515]'
                        : 'border-b border-gray-100 bg-white/50 backdrop-blur-md'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl flex items-center justify-center
                                ${isNeumorphic
                                ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark text-cyan-600 dark:text-cyan-400'
                                : 'bg-blue-50 text-blue-600'
                            }`}
                        >
                            <CalendarIcon className="w-4 h-4" />
                        </div>
                        <h3 className={`font-black text-sm tracking-wide ${isNeumorphic ? 'text-slate-600 dark:text-slate-200' : 'text-gray-800'}`}>CALENDAR</h3>
                    </div>
                    <button onClick={onClose} className={`w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300
                        ${isNeumorphic
                            ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 text-slate-500 dark:text-slate-400'
                            : 'hover:bg-gray-100'
                        }`}
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Calendar Body */}
                <div className="px-5 pb-5">
                    {/* Month Nav */}
                    <div className={`flex justify-between items-center mb-6 p-2 rounded-2xl
                        ${isNeumorphic ? 'bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark' : ''}`}
                    >
                        <button onClick={prevMonth} className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all
                            ${isNeumorphic
                                ? 'text-slate-500 hover:text-cyan-600 active:scale-95'
                                : 'hover:bg-gray-100 text-gray-500'}`}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className={`font-bold text-sm ${isNeumorphic ? 'text-slate-600 dark:text-slate-200' : 'text-gray-800'}`}>
                            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={nextMonth} className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all
                            ${isNeumorphic
                                ? 'text-slate-500 hover:text-cyan-600 active:scale-95'
                                : 'hover:bg-gray-100 text-gray-500'}`}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Weekdays */}
                    <div className="grid grid-cols-7 mb-3">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                            <div key={d} className={`text-center text-[10px] font-black uppercase tracking-wider py-1 ${d === 'Su' ? 'text-red-400' : 'text-slate-400'}`}>{d}</div>
                        ))}
                    </div>

                    {/* Days */}
                    <div className="grid grid-cols-7 gap-2">
                        {blanks.map(i => <div key={`blank-${i}`} />)}
                        {days.map(d => {
                            const isToday = today.getDate() === d && today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();
                            const isSelected = selectedDate?.getDate() === d && selectedDate?.getMonth() === currentDate.getMonth();
                            const status = getDateStatus(d);

                            let baseClass = `h-8 w-8 flex items-center justify-center rounded-lg text-xs font-bold relative cursor-pointer transition-all duration-300 select-none`;

                            // Default Style
                            let appearanceClass = isNeumorphic
                                ? "text-slate-600 dark:text-slate-300 hover:text-cyan-600"
                                : "text-gray-700 hover:bg-gray-50";

                            // If Neumorphic, add soft shadows to all days by default or on hover?
                            // Let's keep it clean, only hover effect.

                            if (status?.type === 'HOLIDAY') {
                                appearanceClass = isNeumorphic
                                    ? "text-red-500 shadow-[inset_2px_2px_4px_#d1d5db,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark" // pressed look for holiday
                                    : "bg-red-50 text-red-600 border border-red-100";
                            }
                            if (status?.type === 'COMPANY_HOLIDAY') {
                                appearanceClass = isNeumorphic
                                    ? "text-orange-500 shadow-[inset_2px_2px_4px_#d1d5db,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark"
                                    : "bg-orange-50 text-orange-600 border border-orange-100";
                            }
                            if (status?.type === 'LEAVE') {
                                appearanceClass = isNeumorphic
                                    ? "text-green-600 relative after:content-[''] after:absolute after:bottom-1 after:w-1 after:h-1 after:bg-green-500 after:rounded-full"
                                    : "bg-green-50 text-green-600 border border-green-100";
                            }

                            // TODAY Override
                            if (isToday) {
                                appearanceClass = isNeumorphic
                                    ? "text-cyan-600 font-black shadow-[3px_3px_6px_#b8b9be,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark" // popped out
                                    : "bg-blue-600 text-white shadow-md shadow-blue-200";
                            }

                            // SELECTED Override (Active State)
                            if (isSelected) {
                                appearanceClass = isNeumorphic
                                    ? "bg-[#E5E5E5] dark:bg-[#151515] text-cyan-600 shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark" // pressed in
                                    : "ring-2 ring-slate-400 ring-offset-1 " + appearanceClass;
                            } else if (!isToday && isNeumorphic && !status) {
                                // Regular days hover effect for neu
                                baseClass += " hover:shadow-[3px_3px_6px_#b8b9be,-3px_-3px_6px_#ffffff] dark:hover:shadow-[3px_3px_6px_#000000] active:shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] dark:active:shadow-[inset_2px_2px_4px_#000000]";
                            }

                            return (
                                <div
                                    key={d}
                                    onClick={() => handleDateClick(d)}
                                    className={`${baseClass} ${appearanceClass}`}
                                >
                                    {d}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Info Panel (Dynamic) */}
                <div className={`p-5 transition-all duration-300 min-h-[120px] rounded-t-[30px]
                    ${isNeumorphic
                        ? 'bg-[#E5E5E5] dark:bg-[#151515] shadow-[0_-10px_20px_rgba(255,255,255,0.5)] dark:shadow-neu-dark z-20'
                        : 'bg-slate-50 border-t border-slate-100'
                    }`}
                >
                    {selectedDate ? (
                        <div>
                            <p className={`text-[10px] font-black uppercase tracking-widest mb-3 ${isNeumorphic ? 'text-slate-400 dark:text-slate-500' : 'text-slate-400'}`}>
                                {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                            </p>

                            {selectedStatus ? (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    {selectedStatus.type === 'HOLIDAY' && (
                                        <div className={`flex items-center gap-3 p-3 rounded-xl ${isNeumorphic ? 'shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark' : ''}`}>
                                            <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]"></div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none">{selectedStatus.label}</p>
                                                <p className="text-[10px] text-red-500 mt-1 font-bold">Public Holiday</p>
                                            </div>
                                        </div>
                                    )}

                                    {selectedStatus.type === 'COMPANY_HOLIDAY' && (
                                        <div className={`p-3 rounded-xl space-y-2 ${isNeumorphic ? 'shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark' : ''}`}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.6)]"></div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none">Company Holiday</p>
                                                    <p className="text-[10px] text-orange-500 font-medium mt-0.5">{selectedStatus.data.reason}</p>
                                                </div>
                                            </div>
                                            <div className="pl-5">
                                                <p className="text-[10px] text-slate-400">Announced By: <span className="text-slate-600 italic">{selectedStatus.data.announcedBy}</span></p>
                                            </div>
                                        </div>
                                    )}

                                    {selectedStatus.type === 'LEAVE' && (
                                        <div className={`p-3 rounded-xl space-y-2 ${isNeumorphic ? 'shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark' : ''}`}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
                                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none">{selectedStatus.data.type?.replace(/_/g, ' ')}</p>
                                                <span className="text-[9px] px-2 py-0.5 rounded-full font-black uppercase bg-green-100 text-green-700 shadow-sm">
                                                    {selectedStatus.data.status}
                                                </span>
                                            </div>
                                            <div className="pl-5">
                                                <p className="text-[10px] text-slate-400">"{selectedStatus.data.reason}"</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-slate-400 animate-in fade-in">
                                    <Info className="w-4 h-4" />
                                    <span className="text-xs font-bold">No events for this day.</span>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2 opacity-50">
                            <CalendarIcon className="w-6 h-6" />
                            <span className="text-xs font-bold">Select a date</span>
                        </div>
                    )}
                </div>

            </div>
        </>,
        document.body
    );
};

export default CalendarModal;
