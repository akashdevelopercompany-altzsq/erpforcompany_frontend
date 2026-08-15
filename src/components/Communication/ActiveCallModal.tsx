import React, { useState, useEffect } from 'react';
import { PhoneOff, Mic, MicOff, User, MoreVertical, Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { useCommunication } from '../../context/CommunicationContext';
import { useWebRTC } from '../../context/WebRTCContext';
import { useThemeStyles } from '../../hooks/useThemeStyles';

export default function ActiveCallModal() {
    const { activeCall, endCall } = useCommunication();
    const { isMicMuted, toggleMic, isSpeakerOn, toggleSpeaker, leaveRoom, localStream, produceAudio } = useWebRTC();
    const [duration, setDuration] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);
    const theme = useThemeStyles();

    // Reset duration when a new call starts
    useEffect(() => {
        if (activeCall?.status === 'connected') {
            setDuration(0);
            const timer = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [activeCall?.status]);

    const handleEndCall = () => {
        leaveRoom(); // Clean up media
        endCall();   // Clean up signaling
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const pathname = window.location.pathname;
    // Allow modal on contact page, but keep hidden on SOS admin page if needed
    if (!activeCall || pathname === '/admin/sos') return null;

    return (
        <div className={`fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-10 fade-in duration-500 ease-out font-sans`}>
            {/* 
                GLASSMORPHIC CARD 
                Employee Dashboard Theme
            */}
            <div
                className={`
                    ${theme.callContainer} relative transition-all duration-300
                    ${isExpanded ? 'w-96 p-8' : 'w-80 p-6'}
                `}
            >
                <div className="relative z-10 flex flex-col items-center">

                    {/* Header: Status & Controls */}
                    <div className="w-full flex items-center justify-between mb-8 opacity-80">
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${activeCall.status === 'connected' ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]' : 'bg-amber-500'}`} />
                            <span className="text-[10px] font-black tracking-widest uppercase text-slate-500">
                                {activeCall.status === 'connected' ? 'Live Call' : 'Connecting...'}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center justify-center w-8 h-8 rounded-full bg-white/50 border border-white/50 text-slate-500 hover:text-cyan-600 hover:bg-white active:scale-95 transition-all shadow-sm">
                                {isExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                            </button>
                        </div>
                    </div>

                    {/* Avatar with Pulsing Rings - CENTERPIECE */}
                    <div className="relative mb-6 group cursor-pointer transition-transform duration-300 hover:scale-105">
                        {/* Animated Pulses */}
                        <div className={`absolute inset-0 rounded-full bg-cyan-400 opacity-20 blur-md ${activeCall.status === 'connected' ? 'animate-ping' : ''}`} style={{ animationDuration: '3s' }}></div>
                        <div className={`absolute -inset-2 rounded-full border border-cyan-400/30 ${activeCall.status === 'connected' ? 'animate-pulse' : ''}`}></div>

                        {/* Avatar Image */}
                        <div className="w-24 h-24 rounded-full border-2 border-white/80 shadow-md overflow-hidden relative z-10">
                            {activeCall.avatar ? (
                                <img src={activeCall.avatar} alt="User" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-white/60 flex items-center justify-center">
                                    <User className="text-slate-400 w-10 h-10" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* User Name & Timer */}
                    <h3 className="text-xl font-black text-slate-700 tracking-tight mb-1 text-center truncate w-full">
                        {activeCall.name || 'Unknown User'}
                    </h3>
                    <p className="text-cyan-600 font-bold text-lg mb-8 tracking-wider font-mono bg-white/60 border border-white/50 px-4 py-1 rounded-full shadow-inner">
                        {formatTime(duration)}
                    </p>

                    {/* Controls - Premium 3D Buttons */}
                    <div className="w-full grid grid-cols-3 gap-4">
                        {/* Mic Toggle */}
                        {!localStream ? (
                            <button
                                onClick={() => produceAudio()}
                                className={`
                                    py-3 rounded-[20px] font-bold text-[10px] uppercase tracking-wider transition-all duration-200
                                    flex flex-col items-center justify-center gap-1.5
                                    ${theme.callButtonMicOn}
                                `}
                            >
                                <MicOff size={18} />
                                <span>Turn On</span>
                            </button>
                        ) : (
                            <button
                                onClick={toggleMic}
                                className={`
                                    py-3 rounded-[20px] font-bold text-[10px] uppercase tracking-wider transition-all duration-200
                                    flex flex-col items-center justify-center gap-1.5
                                    ${isMicMuted ? theme.callButtonMicOff : theme.callButtonMicOn}
                                `}
                            >
                                {isMicMuted ? <MicOff size={18} /> : <Mic size={18} />}
                                <span>{isMicMuted ? 'Unmute' : 'Mute'}</span>
                            </button>
                        )}

                        {/* Speaker Toggle */}
                        <button
                            onClick={toggleSpeaker}
                            className={`
                                py-3 rounded-[20px] font-bold text-[10px] uppercase tracking-wider transition-all duration-200
                                flex flex-col items-center justify-center gap-1.5
                                ${!isSpeakerOn ? theme.callButtonSpeakerOff : theme.callButtonSpeakerOn}
                            `}
                        >
                            {isSpeakerOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                            <span>{isSpeakerOn ? 'Speaker' : 'Silent'}</span>
                        </button>

                        <button
                            onClick={handleEndCall}
                            className={`
                                py-3 rounded-[20px] font-bold text-[10px] uppercase tracking-wider transition-all duration-200
                                flex flex-col items-center justify-center gap-1.5
                                ${theme.callButtonEnd}
                            `}
                        >
                            <PhoneOff size={18} />
                            <span>End</span>
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
