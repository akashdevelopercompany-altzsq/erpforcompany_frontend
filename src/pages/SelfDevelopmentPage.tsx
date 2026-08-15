import React, { useState, useEffect } from 'react';
import { BookOpen, Video, FileText, Award, Plus, Upload, CheckCircle, ExternalLink, Loader, X, ThumbsUp, ThumbsDown, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

interface LearningResource {
    id: string;
    title: string;
    description: string;
    type: 'COURSE' | 'WEBINAR' | 'CERTIFICATION' | 'BOOK' | 'OTHER';
    status: 'ASSIGNED' | 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED';
    url?: string;
    certificateUrl?: string;
    cost: number;
    createdAt: string;
    tokenId?: string;
    paymentUrl?: string;
    paymentStatus?: string;
    employee?: {
        firstName: string;
        lastName: string;
        user?: {
            department?: {
                name: string;
            }
        }
    };
}

const SelfDevelopmentPage = () => {
    const [user, setUser] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<string>('learning');
    const [activeAdminTab, setActiveAdminTab] = useState<'APPROVED' | 'REQUESTED' | 'COMPLETED'>('APPROVED');
    const [resources, setResources] = useState<LearningResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [uploadingId, setUploadingId] = useState<string | null>(null);

    // Assign Modal (Admin)
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [employees, setEmployees] = useState<any[]>([]);
    const [assignData, setAssignData] = useState({
        employeeId: '',
        title: '',
        type: 'COURSE',
        description: '',
        url: '',
        cost: 0
    });

    // Payment Modal State
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentUrl, setPaymentUrl] = useState('');
    const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

    // Form State (Employee Request)
    const [newRequest, setNewRequest] = useState({
        title: '',
        type: 'COURSE',
        description: '',
        url: '',
        cost: 0,
        justification: ''
    });

    useEffect(() => {
        fetchUserAndResources();
    }, []);

    const fetchUserAndResources = async () => {
        try {
            const userRes = await api.get('/profile/me');
            setUser(userRes.data);

            if (userRes.data.role === 'SUPER_ADMIN' || userRes.data.role === 'ADMIN') {
                setActiveTab('ADMIN_VIEW');
                fetchAdminResources('APPROVED');
                fetchEmployees();
            } else {
                setActiveTab('learning');
                fetchEmployeeResources();
            }
        } catch (err) {
            console.error("Failed to load profile", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            setEmployees(res.data);
        } catch (err) {
            console.error('Failed to fetch employees', err);
        }
    };

    const fetchEmployeeResources = async () => {
        try {
            setLoading(true);
            const res = await api.get('/development/my-resources');
            setResources(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAdminResources = async (tab: 'APPROVED' | 'REQUESTED' | 'COMPLETED') => {
        try {
            setLoading(true);
            const apiStatus = tab === 'APPROVED' ? 'PURCHASED' : 'REQUESTED';
            const res = await api.get(`/development/requests?status=${apiStatus}`);
            setResources(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdminTabChange = (tab: 'APPROVED' | 'REQUESTED' | 'COMPLETED') => {
        setActiveAdminTab(tab);
        fetchAdminResources(tab);
    };

    const handleAssignSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/development/assign', assignData);
            toast.success('Course assigned and notified successfully');
            setShowAssignModal(false);
            setAssignData({ employeeId: '', title: '', type: 'COURSE', description: '', url: '', cost: 0 });
            if (activeAdminTab === 'APPROVED') fetchAdminResources('APPROVED');
        } catch (error) {
            console.error('Failed to assign course', error);
            toast.error('Failed to assign course');
        }
    };

    const handleRequestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/development/request', newRequest);
            setIsModalOpen(false);
            fetchEmployeeResources();
            setNewRequest({ title: '', type: 'COURSE', description: '', url: '', cost: 0, justification: '' });
            toast.success('Request submitted');
        } catch (err) {
            console.error(err);
            toast.error('Failed to submit request');
        }
    };

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedResourceId || !paymentUrl) return;

        try {
            await api.put(`/development/${selectedResourceId}/payment-url`, { paymentUrl });
            toast.success('Payment URL submitted successfully');
            setIsPaymentModalOpen(false);
            setPaymentUrl('');
            setSelectedResourceId(null);
            fetchEmployeeResources();
        } catch (error) {
            console.error(error);
            toast.error('Failed to submit payment URL');
        }
    };

    const handleFileUpload = async (id: string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        setUploadingId(id);
        try {
            await api.post(`/development/${id}/certificate`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchEmployeeResources();
            toast.success('Certificate uploaded successfully!');
        } catch (error) {
            console.error('Upload failed', error);
            toast.error('Failed to upload certificate');
        } finally {
            setUploadingId(null);
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            await api.put(`/development/${id}/status`, { status });
            fetchAdminResources(activeAdminTab);
            toast.success(`Status updated to ${status}`);
        } catch (error) {
            console.error(error);
            toast.error('Failed to update status');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
            case 'APPROVED': return 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20';
            case 'IN_PROGRESS': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
            case 'REJECTED': return 'text-red-500 bg-red-500/10 border-red-500/20';
            case 'REQUESTED': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
            case 'ASSIGNED': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
            default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'WEBINAR': return <Video className="w-5 h-5" />;
            case 'CERTIFICATION': return <Award className="w-5 h-5" />;
            case 'BOOK': return <BookOpen className="w-5 h-5" />;
            default: return <FileText className="w-5 h-5" />;
        }
    };

    const isSuperAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';
    const isAdmin = user?.role === 'ADMIN';

    // Style Constants
    const CONTAINER_BG = isAdmin ? "space-y-6 pb-24 bg-transparent font-sans select-none" : "min-h-screen p-8 transition-colors duration-300";
    
    const CARD_STYLE = isAdmin
        ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005] group"
        : (user?.role === 'SUPER_ADMIN'
            ? "super-admin-card border border-white/40 dark:border-white/5 rounded-[30px] p-6 transition-all duration-300 hover:translate-y-0.5"
            : "emp-card p-6");

    // Toggle Button Styles
    const TOGGLE_CONTAINER_STYLE = isAdmin
        ? "flex bg-white/20 border border-white/30 rounded-full p-1 gap-1.5 shadow-sm w-fit"
        : (user?.role === 'SUPER_ADMIN'
            ? "flex bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark rounded-xl p-1 gap-1 h-fit border border-white/20 dark:border-white/5"
            : "flex bg-white/40 backdrop-blur-md rounded-xl p-1 gap-1 h-fit border border-white/60 shadow-sm");
        
    const TOGGLE_BUTTON_ACTIVE = isAdmin
        ? "px-5 py-1.5 rounded-full font-black text-[10px] bg-blue-500 text-white shadow-sm uppercase tracking-wider transition-all duration-200"
        : (user?.role === 'SUPER_ADMIN'
            ? "px-6 py-2 rounded-lg font-bold text-sm bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark transition-all uppercase tracking-wider"
            : "emp-btn-primary px-6 py-2 text-sm uppercase tracking-widest");
        
    const TOGGLE_BUTTON_INACTIVE = isAdmin
        ? "px-5 py-1.5 rounded-full font-bold text-[10px] text-slate-600 dark:text-slate-300 hover:bg-white/20 uppercase tracking-wider transition-all duration-200"
        : (user?.role === 'SUPER_ADMIN'
            ? "px-6 py-2 rounded-lg font-bold text-sm text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all uppercase tracking-wider border border-transparent"
            : "px-6 py-2 rounded-lg font-bold text-sm text-slate-500 hover:text-blue-600 transition-all uppercase tracking-wider border border-transparent");

    const ACTION_BUTTON_STYLE = isAdmin
        ? "px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 shadow-sm transition-all hover:scale-102 flex items-center gap-2 justify-center cursor-pointer shrink-0"
        : (user?.role === 'SUPER_ADMIN'
            ? "px-6 py-2.5 rounded-2xl font-bold text-sm bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all text-slate-500 dark:text-slate-400 flex items-center gap-2"
            : "emp-btn-primary px-6 py-2.5 text-sm uppercase tracking-widest cursor-pointer");
        
    const BUTTON_STYLE = ACTION_BUTTON_STYLE; // Alias for Modal usage
    
    const INPUT_STYLE = isAdmin
        ? "w-full p-3 rounded-full border border-white/40 bg-white/20 focus:bg-white/45 transition-all outline-none font-bold text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400"
        : (user?.role === 'SUPER_ADMIN'
            ? "w-full bg-[#E5E5E5] dark:bg-[#0F0F0F] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all custom-input-shadow"
            : "w-full bg-white/60 border border-slate-200 py-3 px-5 rounded-2xl focus:bg-white focus:shadow-md outline-none text-slate-700 font-bold text-sm placeholder:text-slate-400 transition-all");

    return (
        <div className={CONTAINER_BG}>
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight">
                        Self Development
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-sm mt-1">
                        {isSuperAdmin ? 'Manage assigned courses and review requests' : 'Track your learning journey and upload certifications'}
                    </p>
                </div>
                <button
                    onClick={() => isSuperAdmin ? setShowAssignModal(true) : setIsModalOpen(true)}
                    className={ACTION_BUTTON_STYLE}
                >
                    <Plus className="w-5 h-5" />
                    {isSuperAdmin ? 'Assign Course' : 'Request New'}
                </button>
            </div>

            {/* Tabs for Admin / Employee */}
            <div className="mb-8 overflow-x-auto pb-4 custom-scrollbar">
                <div className={TOGGLE_CONTAINER_STYLE + " inline-flex"}>
                    {isSuperAdmin ? (
                        <>
                            <button onClick={() => handleAdminTabChange('APPROVED')} className={activeAdminTab === 'APPROVED' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}>
                                Approved / Assigned
                            </button>
                            <button onClick={() => handleAdminTabChange('REQUESTED')} className={activeAdminTab === 'REQUESTED' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}>
                                Requested
                            </button>
                            <button onClick={() => handleAdminTabChange('COMPLETED')} className={activeAdminTab === 'COMPLETED' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}>
                                Completed
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setActiveTab('learning')} className={activeTab === 'learning' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}>
                                My Learning
                            </button>
                            <button onClick={() => setActiveTab('requests')} className={activeTab === 'requests' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}>
                                Requested
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="space-y-8">
                {loading ? (
                    <div className="flex items-center justify-center p-20">
                        <Loader className="w-8 h-8 text-cyan-500 animate-spin" />
                    </div>
                ) : resources.length === 0 ? (
                    <div className={`${CARD_STYLE} flex flex-col items-center justify-center py-20 text-center`}>
                        <BookOpen className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
                        <h3 className="text-xl font-black text-slate-400 dark:text-slate-300">No resources found</h3>
                        <p className="text-slate-400 dark:text-slate-500 text-sm mt-2">There are no items in this category yet.</p>
                    </div>
                ) : (
                    isSuperAdmin ? (
                        // Admin View - Grouped by Department
                        Object.entries(resources.reduce((acc: any, curr: any) => {
                            const deptName = curr.employee?.user?.department?.name || 'Unassigned';
                            if (!acc[deptName]) acc[deptName] = [];
                            acc[deptName].push(curr);
                            return acc;
                        }, {})).map(([deptName, items]: [string, any]) => (
                            <div key={deptName} className="relative">
                                <h3 className="text-xl font-black text-slate-600 dark:text-slate-300 mb-6 flex items-center gap-3">
                                    <span className="w-2 h-8 bg-cyan-500 rounded-full"></span>
                                    {deptName}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {items.map((resource: LearningResource) => (
                                        <AdminResourceCard
                                            key={resource.id}
                                            resource={resource}
                                            activeTab={activeAdminTab}
                                            onStatusUpdate={handleStatusUpdate}
                                            cardStyle={CARD_STYLE}
                                            getTypeIcon={getTypeIcon}
                                            getStatusColor={getStatusColor}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        // Employee View
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {(activeTab === 'learning'
                                ? resources.filter(r => ['ASSIGNED', 'APPROVED', 'IN_PROGRESS', 'COMPLETED'].includes(r.status))
                                : resources.filter(r => ['REQUESTED', 'REJECTED'].includes(r.status))
                            ).map((resource) => (
                                <EmployeeResourceCard
                                    key={resource.id}
                                    resource={resource}
                                    uploadingId={uploadingId}
                                    onUpload={handleFileUpload}
                                    onPaymentClick={() => {
                                        setSelectedResourceId(resource.id);
                                        setIsPaymentModalOpen(true);
                                    }}
                                    cardStyle={CARD_STYLE}
                                    getTypeIcon={getTypeIcon}
                                    getStatusColor={getStatusColor}
                                />
                            ))}
                        </div>
                    )
                )}
            </div>

            {/* Modals */}
            <Modal isOpen={showAssignModal || isModalOpen} onClose={() => { setShowAssignModal(false); setIsModalOpen(false); }}>
                {showAssignModal ? (
                    <AssignForm
                        employees={employees}
                        assignData={assignData}
                        setAssignData={setAssignData}
                        onSubmit={handleAssignSubmit}
                        inputStyle={INPUT_STYLE}
                        buttonStyle={BUTTON_STYLE}
                    />
                ) : (
                    <RequestForm
                        newRequest={newRequest}
                        setNewRequest={setNewRequest}
                        onSubmit={handleRequestSubmit}
                        inputStyle={INPUT_STYLE}
                        buttonStyle={BUTTON_STYLE}
                    />
                )}
            </Modal>

            <Modal isOpen={isPaymentModalOpen} onClose={() => { setIsPaymentModalOpen(false); setPaymentUrl(''); }}>
                <div className="p-2">
                    <h2 className="text-2xl font-black text-slate-600 dark:text-slate-100 mb-2">Submit Payment Details</h2>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-6">
                        Provide payment URL for Finance
                    </p>
                    <form onSubmit={handlePaymentSubmit} className="space-y-6">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Payment URL</label>
                            <input
                                type="url"
                                required
                                value={paymentUrl}
                                onChange={e => setPaymentUrl(e.target.value)}
                                className={INPUT_STYLE}
                                placeholder="https://payment-link.com/..."
                            />
                        </div>
                        <button type="submit" className={`${BUTTON_STYLE} w-full text-cyan-600 dark:text-cyan-400 mt-4`}>
                            Submit to Finance
                        </button>
                    </form>
                </div>
            </Modal>
        </div>
    );
};

// Sub-components for cleaner render

const AdminResourceCard = ({ resource, activeTab, onStatusUpdate, cardStyle, getTypeIcon, getStatusColor }: any) => {
    return (
        <div className={`${cardStyle} flex flex-col justify-between group`}>
            <div>
                <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col">
                        <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-1">
                            {resource.employee?.firstName} {resource.employee?.lastName}
                        </span>
                        <span className={`text-[10px] px-2 py-1 rounded-lg font-bold w-fit border ${getStatusColor(resource.status)}`}>
                            {resource.status}
                        </span>
                    </div>
                    <div className="text-slate-400 dark:text-slate-500 bg-[#E5E5E5] dark:bg-[#0a0a0a] p-2 rounded-xl shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark">
                        {getTypeIcon(resource.type)}
                    </div>
                </div>
                <h4 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-2 line-clamp-2 leading-tight">
                    {resource.title}
                </h4>
                <p className="text-slate-500 dark:text-slate-300 text-xs font-medium mb-4 line-clamp-2 bg-[#E5E5E5] dark:bg-[#0a0a0a] p-3 rounded-xl shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark">
                    {resource.description || 'No description provided.'}
                </p>

                <div className="flex justify-between items-end text-xs font-bold text-slate-500 dark:text-slate-400 mb-4">
                    <span className="text-orange-500 dark:text-orange-400">₹{resource.cost}</span>
                    {resource.url && (
                        <a href={resource.url} target="_blank" rel="noreferrer" className="text-cyan-600 hover:text-cyan-500 flex items-center gap-1 transition-colors">
                            View <ExternalLink className="w-3 h-3" />
                        </a>
                    )}
                </div>
            </div>

            <div className="pt-4 border-t border-slate-300 dark:border-white/5">
                {(activeTab === 'APPROVED' || activeTab === 'COMPLETED') && resource.certificateUrl ? (
                    <button
                        onClick={() => window.open(resource.certificateUrl?.startsWith('/api') ? resource.certificateUrl.replace('/api/', '/') : resource.certificateUrl, '_blank')}
                        className="w-full py-2.5 rounded-xl text-xs font-bold text-cyan-600 bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-dark active:shadow-none active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        <Eye className="w-4 h-4" /> View Proof
                    </button>
                ) : activeTab === 'APPROVED' ? (
                    <div className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest py-2">In Progress</div>
                ) : activeTab === 'REQUESTED' ? (
                    <div className="flex gap-3">
                        <button
                            onClick={() => onStatusUpdate(resource.id, 'APPROVED')}
                            className="flex-1 py-2.5 rounded-xl text-xs font-bold text-green-500 bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:text-green-400 active:scale-95 transition-all flex items-center justify-center gap-1"
                        >
                            <ThumbsUp className="w-3 h-3" /> Approve
                        </button>
                        <button
                            onClick={() => onStatusUpdate(resource.id, 'REJECTED')}
                            className="flex-1 py-2.5 rounded-xl text-xs font-bold text-red-500 bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:text-red-400 active:scale-95 transition-all flex items-center justify-center gap-1"
                        >
                            <ThumbsDown className="w-3 h-3" /> Reject
                        </button>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

const EmployeeResourceCard = ({ resource, uploadingId, onUpload, onPaymentClick, cardStyle, getTypeIcon, getStatusColor }: any) => {
    return (
        <div className={`${cardStyle} flex flex-col justify-between`}>
            <div>
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-2 rounded-xl border ${getStatusColor(resource.status)}`}>
                        {getTypeIcon(resource.type)}
                    </div>
                    <div className="text-right">
                        <span className={`block text-[10px] font-black uppercase tracking-wider mb-1 ${getStatusColor(resource.status).split(' ')[0]}`}>
                            {resource.status.replace('_', ' ')}
                        </span>
                        {resource.tokenId && (
                            <span className="text-[9px] font-mono text-slate-400 block">#{resource.tokenId}</span>
                        )}
                    </div>
                </div>

                <h3 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-2 line-clamp-2">{resource.title}</h3>
                <p className="text-slate-500 dark:text-slate-300 text-xs font-medium mb-4 line-clamp-3 bg-[#E5E5E5] dark:bg-[#0a0a0a] p-3 rounded-xl shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark">
                    {resource.description}
                </p>

                {resource.url && (
                    <a href={resource.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-cyan-600 hover:text-cyan-500 transition-colors mb-4">
                        <ExternalLink className="w-3 h-3" />
                        Go to Course
                    </a>
                )}
            </div>

            <div className="pt-4 border-t border-slate-300 dark:border-white/5 space-y-3">
                {/* Payment Action */}
                {resource.status === 'APPROVED' && (!resource.paymentUrl) && (
                    <button
                        onClick={onPaymentClick}
                        className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        Submit Payment Link
                    </button>
                )}

                {resource.paymentUrl && resource.paymentStatus !== 'PAID' && (
                    <div className="text-center text-[10px] font-bold text-amber-500 bg-amber-500/10 py-2 rounded-xl border border-amber-500/20 uppercase tracking-wide">
                        Payment Pending Verification
                    </div>
                )}

                {/* Upload Action */}
                {(resource.status === 'IN_PROGRESS' || resource.status === 'ASSIGNED' || (resource.status === 'APPROVED' && resource.paymentStatus === 'PAID')) && !resource.certificateUrl && (
                    <label className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold text-cyan-600 bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:text-cyan-500 cursor-pointer active:scale-95 transition-all">
                        {uploadingId === resource.id ? (
                            <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                            <>
                                <Upload className="w-4 h-4" />
                                <span>Upload Certificate</span>
                            </>
                        )}
                        <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) onUpload(resource.id, file);
                            }}
                            disabled={!!uploadingId}
                        />
                    </label>
                )}

                {/* View Certificate */}
                {resource.certificateUrl && (
                    <button
                        onClick={() => {
                            let url = resource.certificateUrl;
                            if (url.startsWith('/api/files/')) url = url.replace('/api/files/', '/files/');
                            window.open(url, '_blank');
                        }}
                        className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:text-cyan-500 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        <Eye className="w-4 h-4" /> View Certificate
                    </button>
                )}
            </div>
        </div>
    );
};

const Modal = ({ isOpen, onClose, children }: any) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4" onClick={onClose}>
            <div className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-lg rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-hidden animate-in fade-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 active:scale-95 transition-all z-10">
                    <X className="w-5 h-5" />
                </button>
                {children}
            </div>
        </div>
    );
};

const AssignForm = ({ employees, assignData, setAssignData, onSubmit, inputStyle, buttonStyle }: any) => (
    <div className='mt-2'>
        <h2 className="text-2xl font-black text-slate-600 dark:text-slate-100 mb-2">Assign Course</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-6">Assign a course and notify finance</p>
        <form onSubmit={onSubmit} className="space-y-5">
            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Course Title</label>
                <input type="text" required value={assignData.title} onChange={e => setAssignData({ ...assignData, title: e.target.value })} className={inputStyle} placeholder="e.g. Advanced React" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Type</label>
                    <div className="relative">
                        <select value={assignData.type} onChange={e => setAssignData({ ...assignData, type: e.target.value })} className={inputStyle}>
                            <option value="COURSE">Course</option>
                            <option value="WEBINAR">Webinar</option>
                            <option value="CERTIFICATION">Certification</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Cost</label>
                    <input type="number" required value={assignData.cost} onChange={e => setAssignData({ ...assignData, cost: Number(e.target.value) })} className={inputStyle} placeholder="0.00" />
                </div>
            </div>

            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Course URL</label>
                <input type="url" value={assignData.url} onChange={e => setAssignData({ ...assignData, url: e.target.value })} className={inputStyle} placeholder="https://..." />
            </div>

            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Assign To</label>
                <div className="relative">
                    <select value={assignData.employeeId} required onChange={e => setAssignData({ ...assignData, employeeId: e.target.value })} className={inputStyle}>
                        <option value="">Select Employee</option>
                        {employees.map((emp: any) => (
                            <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName} {emp.user?.department?.name ? `(${emp.user.department.name})` : ''}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Description</label>
                <textarea value={assignData.description} onChange={e => setAssignData({ ...assignData, description: e.target.value })} className={`${inputStyle} min-h-[100px] resize-none`} placeholder="Provide details..." />
            </div>

            <button type="submit" className={`${buttonStyle} w-full text-cyan-600 dark:text-cyan-400 mt-2`}>
                Assign & Notify
            </button>
        </form>
    </div>
);

const RequestForm = ({ newRequest, setNewRequest, onSubmit, inputStyle, buttonStyle }: any) => (
    <div className='mt-2'>
        <h2 className="text-2xl font-black text-slate-600 dark:text-slate-100 mb-2">Request Resource</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-6">Submit a request for approval</p>
        <form onSubmit={onSubmit} className="space-y-5">
            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Title</label>
                <input type="text" required value={newRequest.title} onChange={e => setNewRequest({ ...newRequest, title: e.target.value })} className={inputStyle} placeholder="e.g. Advanced Patterns" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Type</label>
                    <div className="relative">
                        <select value={newRequest.type} onChange={e => setNewRequest({ ...newRequest, type: e.target.value })} className={inputStyle}>
                            <option value="COURSE">Course</option>
                            <option value="WEBINAR">Webinar</option>
                            <option value="CERTIFICATION">Certification</option>
                            <option value="BOOK">Book</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Cost</label>
                    <input type="number" value={newRequest.cost} onChange={e => setNewRequest({ ...newRequest, cost: Number(e.target.value) })} className={inputStyle} placeholder="0.00" />
                </div>
            </div>

            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">URL</label>
                <input type="url" value={newRequest.url} onChange={e => setNewRequest({ ...newRequest, url: e.target.value })} className={inputStyle} placeholder="https://..." />
            </div>

            <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Justification</label>
                <textarea value={newRequest.justification} onChange={e => setNewRequest({ ...newRequest, justification: e.target.value })} className={`${inputStyle} min-h-[100px] resize-none`} placeholder="Why is this needed?" />
            </div>

            <button type="submit" className={`${buttonStyle} w-full text-cyan-600 dark:text-cyan-400 mt-2`}>
                Submit Request
            </button>
        </form>
    </div>
);

export default SelfDevelopmentPage;
