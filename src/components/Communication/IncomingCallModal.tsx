import React from 'react';
import { Phone, X, Check, User } from 'lucide-react';
import { useCommunication } from '../../context/CommunicationContext';
import { useAuth } from '../../context/AuthContext';
import { useWebRTC } from '../../context/WebRTCContext';
import { useThemeStyles } from '../../hooks/useThemeStyles';

export default function IncomingCallModal() {
    const theme = useThemeStyles();
    const { incomingCall, answerCall, rejectCall } = useCommunication();
    const { user } = useAuth();
    const { produceAudio } = useWebRTC();

    // Use window.location as a fallback to avoid import issues
    const pathname = window.location.pathname;

    // Logic:
    // - Hide if no call
    // - Hide on SOS page (handled there)
    // - Hide on Contact page ONLY if Super Admin (handled by dedicated console)
    // - SHOW for everyone else on Contact page
    const isSuperAdmin = user?.role === 'SUPER_ADMIN';
    const onContactPage = pathname === '/contact';

    if (!incomingCall) return null;
    if (pathname === '/admin/sos') return null;
    if (onContactPage && isSuperAdmin) return null;

    const handleAccept = async () => {
        const success = await answerCall();

        if (success) {
            // Start audio immediately after answering
            try {
                await produceAudio(); // Start mic
            } catch (err) {
                console.error("Failed to start audio on answer", err);
            }
        }
    };

    return (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center ${theme.overlay} animate-in fade-in duration-300 font-sans`}>
            {/* 
                GLASSMORPHIC CARD 
                Employee Dashboard Theme
            */}
            <div className={`
                relative ${theme.callContainer} p-8 w-[360px] text-center
                animate-in zoom-in-95 duration-300
                ${incomingCall.priority === 'Critical' ? 'ring-4 ring-red-500/30' : ''}
            `}>

                <div className="relative z-10">
                    {/* Status Pill */}
                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/50 border border-white/50 shadow-sm mb-8">
                        <span className={`w-2 h-2 rounded-full animate-pulse ${incomingCall.priority === 'Critical' ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-green-500 shadow-[0_0_8px_#22c55e]'}`} />
                        <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">
                            {incomingCall.priority === 'Critical' ? 'Emergency Call' : 'Incoming Call'}
                        </span>
                    </div>

                    {/* Caller Avatar */}
                    <div className="relative mx-auto w-24 h-24 mb-6">
                        {/* Ring Animation */}
                        <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-[ping_2s_ease-out_infinite]"></div>
                        <div className="absolute -inset-2 rounded-full border border-cyan-400/10 animate-[ping_3s_ease-out_infinite_delay-75ms]"></div>

                        <div className="w-full h-full rounded-full bg-white/60 border-2 border-white/80 shadow-md overflow-hidden relative z-10 flex items-center justify-center">
                            {incomingCall.callerAvatar ? (
                                <img src={incomingCall.callerAvatar} alt="Caller" className="w-full h-full object-cover" />
                            ) : (
                                <User className="text-slate-400 w-10 h-10" />
                            )}
                        </div>
                    </div>

                    {/* Caller Info */}
                    <h3 className="text-2xl font-black text-slate-700 mb-1 tracking-tight truncate">
                        {incomingCall.callerName || 'Unknown Caller'}
                    </h3>
                    <p className="text-cyan-600 font-bold text-sm mb-6 uppercase tracking-wide">
                        {incomingCall.callerRole ? incomingCall.callerRole.replace('_', ' ') : 'Colleague'}
                    </p>

                    {/* Reason/Subject Context */}
                    {incomingCall.reason && (
                        <div className="mb-8 p-4 bg-white/40 border border-white/40 rounded-2xl shadow-inner">
                            <p className="text-slate-600 text-sm font-medium leading-relaxed italic">
                                "{incomingCall.reason}"
                            </p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-5">
                        <button
                            onClick={rejectCall}
                            className={`
                                group relative overflow-hidden
                                py-3 rounded-[20px] font-bold text-sm
                                transition-all duration-300
                                flex items-center justify-center gap-2
                                ${theme.callButtonReject}
                            `}
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                <X size={18} />
                                Decline
                            </span>
                        </button>

                        <button
                            onClick={handleAccept}
                            className={`
                                py-3 rounded-[20px] font-bold text-sm
                                transition-all duration-300
                                flex items-center justify-center gap-2
                                ${theme.callButtonAccept}
                            `}
                        >
                            <Phone size={18} className="animate-pulse" />
                            Accept
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
