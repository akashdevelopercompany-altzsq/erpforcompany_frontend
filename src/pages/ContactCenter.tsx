
import React, { useState, useEffect } from 'react';
import { Users, MessageSquare, Phone, ShieldCheck, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCommunication } from '../context/CommunicationContext';
import { useWebRTC } from '../context/WebRTCContext';
import ContactDirectory from '../components/Communication/ContactDirectory';

import ContactConversations from '../components/Communication/ContactConversations';
import ContactCalls from '../components/Communication/ContactCalls';
import CallReasonModal from '../components/Communication/CallReasonModal';
import AdminRecordingList from '../components/Communication/AdminRecordingList';
import SuperAdminTab from '../components/Communication/SuperAdminTab';

export default function ContactCenter() {
    const { user: currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState<'directory' | 'conversations' | 'calls' | 'superadmin' | 'recordings'>('directory');
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

    const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

    const BUTTON_STYLE = isSuperAdmin
        ? "bg-[#E5E5E5] dark:bg-[#252525] px-6 py-3 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all uppercase tracking-widest flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400"
        : "emp-btn-secondary px-6 py-3 text-xs uppercase tracking-widest";

    const BUTTON_ACTIVE_STYLE = isSuperAdmin
        ? "bg-[#E5E5E5] dark:bg-[#252525] px-6 py-3 rounded-2xl font-black text-xs shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark transition-all uppercase tracking-widest flex items-center gap-2 text-cyan-600 dark:text-cyan-400"
        : "emp-btn-primary px-6 py-3 text-xs uppercase tracking-widest";

    // Call Reason Logic
    const [isCallModalOpen, setIsCallModalOpen] = useState(false);
    const [pendingCallUserId, setPendingCallUserId] = useState<string | null>(null);
    const [pendingCallUserName, setPendingCallUserName] = useState('');
    const [showCallPriority, setShowCallPriority] = useState(false);

    const { startCall, socket, incomingCall, answerCall, rejectCall } = useCommunication();
    const [isConnected, setIsConnected] = useState(socket?.connected || false);

    useEffect(() => {
        if (!socket) return;
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        setIsConnected(socket.connected);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
        };
    }, [socket]);

    // Auto-switch to CEO Console when incoming call arrives
    useEffect(() => {
        if (incomingCall && isSuperAdmin) {
            setActiveTab('superadmin');
        }
    }, [incomingCall, isSuperAdmin, currentUser]);

    const handleStartMessage = async (userId: string) => {
        try {
            const res = await api.post('/communication/conversations', { targetUserId: userId });
            setSelectedConversationId(res.data.id);
            setActiveTab('conversations');
        } catch (error) {
            console.error('Failed to start conversation', error);
        }
    };

    const initiateCall = (userId: string, userName?: string, showPriority = false) => {
        setPendingCallUserId(userId);
        setPendingCallUserName(userName || 'User');
        setShowCallPriority(showPriority);
        setIsCallModalOpen(true);
    };

    const { produceAudio } = useWebRTC();

    const handleConfirmCall = async (reason: string, priority?: string) => {
        if (!pendingCallUserId) return;

        try {
            const res = await api.post('/communication/conversations', { targetUserId: pendingCallUserId });
            const conversationId = res.data.id;

            const sessionId = await startCall(pendingCallUserId, conversationId, reason, {
                name: pendingCallUserName,
                priority: priority // Metadata
            });

            await produceAudio();

        } catch (error) {
            console.error('[ContactCenter] Failed to start call', error);
        }
    };

    // Super Admin Logic
    const handleSuperAdminContact = async (mode: 'message' | 'call') => {
        try {
            const res = await api.get('/communication/directory?q=');
            const superAdmin = res.data.find((u: any) => u.role === 'SUPER_ADMIN');

            if (superAdmin) {
                if (mode === 'message') {
                    handleStartMessage(superAdmin.userId);
                } else {
                    const name = superAdmin.firstName ? `${superAdmin.firstName} ${superAdmin.lastName}` : 'Super Admin';
                    initiateCall(superAdmin.userId, name, true);
                }
            } else {
                toast.error('Super Admin not found in directory.');
            }
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <div className="h-full flex flex-col p-6 max-w-[1600px] mx-auto w-full relative overflow-hidden">
            {/* Header */}
            <header className="flex-shrink-0 flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight">CONTACT CENTER</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-bold mt-1">Connect with your team and administration securely.</p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${isSuperAdmin ? 'shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515]' : 'bg-white/[0.18] backdrop-blur-[40px] border border-white/45 shadow-[0_4px_12px_rgba(0,0,0,0.03)]'} ${isConnected ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                    {isConnected ? 'System Online' : 'Disconnected'}
                </div>
            </header>

            {/* Tabs */}
            <div className="flex justify-between items-center mb-6 flex-shrink-0">
                <div className="flex flex-wrap gap-4">
                    <button onClick={() => setActiveTab('directory')} className={activeTab === 'directory' ? BUTTON_ACTIVE_STYLE : BUTTON_STYLE}><Users size={16} />Directory</button>
                    <button onClick={() => setActiveTab('conversations')} className={activeTab === 'conversations' ? BUTTON_ACTIVE_STYLE : BUTTON_STYLE}><MessageSquare size={16} />Conversations</button>
                    <button onClick={() => setActiveTab('calls')} className={activeTab === 'calls' ? BUTTON_ACTIVE_STYLE : BUTTON_STYLE}><Phone size={16} />Calls</button>

                    {isSuperAdmin && (
                        <>
                            <button onClick={() => setActiveTab('superadmin')} className={activeTab === 'superadmin' ? BUTTON_ACTIVE_STYLE : BUTTON_STYLE}>
                                <ShieldCheck size={16} /> CEO Console
                            </button>
                            <button onClick={() => setActiveTab('recordings')} className={activeTab === 'recordings' ? BUTTON_ACTIVE_STYLE : BUTTON_STYLE}>
                                <Play size={16} /> Recordings
                            </button>
                        </>
                    )}
                </div>

                {!isSuperAdmin && (
                    <button
                        onClick={() => setActiveTab('superadmin')}
                        className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 flex items-center gap-2 ${activeTab === 'superadmin' ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_8px_20px_rgba(139,92,246,0.3)] border border-white/20 scale-105' : 'bg-white/[0.18] backdrop-blur-[40px] text-slate-600 hover:text-purple-600 shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(139,92,246,0.1),inset_0_2px_8px_rgba(255,255,255,0.6)] border border-white/45 hover:-translate-y-0.5 active:translate-y-0'}`}
                    >
                        <ShieldCheck size={16} className={activeTab === 'superadmin' ? 'animate-pulse' : ''} />
                        <span>Contact CEO</span>
                    </button>
                )}
            </div>

            {/* Content Area */}
            <div className={`flex-1 relative min-h-0 ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:shadow-neu-pressed-dark' : 'shadow-[0_12px_36px_rgba(80,120,255,0.05)] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] dark:bg-slate-900/40 dark:border-slate-800'} rounded-[30px] p-6 overflow-hidden`} style={isSuperAdmin ? {} : { boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.6), 0 12px 36px rgba(80, 120, 255, 0.05)` }}>
                <div className="h-full overflow-hidden">
                    {activeTab === 'directory' && (<ContactDirectory onStartMessage={handleStartMessage} onStartCall={initiateCall} />)}
                    {activeTab === 'conversations' && (<ContactConversations initialConversationId={selectedConversationId} />)}
                    {activeTab === 'calls' && <ContactCalls />}
                    {activeTab === 'recordings' && isSuperAdmin && <AdminRecordingList />}

                    {activeTab === 'superadmin' && !isSuperAdmin && (
                        <SuperAdminTab onMessage={() => handleSuperAdminContact('message')} onCall={() => handleSuperAdminContact('call')} />
                    )}

                    {activeTab === 'superadmin' && isSuperAdmin && (
                        <div className="flex-1 h-full flex flex-col items-center justify-center p-6 text-center">
                            {incomingCall ? (
                                <div className="w-full max-w-lg bg-[#E5E5E5] dark:bg-[#151515] rounded-[32px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark overflow-hidden border border-white/40 dark:border-white/5 animate-in fade-in zoom-in duration-300 relative">
                                    <div className="p-8 relative z-10 text-center">
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-xs font-black uppercase tracking-wider mb-8 shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:shadow-neu-pressed-dark">
                                            <Phone size={12} className="animate-pulse" />
                                            Incoming Call
                                        </div>

                                        <div className="w-32 h-32 mx-auto rounded-full p-2 shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark mb-6 bg-[#E5E5E5] dark:bg-[#252525]">
                                            <div className="w-full h-full rounded-full flex items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-400 to-blue-500">
                                                {incomingCall.callerAvatar ? (
                                                    <img src={incomingCall.callerAvatar} alt={incomingCall.callerName} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-4xl font-black text-white">
                                                        {incomingCall.callerName?.[0]?.toUpperCase() || '?'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 mb-2 tracking-tight">
                                            {incomingCall.callerName || 'Unknown User'}
                                        </h2>
                                        <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wide text-xs">
                                            {incomingCall.callerRole ? `${incomingCall.callerRole?.replace('_', ' ')}` : 'Employee'}
                                        </p>

                                        {incomingCall.priority && incomingCall.priority !== 'Normal' && (
                                            <div className="mt-4 inline-block px-4 py-1 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider border border-red-200 dark:border-red-900/40">
                                                Priority: {incomingCall.priority}
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-8 bg-[#E5E5E5] dark:bg-[#151515] relative z-10 border-t border-black/5 dark:border-white/5">
                                        {incomingCall.reason && (
                                            <div className="bg-[#E5E5E5] dark:bg-[#252525] p-4 rounded-2xl mb-8 border border-white/40 dark:border-white/5 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark text-left">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Subject</span>
                                                <p className="text-slate-700 dark:text-slate-300 font-bold text-sm leading-relaxed">"{incomingCall.reason}"</p>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-6">
                                            <button
                                                onClick={rejectCall}
                                                className="py-4 rounded-2xl font-black text-slate-600 dark:text-slate-300 bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all flex items-center justify-center gap-2 group uppercase tracking-wider text-xs"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark flex items-center justify-center transition-colors">
                                                    <Phone size={14} className="rotate-[135deg] text-red-500" />
                                                </div>
                                                Decline
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    const success = await answerCall();
                                                    if (success) {
                                                        await produceAudio();
                                                    }
                                                }}
                                                className="py-4 rounded-2xl font-black text-white bg-cyan-500 shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:translate-y-[-2px] hover:shadow-lg active:translate-y-0 active:shadow-none transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs"
                                            >
                                                <Phone size={16} className="animate-pulse" />
                                                Accept
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="max-w-md w-full p-8 bg-[#E5E5E5] dark:bg-[#151515] rounded-[32px] border border-white/40 dark:border-white/5 shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark text-center">
                                    <div className="w-20 h-20 bg-[#E5E5E5] dark:bg-[#252525] rounded-full flex items-center justify-center mx-auto mb-6 shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:shadow-neu-pressed-dark">
                                        <ShieldCheck size={40} className="text-cyan-600 dark:text-cyan-400" />
                                    </div>
                                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2 tracking-tight">CEO Control Center</h2>
                                    <p className="text-slate-500 dark:text-slate-400 mb-8 font-bold text-sm">
                                        Standing by for incoming priority communications. High-priority requests will appear here instantly.
                                    </p>
                                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#E5E5E5] dark:bg-[#252525] rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest border border-white/40 dark:border-white/5 shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                        System Active & Monitoring
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <CallReasonModal
                isOpen={isCallModalOpen}
                onClose={() => setIsCallModalOpen(false)}
                onStartCall={handleConfirmCall}
                userName={pendingCallUserName}
                showPriority={showCallPriority}
            />
        </div>
    );
}
