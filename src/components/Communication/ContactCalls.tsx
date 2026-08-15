
import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Clock, ShieldCheck } from 'lucide-react';

const ContactCalls: React.FC = () => {
    const [calls, setCalls] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));

    useEffect(() => {
        const fetchCalls = async () => {
            try {
                const res = await api.get('/communication/calls/history');
                setCalls(res.data);
            } catch (error) {
                console.error('Failed to fetch call history', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCalls();
    }, []);

    const getCallIcon = (call: any) => {
        const isCaller = call.callerId === currentUser.id;
        if (call.status === 'MISSED') return <PhoneMissed size={18} className="text-red-500" />;
        if (isCaller) return <PhoneOutgoing size={18} className="text-blue-500" />;
        return <PhoneIncoming size={18} className="text-green-500" />;
    };

    const getOtherPartyName = (call: any) => {
        const isCaller = call.callerUserId === currentUser.id;
        if (isCaller) {
            // If I called, I want to see Callee name
            return call.callee?.employee ? `${call.callee.employee.firstName} ${call.callee.employee.lastName}` : (call.callee?.email || 'Unknown');
        } else {
            // If I received, I want to see Caller name
            return call.caller?.employee ? `${call.caller.employee.firstName} ${call.caller.employee.lastName}` : (call.caller?.email || 'Unknown');
        }
    };

    const getAudioUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;

        // Get base URL and strip /api if present, as uploads are served from root
        let baseUrl = api.defaults.baseURL || '';
        if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
        if (baseUrl.endsWith('/api')) baseUrl = baseUrl.slice(0, -4);

        const relativeUrl = url.startsWith('/') ? url : `/${url}`;
        return `${baseUrl}${relativeUrl}`;
    };

    // Helper to handle comma-separated multiple recordings
    const getRecordingUrls = (url?: string) => {
        if (!url) return [];
        return url.split(',');
    };

    return (
        <div className="h-full flex flex-col space-y-6">

            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="text-center py-8 text-gray-400">Loading history...</div>
                ) : calls.length === 0 ? (
                    <div className="text-center py-12 bg-white/[0.18] backdrop-blur-[40px] rounded-[30px] border border-white/45 shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)]">
                        <Phone size={48} className="mx-auto text-slate-300/50 mb-3" />
                        <p className="text-slate-500 dark:text-slate-400 font-bold">No calls yet.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {calls.map(call => (
                            <div key={call.id} className="p-5 flex flex-col gap-4 group hover:scale-[1.01] hover:-translate-y-0.5 transition-all duration-300 border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] relative overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.02),inset_0_2px_8px_rgba(255,255,255,0.6)]">
                                <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-gradient-to-r from-white/10 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                                <div className="relative z-10 flex items-center justify-between w-full">
                                    <div className="flex items-center gap-5">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-white/40 to-white/10 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.6)] border border-white/40 group-hover:scale-105 group-hover:shadow-[0_8px_16px_rgba(255,255,255,0.2)] transition-all duration-300`}>
                                            {getCallIcon(call)}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-black text-slate-800 dark:text-slate-100 text-lg tracking-tight">{getOtherPartyName(call)}</p>
                                                {call.recordingUrl && (
                                                    <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-[8px] border border-emerald-500/30 flex items-center gap-1 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] backdrop-blur-sm">
                                                        <ShieldCheck size={10} />
                                                        recorded
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500">
                                                <span>{new Date(call.createdAt).toLocaleDateString()}</span>
                                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                                <span>{new Date(call.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5 bg-white/30 backdrop-blur-md px-3 py-1.5 rounded-[12px] text-xs font-black text-slate-600 dark:text-slate-300 border border-white/40 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
                                            <Clock size={14} />
                                            <span>{call.duration ? `${Math.floor(call.duration / 60)}m ${call.duration % 60}s` : '0s'}</span>
                                        </div>
                                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-[12px] uppercase tracking-widest border shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] backdrop-blur-sm ${call.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' :
                                            call.status === 'MISSED' || call.status === 'REJECTED' ? 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30 animate-pulse' : 'bg-white/30 text-slate-600 dark:text-slate-300 border-white/40'
                                            }`}>
                                            {call.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Audio Players Section - REMOVED for general users as per requirement */}
                                {/* {call.recordingUrl && (
                                    <div className="flex flex-col gap-2 pt-3 border-t border-slate-100/50">
                                        {getRecordingUrls(call.recordingUrl).map((url, idx) => (
                                            <div key={idx} className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest w-12">Rec {idx + 1}</span>
                                                <audio controls src={getAudioUrl(url)} className="h-8 w-full" />
                                            </div>
                                        ))}
                                    </div>
                                )} */}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContactCalls;
