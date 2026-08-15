import React from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar, Clock, Users, Video, MapPin, AlignLeft } from 'lucide-react';

interface Attendee {
    id: string;
    employee: {
        firstName: string;
        lastName: string;
        photo?: string;
    };
}

export interface Meeting {
    id: string;
    title: string;
    scheduledAt: string;
    duration?: number; // in minutes
    description?: string;
    meetingLink?: string;
    location?: string;
    attendees: Attendee[];
}

interface MeetingDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    meeting: Meeting | null;
    theme?: 'default' | 'neumorphic';
    onReschedule?: (id: string, newStart: string) => void;
    onCancel?: (id: string) => void;
}

const MeetingDetailsModal: React.FC<MeetingDetailsModalProps> = ({ isOpen, onClose, meeting, theme = 'neumorphic', onReschedule, onCancel }) => {
    const [isRescheduling, setIsRescheduling] = React.useState(false);
    const [rescheduleDate, setRescheduleDate] = React.useState('');
    const [rescheduleTime, setRescheduleTime] = React.useState('');

    // Reset state when modal opens/closes
    React.useEffect(() => {
        if (isOpen) {
            setIsRescheduling(false);
            setRescheduleDate('');
            setRescheduleTime('');
        }
    }, [isOpen]);

    if (!isOpen || !meeting) return null;

    const isNeumorphic = theme === 'neumorphic';

    // Safe Date Parsing
    let dateObj: Date | null = null;
    let dateStr = 'Date not set';
    let timeStr = '--:--';
    let monthShort = '---';
    let dayNum = '--';

    try {
        if (meeting.scheduledAt) {
            const parsed = new Date(meeting.scheduledAt);
            if (!isNaN(parsed.getTime())) {
                dateObj = parsed;
                dateStr = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
                timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                monthShort = dateObj.toLocaleDateString([], { month: 'short' });
                dayNum = String(dateObj.getDate());
            }
        }
    } catch (e) {
        console.error("Invalid meeting date", e);
    }

    const handleConfirmReschedule = () => {
        if (rescheduleDate && rescheduleTime && onReschedule) {
            // Combine date and time
            const combined = `${rescheduleDate}T${rescheduleTime}:00`;
            onReschedule(meeting.id, combined);
            onClose();
        }
    };

    const handleCancelMeeting = () => {
        if (onCancel) {
            // Confirm dialog could go here
            if (window.confirm("Are you sure you want to cancel this meeting? Notification will be sent to all attendees.")) {
                onCancel(meeting.id);
                onClose();
            }
        }
    };

    // Handle overlay click to close
    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return createPortal(
        <>
            <div className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm" onClick={handleOverlayClick}></div>
            <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md z-[70] overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col font-sans
                ${isNeumorphic
                    ? 'bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#b8b9be,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 text-slate-600 dark:text-slate-400'
                    : 'bg-white dark:bg-[#151515] rounded-2xl shadow-2xl'
                }`}
            >
                {/* Header */}
                <div className={`p-6 flex justify-between items-start relative z-10
                    ${isNeumorphic ? 'bg-[#E5E5E5] dark:bg-[#151515]' : 'border-b border-gray-100 dark:border-white/5'}`}
                >
                    <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className={`p-1.5 rounded-lg flex items-center justify-center
                                 ${isNeumorphic
                                    ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-cyan-600 dark:text-cyan-400'
                                    : 'bg-blue-50 text-blue-600'
                                }`}
                            >
                                <Calendar className="w-4 h-4" />
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Meeting Details</span>
                        </div>
                        <h2 className="text-[25px] font-black text-slate-700 dark:text-slate-200 leading-tight drop-shadow-[1px_1px_0px_#ffffff] dark:drop-shadow-none">{meeting.title || 'Untitled Meeting'}</h2>
                    </div>

                    <button onClick={onClose} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300
                        ${isNeumorphic
                            ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 text-slate-500 dark:text-slate-400'
                            : 'hover:bg-gray-100'
                        }`}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 pb-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">

                    {!isRescheduling ? (
                        <>
                            {/* Time & Date Card */}
                            <div className={`p-4 rounded-2xl flex items-center gap-4
                                ${isNeumorphic
                                    ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/50 dark:border-white/5'
                                    : 'bg-slate-50'}`}
                            >
                                <div className="flex flex-col items-center justify-center w-16 h-16 bg-cyan-500 rounded-xl shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-white">
                                    <span className="text-[9px] font-bold uppercase">{monthShort}</span>
                                    <span className="text-[25px] font-black">{dayNum}</span>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-bold mb-1">
                                        <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                                        <span>{timeStr} {meeting.duration ? `• ${meeting.duration} min` : ''}</span>
                                    </div>
                                    <p className="text-[9px] font-bold text-slate-400">{dateStr}</p>
                                </div>
                            </div>

                            {/* Description */}
                            {meeting.description && (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <AlignLeft className="w-4 h-4" />
                                        <span className="text-[8px] font-bold uppercase tracking-wider">Agenda</span>
                                    </div>
                                    <p className="text-[9px] text-slate-600 dark:text-slate-400 leading-relaxed font-bold pl-6">
                                        {meeting.description}
                                    </p>
                                </div>
                            )}

                            {/* Location / Link */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-slate-400">
                                    {meeting.meetingLink ? <Video className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                                    <span className="text-[8px] font-bold uppercase tracking-wider">{meeting.meetingLink ? 'Meeting Link' : 'Location'}</span>
                                </div>
                                <div className="pl-6">
                                    {meeting.meetingLink ? (
                                        <a
                                            href={meeting.meetingLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-bold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 underline decoration-cyan-300 underline-offset-4 transition-colors"
                                        >
                                            Join Meeting
                                        </a>
                                    ) : (
                                        <p className="text-[9px] font-bold text-slate-600 dark:text-slate-400">{meeting.location || 'No location specified'}</p>
                                    )}
                                </div>
                            </div>

                            {/* Attendees */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-slate-400">
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        <span className="text-[8px] font-bold uppercase tracking-wider">Attendees ({meeting.attendees?.length || 0})</span>
                                    </div>
                                </div>

                                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[150px] overflow-y-auto pr-2
                                     ${isNeumorphic ? '[&::-webkit-scrollbar]:hidden' : ''}`}
                                >
                                    {meeting.attendees?.map((att) => (
                                        <div key={att.id} className={`flex items-center gap-3 p-2 rounded-xl transition-all
                                            ${isNeumorphic
                                                ? 'hover:bg-[#E5E5E5] dark:hover:bg-[#202020] hover:shadow-[3px_3px_6px_#b8b9be,-3px_-3px_6px_#ffffff] dark:hover:shadow-neu-dark'
                                                : 'hover:bg-slate-50'}`}
                                        >
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] text-slate-500 dark:text-slate-400 overflow-hidden
                                                ${isNeumorphic
                                                    ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark border border-white/50 dark:border-white/5'
                                                    : 'bg-slate-200'}`}
                                            >
                                                {att.employee?.photo ? (
                                                    <img src={att.employee.photo} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span>{att.employee?.firstName?.[0] || '?'}{att.employee?.lastName?.[0] || ''}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[9px] font-bold text-slate-700 dark:text-slate-200 truncate">{att.employee?.firstName || 'Unknown'} {att.employee?.lastName || ''}</p>
                                                <p className="text-[9px] font-bold text-slate-400">Attendee</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="pt-2 flex flex-col gap-3">
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setIsRescheduling(true)}
                                        className={`flex-1 py-3 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all duration-300
                                        ${isNeumorphic
                                                ? 'bg-[#E5E5E5] dark:bg-[#202020] text-slate-500 dark:text-slate-400 shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#b8b9be,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] dark:active:shadow-neu-dark hover:text-cyan-600'
                                                : 'bg-gray-100 hover:bg-gray-200'
                                            }`}
                                    >
                                        Reschedule
                                    </button>
                                    {meeting.meetingLink && (
                                        <a
                                            href={meeting.meetingLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={`flex-1 py-3 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all duration-300 text-center flex items-center justify-center
                                            ${isNeumorphic
                                                    ? 'bg-cyan-500 text-white shadow-[5px_5px_10px_#a5f3fc,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:bg-cyan-600 hover:shadow-[inset_2px_2px_4px_#0e7490,inset_-2px_-2px_4px_#22d3ee]'
                                                    : 'bg-cyan-600 text-white hover:bg-cyan-700'
                                                }`}
                                        >
                                            Join Now
                                        </a>
                                    )}
                                </div>

                                <button
                                    onClick={handleCancelMeeting}
                                    className={`w-full py-3 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2
                                    ${isNeumorphic
                                            ? 'bg-[#E5E5E5] dark:bg-[#202020] text-red-500 shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95'
                                            : 'bg-red-50 text-red-600 hover:bg-red-100'
                                        }`}
                                >
                                    Cancel Meeting
                                </button>
                            </div>
                        </>
                    ) : (
                        /* Reschedule Mode View */
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-2 mb-4">
                                <Clock className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                                <h3 className="font-bold text-lg text-slate-700 dark:text-slate-200">Reschedule Meeting</h3>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Date</label>
                                    <input
                                        type="date"
                                        value={rescheduleDate}
                                        onChange={(e) => setRescheduleDate(e.target.value)}
                                        className={`w-full p-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 outline-none transition-all
                                        ${isNeumorphic
                                                ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] focus:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff]'
                                                : 'bg-slate-50 border border-slate-200 focus:ring-2 ring-cyan-500'}`}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider ml-1">New Time</label>
                                    <input
                                        type="time"
                                        value={rescheduleTime}
                                        onChange={(e) => setRescheduleTime(e.target.value)}
                                        className={`w-full p-3 rounded-xl font-bold text-slate-600 dark:text-slate-300 outline-none transition-all
                                        ${isNeumorphic
                                                ? 'bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] focus:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff]'
                                                : 'bg-slate-50 border border-slate-200 focus:ring-2 ring-cyan-500'}`}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 mt-8">
                                <button
                                    onClick={() => setIsRescheduling(false)}
                                    className={`flex-1 py-3 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all duration-300
                                    ${isNeumorphic
                                            ? 'bg-[#E5E5E5] dark:bg-[#202020] text-slate-500 dark:text-slate-400 shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark'
                                            : 'bg-gray-100 hover:bg-gray-200'}`}
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleConfirmReschedule}
                                    disabled={!rescheduleDate || !rescheduleTime}
                                    className={`flex-1 py-3 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all duration-300 text-center flex items-center justify-center
                                    ${isNeumorphic
                                            ? 'bg-cyan-500 text-white shadow-[5px_5px_10px_#a5f3fc,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:bg-cyan-600 hover:shadow-[inset_2px_2px_4px_#0e7490,inset_-2px_-2px_4px_#22d3ee] disabled:opacity-50 disabled:cursor-not-allowed'
                                            : 'bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-50'}`}
                                >
                                    Confirm Update
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </>,
        document.body
    );
};

export default MeetingDetailsModal;
