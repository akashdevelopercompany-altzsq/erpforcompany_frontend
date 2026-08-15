import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import type { User } from '../types';
import ProfileTabs from '../components/ProfileTabs';
import EditProfileModal from '../components/EditProfileModal';
import { FileText, Download, Eye, X } from 'lucide-react';

const ProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [user, setUser] = useState<User | null>(null);
    const [viewerRole, setViewerRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [previewDoc, setPreviewDoc] = useState<{ url: string; type: string; title: string } | null>(null);

    const fetchProfile = async () => {
        try {
            const endpoint = id ? `/profile/${id}` : '/profile/me';
            const [profileRes, viewerRes] = await Promise.all([
                api.get<User>(endpoint),
                api.get('/profile/me')
            ]);
            setUser(profileRes.data);
            setViewerRole(viewerRes.data.role);
        } catch (error) {
            console.error('Failed to fetch profile', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [id]);

    // isNeumorphic is deprecated as we are applying universal glassmorphism

    if (loading) return <div>Loading...</div>;
    if (!user) return <div>Failed to load profile</div>;

    const handlePreview = (doc: any) => {
        const url = `${api.defaults.baseURL}${doc.fileUrl.startsWith('/') ? doc.fileUrl.slice(1) : doc.fileUrl}`;

        let type = 'other';
        // Priority: Use storedFile mimeType from backend
        if (doc.storedFile?.mimeType) {
            if (doc.storedFile.mimeType.startsWith('image/')) type = 'image';
            else if (doc.storedFile.mimeType === 'application/pdf') type = 'pdf';
        } else {
            // Fallback to extension if storedFile is missing (e.g. legacy)
            const fileExt = doc.fileUrl.split('.').pop()?.toLowerCase();
            if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(fileExt || '')) type = 'image';
            else if (fileExt === 'pdf') type = 'pdf';
        }

        setPreviewDoc({ url, type, title: doc.title });
    };

    const displayUser = user.role === 'SUPER_ADMIN' ? {
        ...user,
        departmentId: user.departmentId || 'Global Administration', // Use backend if set, else mock
        employee: {
            ...user.employee,
            firstName: user.employee?.firstName || 'Arun',
            lastName: user.employee?.lastName || 'Jetly',
            phone: user.employee?.phone || '+91 98765 43210',
            address: user.employee?.address || 'New Delhi, India',
            jobTitle: user.employee?.jobTitle || 'Chief Administrator',
            salary: user.employee?.salary || 'Confidential',
            joinDate: user.employee?.joinDate || '2020-01-01'
        }
    } : user;

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-6 text-lg flex items-center gap-2 relative z-10">
                                <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-blue-400 to-blue-600 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
                                Contact Information
                            </h3>
                            <div className="space-y-4 relative z-10">
                                <p className="text-sm text-slate-600 dark:text-slate-300 flex justify-between items-start border-b border-white/20 pb-3 hover:bg-white/10 px-2 rounded-lg transition-colors">
                                    <span className="font-bold text-slate-400 uppercase text-xs tracking-wider mt-0.5">Email</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 text-right max-w-[70%] break-all">{displayUser.email}</span>
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-300 flex justify-between items-start border-b border-white/20 pb-3 hover:bg-white/10 px-2 rounded-lg transition-colors">
                                    <span className="font-bold text-slate-400 uppercase text-xs tracking-wider mt-0.5">Phone</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 text-right max-w-[70%] break-words">{displayUser.employee?.phone || 'N/A'}</span>
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-300 flex justify-between items-start border-b border-white/20 pb-3 hover:bg-white/10 px-2 rounded-lg transition-colors">
                                    <span className="font-bold text-slate-400 uppercase text-xs tracking-wider mt-0.5">Location</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 text-right max-w-[70%] break-words leading-snug">
                                        {(displayUser.employee?.address || 'N/A').replace(/,/g, ', ')}
                                    </span>
                                </p>
                            </div>
                        </div>
                        <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-6 text-lg flex items-center gap-2 relative z-10">
                                <span className="w-1.5 h-6 bg-gradient-to-b from-purple-400 to-purple-600 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.6)]"></span>
                                Job Information
                            </h3>
                            <div className="space-y-4 relative z-10">
                                <p className="text-sm text-slate-600 dark:text-slate-300 flex justify-between items-start border-b border-white/20 pb-3 hover:bg-white/10 px-2 rounded-lg transition-colors">
                                    <span className="font-bold text-slate-400 uppercase text-xs tracking-wider mt-0.5">Role</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 text-right max-w-[70%] break-words">{displayUser.role}</span>
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-300 flex justify-between items-start border-b border-white/20 pb-3 hover:bg-white/10 px-2 rounded-lg transition-colors">
                                    <span className="font-bold text-slate-400 uppercase text-xs tracking-wider mt-0.5">Department</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 text-right max-w-[70%] break-all">{displayUser.departmentId || 'N/A'}</span>
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-300 flex justify-between items-start border-b border-white/20 pb-3 hover:bg-white/10 px-2 rounded-lg transition-colors">
                                    <span className="font-bold text-slate-400 uppercase text-xs tracking-wider mt-0.5">Designation</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 text-right max-w-[70%] break-words">{displayUser.employee?.jobTitle || 'N/A'}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                );
            case 'personal':
                return (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center relative z-10">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Personal Details</h3>
                            {(displayUser.role === 'ADMIN' || displayUser.role === 'SUPER_ADMIN') && (
                                <button
                                    onClick={() => setIsEditModalOpen(true)}
                                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-bold rounded-xl shadow-[0_8px_20px_rgba(59,130,246,0.3)] hover:shadow-[0_12px_30px_rgba(59,130,246,0.4)] active:scale-95 transition-all text-sm border border-white/20"
                                >
                                    Edit Details
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group md:col-span-2">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Address</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold break-words whitespace-normal leading-relaxed relative z-10">{displayUser.employee?.address || 'Not set'}</p>
                            </div>
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Phone Number</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">{displayUser.employee?.phone || 'Not set'}</p>
                            </div>
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Date of Birth</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">
                                    {displayUser.employee?.dob ? new Date(displayUser.employee.dob).toLocaleDateString() : 'Not set'}
                                </p>
                            </div>
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Blood Group</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">{displayUser.employee?.bloodGroup || 'Not set'}</p>
                            </div>
                        </div>
                    </div>
                );
            case 'job':
                return (
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight relative z-10">Job Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Department</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">{displayUser.departmentId || 'Not set'}</p>
                            </div>
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Designation</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">{displayUser.employee?.jobTitle || 'Not set'}</p>
                            </div>
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Salary</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">{displayUser.employee?.salary && displayUser.employee.salary !== 'Confidential' ? `₹${displayUser.employee.salary}` : (displayUser.employee?.salary || 'Not visible')}</p>
                            </div>
                            <div className="bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 p-6 rounded-[24px] border transition-all duration-300 hover:scale-[1.01] relative overflow-hidden group">
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider relative z-10">Joining Date</label>
                                <p className="text-lg text-slate-800 dark:text-slate-200 font-bold relative z-10">{displayUser.employee?.joinDate ? new Date(displayUser.employee.joinDate).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                );
            case 'documents':
                return (
                    <div className="space-y-6">
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6 tracking-tight">My Documents</h3>
                            {user.employee?.documents && user.employee.documents.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4">
                                    {user.employee.documents.map((doc) => (
                                        <div key={doc.id} className="group flex items-center justify-between p-5 rounded-[24px] border transition-all duration-300 bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border-white/45 hover:scale-[1.01]">
                                            <div className="flex items-center gap-4 relative z-10">
                                                <div className="bg-gradient-to-br from-blue-500/20 to-blue-500/10 border border-blue-500/20 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] p-3.5 rounded-2xl group-hover:bg-blue-500 group-hover:text-white transition-colors text-blue-500">
                                                    <FileText className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 dark:text-slate-100 text-lg">{doc.title}</p>
                                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">{new Date(doc.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 relative z-10">
                                                <button
                                                    onClick={() => handlePreview(doc)}
                                                    className="p-3 text-slate-400 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 rounded-xl transition-all shadow-sm hover:shadow-[0_4px_12px_rgba(59,130,246,0.3)]"
                                                    title="View"
                                                >
                                                    <Eye className="h-5 w-5" />
                                                </button>
                                                <a
                                                    href={`${api.defaults.baseURL}${doc.fileUrl.startsWith('/') ? doc.fileUrl.slice(1) : doc.fileUrl}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-3 text-slate-400 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 rounded-xl transition-all shadow-sm hover:shadow-[0_4px_12px_rgba(59,130,246,0.3)]"
                                                    title="Download"
                                                >
                                                    <Download className="h-5 w-5" />
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-16 bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] rounded-[32px] border border-white/45 border-dashed text-slate-400">
                                    <div className="bg-white/30 backdrop-blur-md border border-white/40 p-4 rounded-full shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] mb-4">
                                        <FileText className="w-8 h-8 text-slate-400/50" />
                                    </div>
                                    <p className="font-bold text-lg text-slate-800 dark:text-slate-200">No documents uploaded yet</p>
                                    <p className="text-sm text-slate-500 max-w-xs text-center mt-2">Documents uploaded by HR or Admin will appear here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8 pb-20 font-sans">
            {/* Header Profile Card */}
            <div className={`relative p-8 rounded-[32px] overflow-hidden transition-all duration-300 group flex items-center gap-8 bg-white/[0.18] backdrop-blur-[40px] border border-white/45 shadow-[0_12px_30px_rgba(0,0,0,0.02),inset_0_2px_8px_rgba(255,255,255,0.6)] hover:shadow-[0_16px_40px_rgba(59,130,246,0.1),inset_0_2px_8px_rgba(255,255,255,0.6)]`}>
                <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-gradient-to-r from-white/10 via-transparent to-white/10 opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                <div
                    className="h-28 w-28 rounded-[28px] shadow-[inset_2px_2px_4px_rgba(255,255,255,0.6)] border border-white/40 p-1 group-hover:scale-105 transition-transform duration-500 overflow-hidden relative cursor-pointer z-10 bg-gradient-to-br from-white/40 to-white/10"
                    onClick={() => {
                        if (user.profileImage) {
                            handlePreview({
                                fileUrl: user.profileImage,
                                title: 'Profile Picture',
                                storedFile: { mimeType: 'image/jpeg' } // Assume image
                            });
                        }
                    }}
                >
                    {user.profileImage ? (
                        <img
                            src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.onerror = null;
                                target.src = `https://ui-avatars.com/api/?name=${user.employee?.firstName || 'U'}+${user.employee?.lastName || ''}&background=random`;
                            }}
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center text-blue-600 text-4xl font-black">
                            {user.employee?.firstName?.[0] || user.email[0]}{user.employee?.lastName?.[0]}
                        </div>
                    )}
                </div>
                <div className="z-10">
                    <h2 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight mb-2">
                        {user.role === 'SUPER_ADMIN' ? 'Arun Jetly' : `${user.employee?.firstName} ${user.employee?.lastName}`}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-xs bg-white/30 backdrop-blur-md inline-flex items-center px-4 py-1.5 rounded-full border border-white/40 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]">
                        <span className={`w-2 h-2 rounded-full mr-2 ${user.role === 'SUPER_ADMIN' ? 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]' : 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]'}`}></span>
                        {user.role.replace('_', ' ')}
                    </p>
                </div>
            </div>

            <div className={`rounded-[32px] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] overflow-visible min-h-[500px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] relative`}>
                <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-gradient-to-r from-white/5 via-transparent to-white/5 opacity-50 pointer-events-none rounded-[32px]"></div>
                <div className="p-3 relative z-10">
                    <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />
                </div>

                <div className="p-8 relative z-10">
                    {renderTabContent()}
                </div>
            </div>

            <EditProfileModal
                user={user}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onUpdate={fetchProfile}
                currentUserRole={user.role}
            />

            {/* Document Preview Modal */}
            {previewDoc && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200" onClick={() => setPreviewDoc(null)}>
                    <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden relative" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-white z-10">
                            <h3 className="text-lg font-bold text-slate-800">{previewDoc.title}</h3>
                            <button onClick={() => setPreviewDoc(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="w-6 h-6 text-slate-500" />
                            </button>
                        </div>
                        <div className="flex-1 bg-slate-50 overflow-auto flex items-center justify-center p-4">
                            {previewDoc.type === 'image' ? (
                                <img src={previewDoc.url} alt="Preview" className="max-w-full max-h-full object-contain shadow-lg rounded-lg" />
                            ) : previewDoc.type === 'pdf' ? (
                                <iframe src={previewDoc.url} className="w-full h-full rounded-lg shadow-sm" title="PDF Preview"></iframe>
                            ) : (
                                <div className="text-center">
                                    <p className="text-slate-500 mb-4">Preview not available for this file type.</p>
                                    <a href={previewDoc.url} target="_blank" rel="noreferrer" className="px-6 py-2 bg-blue-500 text-white rounded-lg font-bold">Download to View</a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
