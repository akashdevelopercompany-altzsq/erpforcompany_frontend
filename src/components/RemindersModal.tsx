import React from 'react';
import { createPortal } from 'react-dom';
import { X, Clock, Calendar, CheckCircle } from 'lucide-react';

export interface Reminder {
    t: string; // Title
    p: string; // Priority (H, M, L)
    c: string; // Color class
    time: string; // Time string
}

interface RemindersModalProps {
    isOpen: boolean;
    onClose: () => void;
    reminders: Reminder[];
}

const RemindersModal: React.FC<RemindersModalProps> = ({ isOpen, onClose, reminders }) => {

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <>
            <div className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm" onClick={handleOverlayClick}></div>
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md z-[70] overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col font-sans bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#b8b9be,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 text-slate-600 dark:text-slate-400">

                {/* Header */}
                <div className="p-6 flex justify-between items-start relative z-10 bg-[#E5E5E5] dark:bg-[#151515]">
                    <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 rounded-lg flex items-center justify-center bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-cyan-600 dark:text-cyan-400">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Overview</span>
                        </div>
                        <h2 className="text-[25px] font-black text-slate-700 dark:text-slate-200 leading-tight drop-shadow-[1px_1px_0px_#ffffff] dark:drop-shadow-none">All Reminders</h2>
                    </div>

                    <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 bg-[#E5E5E5] dark:bg-[#202020] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#b8b9be,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 text-slate-500 dark:text-slate-400">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 pb-8 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {reminders && reminders.length > 0 ? (
                        reminders.map((r, i) => (
                            <div key={i} className="flex items-center justify-between bg-[#E5E5E5] dark:bg-[#202020] p-3 rounded-xl border border-white/50 dark:border-white/5 shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5 transition-all duration-300 cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col items-center justify-center w-12 h-12 bg-[#E5E5E5] dark:bg-[#2A2A2A] rounded-lg shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-slate-500 dark:text-slate-400">
                                        <Clock className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-bold text-cyan-700 dark:text-cyan-400 font-['Poppins',_sans-serif]">{r.time}</span>
                                        <span className="text-[14px] font-black text-slate-700 dark:text-slate-200">{r.t}</span>
                                    </div>
                                </div>
                                <div className={`text-[10px] font-bold px-3 py-1 rounded-lg shadow-[2px_2px_4px_#b8b9be,-2px_-2px_4px_#ffffff] dark:shadow-neu-dark dark:text-slate-300 ${r.c}`}>
                                    {r.p === 'H' ? 'High' : r.p === 'M' ? 'Medium' : 'Low'}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                            <CheckCircle className="w-12 h-12 mb-2 opacity-50" />
                            <p className="text-sm font-bold">No reminders scheduled</p>
                        </div>
                    )}
                </div>
            </div>
        </>,
        document.body
    );
};

export default RemindersModal;
