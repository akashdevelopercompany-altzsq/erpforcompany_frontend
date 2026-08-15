import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fingerprint, Scan, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

const BiometricPage: React.FC = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState<'IDLE' | 'SCANNING' | 'VERIFYING' | 'SUCCESS' | 'FAILED'>('IDLE');
    const [scanProgress, setScanProgress] = useState(0);

    useEffect(() => {
        // Auto-start scanning on mount
        startScan();
    }, []);

    const startScan = () => {
        setStatus('SCANNING');
        setScanProgress(0);

        // Simulate Scanning Progress
        const interval = setInterval(() => {
            setScanProgress(prev => {
                const next = prev + 2;
                if (next >= 100) {
                    clearInterval(interval);
                    verifyIdentity();
                    return 100;
                }
                return next;
            });
        }, 30); // ~1.5 seconds total
    };

    const verifyIdentity = async () => {
        setStatus('VERIFYING');

        // Simulate Network/Processing Delay
        setTimeout(async () => {
            try {
                // Actual API Call
                await api.post('/attendance/clock-in');
                setStatus('SUCCESS');
                toast.success('Identity Verified: Clock In Successful', {
                    icon: '👻',
                    style: {
                        background: '#10B981',
                        color: '#fff',
                    }
                });

                // Redirect after brief success show
                setTimeout(() => {
                    navigate('/');
                }, 1500);

            } catch (error) {
                console.error("Clock In Failed", error);
                setStatus('FAILED');
                toast.error('Verification Failed. Please try again.');
            }
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center relative overflow-hidden">

            {/* Ambient Background Effects - Grey/Neutral */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-800/20 via-neutral-950 to-neutral-950"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gray-500/50 to-transparent opacity-20"></div>

            {/* Main Scanner Card */}
            <div className="relative z-10 w-full max-w-md p-8 flex flex-col items-center">

                {/* Header Text */}
                <div className="text-center mb-12 space-y-2">
                    <h1 className="text-2xl font-bold text-white tracking-widest uppercase flex items-center justify-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-gray-400" />
                        Biometric Access
                    </h1>
                    <p className="text-gray-500 text-sm font-mono tracking-wider">SECURE CLOCK-IN GATEWAY</p>
                </div>

                {/* Scanner Interface */}
                <div className="relative w-64 h-64 mb-12 group cursor-pointer" onClick={status === 'FAILED' ? startScan : undefined}>

                    {/* Ring Decorations */}
                    <div className={`absolute inset-0 rounded-full border-4 border-neutral-800 transition-all duration-700
                        ${status === 'SCANNING' ? 'scale-110 border-gray-500/30' : ''}
                        ${status === 'SUCCESS' ? 'scale-110 border-green-500/30' : ''}
                        ${status === 'FAILED' ? 'border-red-500/30' : ''}
                    `}></div>

                    <div className={`absolute inset-0 rounded-full border border-neutral-700/50 scale-90`}></div>

                    {/* Central Area */}
                    <div className={`
                        absolute inset-2 rounded-full flex items-center justify-center bg-neutral-900/80 backdrop-blur-sm border border-neutral-700
                        shadow-[0_0_40px_rgba(100,100,100,0.1)] transition-all duration-500
                        ${status === 'SCANNING' ? 'shadow-[0_0_60px_rgba(200,200,200,0.2)] border-gray-400/50' : ''}
                        ${status === 'SUCCESS' ? 'shadow-[0_0_60px_rgba(16,185,129,0.4)] border-green-500/50 bg-green-900/20' : ''}
                        ${status === 'FAILED' ? 'shadow-[0_0_60px_rgba(239,68,68,0.4)] border-red-500/50 bg-red-900/20' : ''}
                    `}>
                        {/* Fingerprint Icon Container with Scan Overlay */}
                        <div className="relative w-32 h-32 overflow-hidden rounded-full">

                            {/* Base Icon */}
                            <Fingerprint
                                className={`w-full h-full transition-all duration-500
                                    ${status === 'IDLE' ? 'text-neutral-600' : ''}
                                    ${status === 'SCANNING' || status === 'VERIFYING' ? 'text-gray-300' : ''}
                                    ${status === 'SUCCESS' ? 'text-green-500' : ''}
                                    ${status === 'FAILED' ? 'text-red-500' : ''}
                                `}
                                strokeWidth={1}
                            />

                            {/* Scanning Beam - White/Grey */}
                            {(status === 'SCANNING' || status === 'VERIFYING') && (
                                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-white/20 to-transparent animate-scan-y"></div>
                            )}
                        </div>
                    </div>

                    {/* Status Icons Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        {status === 'SUCCESS' && <CheckCircle2 className="w-20 h-20 text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)] animate-in zoom-in duration-300" />}
                        {status === 'FAILED' && <XCircle className="w-20 h-20 text-red-500 drop-shadow-[0_0_10px_rgba(248,113,113,0.8)] animate-in zoom-in duration-300" />}
                    </div>
                </div>

                {/* Status Text & Progress */}
                <div className="h-16 flex flex-col items-center justify-center w-full max-w-xs">
                    {status === 'SCANNING' && (
                        <>
                            <p className="text-gray-400 font-mono text-sm tracking-widest animate-pulse mb-3">SCANNING...</p>
                            <div className="w-full h-1 bg-neutral-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gray-400 shadow-[0_0_10px_#9ca3af]"
                                    style={{ width: `${scanProgress}%`, transition: 'width 30ms linear' }}
                                ></div>
                            </div>
                        </>
                    )}

                    {status === 'VERIFYING' && (
                        <div className="flex flex-col items-center text-gray-400">
                            <Scan className="w-6 h-6 mb-2 animate-spin-slow text-gray-500" />
                            <p className="font-mono text-xs tracking-[0.2em] uppercase">Verifying Identity...</p>
                        </div>
                    )}

                    {status === 'SUCCESS' && (
                        <div className="text-center animate-in slide-in-from-bottom-2 fade-in">
                            <h3 className="text-xl font-bold text-green-400 mb-1">ACCESS GRANTED</h3>
                            <p className="text-green-600/60 text-xs font-mono">Redirecting...</p>
                        </div>
                    )}

                    {status === 'FAILED' && (
                        <div className="text-center animate-in slide-in-from-bottom-2 fade-in">
                            <h3 className="text-lg font-bold text-red-500 mb-2">ACCESS DENIED</h3>
                            <button
                                onClick={startScan}
                                className="px-6 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-mono uppercase tracking-wider transition-all border border-neutral-700"
                            >
                                Try Again
                            </button>
                        </div>
                    )}
                </div>

            </div>



            {/* Inline Styles */}
            <style>{`
                @keyframes scan-y {
                    0% { transform: translateY(-100%); opacity: 0; }
                    50% { opacity: 1; }
                    100% { transform: translateY(100%); opacity: 0; }
                }
                .animate-scan-y {
                    animation: scan-y 1.5s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default BiometricPage;
