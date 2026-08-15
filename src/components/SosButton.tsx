import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useSos } from '../context/SosContext';
import toast from 'react-hot-toast';

const SOS_CLICK_THRESHOLD = 3;
const SOS_CLICK_TIMEOUT = 1000; // 3 clicks within 1 second
const COUNTDOWN_SECONDS = 5;

interface SosButtonProps {
    variant?: 'fab' | 'widget' | 'header';
}

export const SosButton: React.FC<SosButtonProps> = ({ variant = 'fab' }) => {
    const { triggerSos } = useSos();
    const [clickCount, setClickCount] = useState(0);
    const [showCountdown, setShowCountdown] = useState(false);
    const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
    const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (clickCount > 0) {
            if (clickTimeoutRef.current) {
                clearTimeout(clickTimeoutRef.current);
            }
            clickTimeoutRef.current = setTimeout(() => {
                setClickCount(0);
            }, SOS_CLICK_TIMEOUT);
        }

        if (clickCount >= SOS_CLICK_THRESHOLD) {
            setClickCount(0);
            startCountdown();
        }
    }, [clickCount]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (showCountdown && countdown > 0) {
            interval = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        } else if (showCountdown && countdown === 0) {
            handleConfirmSos();
            setShowCountdown(false);
        }
        return () => clearInterval(interval);
    }, [showCountdown, countdown]);

    const handleClick = () => {
        // All variants require 3 rapid clicks for safety
        setClickCount((prev) => prev + 1);
    };

    const startCountdown = () => {
        setShowCountdown(true);
        setCountdown(COUNTDOWN_SECONDS);
    };

    const handleCancel = () => {
        setShowCountdown(false);
        setCountdown(COUNTDOWN_SECONDS);
    };

    const handleConfirmSos = async () => {
        try {
            await triggerSos('Emergency triggered via Web Button');
            toast.success('SOS Alert Sent! Help is on the way.');
        } catch (error: any) {
            console.error(error);
            toast.error(`Failed to trigger SOS: ${error.response?.data?.message || error.message || 'Unknown error'}`);
        }
    };

    return (
        <>
            {variant === 'fab' && (
                <button
                    onClick={handleClick}
                    className="fixed bottom-8 left-8 z-50 flex items-center bg-red-500 hover:bg-red-600 text-white rounded-full px-5 py-4 shadow-lg hover:shadow-xl transition-all duration-300 active:scale-95 border-2 border-white"
                    title="Triple click rapidly for SOS"
                >
                    <AlertTriangle className="w-6 h-6" />
                    <span className="ml-2 font-bold hidden md:inline">SOS</span>
                </button>
            )}

            {variant === 'header' && (
                <button
                    onClick={handleClick}
                    className="h-10 px-5 bg-red-500/10 dark:bg-red-500/15 backdrop-blur-[30px] rounded-full flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(239,68,68,0.06)] border border-red-500/30 hover:border-red-500/50 hover:bg-red-500/20 active:scale-95 transition-all duration-300 ease-out group relative z-50 hover:-translate-y-0.5 cursor-pointer"
                    title="Triple click for Emergency"
                >
                    <AlertTriangle className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform drop-shadow-sm" />
                    <span className="text-red-500 font-black text-xs tracking-wider">SOS</span>
                </button>
            )}

            {variant === 'widget' && (
                <button
                    onClick={handleClick}
                    className="group relative w-full h-full min-h-[140px] px-6 py-6 bg-white hover:bg-red-50 border border-[var(--border-soft)] hover:border-red-200 rounded-[24px] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center justify-center gap-4 active:scale-95"
                    title="Triple click rapidly to trigger SOS"
                >
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center animate-pulse">
                            <AlertTriangle className="w-6 h-6 text-red-600" />
                        </div>
                    </div>

                    <div className="flex flex-col items-center">
                        <span className="text-lg font-bold text-gray-800 group-hover:text-red-700 transition-colors">
                            SOS
                        </span>
                        <span className="text-xs text-gray-500 group-hover:text-red-500 font-medium mt-1">
                            Triple Click to Trigger
                        </span>
                    </div>
                </button>
            )}

            {showCountdown && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className="bg-white text-black p-8 rounded-2xl shadow-2xl max-w-md w-full text-center border-4 border-red-600 animate-pulse">
                        <AlertTriangle className="w-16 h-16 text-red-600 mx-auto mb-4" />
                        <h2 className="text-3xl font-bold mb-2 text-red-600">EMERGENCY ALERT</h2>
                        <p className="text-lg text-gray-700 mb-6 font-semibold">
                            SOS will be triggered in <span className="text-4xl text-red-600 font-mono">{countdown}</span> seconds.
                        </p>
                        <div className="space-y-3">
                            <button
                                onClick={handleConfirmSos}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg text-lg uppercase tracking-wider"
                            >
                                Trigger Immediately
                            </button>
                            <button
                                onClick={handleCancel}
                                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg text-lg"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
