import React from 'react';
import { AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

interface UrgentNotificationModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
}

const UrgentNotificationModal: React.FC<UrgentNotificationModalProps> = ({
    isOpen,
    onClose,
    title,
    message,
    actionLabel = "Take Action Now",
    onAction
}) => {
    const { user } = useAuth();
    if (!isOpen) return null;

    const isSuperAdmin = user?.role === Role.SUPER_ADMIN;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop with red tint pulse */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-pulse-subtle"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className={`relative w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-300 ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515] rounded-[32px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5' : 'emp-card border border-red-500/20 dark:border-red-500/10 shadow-2xl backdrop-blur-2xl'}`}>
                {/* Header Pattern */}
                <div className={`p-6 border-b flex items-center justify-center relative overflow-hidden ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515] border-white/40 dark:border-white/5' : 'bg-red-500/5 border-red-500/10'}`}>
                    <div className="absolute inset-0 bg-red-500/5 opacity-20"></div>
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center border-4 relative z-10 animate-bounce-slow ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#202020] border-[#EAEFEF] dark:border-[#2a2a2a] shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:shadow-neu-pressed-dark' : 'bg-red-500/10 border-red-500/20 shadow-inner'}`}>
                        <AlertTriangle className="w-10 h-10 text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                    </div>
                </div>

                <div className={`p-8 text-center ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515]' : 'bg-transparent'}`}>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2 tracking-tight uppercase">
                        {title}
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 font-medium mb-8 leading-relaxed">
                        {message}
                    </p>

                    <div className="space-y-4">
                        <button
                            onClick={onAction}
                            className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 group ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#202020] text-red-500 dark:text-red-400 border border-white/40 dark:border-white/5 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5 active:translate-y-0' : 'bg-red-500 hover:bg-red-600 text-white border-b-4 border-red-700 shadow-[0_4px_0_rgba(185,28,28,0.4)] hover:shadow-[0_6px_0_rgba(185,28,28,0.6)] hover:-translate-y-0.5 active:border-b-0 active:translate-y-1 active:shadow-none'}`}
                        >
                            {actionLabel} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>

                        <button
                            onClick={onClose}
                            className="w-full py-3 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                            Dismiss (I understand the risk)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UrgentNotificationModal;
