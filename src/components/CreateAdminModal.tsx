import React, { useState } from 'react';
import { X, User, Mail, Lock, Building, Calendar, Phone, MapPin, Upload, FileText, DollarSign, Droplet } from 'lucide-react';
import api from '../api/axios';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface CreateAdminModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const CreateAdminModal: React.FC<CreateAdminModalProps> = ({ onClose, onSuccess }) => {
    const theme = useThemeStyles();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
        emergencyContact: '',
        address: '',
        permanentAddress: '',
        gender: 'MALE',
        departmentName: '',
        jobTitle: '',
        salary: '',
        joinDate: '',
        dob: '',
        bloodGroup: '',
    });

    const [files, setFiles] = useState<{ [key: string]: File | null }>({
        insurance: null,
        pf: null,
        personal: null,
        educational: null,
        profilePicture: null,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
        if (e.target.files && e.target.files[0]) {
            setFiles({ ...files, [type]: e.target.files[0] });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
            data.append(key, value);
        });
        Object.entries(files).forEach(([key, file]) => {
            if (file) data.append(key, file);
        });

        try {
            await api.post('/auth/register-admin', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create admin');
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = `w-full pl-10 pr-4 py-3 rounded-[16px] outline-none transition-all font-medium ${theme.input} placeholder:text-slate-500`;
    const labelClasses = `text-xs font-bold uppercase tracking-wider ml-1 mb-1 block ${theme.inputLabel}`;

    return (
        <div className={`fixed inset-0 ${theme.overlay} flex items-center justify-center z-50 p-4 animate-in fade-in duration-300`}>
            <div className={`${theme.modalContainer} w-full max-w-4xl h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-300 relative overflow-hidden`}>
                
                <div className={`p-6 border-b flex justify-between items-center z-10 relative ${theme.modalHeader}`}>
                    <div>
                        <h2 className={`text-2xl font-bold flex items-center gap-2 ${theme.textTitle}`}>
                            <span className="p-2.5 rounded-[12px] bg-gradient-to-br from-white/40 to-white/10 text-purple-500 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.6)] border border-white/40">
                                <User className="w-5 h-5" />
                            </span>
                            Create New Admin
                        </h2>
                        <p className={`text-sm mt-1 ml-11 ${theme.textSubtitle}`}>Fill in the details to register a new administrator.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className={`p-2 transition-all rounded-full flex items-center justify-center ${theme.closeButton}`}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-transparent relative z-10">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {error && (
                            <div className="p-4 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-bold shadow-[inset_2px_2px_5px_#d1d5db,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark border border-red-200 dark:border-red-900/30 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                {error}
                            </div>
                        )}

                        {/* Profile Picture Upload */}
                        <div className="flex justify-center mb-6">
                            <div className="relative group cursor-pointer inline-block">
                                <label htmlFor="profilePicture" className="cursor-pointer block">
                                    <div className={`w-32 h-32 rounded-full border border-white/45 ${files.profilePicture ? 'ring-4 ring-cyan-400' : ''} bg-white/30 backdrop-blur-md flex items-center justify-center overflow-hidden transition-all shadow-[inset_0_4px_12px_rgba(0,0,0,0.05),0_8px_20px_rgba(0,0,0,0.05)]`}>
                                        {files.profilePicture ? (
                                            <img src={URL.createObjectURL(files.profilePicture)} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-12 h-12 text-slate-400 dark:text-slate-600" />
                                        )}
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                            <Upload className="w-8 h-8 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-center mt-4">
                                        <span className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-white bg-white/40 backdrop-blur-md border border-white/45 shadow-[0_4px_10px_rgba(0,0,0,0.03)] group-hover:bg-gradient-to-r group-hover:from-purple-500 group-hover:to-cyan-400 transition-all">Upload Photo</span>
                                    </div>
                                </label>
                                <input
                                    type="file"
                                    id="profilePicture"
                                    onChange={(e) => handleFileChange(e, 'profilePicture')}
                                    className="hidden"
                                />
                            </div>
                        </div>

                        {/* Section 1: Account & Personal Info */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <span className="w-1 h-6 bg-cyan-500 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]"></span>
                                Account & Personal Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-1">
                                    <label className={labelClasses}>First Name</label>
                                    <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange} className={inputClasses} placeholder="John" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Last Name</label>
                                    <input type="text" name="lastName" required value={formData.lastName} onChange={handleChange} className={inputClasses} placeholder="Doe" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Gender</label>
                                    <div className="relative">
                                        <select name="gender" value={formData.gender} onChange={handleChange} className={`${inputClasses} pl-4 cursor-pointer appearance-none`}>
                                            <option value="MALE">Male</option>
                                            <option value="FEMALE">Female</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Email (Login ID)</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="email" name="email" required value={formData.email} onChange={handleChange} className={inputClasses} placeholder="admin@company.com" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="password" name="password" required minLength={6} value={formData.password} onChange={handleChange} className={inputClasses} placeholder="••••••••" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Date of Birth</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="date" name="dob" value={formData.dob} onChange={handleChange} className={inputClasses} />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Blood Group</label>
                                    <div className="relative">
                                        <Droplet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="text" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className={inputClasses} placeholder="e.g. O+" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputClasses} placeholder="+1 234 567 890" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Emergency Contact</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                                        <input type="tel" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} className={inputClasses} placeholder="Emergency Number" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Current Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="text" name="address" value={formData.address} onChange={handleChange} className={inputClasses} placeholder="Current Address" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Permanent Address</label>
                                    <div className="relative">
                                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="text" name="permanentAddress" value={formData.permanentAddress} onChange={handleChange} className={inputClasses} placeholder="Permanent Address" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Job Details */}
                        <div className="space-y-6 pt-6 border-t border-white/40 dark:border-white/5">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <span className="w-1 h-6 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></span>
                                Job Details & Role
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-1">
                                    <label className={labelClasses}>Department Name</label>
                                    <div className="relative">
                                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="text" name="departmentName" required value={formData.departmentName} onChange={handleChange} className={inputClasses} placeholder="Engineering" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Designation</label>
                                    <div className="relative">
                                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} className={inputClasses} placeholder="Senior Manager" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Date of Joining</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="date" name="joinDate" value={formData.joinDate} onChange={handleChange} className={inputClasses} />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Salary (Annual)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input type="number" name="salary" value={formData.salary} onChange={handleChange} className={inputClasses} placeholder="0.00" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Documents */}
                        <div className="space-y-6 pt-6 border-t border-white/40 dark:border-white/5">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <span className="w-1 h-6 bg-pink-500 rounded-full shadow-[0_0_10px_rgba(236,72,153,0.5)]"></span>
                                Documents
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {['insurance', 'pf', 'personal', 'educational'].map((type) => (
                                    <div key={type} className="relative group">
                                        <label className="block w-full cursor-pointer">
                                            <input type="file" onChange={(e) => handleFileChange(e, type)} className="hidden" />
                                            <div className="border border-dashed border-slate-300 dark:border-white/20 bg-white/20 backdrop-blur-sm rounded-[24px] p-6 hover:border-cyan-400 hover:shadow-[inset_0_2px_8px_rgba(255,255,255,0.6),0_8px_20px_rgba(6,182,212,0.1)] hover:bg-white/40 transition-all text-center group-hover:-translate-y-1">
                                                <Upload className={`w-8 h-8 mx-auto mb-2 ${files[type] ? 'text-green-500' : 'text-slate-400'}`} />
                                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide block">{type}</span>
                                                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block truncate">
                                                    {files[type] ? files[type]?.name : 'Click to upload'}
                                                </span>
                                            </div>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </form>
                </div>

                <div className={`p-6 border-t flex justify-end gap-3 z-10 relative ${theme.modalHeader}`}>
                    <button
                        onClick={onClose}
                        className={`px-6 py-2.5 text-sm font-bold rounded-[14px] ${theme.secondaryButton}`}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className={`px-8 py-2.5 text-sm font-bold rounded-[14px] disabled:opacity-50 disabled:cursor-not-allowed ${theme.primaryButton}`}
                    >
                        {loading ? 'Creating...' : 'Create Admin Account'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateAdminModal;
