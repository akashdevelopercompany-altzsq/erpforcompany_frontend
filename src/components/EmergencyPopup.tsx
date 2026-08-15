import React, { useEffect } from 'react';
import { AlertTriangle, MapPin, X } from 'lucide-react';
import { useSos } from '../context/SosContext';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import { useNavigate } from 'react-router-dom';

const EmergencyPopup: React.FC = () => {
    const { latestEmergency, clearLatestEmergency } = useSos();
    const { user } = useAuth();
    const navigate = useNavigate();

    // Only show for Super Admin (and maybe Admin?)
    // Requirement says "pop up for super admin"
    const canView = user?.role === Role.SUPER_ADMIN;

    if (!latestEmergency || !canView) return null;

    const handleViewDetails = () => {
        clearLatestEmergency();
        navigate('/admin/sos');
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/10 backdrop-blur-sm p-4 animate-in fade-in duration-300 font-sans">
            <div className="bg-[#E8ECF2] border border-white/40 rounded-[40px] shadow-[20px_20px_40px_#b8b9be,-20px_-20px_40px_#ffffff] max-w-lg w-full overflow-hidden animate-bounce-subtle p-8 relative">

                {/* Decorative Orb */}
                <div className="absolute top-[-20%] right-[-20%] w-[200px] h-[200px] bg-red-500 opacity-10 blur-[80px] pointer-events-none rounded-full" />

                <div className="flex items-center justify-between mb-8 relative z-10">
                    <div className="flex items-center gap-4 text-red-600">
                        <div className="flex items-center justify-center w-14 h-14 bg-[#E8ECF2] rounded-full shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] border border-white/20">
                            <AlertTriangle className="w-7 h-7 animate-pulse" />
                        </div>
                        <h2 className="text-2xl font-black uppercase tracking-widest text-slate-700">Emergency</h2>
                    </div>
                    <button onClick={clearLatestEmergency} className="w-12 h-12 flex items-center justify-center rounded-full bg-[#E8ECF2] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] text-slate-400 hover:text-red-500 hover:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] active:scale-95 transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="space-y-8 relative z-10">
                    <div className="flex items-center gap-5 bg-[#E8ECF2] p-6 rounded-3xl shadow-[inset_5px_5px_10px_#b8b9be,inset_-5px_-5px_10px_#ffffff] border border-white/50">
                        <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#E8ECF2] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] text-red-600 font-black text-2xl border border-white/20">
                            {latestEmergency.employee?.firstName?.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-black text-xl text-slate-700 tracking-tight">
                                {latestEmergency.employee?.firstName} {latestEmergency.employee?.lastName}
                            </h3>
                            <p className="text-red-500 font-bold text-xs uppercase tracking-widest mt-1">Needs Assistance</p>
                        </div>
                    </div>

                    {latestEmergency.initialLat && latestEmergency.initialLong && (
                        <div className="flex items-center justify-center gap-2 text-slate-500 font-bold text-sm bg-[#E8ECF2] py-4 rounded-2xl shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff]">
                            <MapPin className="w-4 h-4 text-red-500" />
                            <span>Loc: {latestEmergency.initialLat.toFixed(4)}, {latestEmergency.initialLong.toFixed(4)}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-5">
                        <button
                            onClick={clearLatestEmergency}
                            className="px-6 py-4 rounded-2xl font-bold text-slate-500 bg-[#E8ECF2] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] hover:shadow-[7px_7px_14px_#b8b9be,-7px_-7px_14px_#ffffff] hover:text-slate-700 active:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] active:scale-95 transition-all text-xs uppercase tracking-widest"
                        >
                            Dismiss
                        </button>
                        <button
                            onClick={handleViewDetails}
                            className="px-6 py-4 rounded-2xl font-bold text-red-600 bg-[#E8ECF2] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] hover:shadow-[7px_7px_14px_#b8b9be,-7px_-7px_14px_#ffffff] active:shadow-[inset_3px_3px_6px_#b8b9be,inset_-3px_-3px_6px_#ffffff] active:scale-95 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                            View Details
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmergencyPopup;
