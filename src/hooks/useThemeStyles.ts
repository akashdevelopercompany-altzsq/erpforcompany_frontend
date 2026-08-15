import { useAuth } from '../context/AuthContext';

export interface ThemeStyles {
    overlay: string;
    modalContainer: string;
    modalHeader: string;
    textTitle: string;
    textSubtitle: string;
    input: string;
    inputLabel: string;
    primaryButton: string;
    secondaryButton: string;
    dangerButton: string;
    closeButton: string;
    // Call widget specific
    callContainer: string;
    callButtonMicOn: string;
    callButtonMicOff: string;
    callButtonSpeakerOn: string;
    callButtonSpeakerOff: string;
    callButtonEnd: string;
    callButtonAccept: string;
    callButtonReject: string;
}

export function useThemeStyles(): ThemeStyles {
    const { user } = useAuth();
    const role = user?.role || 'EMPLOYEE';

    if (role === 'SUPER_ADMIN') {
        // NEUMORPHISM (Super Admin)
        return {
            overlay: 'bg-black/60 backdrop-blur-sm',
            modalContainer: 'bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5',
            modalHeader: 'bg-[#E5E5E5] dark:bg-[#151515] border-white/40 dark:border-white/5',
            textTitle: 'text-slate-700 dark:text-slate-100',
            textSubtitle: 'text-slate-500 dark:text-slate-400',
            input: 'bg-[#EAEFEF] dark:bg-[#0F0F0F] text-slate-700 dark:text-slate-200 shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark border-none focus:shadow-[inset_4px_4px_8px_#bebebe,inset_-4px_-4px_8px_#ffffff]',
            inputLabel: 'text-slate-500 dark:text-slate-400',
            primaryButton: 'bg-[#E5E5E5] dark:bg-[#202020] text-blue-600 dark:text-blue-400 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-none hover:-translate-y-0.5 border border-white/40 dark:border-white/5 transition-all',
            secondaryButton: 'bg-[#E5E5E5] dark:bg-[#202020] text-slate-600 dark:text-slate-400 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-none hover:-translate-y-0.5 border border-white/40 dark:border-white/5 transition-all',
            dangerButton: 'bg-[#E5E5E5] dark:bg-[#202020] text-red-500 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] border border-white/40 transition-all',
            closeButton: 'text-slate-500 hover:text-red-500 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff]',
            
            // Call Widgets Neumorphism
            callContainer: 'bg-[#E5E5E5] dark:bg-[#151515] border border-white/40 dark:border-white/5 shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark rounded-[32px]',
            callButtonMicOn: 'bg-white/60 text-slate-600 border border-white/60 shadow-[0_3px_0_#d1d5db] border-b-[3px] border-[#d1d5db] hover:bg-white active:translate-y-[3px] active:border-b-0',
            callButtonMicOff: 'bg-rose-500 text-white shadow-[0_3px_0_#be123c] border-b-[3px] border-[#be123c] hover:bg-rose-600 active:translate-y-[3px] active:border-b-0',
            callButtonSpeakerOn: 'bg-[#7BBDE8] text-white shadow-[0_3px_0_#5fa4d3] border-b-[3px] border-[#5fa4d3] hover:bg-[#68addb] active:translate-y-[3px] active:border-b-0',
            callButtonSpeakerOff: 'bg-slate-200 text-slate-400 shadow-[0_3px_0_#9ca3af] border-b-[3px] border-[#9ca3af] active:translate-y-[3px] active:border-b-0',
            callButtonEnd: 'bg-rose-500 text-white shadow-[0_3px_0_#e11d48] border-b-[3px] border-[#e11d48] hover:bg-rose-600 hover:-translate-y-0.5 active:translate-y-[3px] active:border-b-0',
            callButtonAccept: 'bg-[#7BBDE8] text-white shadow-[0_3px_0_#5fa4d3] border-b-[3px] border-[#5fa4d3] hover:bg-[#68addb] hover:-translate-y-0.5 active:translate-y-[3px] active:border-b-0',
            callButtonReject: 'bg-white/60 text-slate-500 border border-white/60 shadow-[0_3px_0_#d1d5db] border-b-[3px] border-[#d1d5db] hover:bg-white hover:text-red-500 active:translate-y-[3px] active:border-b-0',
        };
    }

    if (role === 'ADMIN') {
        // LIQUID GLASSOMORPHISM (Admin)
        return {
            overlay: 'bg-slate-900/60 backdrop-blur-md',
            modalContainer: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.1),inset_0_2px_8px_rgba(255,255,255,0.6)] border border-white/45 rounded-[32px]',
            modalHeader: 'bg-transparent border-white/45',
            textTitle: 'text-slate-800 dark:text-slate-100',
            textSubtitle: 'text-slate-500 dark:text-slate-400',
            input: 'bg-white/30 backdrop-blur-md shadow-[inset_0_2px_6px_rgba(0,0,0,0.03)] border border-white/45 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent',
            inputLabel: 'text-slate-500 dark:text-slate-400',
            primaryButton: 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-[0_8px_20px_rgba(59,130,246,0.3)] hover:shadow-[0_12px_30px_rgba(59,130,246,0.4)] border border-white/20 active:scale-95 transition-all hover:-translate-y-0.5',
            secondaryButton: 'bg-white/30 backdrop-blur-md text-slate-600 dark:text-slate-300 border border-white/45 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] hover:bg-white/50 active:scale-95 transition-all hover:-translate-y-0.5',
            dangerButton: 'bg-rose-500/80 text-white shadow-[0_8px_20px_rgba(225,29,72,0.3)] hover:shadow-[0_12px_30px_rgba(225,29,72,0.4)] border border-white/20 active:scale-95 transition-all',
            closeButton: 'text-slate-400 hover:text-red-500 hover:bg-white/30 border border-transparent hover:border-white/40 shadow-sm hover:shadow-md transition-all active:scale-95',
            
            // Call Widgets Liquid Glass
            callContainer: 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-[40px] border border-white/45 shadow-[0_20px_60px_rgba(0,0,0,0.1),inset_0_2px_8px_rgba(255,255,255,0.6)] rounded-[32px]',
            callButtonMicOn: 'bg-white/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-white/45 shadow-[inset_0_2px_6px_rgba(255,255,255,0.6)] hover:bg-white/70 active:scale-95 border',
            callButtonMicOff: 'bg-rose-500/20 text-rose-500 border-rose-500/50 shadow-[inset_0_2px_8px_rgba(225,29,72,0.2)] hover:bg-rose-500/30 active:scale-95 border',
            callButtonSpeakerOn: 'bg-blue-500/20 text-blue-500 border-blue-500/50 shadow-[inset_0_2px_8px_rgba(59,130,246,0.2)] hover:bg-blue-500/30 active:scale-95 border',
            callButtonSpeakerOff: 'bg-slate-400/20 text-slate-500 border-slate-400/50 shadow-[inset_0_2px_8px_rgba(148,163,184,0.2)] hover:bg-slate-400/30 active:scale-95 border',
            callButtonEnd: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-[0_8px_20px_rgba(225,29,72,0.3),inset_0_2px_6px_rgba(255,255,255,0.4)] border border-white/20 hover:shadow-[0_12px_30px_rgba(225,29,72,0.4)] hover:-translate-y-0.5 active:scale-95',
            callButtonAccept: 'bg-gradient-to-r from-blue-400 to-cyan-400 text-white shadow-[0_8px_20px_rgba(59,130,246,0.3),inset_0_2px_6px_rgba(255,255,255,0.4)] border border-white/20 hover:shadow-[0_12px_30px_rgba(59,130,246,0.4)] hover:-translate-y-0.5 active:scale-95',
            callButtonReject: 'bg-white/50 dark:bg-slate-800/50 text-slate-500 border-white/45 shadow-[inset_0_2px_6px_rgba(255,255,255,0.6)] hover:bg-white/70 hover:text-red-500 active:scale-95 hover:-translate-y-0.5 border',
        };
    }

    // MODERN GLASSOMORPHISM (Employee default)
    return {
        overlay: 'bg-slate-900/40 backdrop-blur-sm',
        modalContainer: 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-slate-200 dark:border-slate-800 rounded-[24px]',
        modalHeader: 'bg-transparent border-slate-200 dark:border-slate-800',
        textTitle: 'text-slate-800 dark:text-white',
        textSubtitle: 'text-slate-500 dark:text-slate-400',
        input: 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent',
        inputLabel: 'text-slate-600 dark:text-slate-400',
        primaryButton: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 active:scale-95 transition-all hover:-translate-y-0.5 border border-transparent',
        secondaryButton: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all hover:-translate-y-0.5 border border-slate-200 dark:border-slate-700',
        dangerButton: 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 active:scale-95 transition-all border border-transparent',
        closeButton: 'text-slate-400 hover:text-slate-600 bg-slate-100/50 hover:bg-slate-200 rounded-full transition-all active:scale-95',
        
        // Call Widgets Modern Glass
        callContainer: 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.15)] border border-white/20 rounded-[28px]',
        callButtonMicOn: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 border border-slate-200 dark:border-slate-700',
        callButtonMicOff: 'bg-red-50 text-red-600 hover:bg-red-100 active:scale-95 border border-red-200',
        callButtonSpeakerOn: 'bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95 border border-blue-200',
        callButtonSpeakerOff: 'bg-slate-100 text-slate-500 hover:bg-slate-200 active:scale-95 border border-slate-200',
        callButtonEnd: 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30 hover:-translate-y-0.5 active:scale-95 border border-transparent',
        callButtonAccept: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30 hover:-translate-y-0.5 active:scale-95 border border-transparent',
        callButtonReject: 'bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 active:scale-95 hover:-translate-y-0.5 border border-slate-200',
    };
}
