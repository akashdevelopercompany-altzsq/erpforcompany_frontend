import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface ReportMissedCabModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (reason: string) => Promise<void>;
}

const ReportMissedCabModal: React.FC<ReportMissedCabModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
}) => {
    const [reason, setReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason.trim() || isSubmitting) return;

        setIsSubmitting(true);
        try {
            await onSubmit(reason);
            setReason('');
            onClose();
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="emp-card w-full max-w-lg p-8 relative animate-in fade-in zoom-in-95 duration-200 border border-white/20 dark:border-white/10 shadow-2xl">
                {/* Header */}
                <div className="relative mb-8 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 rounded-full bg-white/50 border border-white/40 shadow-sm text-amber-500">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-black text-slate-700 dark:text-slate-100 tracking-tight">
                        Report Missed Cab
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">
                        Please provide a reason for the incident
                    </p>

                    <button
                        onClick={onClose}
                        className="absolute top-0 right-0 p-2 text-slate-500 dark:text-slate-400 rounded-full hover:text-red-500 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 ml-1">
                            Reason for missing cab
                        </label>

                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={6}
                            placeholder="Please describe why the cab was missed..."
                            className="emp-input w-full min-h-[150px] resize-none"
                            autoFocus
                        />
                    </div>

                    {/* Centered Submit Button */}
                    <div className="flex justify-center pt-2">
                        <button
                            type="submit"
                            disabled={!reason.trim() || isSubmitting}
                            className="
                                flex items-center justify-center px-12 py-3.5
                                rounded-xl text-sm font-bold uppercase tracking-wider
                                text-white bg-amber-500 hover:bg-amber-600
                                border-b-4 border-amber-600 shadow-[0_4px_0_rgba(217,119,6,0.4)]
                                hover:shadow-[0_6px_0_rgba(217,119,6,0.6)]
                                hover:-translate-y-0.5
                                active:translate-y-[3px] active:border-b-0 active:shadow-none
                                transition-all duration-200
                                disabled:opacity-50 disabled:cursor-not-allowed
                            "
                        >
                            {isSubmitting ? 'Sending...' : 'Submit Report'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReportMissedCabModal;
