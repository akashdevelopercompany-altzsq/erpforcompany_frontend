import React, { useState, useEffect, useRef } from 'react';
import { AlertOctagon, MapPin, Phone, Clock, CheckCircle, Eye, Navigation, Activity, X, AlertTriangle } from 'lucide-react';
import { useSos } from '../context/SosContext';
import toast from 'react-hot-toast';
import { io, Socket } from 'socket.io-client';

// Neumorphism Card Styles
const CARD_STYLE = "super-admin-card rounded-[30px] shadow-[6px_6px_12px_#bebebe,6px_6px_12px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-6 relative overflow-visible transition-all duration-300 hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5";
const ICON_BOX = "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#EAEFEF] dark:bg-[#252525] shadow-[0px_5px_10px_#c8ced8,0px_5px_10px_#ffffff60] dark:shadow-neu-dark border border-white/50 dark:border-white/5 group-hover:shadow-[inset_0px_3px_6px_#c8ced8,inset_0px_3px_6px_#ffffff60] dark:group-hover:shadow-neu-pressed-dark group-hover:scale-95 duration-200";

interface SosIncident {
    id: string;
    status: string;
    message: string;
    initialLat: number;
    initialLong: number;
    lastLat: number;
    lastLong: number;
    createdAt: string;
    updatedAt: string;
    employee: {
        firstName: string;
        lastName: string;
        phone: string;
        emergencyContact: string;
        user: {
            email: string;
            department: {
                name: string;
            };
        };
    };
    locationLogs: Array<{
        id: string;
        latitude: number;
        longitude: number;
        capturedAt: string;
    }>;
}

