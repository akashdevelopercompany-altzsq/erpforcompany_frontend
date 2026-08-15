import React, { useState } from 'react';
import { X, Building } from 'lucide-react';
import api from '../api/axios';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface CreateDepartmentModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const CreateDepartmentModal: React.FC<CreateDepartmentModalProps> = ({ onClose, onSuccess }) => {
    const theme = useThemeStyles();
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/departments', { name });
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create department');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`fixed inset-0 ${theme.overlay} flex items-center justify-center z-50 p-4 animate-in fade-in duration-300`}>
            <div className={`${theme.modalContainer} w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-300`}>
                
                <div className={`p-6 border-b flex justify-between items-center relative z-10 ${theme.modalHeader}`}>
                    <h2 className={`text-xl font-bold flex items-center gap-2 ${theme.textTitle}`}>
                        <span className="p-2.5 rounded-[12px] bg-gradient-to-br from-white/40 to-white/10 text-cyan-500 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.6)] border border-white/40">
                            <Building className="w-5 h-5" />
                        </span>
                        Create Department
                    </h2>
                    <button
                        onClick={onClose}
                        className={`p-2 transition-all rounded-full flex items-center justify-center ${theme.closeButton}`}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5 relative z-10">
                    {error && (
                        <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-bold shadow-[inset_2px_2px_5px_#d1d5db,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark border border-red-200 dark:border-red-900/30">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className={`block text-sm font-bold mb-2 ml-1 ${theme.inputLabel}`}>Department Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={`w-full px-4 py-3 rounded-[16px] outline-none transition-all font-medium ${theme.input} placeholder:text-slate-500`}
                            placeholder="e.g. Finance"
                        />
                    </div>

                    <div className={`flex justify-end gap-3 pt-4 mt-6 border-t ${theme.modalHeader}`}>
                        <button
                            type="button"
                            onClick={onClose}
                            className={`px-6 py-2.5 text-sm font-bold rounded-[14px] ${theme.secondaryButton}`}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-6 py-2.5 text-sm font-bold rounded-[14px] disabled:opacity-50 disabled:cursor-not-allowed ${theme.primaryButton}`}
                        >
                            {loading ? 'Creating...' : 'Create Department'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateDepartmentModal;
