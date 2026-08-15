
import React from 'react';
import { ShieldCheck, MessageSquare, Phone } from 'lucide-react';

interface SuperAdminTabProps {
    onMessage: () => void;
    onCall: () => void;
}

const SuperAdminTab: React.FC<SuperAdminTabProps> = ({ onMessage, onCall }) => {
    return (
        <div className="h-full flex flex-col items-center justify-center p-4 text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="relative group cursor-default">
                <div className="absolute inset-0 bg-blue-500 blur-[50px] opacity-20 rounded-full animate-pulse group-hover:opacity-30 transition-opacity duration-500"></div>
                <div className="relative w-28 h-28 bg-gradient-to-br from-white/40 to-white/10 rounded-full flex items-center justify-center shadow-[0_15px_40px_rgba(59,130,246,0.2),inset_2px_2px_4px_rgba(255,255,255,0.6)] border border-white/40 ring-8 ring-white/20 group-hover:scale-105 transition-transform duration-500 ease-out">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-400/10 to-transparent"></div>
                    <ShieldCheck size={56} className="text-blue-500 drop-shadow-md relative z-10" strokeWidth={1.5} />
                </div>
            </div>

            <div className="max-w-xl space-y-3">
                <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-tight">
                    Contact <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-400">CEO Office</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed max-w-lg mx-auto">
                    A direct, privileged channel for critical matters and confidential reports.
                </p>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/30 backdrop-blur-md rounded-full border border-white/40 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Use Responsibly</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-2xl mt-2">
                <button
                    onClick={onMessage}
                    className="group p-6 rounded-[24px] transition-all duration-300 flex flex-col items-center relative overflow-hidden border border-white/45 bg-white/[0.18] backdrop-blur-[40px] shadow-[0_12px_30px_rgba(0,0,0,0.02),inset_0_2px_8px_rgba(255,255,255,0.6)] hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(59,130,246,0.1),inset_0_2px_8px_rgba(255,255,255,0.6)]"
                >
                    <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-gradient-to-r from-white/10 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div className="w-14 h-14 bg-gradient-to-br from-white/40 to-white/10 rounded-[20px] flex items-center justify-center mb-4 group-hover:bg-gradient-to-r group-hover:from-blue-500 group-hover:to-cyan-400 group-hover:text-white transition-all duration-300 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.6)] group-hover:shadow-[0_8px_20px_rgba(59,130,246,0.3)] group-hover:scale-110 border border-white/40">
                        <MessageSquare size={24} className="text-blue-500 group-hover:text-white transition-colors duration-300" strokeWidth={2} />
                    </div>
                    <span className="font-black text-slate-700 dark:text-slate-200 text-lg tracking-tight z-10 group-hover:text-blue-500 transition-colors">Send SMS</span>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-1 z-10 transition-colors">For written requests</span>
                </button>

                <button
                    onClick={onCall}
                    className="group p-6 rounded-[24px] transition-all duration-300 flex flex-col items-center relative overflow-hidden border border-white/45 bg-white/[0.18] backdrop-blur-[40px] shadow-[0_12px_30px_rgba(0,0,0,0.02),inset_0_2px_8px_rgba(255,255,255,0.6)] hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(59,130,246,0.1),inset_0_2px_8px_rgba(255,255,255,0.6)]"
                >
                    <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-gradient-to-r from-white/10 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div className="w-14 h-14 bg-gradient-to-br from-white/40 to-white/10 rounded-[20px] flex items-center justify-center mb-4 group-hover:bg-gradient-to-r group-hover:from-emerald-500 group-hover:to-teal-400 group-hover:text-white transition-all duration-300 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.6)] group-hover:shadow-[0_8px_20px_rgba(16,185,129,0.3)] group-hover:scale-110 border border-white/40">
                        <Phone size={24} className="text-emerald-500 group-hover:text-white transition-colors duration-300" strokeWidth={2} />
                    </div>
                    <span className="font-black text-slate-700 dark:text-slate-200 text-lg tracking-tight z-10 group-hover:text-emerald-500 transition-colors">Voice Call</span>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-1 z-10 transition-colors">For urgent matters</span>
                </button>
            </div>
        </div>
    );
};

export default SuperAdminTab;
