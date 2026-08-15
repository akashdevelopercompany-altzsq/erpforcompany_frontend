import React, { useState, useEffect } from 'react';
import { X, User, Mail, Lock, Briefcase, Phone, MapPin, Building, Upload, Calendar } from 'lucide-react';
import api from '../api/axios';
import { Role, Gender } from '../types';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface CreateEmployeeModalProps {
    onClose: () => void;
    onSuccess: () => void;
    userRole: Role;
    userDepartmentId?: string;
    userDepartmentName?: string;
    initialData?: any;
}

const CreateEmployeeModal: React.FC<CreateEmployeeModalProps> = ({ onClose, onSuccess, userRole, userDepartmentId, userDepartmentName, initialData }) => {
    const theme = useThemeStyles();
    const [formData, setFormData] = useState({
        email: initialData?.user?.email || '',
        password: '',
        firstName: initialData?.firstName || '',
        lastName: initialData?.lastName || '',
        role: initialData?.user?.role || Role.EMPLOYEE,
        departmentId: initialData?.user?.departmentId || (userRole === Role.ADMIN ? userDepartmentId : ''),
        jobTitle: initialData?.jobTitle || '',
        phone: initialData?.phone || '',
        emergencyContact: initialData?.emergencyContact || '',
        address: initialData?.address || '',
        permanentAddress: initialData?.permanentAddress || '',
        gender: initialData?.gender || Gender.MALE,
        salary: initialData?.salary || 0,
        joinDate: initialData?.joinDate ? new Date(initialData.joinDate).toISOString().split('T')[0] : '',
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
    const [departments, setDepartments] = useState<any[]>([]);

    const [loadingDepartments, setLoadingDepartments] = useState(false);

    useEffect(() => {
        if (userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN) {
            const fetchDepartments = async () => {
                setLoadingDepartments(true);
                try {
                    const res = await api.get('/departments');
                    setDepartments(res.data);
                } catch (err) {
                    console.error('Failed to fetch departments', err);
                } finally {
                    setLoadingDepartments(false);
                }
            };
            fetchDepartments();
        }
    }, [userRole]);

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
            if (key === 'password' && !value && initialData) return;
            data.append(key, String(value));
        });

        if (files.insurance) data.append('insurance', files.insurance);
        if (files.pf) data.append('pf', files.pf);
        if (files.personal) data.append('personal', files.personal);
        if (files.educational) data.append('educational', files.educational);
        if (files.profilePicture) data.append('profilePicture', files.profilePicture);

        try {
            if (initialData) {
                await api.patch(`/employees/${initialData.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            } else {
                await api.post('/auth/register-employee', data, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || `Failed to ${initialData ? 'update' : 'create'} employee`);
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = `w-full pl-10 pr-4 py-3 rounded-[16px] outline-none transition-all font-medium ${theme.input} placeholder:text-slate-500`;
    const labelClasses = `text-xs font-bold uppercase tracking-wider ml-1 mb-1 block ${theme.inputLabel}`;

    return (
        <div className={`fixed inset-0 ${theme.overlay} flex items-center justify-center z-50 p-4 animate-in fade-in duration-300`}>
            <div className={`${theme.modalContainer} w-full max-w-4xl h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-300 relative overflow-hidden`}>
                {userRole === Role.ADMIN && (
                    <div className="absolute top-[-20%] left-[-10%] w-[120%] h-[120%] bg-gradient-to-br from-blue-100/40 via-transparent to-purple-100/40 pointer-events-none mix-blend-overlay"></div>
                )}

                <div className={`p-6 border-b flex justify-between items-center z-10 relative ${theme.modalHeader}`}>
                    <div>
                        <h2 className={`text-2xl font-bold flex items-center gap-2 ${theme.textTitle}`}>
                            <span className="p-2.5 rounded-[12px] bg-gradient-to-br from-white/40 to-white/10 text-blue-500 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.6)] border border-white/40">
                                <User className="w-5 h-5" />
                            </span>
                            {initialData ? 'Edit Employee' : 'Create New Employee'}
                        </h2>
                        <p className={`text-sm mt-1 ml-11 ${theme.textSubtitle}`}>
                            {initialData ? 'Update employee details and documents.' : 'Fill in the details to register a new employee.'}
                        </p>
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

                        <div className="flex justify-center mb-6">
                            <div className="relative group cursor-pointer inline-block">
                                <label htmlFor="profilePicture" className="cursor-pointer block">
                                    <div className={`w-32 h-32 rounded-full border border-white/45 ${files.profilePicture ? 'ring-4 ring-blue-400' : ''} bg-white/30 backdrop-blur-md flex items-center justify-center overflow-hidden transition-all shadow-[inset_0_4px_12px_rgba(0,0,0,0.05),0_8px_20px_rgba(0,0,0,0.05)]`}>
                                        {files.profilePicture ? (
                                            <img src={URL.createObjectURL(files.profilePicture)} alt="Preview" className="w-full h-full object-cover" />
                                        ) : initialData?.user?.profileImage ? (
                                            <img src={`https://erpforcompany-backend-rfhy.onrender.com/${initialData.user.profileImage}`} alt="Current" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-12 h-12 text-slate-400 dark:text-slate-600" />
                                        )}
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                            <Upload className="w-8 h-8 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-center mt-4">
                                        <span className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-white bg-white/40 backdrop-blur-md border border-white/45 shadow-[0_4px_10px_rgba(0,0,0,0.03)] group-hover:bg-gradient-to-r group-hover:from-blue-500 group-hover:to-cyan-400 transition-all">Upload Photo</span>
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

                        {/* Account Info */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <span className="w-1 h-6 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
                                Account Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className={labelClasses}>Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            className={inputClasses}
                                            placeholder="employee@company.com"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="password"
                                            required={!initialData}
                                            value={formData.password}
                                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                                            className={inputClasses}
                                            placeholder={initialData ? "Leave blank to keep current" : "••••••••"}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Role</label>
                                    <div className="relative">
                                        <select
                                            value={formData.role}
                                            onChange={e => setFormData({ ...formData, role: e.target.value as Role })}
                                            className={`${inputClasses} pl-4 cursor-pointer appearance-none`}
                                        >
                                            <option value={Role.EMPLOYEE}>Employee</option>
                                            <option value={Role.ADMIN}>Admin</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Personal Info */}
                        <div className="space-y-6 pt-6 border-t border-white/40 dark:border-white/5">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <span className="w-1 h-6 bg-cyan-500 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]"></span>
                                Personal Details
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className={labelClasses}>First Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.firstName}
                                        onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                                        className={inputClasses}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Last Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.lastName}
                                        onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                        className={inputClasses}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Gender</label>
                                    <div className="relative">
                                        <select
                                            value={formData.gender}
                                            onChange={e => setFormData({ ...formData, gender: e.target.value as Gender })}
                                            className={`${inputClasses} pl-4 cursor-pointer appearance-none`}
                                        >
                                            <option value={Gender.MALE}>Male</option>
                                            <option value={Gender.FEMALE}>Female</option>
                                            <option value={Gender.OTHER}>Other</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Phone</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            className={inputClasses}
                                            placeholder="Primary Contact"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Emergency Contact</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                                        <input
                                            type="tel"
                                            value={formData.emergencyContact}
                                            onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
                                            className={inputClasses}
                                            placeholder="Emergency Number"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className={labelClasses}>Current Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                        <textarea
                                            required
                                            rows={2}
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            className={`${inputClasses} pl-10 resize-none`}
                                            placeholder="Current / Mailing Address"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Permanent Address</label>
                                    <div className="relative">
                                        <Building className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                        <textarea
                                            rows={2}
                                            value={formData.permanentAddress}
                                            onChange={e => setFormData({ ...formData, permanentAddress: e.target.value })}
                                            className={`${inputClasses} pl-10 resize-none`}
                                            placeholder="Permanent Address"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Job Info */}
                        <div className="space-y-6 pt-6 border-t border-white/40 dark:border-white/5">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <span className="w-1 h-6 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></span>
                                Job Details & Role
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className={labelClasses}>Job Title</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="text"
                                            required
                                            value={formData.jobTitle}
                                            onChange={e => setFormData({ ...formData, jobTitle: e.target.value })}
                                            className={inputClasses}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Join Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="date"
                                            required
                                            value={formData.joinDate}
                                            onChange={e => setFormData({ ...formData, joinDate: e.target.value })}
                                            className={inputClasses}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelClasses}>Monthly Salary</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.salary}
                                        onChange={e => setFormData({ ...formData, salary: Number(e.target.value) })}
                                        className={inputClasses}
                                    />
                                </div>

                                {(userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN) && (
                                    <div className="space-y-1">
                                        <label className={labelClasses}>Department</label>
                                        <div className="relative">
                                            <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <select
                                                value={formData.departmentId}
                                                onChange={e => setFormData({ ...formData, departmentId: e.target.value })}
                                                className={`${inputClasses} pl-10 cursor-pointer appearance-none`}
                                            >
                                                <option value="">Select Department</option>
                                                {loadingDepartments ? (
                                                    <option disabled>Loading departments...</option>
                                                ) : departments.length === 0 ? (
                                                    <option disabled>No departments found</option>
                                                ) : (
                                                    departments.map(dept => (
                                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                                    ))
                                                )}
                                            </select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Document Uploads */}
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
                                            <div className="border border-dashed border-slate-300 dark:border-white/20 bg-white/20 backdrop-blur-sm rounded-[24px] p-6 hover:border-blue-400 hover:shadow-[inset_0_2px_8px_rgba(255,255,255,0.6),0_8px_20px_rgba(59,130,246,0.1)] hover:bg-white/40 transition-all text-center group-hover:-translate-y-1">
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
                        type="button"
                        onClick={onClose}
                        className={`px-6 py-2.5 text-sm font-bold rounded-[14px] ${theme.secondaryButton}`}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        onClick={handleSubmit}
                        className={`px-8 py-2.5 text-sm font-bold rounded-[14px] disabled:opacity-50 disabled:cursor-not-allowed ${theme.primaryButton}`}
                    >
                        {loading ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update Employee' : 'Create Employee')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateEmployeeModal;
