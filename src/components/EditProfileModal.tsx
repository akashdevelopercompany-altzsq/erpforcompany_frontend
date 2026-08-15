import React, { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { Role } from '../types';
import type { User } from '../types';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface EditProfileModalProps {
    user: User;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: () => void;
    currentUserRole: Role;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, isOpen, onClose, onUpdate, currentUserRole }) => {
    const theme = useThemeStyles();
    const [formData, setFormData] = useState({
        phone: user.employee?.phone || '',
        address: user.employee?.address || '',
        departmentId: user.departmentId || '', // Admin only
        jobTitle: user.employee?.jobTitle || '', // Admin only
        salary: user.employee?.salary || 0, // Admin only
        dob: user.employee?.dob ? new Date(user.employee.dob).toISOString().split('T')[0] : '',
        bloodGroup: user.employee?.bloodGroup || '',
    });
    const [profilePicture, setProfilePicture] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [expandedImage, setExpandedImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user.employee) {
            setFormData({
                phone: user.employee.phone || '',
                address: user.employee.address || '',
                departmentId: user.departmentId || '',
                jobTitle: user.employee.jobTitle || '',
                salary: user.employee.salary || 0,
                dob: user.employee.dob ? new Date(user.employee.dob).toISOString().split('T')[0] : '',
                bloodGroup: user.employee.bloodGroup || '',
            });
            // Reset preview?
            setPreviewUrl(null);
        }
    }, [user]);

    if (!isOpen) return null;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setProfilePicture(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = new FormData();
            if (formData.phone) data.append('phone', formData.phone);
            if (formData.address) data.append('address', formData.address);
            if (formData.dob) data.append('dob', formData.dob);
            if (formData.bloodGroup) data.append('bloodGroup', formData.bloodGroup);

            if (currentUserRole === Role.ADMIN || currentUserRole === Role.SUPER_ADMIN) {
                if (formData.jobTitle) data.append('jobTitle', formData.jobTitle);
                if (formData.salary) data.append('salary', formData.salary.toString());
            }

            if (profilePicture) {
                data.append('profilePicture', profilePicture);
            }

            // Debug: Log FormData entries
            console.log('--- Submitting Profile Update ---');
            for (const [key, value] of data.entries()) {
                console.log(`${key}:`, value);
            }

            await api.patch(`/profile/${user.id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Profile updated successfully');
            onUpdate();
            onClose();
        } catch (error) {
            console.error('Failed to update profile', error);
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const canEditJobDetails = currentUserRole === Role.ADMIN || currentUserRole === Role.SUPER_ADMIN;

    const inputClasses = `w-full rounded-[16px] outline-none transition-all p-3.5 text-sm font-bold placeholder:text-slate-500 disabled:opacity-70 ${theme.input}`;
    const labelClasses = `block text-xs font-bold uppercase tracking-wider mb-2 ml-1 ${theme.inputLabel}`;

    return (
        <div
            className={`fixed inset-0 ${theme.overlay} flex items-center justify-center z-50 p-4 transition-all`}
            onClick={handleBackdropClick}
        >
            <div className={`${theme.modalContainer} p-8 w-full max-w-2xl relative animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar`}>
                <div className="relative mb-8 text-center z-10">
                    <div>
                        <h2 className={`text-2xl font-black tracking-tight ${theme.textTitle}`}>Edit Profile</h2>
                        <p className={`text-sm font-medium mt-1 ${theme.textSubtitle}`}>Update your personal information</p>
                    </div>
                    <button
                        onClick={onClose}
                        className={`absolute top-0 right-0 p-2 rounded-full transition-all flex items-center justify-center ${theme.closeButton}`}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                    {/* Profile Picture Upload */}
                    <div className="flex justify-center mb-6">
                        <div className="relative group cursor-pointer inline-block">
                            <label htmlFor="edit-profilePicture" className="cursor-pointer block">
                                <div className={`w-32 h-32 rounded-full border border-white/45 ${profilePicture ? 'ring-4 ring-blue-400' : ''} bg-white/30 backdrop-blur-md flex items-center justify-center overflow-hidden transition-all shadow-[inset_0_4px_12px_rgba(0,0,0,0.05),0_8px_20px_rgba(0,0,0,0.05)] relative`}>
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : user.profileImage ? (
                                        <img src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`} alt="Current" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-4xl font-bold text-slate-400 dark:text-slate-600 uppercase">
                                            {user.employee?.firstName?.[0] || user.email[0]}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                        <span className="text-white text-xs font-bold uppercase tracking-wider">Upload</span>
                                    </div>
                                </div>
                                <input
                                    type="file"
                                    id="edit-profilePicture"
                                    name="profilePicture"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            const file = e.target.files[0];
                                            setProfilePicture(file);
                                            // Check for HEIC
                                            if (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
                                                setPreviewUrl(null);
                                                toast.success('HEIC image selected. It will be converted upon saving.');
                                            } else {
                                                setPreviewUrl(URL.createObjectURL(file));
                                            }
                                        }
                                    }}
                                    className="hidden"
                                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                                />
                            </label>
                        </div>
                    </div>
                    {/* Personal Details Section */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-white/40 dark:border-white/5 pb-2">Personal Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className={labelClasses}>Phone Number</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className={inputClasses}
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Address</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className={inputClasses}
                                    placeholder="City, Country"
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Date of Birth</label>
                                <input
                                    type="date"
                                    name="dob"
                                    value={formData.dob}
                                    onChange={handleChange}
                                    className={inputClasses}
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Blood Group</label>
                                <input
                                    type="text"
                                    name="bloodGroup"
                                    value={formData.bloodGroup}
                                    onChange={handleChange}
                                    className={inputClasses}
                                    placeholder="e.g. O+"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Job Details Section - Only if Admin */}
                    <div className={!canEditJobDetails ? 'opacity-50 pointer-events-none grayscale' : ''}>
                        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-white/40 dark:border-white/5 pb-2 mt-2">Employment Details (Admin)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                            <div>
                                <label className={labelClasses}>Job Title</label>
                                <input
                                    type="text"
                                    name="jobTitle"
                                    value={formData.jobTitle}
                                    onChange={handleChange}
                                    disabled={!canEditJobDetails}
                                    className={inputClasses}
                                />
                            </div>
                            <div>
                                <label className={labelClasses}>Salary</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold z-10"> ₹ </span>
                                    <input
                                        type="number"
                                        name="salary"
                                        value={formData.salary}
                                        onChange={handleChange}
                                        disabled={!canEditJobDetails}
                                        className={`${inputClasses} pl-8`}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={`flex justify-end pt-4 gap-4 mt-6 border-t ${theme.modalHeader}`}>
                        <button
                            type="button"
                            onClick={onClose}
                            className={`px-6 py-2.5 text-sm font-bold rounded-[14px] uppercase tracking-wider ${theme.secondaryButton}`}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-8 py-2.5 text-sm font-bold rounded-[14px] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider ${theme.primaryButton}`}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Expanded Image Modal */}
            {expandedImage && (
                <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setExpandedImage(null)}>
                    <button className="absolute top-4 right-4 text-white hover:text-gray-300 p-2" onClick={() => setExpandedImage(null)}>
                        <X size={32} />
                    </button>
                    <img src={expandedImage} alt="Expanded Profile" className="max-w-full max-h-[90vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
                </div>
            )}
        </div>
    );
};

export default EditProfileModal;
