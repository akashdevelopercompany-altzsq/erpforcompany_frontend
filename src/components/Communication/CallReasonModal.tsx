
import React, { useState } from 'react';
import { X, Phone } from 'lucide-react';

interface CallReasonModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStartCall: (reason: string, priority?: string) => void;
    userName: string;
    showPriority?: boolean;
}

export default function CallReasonModal({ isOpen, onClose, onStartCall, userName, showPriority }: CallReasonModalProps) {
    const [reason, setReason] = useState('');
    const [priority, setPriority] = useState('Medium');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onStartCall(reason, showPriority ? priority : undefined);
        setReason('');
        setPriority('Medium');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Call Reason</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>

                <p className="text-gray-500 mb-4 text-sm">
                    Why are you calling <span className="font-semibold text-gray-700">{userName}</span>?
                </p>

                <form onSubmit={handleSubmit}>
                    {showPriority && (
                        <div className="mb-4">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Priority Level</label>
                            <div className="flex gap-2">
                                {['Low', 'Medium', 'High', 'Critical'].map(level => (
                                    <button
                                        key={level}
                                        type="button"
                                        onClick={() => setPriority(level)}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${priority === level
                                            ? level === 'Critical' ? 'bg-red-500 text-white border-red-500 shadow-md'
                                                : level === 'High' ? 'bg-orange-500 text-white border-orange-500 shadow-md'
                                                    : 'bg-[#7BBDE8] text-white border-[#7BBDE8] shadow-md'
                                            : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <textarea
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none bg-gray-50 mb-4 transition-all"
                        rows={3}
                        placeholder="E.g., Discuss project update..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                    />

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={`px-4 py-2 text-white rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 ${priority === 'Critical' && showPriority ? 'bg-red-500 hover:bg-red-600 shadow-red-200' : 'bg-[#7BBDE8] hover:bg-sky-500'}`}
                            disabled={!reason.trim()}
                        >
                            <Phone size={16} />
                            Start Call
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
