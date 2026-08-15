import React, { useEffect, useState } from 'react';
import { Timer, AlertTriangle, Zap } from 'lucide-react';

interface CountdownWidgetProps {
    targetDate: Date;
    title?: string;
    onComplete?: () => void;
}

const CountdownWidget: React.FC<CountdownWidgetProps> = ({ targetDate, title = "DEADLINE APPROACHING", onComplete }) => {
    const [timeLeft, setTimeLeft] = useState<{ m: string; s: string; ms: string }>({ m: '00', s: '00', ms: '00' });
    const [isUrgent, setIsUrgent] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date().getTime();
            const distance = targetDate.getTime() - now;

            if (distance < 0) {
                clearInterval(interval);
                setTimeLeft({ m: '00', s: '00', ms: '00' });
                if (onComplete) onComplete();
                return;
            }

            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            const milliseconds = Math.floor((distance % 1000) / 10);

            setTimeLeft({
                m: minutes.toString().padStart(2, '0'),
                s: seconds.toString().padStart(2, '0'),
                ms: milliseconds.toString().padStart(2, '0')
            });

            if (minutes < 2) setIsUrgent(true);
        }, 10);

        return () => clearInterval(interval);
    }, [targetDate, onComplete]);

    return (
        <div className={`relative overflow-hidden rounded-xl p-6 transition-all duration-300 ${isUrgent ? 'bg-red-500/10 border-red-500/50' : 'bg-slate-900/90 border-slate-700'} border-2 shadow-[0_0_20px_rgba(0,0,0,0.3)] group`}>

            {/* Background Tech Lines */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scanline" />
                <div className="absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 border-cyan-500/50" />
                <div className="absolute top-0 left-0 w-10 h-10 border-l-2 border-t-2 border-cyan-500/50" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg ${isUrgent ? 'bg-red-500 animate-pulse' : 'bg-cyan-500'} text-white shadow-lg shadow-cyan-500/30`}>
                        <Timer className={`w-8 h-8 ${isUrgent ? 'animate-spin-slow' : ''}`} />
                    </div>
                    <div>
                        <h3 className={`text-xs font-black tracking-[0.2em] uppercase ${isUrgent ? 'text-red-400' : 'text-cyan-400'} mb-1`}>
                            {title}
                        </h3>
                        <div className="flex items-baseline gap-1">
                            <span className="text-sm font-bold text-slate-400">STATUS:</span>
                            <span className={`text-sm font-bold ${isUrgent ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
                                {isUrgent ? 'CRITICAL' : 'ACTIVE'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Digital Counter */}
                <div className="flex items-end gap-2 font-mono">
                    <div className="bg-black/40 rounded-lg p-2 min-w-[60px] text-center border border-white/10 backdrop-blur-sm">
                        <span className={`text-3xl font-black ${isUrgent ? 'text-red-500' : 'text-white'}`}>
                            {timeLeft.m}
                        </span>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">MIN</div>
                    </div>
                    <div className={`text-2xl font-bold mb-6 ${isUrgent ? 'text-red-500 animate-pulse' : 'text-slate-600'}`}>:</div>
                    <div className="bg-black/40 rounded-lg p-2 min-w-[60px] text-center border border-white/10 backdrop-blur-sm">
                        <span className={`text-3xl font-black ${isUrgent ? 'text-red-500' : 'text-white'}`}>
                            {timeLeft.s}
                        </span>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">SEC</div>
                    </div>
                    <div className="bg-black/40 rounded-lg p-2 min-w-[50px] text-center border border-white/10 backdrop-blur-sm hidden sm:block">
                        <span className="text-xl font-bold text-slate-400">
                            {timeLeft.ms}
                        </span>
                        <div className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mt-1">MS</div>
                    </div>
                </div>
            </div>

            {/* Efficiency Warning Ticket */}
            <div className={`absolute -right-12 top-4 rotate-45 bg-amber-400 text-amber-900 text-[10px] font-black py-1 px-12 shadow-lg ${isUrgent ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
                EFFICIENCY AT RISK
            </div>
        </div>
    );
};

export default CountdownWidget;