const SuperAdminSosConsolePage = () => {
    const { incidents, updateStatus } = useSos();
    const [selectedIncident, setSelectedIncident] = useState<SosIncident | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [mapCenter, setMapCenter] = useState<[number, number]>([28.6139, 77.2090]); // Default to Delhi
    const [newIncidentAlert, setNewIncidentAlert] = useState<SosIncident | null>(null);
    const socketRef = useRef<Socket | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Filter incidents
    const activeIncidents = incidents.filter((i: any) => i.status === 'ACTIVE' || i.status === 'ACKNOWLEDGED');
    const resolvedIncidents = incidents.filter((i: any) => i.status === 'RESOLVED' || i.status === 'FALSE_ALARM');

    // WebSocket connection for real-time updates
    useEffect(() => {
        const socket = io('https://erpforcompany-backend-rfhy.onrender.com/sos', {
            query: {
                userId: localStorage.getItem('userId'),
                role: 'SUPER_ADMIN'
            }
        });

        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('SOS WebSocket connected');
        });

        socket.on('sos:triggered', (incident: SosIncident) => {
            console.log('New SOS triggered:', incident);
            setNewIncidentAlert(incident);
            playAlertSound();
            toast.error(`🚨 NEW EMERGENCY: ${incident.employee.firstName} ${incident.employee.lastName}`, {
                duration: 10000,
                style: {
                    background: '#DC2626',
                    color: '#fff',
                    fontWeight: 'bold'
                }
            });
        });

        socket.on('sos:update', (incident: SosIncident) => {
            console.log('SOS updated:', incident);
            if (selectedIncident?.id === incident.id) {
                setSelectedIncident(incident);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [selectedIncident]);

    // Alert sound
    useEffect(() => {
        audioRef.current = new Audio('data:audio/wav;base64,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');
    }, []);

    const playAlertSound = () => {
        if (audioRef.current) {
            audioRef.current.play().catch(e => console.log('Audio play failed:', e));
        }
    };

    const handleSelectIncident = (incident: SosIncident) => {
        setSelectedIncident(incident);
        if (incident.lastLat && incident.lastLong) {
            setMapCenter([incident.lastLat, incident.lastLong]);
        }
    };

    const handleViewDetails = (incident: SosIncident) => {
        setSelectedIncident(incident);
        setShowDetailsModal(true);
    };

    const handleAcknowledge = async (id: string) => {
        try {
            await updateStatus(id, 'ACKNOWLEDGED');
            toast.success('Incident acknowledged');
        } catch (error) {
            toast.error('Failed to acknowledge incident');
        }
    };

    const handleResolve = async (id: string) => {
        const notes = prompt('Enter resolution notes:');
        if (notes) {
            try {
                await updateStatus(id, 'RESOLVED', notes);
                toast.success('Incident resolved');
                setSelectedIncident(null);
            } catch (error) {
                toast.error('Failed to resolve incident');
            }
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE': return 'bg-red-100 text-red-700 border-red-300';
            case 'ACKNOWLEDGED': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
            case 'RESOLVED': return 'bg-green-100 text-green-700 border-green-300';
            case 'FALSE_ALARM': return 'bg-gray-100 text-gray-700 border-gray-300';
            default: return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    };

    const formatTime = (date: string) => {
        const d = new Date(date);
        return d.toLocaleTimeString() + ' - ' + d.toLocaleDateString();
    };

    const calculateDuration = (startTime: string) => {
        const start = new Date(startTime);
        const now = new Date();
        const diff = Math.floor((now.getTime() - start.getTime()) / 1000);

        const hours = Math.floor(diff / 3600);
        const minutes = Math.floor((diff % 3600) / 60);
        const seconds = diff % 60;

        if (hours > 0) return `${hours}h ${minutes}m`;
        if (minutes > 0) return `${minutes}m ${seconds}s`;
        return `${seconds}s`;
    };

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-600 dark:text-white tracking-tight mb-2 flex items-center gap-3" style={{ textShadow: '1px 1px 2px #ffffff, 2px 2px 5px #a3b1c6' }}>
                        <AlertOctagon className="w-10 h-10 text-red-600" />
                        SOS EMERGENCY CONSOLE
                    </h1>
                    <p className="text-slate-500 dark:text-slate-300 font-bold">Real-time emergency tracking and response system</p>
                </div>

                {/* Live Indicator */}
                <div className="bg-[#BFC9D1] dark:bg-[#151515] px-6 py-3 rounded-[20px] shadow-[5px_5px_10px_#c8ced8,5px_5px_10px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 flex items-center gap-3">
                    <div className="relative">
                        <Activity className="w-5 h-5 text-red-600 animate-pulse" />
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                    </div>
                    <span className="text-sm font-black text-slate-600 dark:text-slate-200 uppercase tracking-wide">LIVE MONITORING</span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Active Emergencies */}
                <div className={`${CARD_STYLE} group`}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Emergencies</p>
                            <h3 className="text-4xl font-black text-red-600">{activeIncidents.length}</h3>
                            <p className="text-xs text-slate-500 font-bold mt-1">Requires immediate action</p>
                        </div>
                        <div className={`${ICON_BOX} text-red-600`}>
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Total Incidents Today */}
                <div className={`${CARD_STYLE} group`}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Today</p>
                            <h3 className="text-4xl font-black text-slate-700 dark:text-white">
                                {incidents.filter((i: any) => {
                                    const today = new Date().setHours(0, 0, 0, 0);
                                    const incidentDate = new Date(i.createdAt).setHours(0, 0, 0, 0);
                                    return incidentDate === today;
                                }).length}
                            </h3>
                            <p className="text-xs text-slate-500 font-bold mt-1">Incidents reported</p>
                        </div>
                        <div className={`${ICON_BOX} text-cyan-600`}>
                            <AlertOctagon className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Resolved */}
                <div className={`${CARD_STYLE} group`}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Resolved</p>
                            <h3 className="text-4xl font-black text-green-600">{resolvedIncidents.length}</h3>
                            <p className="text-xs text-slate-500 font-bold mt-1">Successfully handled</p>
                        </div>
                        <div className={`${ICON_BOX} text-green-600`}>
                            <CheckCircle className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Average Response Time */}
                <div className={`${CARD_STYLE} group`}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Avg Response</p>
                            <h3 className="text-4xl font-black text-slate-700 dark:text-white">~2m</h3>
                            <p className="text-xs text-slate-500 font-bold mt-1">Time to acknowledge</p>
                        </div>
                        <div className={`${ICON_BOX} text-cyan-600`}>
                            <Clock className="w-6 h-6" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Incidents List */}
                <div className={`${CARD_STYLE} lg:col-span-1 max-h-[600px] overflow-hidden flex flex-col`}>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-black text-slate-600 dark:text-white tracking-tight flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                            ACTIVE ALERTS
                        </h2>
                        {activeIncidents.length > 0 && (
                            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-black">
                                {activeIncidents.length}
                            </span>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
                        {activeIncidents.length === 0 ? (
                            <div className="text-center py-12">
                                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                <p className="text-slate-400 font-bold">No active emergencies</p>
                                <p className="text-xs text-slate-400 mt-1">System operational</p>
                            </div>
                        ) : (
                            activeIncidents.map((incident: any) => (
                                <div
                                    key={incident.id}
                                    onClick={() => handleSelectIncident(incident)}
                                    className={`bg-[#BFC9D1] dark:bg-[#252525] p-4 rounded-[20px] cursor-pointer transition-all border-2 ${selectedIncident?.id === incident.id
                                        ? 'shadow-[inset_5px_5px_10px_#c8ced8,inset_5px_5px_10px_#ffffff] dark:shadow-neu-pressed-dark border-red-400'
                                        : 'shadow-[5px_5px_10px_#c8ced8,5px_5px_10px_#ffffff] dark:shadow-neu-dark border-white/30 dark:border-white/5 hover:shadow-[7px_7px_14px_#c8ced8,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark'
                                        } ${incident.status === 'ACTIVE' ? 'animate-pulse' : ''}`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1">
                                            <h3 className="font-black text-slate-700 dark:text-white text-sm">
                                                {incident.employee?.firstName} {incident.employee?.lastName}
                                            </h3>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                                {incident.employee?.user?.department?.name || 'Unknown Dept'}
                                            </p>
                                        </div>
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${getStatusColor(incident.status)} border`}>
                                            {incident.status}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-bold mb-2">
                                        <MapPin className="w-3 h-3" />
                                        <span className="truncate">
                                            {incident.lastLat?.toFixed(4)}, {incident.lastLong?.toFixed(4)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-3">
                                        <Clock className="w-3 h-3" />
                                        <span>{calculateDuration(incident.createdAt)}</span>
                                    </div>

                                    <div className="flex gap-2">
                                        {incident.status === 'ACTIVE' && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleAcknowledge(incident.id);
                                                }}
                                                className="flex-1 px-3 py-1.5 bg-[#BFC9D1] text-yellow-700 rounded-xl text-[10px] font-black shadow-[3px_3px_6px_#c8ced8,3px_3px_6px_#ffffff] hover:shadow-[inset_2px_2px_4px_#c8ced8,inset_2px_2px_4px_#ffffff] transition-all uppercase"
                                            >
                                                Acknowledge
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleViewDetails(incident);
                                            }}
                                            className="flex-1 px-3 py-1.5 bg-[#BFC9D1] text-cyan-600 rounded-xl text-[10px] font-black shadow-[3px_3px_6px_#c8ced8,3px_3px_6px_#ffffff] hover:shadow-[inset_2px_2px_4px_#c8ced8,inset_2px_2px_4px_#ffffff] transition-all uppercase flex items-center justify-center gap-1"
                                        >
                                            <Eye className="w-3 h-3" />
                                            Details
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Live Map */}
                <div className={`${CARD_STYLE} lg:col-span-2 h-[600px] flex flex-col`}>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-black text-slate-600 dark:text-white tracking-tight flex items-center gap-2">
                            <Navigation className="w-5 h-5 text-cyan-600" />
                            LIVE GPS TRACKING
                        </h2>
                        {selectedIncident && (
                            <span className="text-xs font-bold text-slate-500">
                                Tracking: {selectedIncident.employee.firstName} {selectedIncident.employee.lastName}
                            </span>
                        )}
                    </div>

                    <div className="flex-1 rounded-[20px] overflow-hidden shadow-[inset_5px_5px_10px_#c8ced8,inset_5px_5px_10px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5 bg-slate-100 dark:bg-[#0a0a0a] relative">
                        {/* Placeholder Map - Install leaflet and react-leaflet for full functionality */}
                        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                            <AlertTriangle className="w-16 h-16 text-red-500 mb-4 animate-pulse" />
                            <h3 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-2">LIVE MAP VIEW</h3>
                            <p className="text-sm text-slate-500 font-bold mb-6 max-w-md">
                                Real-time GPS tracking map will be displayed here.
                                Install leaflet dependencies to enable interactive mapping.
                            </p>

                            {/* Active Incidents on Map Placeholder */}
                            {activeIncidents.length > 0 && (
                                <div className="w-full max-w-2xl space-y-3">
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Active Locations</p>
                                    {activeIncidents.map((incident: any) => (
                                        incident.lastLat && incident.lastLong && (
                                            <div
                                                key={incident.id}
                                                onClick={() => handleSelectIncident(incident)}
                                                className={`bg-white/80 dark:bg-[#252525]/80 p-4 rounded-xl cursor-pointer transition-all ${selectedIncident?.id === incident.id
                                                    ? 'ring-2 ring-red-500 shadow-lg'
                                                    : 'hover:shadow-md dark:hover:shadow-neu-dark'
                                                    }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <MapPin className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                                    <div className="flex-1">
                                                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">
                                                            {incident.employee?.firstName} {incident.employee?.lastName}
                                                        </h4>
                                                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                                                            {incident.employee?.user?.department?.name}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                                            <span className="font-mono">
                                                                📍 {incident.lastLat.toFixed(4)}, {incident.lastLong.toFixed(4)}
                                                            </span>
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${incident.status === 'ACTIVE' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                                }`}>
                                                                {incident.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    ))}
                                </div>
                            )}

                            {activeIncidents.length === 0 && (
                                <div className="text-sm text-slate-400 font-medium mt-4">
                                    No active emergencies to track
                                </div>
                            )}

                            <div className="mt-6 p-4 bg-cyan-50 rounded-xl border border-cyan-200">
                                <p className="text-xs font-bold text-cyan-800">
                                    💡 To enable interactive maps, run:
                                </p>
                                <code className="block mt-2 text-xs text-cyan-700 font-mono bg-white px-3 py-2 rounded-lg">
                                    npm install leaflet react-leaflet @types/leaflet
                                </code>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent History */}
            <div className={CARD_STYLE}>
                <h2 className="text-xl font-black text-slate-600 dark:text-white tracking-tight mb-6">RECENT HISTORY</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b-2 border-slate-200 dark:border-slate-700">
                                <th className="text-left pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</th>
                                <th className="text-left pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Employee</th>
                                <th className="text-left pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</th>
                                <th className="text-left pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                <th className="text-left pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration</th>
                                <th className="text-left pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resolvedIncidents.slice(0, 10).map((incident: any) => (
                                <tr key={incident.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/30 dark:hover:bg-white/5 transition-colors">
                                    <td className="py-3 text-xs font-medium text-slate-600 dark:text-slate-400">{formatTime(incident.createdAt)}</td>
                                    <td className="py-3 text-xs font-bold text-slate-700 dark:text-white">
                                        {incident.employee?.firstName} {incident.employee?.lastName}
                                    </td>
                                    <td className="py-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                                        {incident.employee?.user?.department?.name || 'N/A'}
                                    </td>
                                    <td className="py-3">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${getStatusColor(incident.status)}`}>
                                            {incident.status}
                                        </span>
                                    </td>
                                    <td className="py-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                                        {incident.resolvedAt ? calculateDuration(incident.createdAt) : 'N/A'}
                                    </td>
                                    <td className="py-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                                        {incident.lastLat?.toFixed(3)}, {incident.lastLong?.toFixed(3)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Incident Details Modal */}
            {showDetailsModal && selectedIncident && (
                <div
                    className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowDetailsModal(false)}
                >
                    <div
                        className="bg-[#BFC9D1] dark:bg-[#151515] w-full max-w-3xl rounded-[30px] shadow-[20px_20px_40px_#b8b9be,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-black text-slate-600 dark:text-slate-200 tracking-tight">INCIDENT DETAILS</h2>
                                <p className="text-sm text-slate-500 font-bold mt-1">Emergency #{selectedIncident.id.slice(0, 8)}</p>
                            </div>
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#BFC9D1] dark:bg-[#252525] shadow-[5px_5px_10px_#b8b9be,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_5px_#b8b9be,inset_2px_2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Employee Info */}
                            <div className="bg-[#BFC9D1] dark:bg-[#252525] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#c8ced8,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Employee Information</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-500 font-bold mb-1">Name</p>
                                        <p className="text-sm font-black text-slate-700 dark:text-slate-200">
                                            {selectedIncident.employee.firstName} {selectedIncident.employee.lastName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-bold mb-1">Department</p>
                                        <p className="text-sm font-black text-slate-700 dark:text-slate-200">
                                            {selectedIncident.employee.user.department.name}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-bold mb-1">Email</p>
                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            {selectedIncident.employee.user.email}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 font-bold mb-1">Phone</p>
                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            {selectedIncident.employee.phone || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Emergency Contact */}
                            <div className="bg-[#BFC9D1] dark:bg-[#252525] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#c8ced8,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <Phone className="w-3 h-3" />
                                    Emergency Contact
                                </p>
                                <p className="text-lg font-black text-red-600">
                                    {selectedIncident.employee.emergencyContact || 'Not Provided'}
                                </p>
                            </div>

                            {/* Incident Timeline */}
                            <div className="bg-[#BFC9D1] dark:bg-[#252525] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#c8ced8,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Timeline</p>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Triggered</span>
                                        <span className="text-xs font-black text-slate-700 dark:text-slate-200">{formatTime(selectedIncident.createdAt)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Status</span>
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${getStatusColor(selectedIncident.status)}`}>
                                            {selectedIncident.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Duration</span>
                                        <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                                            {calculateDuration(selectedIncident.createdAt)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Location Tracking */}
                            <div className="bg-[#BFC9D1] dark:bg-[#252525] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#c8ced8,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Location Updates</p>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                    {selectedIncident.locationLogs.slice(0, 10).map((log, index) => (
                                        <div key={log.id} className="flex justify-between items-center py-2 border-b border-slate-200 dark:border-slate-700 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                                                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                                    {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)}
                                                </span>
                                            </div>
                                            <span className="text-[10px] text-slate-500 font-medium">
                                                {new Date(log.capturedAt).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {selectedIncident.status !== 'RESOLVED' && selectedIncident.status !== 'FALSE_ALARM' && (
                                <div className="flex gap-4">
                                    {selectedIncident.status === 'ACTIVE' && (
                                        <button
                                            onClick={() => {
                                                handleAcknowledge(selectedIncident.id);
                                                setShowDetailsModal(false);
                                            }}
                                            className="flex-1 py-3 bg-[#BFC9D1] dark:bg-[#151515] text-yellow-700 dark:text-yellow-500 rounded-[20px] font-black text-sm shadow-[5px_5px_10px_#b8b9be,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#b8b9be,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#b8b9be,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all uppercase"
                                        >
                                            Acknowledge
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            handleResolve(selectedIncident.id);
                                            setShowDetailsModal(false);
                                        }}
                                        className="flex-1 py-3 bg-[#BFC9D1] dark:bg-[#151515] text-green-700 dark:text-green-500 rounded-[20px] font-black text-sm shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#b8b9be,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all uppercase"
                                    >
                                        Resolve
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* New Incident Alert Popup */}
            {newIncidentAlert && (
                <div className="fixed top-4 right-4 z-[70] animate-in slide-in-from-right duration-500">
                    <div className="bg-red-600 text-white p-6 rounded-[25px] shadow-[20px_20px_40px_rgba(0,0,0,0.3)] border-4 border-white/20 min-w-[350px] animate-pulse">
                        <div className="flex items-start gap-4">
                            <AlertOctagon className="w-8 h-8 flex-shrink-0" />
                            <div className="flex-1">
                                <h3 className="font-black text-lg mb-1">🚨 NEW EMERGENCY</h3>
                                <p className="font-bold mb-2">
                                    {newIncidentAlert.employee.firstName} {newIncidentAlert.employee.lastName}
                                </p>
                                <p className="text-sm opacity-90">
                                    {newIncidentAlert.employee.user.department.name}
                                </p>
                            </div>
                            <button
                                onClick={() => setNewIncidentAlert(null)}
                                className="text-white hover:bg-white/20 p-2 rounded-full transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminSosConsolePage;
