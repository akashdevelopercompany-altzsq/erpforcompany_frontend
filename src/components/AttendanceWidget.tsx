import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, LogIn, LogOut } from 'lucide-react';
import api from '../api/axios';

const AttendanceWidget: React.FC = () => {
    const [status, setStatus] = useState<'ABSENT' | 'PRESENT' | 'HALF_DAY'>('ABSENT');
    const [clockInTime, setClockInTime] = useState<string | null>(null);
    const [clockOutTime, setClockOutTime] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchTodayAttendance = async () => {
        try {
            const response = await api.get('/attendance/today');
            if (response.data) {
                setStatus(response.data.status);
                setClockInTime(response.data.checkIn); // Backend uses checkIn
                setClockOutTime(response.data.checkOut); // Backend uses checkOut
            }
        } catch (error) {
            console.error('Failed to fetch attendance', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTodayAttendance();
    }, []);

    const navigate = useNavigate();

    const handleClockIn = () => {
        navigate('/biometric');
    };

    const handleClockOut = async () => {
        try {
            await api.post('/attendance/clock-out');
            fetchTodayAttendance();
        } catch (error) {
            console.error('Clock out failed', error);
            alert('Failed to clock out');
        }
    };

    if (loading) return <div className="animate-pulse h-24 bg-gray-100 rounded-lg"></div>;

    return (
        <div className="flex items-center gap-5 px-5 py-2.5 bg-white rounded-[28px] shadow-lg border border-slate-100/50 hover:shadow-xl transition-all duration-300 group/widget">

            {/* Icon */}
            <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 shadow-inner">
                <Clock className="w-5 h-5 text-slate-600" />
            </div>

            {/* Times Display */}
            <div className="flex items-center gap-6">
                <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Clock In</p>
                    <p className="font-mono text-base font-bold text-slate-800 tracking-tight leading-none">
                        {clockInTime ? new Date(clockInTime!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </p>
                </div>
                <div className="w-px h-6 bg-slate-100"></div>
                <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Clock Out</p>
                    <p className="font-mono text-base font-bold text-slate-800 tracking-tight leading-none">
                        {clockOutTime ? new Date(clockOutTime!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </p>
                </div>
            </div>

            {/* Action Button */}
            <div className="pl-2">
                {!clockInTime && (
                    <button
                        onClick={handleClockIn}
                        className="px-6 py-2.5 bg-[#7BBDE8] text-white rounded-full font-bold border-b-4 border-[#5fa4d3] shadow-lg hover:shadow-xl hover:-translate-y-1 active:border-b-0 active:translate-y-1 active:shadow-none transition-all duration-300 text-xs flex items-center gap-2"
                    >
                        <LogIn className="w-4 h-4" /> Clock In
                    </button>
                )}
                {clockInTime && !clockOutTime && (
                    <button
                        onClick={handleClockOut}
                        className="px-6 py-2.5 bg-red-500 text-white rounded-full font-bold border-b-4 border-red-700 shadow-lg hover:shadow-xl hover:-translate-y-1 active:border-b-0 active:translate-y-1 active:shadow-none transition-all duration-300 text-xs flex items-center gap-2"
                    >
                        <LogOut className="w-4 h-4" /> Clock Out
                    </button>
                )}
                {clockOutTime && (
                    <div className="px-4 py-2 bg-slate-100 text-slate-500 rounded-full text-xs font-bold border border-slate-200">
                        Shift Done
                    </div>
                )}
            </div>
        </div>
    );
};

export default AttendanceWidget;
