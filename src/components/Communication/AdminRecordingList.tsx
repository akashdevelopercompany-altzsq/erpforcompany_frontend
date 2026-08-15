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

export default function AdminRecordingList() {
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
        <div className="bg-white rounded-[24px] shadow-sm border border-slate-100 overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                        <Play size={20} className="fill-current" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">Call Recordings</h3>
                        <p className="text-xs text-slate-500">Manage and audit system calls</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search calls..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 w-64 transition-all"
                        />
                    </div>
                    <button
                        onClick={fetchCalls}
                        className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
                        title="Refresh"
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Caller</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Receiver</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-500">Loading call records...</td>
                            </tr>
                        ) : filteredCalls.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-12 text-center text-slate-400">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                            <Search size={24} />
                                        </div>
                                        <p>No call records found matching your search.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            paginatedCalls.map(call => {
                                const recordingUrls = getRecordingUrls(call.recordingUrl);
                                const isPlayingThisCall = recordingUrls.some(u => u === playingUrl);

                                return (
                                    <tr key={call.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                                    {getDisplayName(call.caller)[0]}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-700 text-sm">{getDisplayName(call.caller)}</p>
                                                    <p className="text-xs text-slate-400">{call.caller.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                                                    {getDisplayName(call.callee)[0]}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-700 text-sm">{getDisplayName(call.callee)}</p>
                                                    <p className="text-xs text-slate-400">{call.callee.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col text-sm text-slate-600">
                                                <span className="font-medium">
                                                    {new Date(call.createdAt).toLocaleDateString()}
                                                </span>
                                                <span className="text-xs text-slate-400">
                                                    {new Date(call.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${call.status === 'ENDED' ? 'bg-green-100 text-green-800' :
                                                call.status === 'MISSED' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {call.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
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
                                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                                title="Play Recording"
                                                            >
                                                                <Play size={16} />
                                                            </button>
                                                        )}

                                                        <button
                                                            onClick={() => handleDownload(recordingUrls[0], `Call-${call.id}.mp3`)}
                                                            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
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
                                                    className="p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                                                    title="Delete Record"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            {filteredCalls.length > 0 && (
                <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center flex-shrink-0">
                    <p className="text-xs text-slate-500 font-medium">
                        Showing <span className="font-bold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold text-slate-700">{Math.min(currentPage * itemsPerPage, filteredCalls.length)}</span> of <span className="font-bold text-slate-700">{filteredCalls.length}</span> results
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 text-xs font-bold rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <button
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 text-xs font-bold rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
