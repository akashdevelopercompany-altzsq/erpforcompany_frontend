import React from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar, Clock, Video, MapPin, Users } from 'lucide-react';

interface Attendee {
    id: string;
    employee: {
        firstName: string;
        lastName: string;
        photo?: string;
    };
}

interface Meeting {
    id: string;
    title: string;
    scheduledAt: string;
    duration?: number;
    location?: string;
    meetingLink?: string;
    attendees: Attendee[];
}

interface MeetingsListModalProps {
    isOpen: boolean;
    onClose: () => void;
    meetings: Meeting[];
}

const MeetingsListModal: React.FC<MeetingsListModalProps> = ({ isOpen, onClose, meetings }) => {

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <>
            <div className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm" onClick={handleOverlayClick}></div>
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md z-[70] overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col font-sans bg-[#E8ECF2] rounded-[30px] shadow-[20px_20px_40px_#b8b9be,-20px_-20px_40px_#ffffff] border border-white/40 text-slate-600">

                {/* Header */}
                <div className="p-6 flex justify-between items-start relative z-10 bg-[#E8ECF2]">
                    <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 rounded-lg flex items-center justify-center bg-[#E8ECF2] shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] text-cyan-600">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Overview</span>
                        </div>
                        <h2 className="text-[25px] font-black text-slate-700 leading-tight drop-shadow-[1px_1px_0px_#ffffff]">Today's Meetings</h2>
                    </div>

                    <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 bg-[#E8ECF2] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] hover:shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] active:scale-95 text-slate-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 pb-8 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {meetings && meetings.length > 0 ? (
                        meetings.map((m, i) => {
                            const d = new Date(m.scheduledAt);
                            const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

                            return (
                                <div key={i} className="flex flex-col bg-[#E8ECF2] p-4 rounded-xl border border-white/50 shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] hover:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] hover:translate-y-0.5 transition-all duration-300 gap-3 cursor-pointer">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center justify-center w-8 h-8 bg-[#E8ECF2] rounded-lg shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] text-cyan-600">
                                                <Clock className="w-4 h-4" />
                                            </div>
                                            <span className="text-[12px] font-black text-slate-700">{time}</span>
                                        </div>
                                        <div className="flex -space-x-1.5 pl-1">
                                            {m.attendees?.slice(0, 3).map((att: any, idx: number) => (
                                                <div key={idx} className="w-6 h-6 rounded-lg bg-[#E8ECF2] border border-white shadow-[2px_2px_4px_#c8ced8,-2px_-2px_4px_#ffffff] flex items-center justify-center text-slate-600 font-bold text-[8px] z-10 overflow-hidden">
                                                    {att.employee.photo ? <img src={att.employee.photo} alt={att.employee.firstName} className="w-full h-full object-cover" /> : att.employee.firstName[0]}
                                                </div>
                                            ))}
                                            {m.attendees?.length > 3 && (
                                                <div className="w-6 h-6 rounded-lg bg-[#E8ECF2] border border-white shadow-[2px_2px_4px_#c8ced8,-2px_-2px_4px_#ffffff] flex items-center justify-center text-slate-500 font-bold text-[7px] z-0">
                                                    +{m.attendees.length - 3}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pl-1">
                                        <h3 className="text-[14px] font-black text-slate-800 leading-tight">{m.title}</h3>
                                        <div className="flex items-center gap-3 mt-2 text-slate-500">
                                            <div className="flex items-center gap-1">
                                                {m.meetingLink ? <Video className="w-3 h-3 text-cyan-500" /> : <MapPin className="w-3 h-3 text-cyan-500" />}
                                                <span className="text-[10px] font-bold">{m.meetingLink ? 'Online' : (m.location || 'No Location')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                            <Calendar className="w-12 h-12 mb-2 opacity-50" />
                            <p className="text-sm font-bold">No meetings today</p>
                        </div>
                    )}
                </div>
            </div>
        </>,
        document.body
    );
};

export default MeetingsListModal;
