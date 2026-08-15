import React, { useEffect, useState } from 'react';
import { Play, Calendar, User, ArrowRight, Trash2, Download, Search, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

interface CallSession {
    id: string;
    createdAt: string;
    caller: {
        id: string;
        email: string;
        employee?: {
            firstName: string;
            lastName: string;
            profileImage?: string;
        };
    };
    callee: {
        id: string;
        email: string;
        employee?: {
            firstName: string;
            lastName: string;
            profileImage?: string;
        };
    };
    recordingUrl?: string;
    status: string;
    duration?: number;
}

// Neumorphism constants - Updated to match Super Admin Dashboard
const CARD_STYLE = "bg-[#E5E5E5] dark:bg-[#0F0F0F] rounded-[30px] shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:shadow-neu-dark border border-white/40 dark:border-white/5 relative overflow-visible transition-all duration-300";
const NEUMORPHIC_BUTTON = "bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all duration-300 border border-white/40 dark:border-white/5";
const INPUT_STYLE = "bg-[#EAEFEF] dark:bg-[#0a0a0a] border-0 rounded-2xl shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_4px_4px_8px_#bebebe,inset_-4px_-4px_8px_#ffffff] dark:focus:shadow-neu-pressed-dark transition-all outline-none";

export default function NeumorphicRecordingList() {
    const [calls, setCalls] = useState<CallSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [playingUrl, setPlayingUrl] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchCalls = async () => {
        try {
            setError(null);
            const res = await api.get('/communication/calls/all');
            setCalls(res.data);
        } catch (error: any) {
            console.error('Failed to fetch call history', error);
            setError(error.response?.data?.message || error.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCalls();
        const interval = setInterval(fetchCalls, 10000); // Poll every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this call record? This action cannot be undone.')) return;

        try {
            await api.delete(`/communication/calls/${id}`);
            toast.success('Call record deleted successfully');
            setCalls(prev => prev.filter(c => c.id !== id));
        } catch (error: any) {
            console.error('Delete failed', error);
            toast.error(error.response?.data?.message || 'Failed to delete record');
        }
    };

    const getDisplayName = (user: CallSession['caller']) => {
        if (!user) return 'Unknown';
        if (user.employee) return `${user.employee.firstName} ${user.employee.lastName}`;
        return user.email || 'Unknown';
    };

    const getAudioUrl = (url: string) => {
        if (!url) return '';
        // Normalize slashes
        let normalized = url.replace(/\\/g, '/');

        console.log('[AudioDebug] Raw URL:', normalized);

        if (normalized.startsWith('http')) return normalized;

        // If path contains 'uploads/', strip everything before it
        const uploadsIndex = normalized.indexOf('uploads/');
        if (uploadsIndex !== -1) {
            normalized = normalized.substring(uploadsIndex); // e.g., "uploads/recordings/file.webm"
        } else if (normalized.includes('recordings/')) {
            // Fallback if 'uploads' is missing but 'recordings' exists
            const recIndex = normalized.indexOf('recordings/');
            normalized = `uploads/${normalized.substring(recIndex)}`;
        }

        // Ensure it starts with / for appending
        const relativeUrl = normalized.startsWith('/') ? normalized : `/${normalized}`;

        let baseUrl = api.defaults.baseURL || '';
        // Strip /api suffix
        if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
        if (baseUrl.endsWith('/api')) baseUrl = baseUrl.slice(0, -4);

        const finalUrl = `${baseUrl}${relativeUrl}`;

        console.log('[AudioDebug] Final URL:', finalUrl);
        return finalUrl;
    };

    const getRecordingUrls = (url?: string) => {
        if (!url) return [];
        return url.split(',').map(u => u.trim()).filter(u => u.length > 0);
    };

    // Filter Logic
    const filteredCalls = calls.filter(call => {
        const searchLower = searchTerm.toLowerCase();
        const callerName = getDisplayName(call.caller).toLowerCase();
        const calleeName = getDisplayName(call.callee).toLowerCase();
        return callerName.includes(searchLower) || calleeName.includes(searchLower);
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredCalls.length / itemsPerPage);
    const paginatedCalls = filteredCalls.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handlePrevPage = () => {
        if (currentPage > 1) setCurrentPage(prev => prev - 1);
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
    };

    const handleDownload = (url: string, filename: string) => {
        const link = document.createElement('a');
        link.href = getAudioUrl(url);
        link.download = filename || 'recording.mp3';
        link.target = '_blank'; // Fallback for cross-origin
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="h-full flex flex-col overflow-hidden px-6 py-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white">
                            <Play size={24} className="fill-current" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-700 dark:text-slate-200 tracking-tight" style={{ textShadow: '1px 1px 0px rgba(255,255,255,0.3)' }}>
                                CALL RECORDINGS
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-bold mt-1">Manage and audit system calls</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2">
                                <Search size={16} className="text-slate-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search calls..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={`pl-10 pr-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600 ${INPUT_STYLE} w-64`}
                            />
                        </div>
                        <button
                            onClick={fetchCalls}
                            className={`p-2 rounded-lg text-slate-500 transition-colors ${NEUMORPHIC_BUTTON}`}
                            title="Refresh"
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto">
                {loading ? (
                    <div className="flex items-center justify-center h-32">
                        <div className="text-slate-400 font-bold">Loading call records...</div>
                    </div>
                ) : filteredCalls.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-center">
                        <div className="w-12 h-12 rounded-full bg-[#E8ECF2] flex items-center justify-center text-slate-400 mb-2 shadow-[inset_5px_5px_10px_#c8ced8,inset_-5px_-5px_10px_#ffffff]">
                            <Search size={24} />
                        </div>
                        <p className="text-slate-400 font-bold">No call records found matching your search.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {paginatedCalls.map(call => {
                            const recordingUrls = getRecordingUrls(call.recordingUrl);
                            const isPlayingThisCall = recordingUrls.some(u => u === playingUrl);

                            return (
                                <div
                                    key={call.id}
                                    className={`p-4 rounded-2xl ${NEUMORPHIC_BUTTON} flex items-center justify-between`}
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Caller */}
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                                            {getDisplayName(call.caller)[0]}
                                        </div>

                                        <div className="flex items-center gap-2 text-slate-400">
                                            <User size={14} />
                                            <ArrowRight size={14} />
                                        </div>

                                        {/* Callee */}
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                                            {getDisplayName(call.callee)[0]}
                                        </div>
                                    </div>

                                    <div className="flex-1 mx-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-slate-500 font-bold mb-0.5">CALLER</p>
                                                <p className="font-bold text-slate-700 dark:text-slate-200 text-sm">{getDisplayName(call.caller)}</p>
                                                <p className="text-xs text-slate-400">{call.caller.email}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 font-bold mb-0.5">RECEIVER</p>
                                                <p className="font-bold text-slate-700 dark:text-slate-200 text-sm">{getDisplayName(call.callee)}</p>
                                                <p className="text-xs text-slate-400">{call.callee.email}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-end gap-3">
                                        <div className="text-right">
                                            <p className="text-xs text-slate-500 font-bold mb-0.5">DATE & TIME</p>
                                            <div className="flex flex-col text-sm text-slate-600">
                                                <span className="font-medium">
                                                    {new Date(call.createdAt).toLocaleDateString()}
                                                </span>
                                                <span className="text-xs text-slate-400">
                                                    {new Date(call.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>

                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${call.status === 'ENDED' ? 'bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-800 shadow-[inset_2px_2px_4px_#c8ced8,inset_-2px_-2px_4px_#ffffff]' :
                                            call.status === 'MISSED' ? 'bg-gradient-to-br from-rose-100 to-red-100 text-red-800 shadow-[inset_2px_2px_4px_#c8ced8,inset_-2px_-2px_4px_#ffffff]' :
                                                'bg-gradient-to-br from-amber-100 to-yellow-100 text-amber-800 shadow-[inset_2px_2px_4px_#c8ced8,inset_-2px_-2px_4px_#ffffff]'
                                            }`}>
                                            {call.status}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 ml-4">
                                        {recordingUrls.length > 0 ? (
                                            <>
                                                {isPlayingThisCall ? (
                                                    <div className="flex items-center gap-2 bg-slate-900 text-white rounded-full px-3 py-1 animate-in fade-in slide-in-from-right-4 duration-300">
                                                        <audio
                                                            controls
                                                            autoPlay
                                                            src={getAudioUrl(playingUrl!)}
                                                            className="h-6 w-32"
                                                            onEnded={() => setPlayingUrl(null)}
                                                            onError={(e) => {
                                                                console.error('Audio playback error', e);
                                                                const target = e.target as HTMLAudioElement;
                                                                console.error('Failed URL:', target.src);

                                                                // Retry with local URL if not already tried
                                                                const currentSrc = target.src;
                                                                if (currentSrc.includes('supabase.co')) {
                                                                    const filename = currentSrc.split('/').pop();
                                                                    if (filename) {
                                                                        // Construct local URL
                                                                        const baseUrl = api.defaults.baseURL?.replace(/\/api\/?$/, '') || '';
                                                                        // Clean up base URL to ensure no double slashes or missing port
                                                                        const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;

                                                                        const localUrl = `${cleanBaseUrl}/uploads/recordings/${filename}`;
                                                                        console.log('Attempting fallback to local URL:', localUrl);

                                                                        // Prevent infinite loop if local also fails
                                                                        if (target.src !== localUrl) {
                                                                            target.src = localUrl;
                                                                            return;
                                                                        }
                                                                    }
                                                                }

                                                                toast.error('Failed to play audio. Recording may be missing.');
                                                            }}
                                                        />
                                                        <button onClick={() => setPlayingUrl(null)} className="text-slate-400 hover:text-white">×</button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => setPlayingUrl(recordingUrls[0])}
                                                        className={`p-2 rounded-lg transition-colors ${NEUMORPHIC_BUTTON} text-cyan-600`}
                                                        title="Play Recording"
                                                    >
                                                        <Play size={16} />
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleDownload(recordingUrls[0], `Call-${call.id}.mp3`)}
                                                    className={`p-2 rounded-lg transition-colors ${NEUMORPHIC_BUTTON} text-slate-500`}
                                                    title="Download"
                                                >
                                                    <Download size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <span className="text-xs text-slate-400 italic px-2">No Rec</span>
                                        )}

                                        <button
                                            onClick={() => handleDelete(call.id)}
                                            className={`p-2 rounded-lg transition-colors ${NEUMORPHIC_BUTTON} text-red-400 hover:text-red-600`}
                                            title="Delete Record"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Pagination Footer */}
            {filteredCalls.length > 0 && (
                <div className="mt-6 flex justify-between items-center">
                    <p className="text-sm text-slate-500 font-bold">
                        Showing <span className="font-black text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-black text-slate-700">{Math.min(currentPage * itemsPerPage, filteredCalls.length)}</span> of <span className="font-black text-slate-700">{filteredCalls.length}</span> results
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 text-sm font-bold rounded-2xl ${NEUMORPHIC_BUTTON} text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            Previous
                        </button>
                        <button
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 text-sm font-bold rounded-2xl ${NEUMORPHIC_BUTTON} text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}