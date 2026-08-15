import React, { useState, useEffect } from 'react';
import { Clock, Plus, User as UserIcon, Upload, FileText, BarChart, X, AlertCircle, CheckCircle2, ChevronDown, Calendar, CheckCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Role } from '../types';
import type { Task } from '../types';

// Neumorphism Styles
const SA_CARD_STYLE = "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300";
const EMP_CARD_STYLE = "emp-card p-8 relative overflow-visible";

const SA_BUTTON_STYLE = "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center";
const EMP_BUTTON_STYLE = "emp-btn-primary py-3 text-xs uppercase tracking-widest";

const SA_INPUT_STYLE = "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark";
const EMP_INPUT_STYLE = "emp-input";

const SA_ICON_BOX_STYLE = "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5";
const EMP_ICON_BOX_STYLE = "w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50 shadow-sm text-cyan-600 border border-white/50";

const TaskPage: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [activeTab, setActiveTab] = useState<'assigned' | 'verify'>('assigned');
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Submission Modal State
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [submissionFile, setSubmissionFile] = useState<File | null>(null);
    const [submissionContent, setSubmissionContent] = useState('');

    // Creation File State
    const [creationFile, setCreationFile] = useState<File | null>(null);

    // Review Modal State
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'CHANGES_REQUESTED'>('APPROVED');
    const [reviewComment, setReviewComment] = useState('');

    // Daily Report Modal State
    const [showDailyReportModal, setShowDailyReportModal] = useState(false);
    const [dailyReportData, setDailyReportData] = useState({ progress: 0, hoursSpent: 0, description: '' });

    // View Status/Submission Modals (Admin)
    const [showViewStatusModal, setShowViewStatusModal] = useState(false);
    const [showViewSubmissionModal, setShowViewSubmissionModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        employeeId: '',
        priority: 'Normal'
    });

    const [employees, setEmployees] = useState<any[]>([]);

    const fetchTasks = async () => {
        try {
            const userRes = await api.get('/profile/me');
            setUserRole(userRes.data.role);

            const [tasksRes, empRes] = await Promise.all([
                api.get('/tasks'),
                userRes.data.role === Role.ADMIN || userRes.data.role === Role.SUPER_ADMIN ? api.get('/employees') : Promise.resolve({ data: [] })
            ]);

            setTasks(tasksRes.data);
            setEmployees(empRes.data);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleBackdropClick = (e: React.MouseEvent, closer: () => void) => {
        if (e.target === e.currentTarget) closer();
    };

    const handleViewAttachment = async (fileUrl: string, filename: string = 'document') => {
        try {
            const cleanUrl = fileUrl.replace('/api/', '/');
            const response = await api.get(cleanUrl, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
            const newWindow = window.open(url, '_blank');

            if (!newWindow) {
                toast.error('Please allow popups for this website to view documents.');
            }

            setTimeout(() => window.URL.revokeObjectURL(url), 60000);
        } catch (error) {
            console.error('Failed to download file', error);
            toast.error('Failed to access file. Please check your permissions.');
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = new FormData();
            payload.append('title', formData.title);
            if (formData.description) payload.append('description', formData.description);
            if (formData.dueDate) payload.append('dueDate', formData.dueDate);
            payload.append('employeeId', formData.employeeId);
            payload.append('priority', formData.priority.toUpperCase());

            if (creationFile) {
                payload.append('file', creationFile);
            }

            await api.post('/tasks', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Task assigned successfully');
            setShowCreateModal(false);
            setFormData({ title: '', description: '', dueDate: '', employeeId: '', priority: 'Normal' });
            setCreationFile(null);
            fetchTasks();
        } catch (error) {
            console.error('Failed to create task', error);
            toast.error('Failed to assign task');
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            await api.patch(`/tasks/${id}/status`, { status });
            fetchTasks();
        } catch (error) {
            console.error('Failed to update task status', error);
        }
    };

    const handleSubmitTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTask) return;

        const formDataPayload = new FormData();
        formDataPayload.append('content', submissionContent || 'Task submitted');
        if (submissionFile) {
            formDataPayload.append('file', submissionFile);
        }

        try {
            await api.post(`/tasks/${selectedTask.id}/submit`, formDataPayload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Task submitted successfully');
            setShowSubmitModal(false);
            setSubmissionContent('');
            setSubmissionFile(null);
            fetchTasks();
        } catch (error) {
            console.error('Failed to submit task', error);
            toast.error('Failed to submit task');
        }
    };

    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTask || !selectedTask.submissions?.length) return;

        const submission = selectedTask.submissions[0];

        try {
            await api.patch(`/tasks/submissions/${submission.id}/review`, {
                status: reviewStatus,
                reviewComment
            });
            toast.success('Task review submitted');
            setShowReviewModal(false);
            setReviewComment('');
            fetchTasks();
        } catch (error) {
            console.error('Failed to review task', error);
            toast.error('Failed to review task');
        }
    };

    const handleConcludeTask = async (task: Task) => {
        try {
            await api.patch(`/tasks/${task.id}/status`, { status: 'COMPLETED' });
            fetchTasks();
            toast.success('Task Verified and Concluded.');
        } catch (error) {
            console.error('Failed to conclude task', error);
        }
    };

    const handleDailyReportSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTask) return;

        try {
            await api.post(`/tasks/${selectedTask.id}/daily-report`, dailyReportData);
            toast.success('Daily report submitted successfully');
            setShowDailyReportModal(false);
            setDailyReportData({ progress: 0, hoursSpent: 0, description: '' });
        } catch (error) {
            console.error('Failed to submit daily report', error);
            toast.error('Failed to submit daily report');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-8">
            <div className="text-blue-500 font-bold animate-pulse">Loading Tasks...</div>
        </div>
    );

    const isSuperAdmin = userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN;
    const assignedTasks = tasks.filter(t => ['PENDING', 'IN_PROGRESS', 'REOPENED'].includes(t.status));
    const verifyTasks = tasks.filter(t => t.status === 'SUBMITTED');

    // Dynamic Style Settings
    const isAdmin = userRole === Role.ADMIN;

    const CARD_STYLE = isAdmin
        ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300"
        : (isSuperAdmin ? SA_CARD_STYLE : EMP_CARD_STYLE);

    const BUTTON_STYLE = isAdmin
        ? "flex items-center px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 shadow-sm transition-all hover:scale-102 flex items-center gap-2 justify-center cursor-pointer shrink-0"
        : (isSuperAdmin ? SA_BUTTON_STYLE : EMP_BUTTON_STYLE);

    const INPUT_STYLE = isAdmin
        ? "w-full p-3 rounded-full border border-white/40 bg-white/20 focus:bg-white/45 transition-all outline-none font-bold text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400"
        : (isSuperAdmin ? SA_INPUT_STYLE : EMP_INPUT_STYLE);

    const ICON_BOX_STYLE = isAdmin
        ? "w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-sm"
        : (isSuperAdmin ? SA_ICON_BOX_STYLE : EMP_ICON_BOX_STYLE);

    return (
        <div className={isAdmin ? "space-y-6 pb-24 bg-transparent font-sans select-none" : (isSuperAdmin ? 'p-8 pb-20' : 'emp-page p-8 pb-20')}>
            {/* Header */}
            <div className="flex justify-between items-center mb-6 px-1">
                <div>
                    <h1 className={isAdmin ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight" : "text-4xl font-black text-slate-700 dark:text-slate-100 tracking-tighter uppercase drop-shadow-sm"}>
                        Task Management
                    </h1>
                    <p className={isAdmin ? "text-slate-500 dark:text-slate-400 mt-1 font-semibold text-[10px] tracking-wide" : "text-sm text-slate-500 dark:text-slate-400 font-bold mt-1"}>
                        {isSuperAdmin ? 'Assign, track and verify employee tasks.' : 'Track your progress and submit work.'}
                    </p>
                </div>
                {isSuperAdmin && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className={BUTTON_STYLE}
                    >
                        <Plus size={14} />
                        <span>Assign Task</span>
                    </button>
                )}
            </div>

            {/* Tabs for Admin / Employee View Switch */}
            {isSuperAdmin ? (
                <>
                    <div className={isAdmin ? "flex gap-2 mb-6 p-1.5 bg-white/20 border border-white/30 rounded-full shadow-sm w-fit" : "flex gap-4 mb-8 p-2 bg-[#E5E5E5] dark:bg-[#0F0F0F] rounded-2xl shadow-[inset_3px_3px_6px_#b8b9be,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark w-fit border border-white/20 dark:border-white/5"}>
                        <button
                            onClick={() => setActiveTab('assigned')}
                            className={activeTab === 'assigned'
                                ? (isAdmin 
                                    ? "px-5 py-1.5 text-[10px] font-black rounded-full transition-all duration-300 border border-transparent uppercase tracking-wider bg-blue-500 text-white shadow-sm"
                                    : "px-6 py-2 text-[10px] font-bold rounded-xl transition-all duration-300 border border-transparent uppercase tracking-wider bg-[#EAEFEF] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5")
                                : (isAdmin
                                    ? "px-5 py-1.5 text-[10px] font-bold rounded-full transition-all duration-300 text-slate-600 dark:text-slate-300 hover:bg-white/20 uppercase tracking-wider"
                                    : "px-6 py-2 text-[10px] font-bold rounded-xl transition-all duration-300 border border-transparent uppercase tracking-wider text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")
                            }
                        >
                            Active Tasks
                            {assignedTasks.length > 0 && <span className="ml-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full text-[9px] align-top">{assignedTasks.length}</span>}
                        </button>
                        <button
                            onClick={() => setActiveTab('verify')}
                            className={activeTab === 'verify'
                                ? (isAdmin 
                                    ? "px-5 py-1.5 text-[10px] font-black rounded-full transition-all duration-300 border border-transparent uppercase tracking-wider bg-amber-500 text-white shadow-sm"
                                    : "px-6 py-2 text-[10px] font-bold rounded-xl transition-all duration-300 border border-transparent uppercase tracking-wider bg-[#EAEFEF] dark:bg-[#252525] text-orange-500 dark:text-orange-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5")
                                : (isAdmin
                                    ? "px-5 py-1.5 text-[10px] font-bold rounded-full transition-all duration-300 text-slate-600 dark:text-slate-300 hover:bg-white/20 uppercase tracking-wider"
                                    : "px-6 py-2 text-[10px] font-bold rounded-xl transition-all duration-300 border border-transparent uppercase tracking-wider text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")
                            }
                        >
                            Verify Tasks
                            {verifyTasks.length > 0 && <span className="ml-2 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-1.5 py-0.5 rounded-full text-[9px] align-top">{verifyTasks.length}</span>}
                        </button>
                    </div>

                    <div className="grid gap-6">
                        {/* ASSIGNED TASKS TAB */}
                        {activeTab === 'assigned' && assignedTasks.map(task => (
                            <div key={task.id} className={CARD_STYLE + " hover:scale-[1.005]"}>
                                <div className="flex justify-between items-start">
                                    <div className="min-w-0 flex-1 mr-4">
                                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                                            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">{task.title}</h3>
                                            <span className={isAdmin 
                                                ? "px-2 py-0.5 rounded-lg text-[9px] font-bold border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400 uppercase tracking-wider shadow-sm"
                                                : "px-3 py-1 rounded-lg text-[9px] font-bold border uppercase tracking-wider bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-blue-600 dark:text-blue-400 border-none"
                                            }>
                                                {task.status.replace('_', ' ')}
                                            </span>
                                            {task.priority === 'HIGH' && (
                                                <span className={isAdmin
                                                    ? "flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border border-red-500/20 bg-red-500/10 text-red-500 shadow-sm"
                                                    : "flex items-center gap-1 px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-red-500 dark:text-red-400"
                                                }>
                                                    <AlertCircle className="w-3 h-3" /> High Priority
                                                </span>
                                            )}
                                        </div>
                                        <p className={isAdmin
                                            ? "text-slate-600 dark:text-slate-400 text-xs p-3.5 rounded-xl mb-4 bg-white/20 border border-white/30 leading-relaxed font-bold"
                                            : "text-slate-600 dark:text-slate-400 text-sm p-4 rounded-xl mb-6 bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark leading-relaxed font-bold"
                                        }>
                                            {task.description}
                                        </p>
                                        <div className="flex items-center gap-6 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex-wrap gap-y-2">
                                            <span className="flex items-center"><UserIcon className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> {task.employee?.firstName} {task.employee?.lastName}</span>
                                            <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1.5 text-orange-500" /> Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                                            <span className="flex items-center"><FileText className="w-3.5 h-3.5 mr-1.5 text-purple-500" /> {task.submissions?.length || 0} Submissions</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-3 shrink-0">
                                        <button
                                            onClick={() => { setSelectedTask(task); setShowViewStatusModal(true); }}
                                            className={isAdmin
                                                ? "w-9 h-9 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center text-slate-500 hover:text-blue-500 hover:bg-white/40 transition-all shadow-sm cursor-pointer"
                                                : "w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                            }
                                            title="View Status"
                                        >
                                            <BarChart size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* VERIFY TASKS TAB */}
                        {activeTab === 'verify' && verifyTasks.map(task => (
                            <div key={task.id} className={CARD_STYLE + " border-l-[6px] border-l-amber-500 hover:scale-[1.005]"}>
                                <div className="flex justify-between items-start flex-col md:flex-row gap-4">
                                    <div className="flex-1 min-w-0 mr-4">
                                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                                            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">{task.title}</h3>
                                            <span className={isAdmin
                                                ? "px-2 py-0.5 rounded-lg text-[9px] font-bold border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400 uppercase tracking-wider"
                                                : "px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-purple-600 dark:text-purple-400"
                                            }>
                                                SUBMITTED
                                            </span>
                                        </div>
                                        <div className="mb-4">
                                            <h4 className="text-[9.5px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Submission Notes</h4>
                                            <p className={isAdmin
                                                ? "text-slate-600 dark:text-slate-300 text-xs p-3.5 rounded-xl bg-white/20 border border-white/30 font-bold"
                                                : "text-slate-600 dark:text-slate-300 text-sm p-4 rounded-xl bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark font-bold"
                                            }>
                                                {task.submissions?.[0]?.content}
                                            </p>
                                        </div>
                                        {task.submissions?.[0]?.fileUrl && (
                                            <button
                                                onClick={() => handleViewAttachment(task.submissions![0].fileUrl!, `Submission_Doc`)}
                                                className="text-blue-600 dark:text-blue-400 text-[10px] font-bold flex items-center hover:underline uppercase tracking-wider"
                                            >
                                                <Upload className="w-3.5 h-3.5 mr-1.5" /> View Submitted File
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-2.5 min-w-[180px] shrink-0 w-full md:w-auto">
                                        <button
                                            onClick={() => handleConcludeTask(task)}
                                            className={BUTTON_STYLE + (isAdmin ? " !text-emerald-600 !bg-emerald-500/10 !border-emerald-500/20" : " !text-emerald-600 dark:!text-emerald-400")}
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            Conclude Task
                                        </button>
                                        <button
                                            onClick={() => { setSelectedTask(task); setShowReviewModal(true); }}
                                            className={BUTTON_STYLE + (isAdmin ? " !text-amber-600 !bg-amber-500/10 !border-amber-500/20" : " !text-amber-600 dark:!text-amber-400")}
                                        >
                                            <AlertCircle className="w-4 h-4" />
                                            Request Changes
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                // EMPLOYEE VIEW
                <div className="grid gap-6">
                    {tasks.map((task) => {
                        return (
                            <div key={task.id} className={CARD_STYLE + " hover:scale-[1.01]"}>
                                <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                                            <h3 className="text-xl font-black text-slate-700 uppercase tracking-tight">{task.title}</h3>
                                            <span className={`emp-badge
                                            ${task.status === 'COMPLETED' ? 'emp-badge-success' :
                                                    task.status === 'IN_PROGRESS' ? 'emp-badge-info' :
                                                        task.status === 'SUBMITTED' ? 'emp-badge-warning' :
                                                            'emp-badge-neutral'}`}>
                                                {task.status.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <p className="text-slate-600 text-sm p-4 rounded-xl mb-6 bg-white/40 shadow-sm border border-white/50 leading-relaxed font-bold">
                                            {task.description}
                                        </p>

                                        {task.fileUrl && (
                                            <div className="mb-6">
                                                <button
                                                    onClick={() => handleViewAttachment(task.fileUrl!, `Ref_Doc_${task.title}`)}
                                                    className="inline-flex items-center gap-2 text-cyan-600 dark:text-cyan-400 text-xs font-black uppercase tracking-wider hover:underline"
                                                >
                                                    <FileText className="w-4 h-4" />
                                                    View Reference Document
                                                </button>
                                            </div>
                                        )}

                                        <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                                            <span className="flex items-center">
                                                <Clock className="w-3.5 h-3.5 mr-1.5 text-orange-500" />
                                                Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}
                                            </span>
                                            <span className="flex items-center">
                                                <UserIcon className="w-3.5 h-3.5 mr-1.5 text-cyan-500" />
                                                Assigned by: {(task.assignedBy as any)?.role || 'Manager'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 min-w-[200px]">
                                        {task.status === 'PENDING' && (
                                            <button
                                                onClick={() => handleStatusUpdate(task.id, 'IN_PROGRESS')}
                                                className={BUTTON_STYLE}
                                            >
                                                Accept & Start
                                            </button>
                                        )}
                                        {(task.status === 'IN_PROGRESS' || task.status === 'REOPENED') && (
                                            <>
                                                <button
                                                    onClick={() => { setSelectedTask(task); setShowSubmitModal(true); }}
                                                    className={BUTTON_STYLE}
                                                >
                                                    <Upload className="w-3.5 h-3.5" />
                                                    Submit Work
                                                </button>
                                                <button
                                                    onClick={() => { setSelectedTask(task); setShowDailyReportModal(true); }}
                                                    className="emp-btn-secondary px-6 py-3 uppercase text-xs"
                                                >
                                                    Update Progress
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* MODALS */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4" onClick={(e) => handleBackdropClick(e, () => setShowCreateModal(false))}>
                    <div className={isAdmin 
                        ? "border border-white/45 bg-white/80 dark:bg-[#151515]/80 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-2xl relative animate-in fade-in zoom-in-95 duration-200"
                        : "super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-2xl relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5"
                    }>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Assign New Task</h2>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className={isAdmin
                                    ? "w-8 h-8 flex items-center justify-center rounded-full bg-white/20 border border-white/40 text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                    : "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                }
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <input
                                type="text"
                                placeholder="Task Title"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                className={INPUT_STYLE}
                                required
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <div className="relative">
                                    <select
                                        value={formData.employeeId}
                                        onChange={e => setFormData({ ...formData, employeeId: e.target.value })}
                                        className={INPUT_STYLE}
                                        required
                                    >
                                        <option value="">Select Employee</option>
                                        {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                </div>
                                <input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                                    className={INPUT_STYLE}
                                />
                            </div>
                            <div className="relative">
                                <select
                                    value={formData.priority}
                                    onChange={e => setFormData({ ...formData, priority: e.target.value })}
                                    className={INPUT_STYLE}
                                >
                                    <option value="Normal">Normal Priority</option>
                                    <option value="High">High Priority</option>
                                    <option value="Urgent">Urgent Priority</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            </div>
                            <textarea
                                placeholder="Task Description"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className={INPUT_STYLE + " h-32 resize-none rounded-2xl"}
                            />
                            
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Reference Document (Optional)</label>
                                <input
                                    type="file"
                                    onChange={e => setCreationFile(e.target.files?.[0] || null)}
                                    className={INPUT_STYLE + " text-slate-400"}
                                />
                            </div>

                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                Assign Task
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showSubmitModal && selectedTask && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4" onClick={(e) => handleBackdropClick(e, () => setShowSubmitModal(false))}>
                    <div className="super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 uppercase tracking-tight">Submit Work</h2>
                            <button
                                onClick={() => setShowSubmitModal(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmitTask} className="space-y-6">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Submitting for: <span className="text-cyan-600">{selectedTask.title}</span></p>
                            <textarea
                                placeholder="Describe your submission notes..."
                                value={submissionContent}
                                onChange={e => setSubmissionContent(e.target.value)}
                                className={INPUT_STYLE + " h-32 resize-none rounded-2xl"}
                                required
                            />
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Attachment File (Optional)</label>
                                <input
                                    type="file"
                                    onChange={e => setSubmissionFile(e.target.files?.[0] || null)}
                                    className={INPUT_STYLE + " text-slate-400"}
                                />
                            </div>
                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                Submit Task
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showReviewModal && selectedTask && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4" onClick={(e) => handleBackdropClick(e, () => setShowReviewModal(false))}>
                    <div className={isAdmin
                        ? "border border-white/45 bg-white/80 dark:bg-[#151515]/80 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200"
                        : "super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5"
                    }>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Review Submission</h2>
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className={isAdmin
                                    ? "w-8 h-8 flex items-center justify-center rounded-full bg-white/20 border border-white/40 text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                    : "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                }
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleReviewSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Review Outcome</label>
                                <div className="relative">
                                    <select
                                        value={reviewStatus}
                                        onChange={e => setReviewStatus(e.target.value as any)}
                                        className={INPUT_STYLE}
                                    >
                                        <option value="APPROVED">Verify & Approve</option>
                                        <option value="CHANGES_REQUESTED">Request Changes</option>
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Comments / Instructions</label>
                                <textarea
                                    placeholder="Provide feedback on the submission..."
                                    value={reviewComment}
                                    onChange={e => setReviewComment(e.target.value)}
                                    className={INPUT_STYLE + " h-28 resize-none rounded-2xl"}
                                    required
                                />
                            </div>
                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showDailyReportModal && selectedTask && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4" onClick={(e) => handleBackdropClick(e, () => setShowDailyReportModal(false))}>
                    <div className="super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 uppercase tracking-tight">Daily Progress Report</h2>
                            <button
                                onClick={() => setShowDailyReportModal(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleDailyReportSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Progress Percentage (%)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={dailyReportData.progress}
                                        onChange={e => setDailyReportData({ ...dailyReportData, progress: parseInt(e.target.value) || 0 })}
                                        className={INPUT_STYLE}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Hours Spent Today</label>
                                    <input
                                        type="number"
                                        min="0.5"
                                        max="24"
                                        step="0.5"
                                        value={dailyReportData.hoursSpent}
                                        onChange={e => setDailyReportData({ ...dailyReportData, hoursSpent: parseFloat(e.target.value) || 0 })}
                                        className={INPUT_STYLE}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Work Done Summary</label>
                                <textarea
                                    placeholder="Describe the tasks worked on today..."
                                    value={dailyReportData.description}
                                    onChange={e => setDailyReportData({ ...dailyReportData, description: e.target.value })}
                                    className={INPUT_STYLE + " h-28 resize-none rounded-2xl"}
                                    required
                                />
                            </div>
                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                Submit Daily Report
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showViewStatusModal && selectedTask && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4" onClick={(e) => handleBackdropClick(e, () => setShowViewStatusModal(false))}>
                    <div className={isAdmin
                        ? "border border-white/45 bg-white/80 dark:bg-[#151515]/80 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-xl relative animate-in fade-in zoom-in-95 duration-200"
                        : "super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-xl relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5"
                    }>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Task Progress Log</h2>
                            <button
                                onClick={() => setShowViewStatusModal(false)}
                                className={isAdmin
                                    ? "w-8 h-8 flex items-center justify-center rounded-full bg-white/20 border border-white/40 text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                    : "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                }
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 scrollbar-none">
                            <div className="p-3 bg-white/20 border border-white/30 rounded-xl">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</p>
                                <p className="text-sm font-extrabold text-blue-600 uppercase mt-0.5">{selectedTask.status.replace('_', ' ')}</p>
                            </div>
                            
                            <div className="space-y-3">
                                <h4 className="text-[10.5px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider pl-1">Daily Reports Log</h4>
                                {!selectedTask.dailyReports || selectedTask.dailyReports.length === 0 ? (
                                    <p className="text-xs text-slate-400 font-medium pl-1">No progress updates reported yet.</p>
                                ) : (
                                    selectedTask.dailyReports.map((report: any) => (
                                        <div key={report.id} className="p-3 bg-white/20 border border-white/30 rounded-xl space-y-2">
                                            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                                                <span>Reported on: {new Date(report.createdAt).toLocaleDateString()}</span>
                                                <span className="text-emerald-500 font-extrabold bg-emerald-500/10 px-1.5 py-0.5 rounded">{report.progress}% Complete</span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">{report.description}</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Time spent: {report.hoursSpent} hours</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskPage;
