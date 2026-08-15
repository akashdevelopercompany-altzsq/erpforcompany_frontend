import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { Plus, Folder, Calendar, User as UserIcon, CheckCircle, Clock, AlertTriangle, ChevronRight, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Role } from '../types';

// Neumorphism Styles
const SA_CARD_STYLE = "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300 group";
const EMP_CARD_STYLE = "emp-card p-8 relative overflow-visible group";

const SA_BUTTON_STYLE = "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,7px_7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center";
const EMP_BUTTON_STYLE = "emp-btn-primary py-3 text-xs uppercase tracking-widest";

const SA_INPUT_STYLE = "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark";
const EMP_INPUT_STYLE = "emp-input";

const SA_ICON_BOX_STYLE = "w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#b8b9be,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5";
const EMP_ICON_BOX_STYLE = "w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-white/50 shadow-sm text-cyan-600 border border-white/50";

interface Project {
    id: string;
    title: string;
    description: string;
    status: string;
    deadline: string;
    seniorManagerId: string | null;
    projectManagerId: string | null;
    seniorManager: { firstName: string; lastName: string } | null;
    projectManager: { firstName: string; lastName: string } | null;
}

interface UserSummary {
    id: string;
    email: string;
    role: string;
    employee?: {
        firstName: string;
        lastName: string;
    };
}

const ProjectsPage: React.FC = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [processedProjects, setProcessedProjects] = useState<(Project & { computedStatus: string; cleanDescription: string; startDate?: string })[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');

    // Create Modal
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '', deadline: '', startDate: '' });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // Assign Modal
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignTarget, setAssignTarget] = useState<{ projectId: string, role: 'SENIOR_MANAGER' | 'PROJECT_MANAGER' } | null>(null);
    const [availableUsers, setAvailableUsers] = useState<UserSummary[]>([]);
    const [selectedUserId, setSelectedUserId] = useState('');

    const fetchProjects = async () => {
        try {
            const res = await api.get('/projects');
            setProjects(res.data);
        } catch (error) {
            console.error('Failed to fetch projects', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        // Process projects to determine Ongoing vs Upcoming
        const processed = projects.map(p => {
            let cleanDescription = p.description;
            let startDate = '';
            let computedStatus = p.status;

            const match = p.description.match(/START_DATE:(\d{4}-\d{2}-\d{2})/);
            if (match) {
                startDate = match[1];
                cleanDescription = p.description.replace(match[0], '').trim();

                if (p.status === 'ACTIVE') {
                    if (new Date(startDate) > new Date()) {
                        computedStatus = 'UPCOMING';
                    } else {
                        computedStatus = 'ONGOING';
                    }
                }
            } else {
                if (p.status === 'ACTIVE') computedStatus = 'ONGOING';
            }

            if (p.status === 'TERMINATED') computedStatus = 'TERMINATED';
            if (p.status === 'PENDING_TERMINATION') computedStatus = 'TERMINATING';
            if (p.status === 'COMPLETED') computedStatus = 'COMPLETED';

            return { ...p, cleanDescription, startDate, computedStatus };
        });
        setProcessedProjects(processed);
    }, [projects]);

    const fetchUsersForAssignment = async (role: 'SENIOR_MANAGER' | 'PROJECT_MANAGER') => {
        try {
            const endpoint = role === 'SENIOR_MANAGER' ? '/users/senior-managers' : '/users/project-managers';
            const res = await api.get(endpoint);
            setAvailableUsers(res.data);
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    };

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = new FormData();
            payload.append('title', newProject.title);
            let desc = newProject.description;
            if (newProject.startDate) {
                desc += ` START_DATE:${newProject.startDate}`;
            }
            payload.append('description', desc);
            if (newProject.deadline) {
                payload.append('deadline', newProject.deadline);
            }
            if (selectedFile) {
                payload.append('file', selectedFile);
            }

            await api.post('/projects', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Project created successfully');
            setShowCreateModal(false);
            setNewProject({ title: '', description: '', deadline: '', startDate: '' });
            setSelectedFile(null);
            fetchProjects();
        } catch (error) {
            toast.error('Failed to create project');
        }
    };

    const openAssignModal = (projectId: string, role: 'SENIOR_MANAGER' | 'PROJECT_MANAGER') => {
        setAssignTarget({ projectId, role });
        fetchUsersForAssignment(role);
        setShowAssignModal(true);
        setSelectedUserId('');
    };

    const handleAssign = async () => {
        if (!assignTarget || !selectedUserId) return;
        try {
            const endpoint = assignTarget.role === 'SENIOR_MANAGER'
                ? `/projects/${assignTarget.projectId}/senior-manager`
                : `/projects/${assignTarget.projectId}/project-manager`;

            const payload = assignTarget.role === 'SENIOR_MANAGER'
                ? { seniorManagerId: selectedUserId }
                : { projectManagerId: selectedUserId };

            await api.put(endpoint, payload);
            toast.success('Manager assigned successfully');
            setShowAssignModal(false);
            fetchProjects();
        } catch (error) {
            toast.error('Failed to assign manager');
        }
    };

    const filteredList = processedProjects.filter(p => {
        if (filter === 'ALL') return true;

        if (filter === 'ONGOING') return p.computedStatus === 'ONGOING';
        if (filter === 'UPCOMING') return p.computedStatus === 'UPCOMING';
        if (filter === 'TERMINATED') return p.computedStatus === 'TERMINATED';

        if (filter === 'ACTIVE') return p.status === 'ACTIVE';
        return true;
    });

    const stats = {
        total: processedProjects.length,
        ongoing: processedProjects.filter(p => p.computedStatus === 'ONGOING').length,
        upcoming: processedProjects.filter(p => p.computedStatus === 'UPCOMING').length,
        terminated: processedProjects.filter(p => p.computedStatus === 'TERMINATED').length,
        active: projects.filter(p => p.status === 'ACTIVE').length,
        completed: projects.filter(p => p.status === 'COMPLETED').length,
        terminating: projects.filter(p => p.status === 'PENDING_TERMINATION').length,
    };

    const isAdmin = user?.role === Role.ADMIN;
    const isSuperAdmin = user?.role === Role.SUPER_ADMIN || user?.role === Role.ADMIN;

    const CARD_STYLE = isAdmin
        ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005] group"
        : (user?.role === Role.SUPER_ADMIN ? SA_CARD_STYLE : EMP_CARD_STYLE);

    const BUTTON_STYLE = isAdmin
        ? "px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 shadow-sm transition-all hover:scale-102 flex items-center gap-2 justify-center cursor-pointer shrink-0"
        : (user?.role === Role.SUPER_ADMIN ? SA_BUTTON_STYLE : EMP_BUTTON_STYLE);

    const INPUT_STYLE = isAdmin
        ? "w-full p-3 rounded-full border border-white/40 bg-white/20 focus:bg-white/45 transition-all outline-none font-bold text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400"
        : (user?.role === Role.SUPER_ADMIN ? SA_INPUT_STYLE : EMP_INPUT_STYLE);

    const ICON_BOX_STYLE = isAdmin
        ? "w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-sm shrink-0"
        : (user?.role === Role.SUPER_ADMIN ? SA_ICON_BOX_STYLE : EMP_ICON_BOX_STYLE);

    const tabs = user?.role === Role.SUPER_ADMIN
        ? ['ALL', 'ONGOING', 'UPCOMING', 'TERMINATED']
        : ['ALL', 'ACTIVE', 'TERMINATED'];

    return (
        <div className={isAdmin ? "space-y-6 pb-24 bg-transparent font-sans select-none" : (user?.role === Role.SUPER_ADMIN ? "p-8 pb-20" : "emp-page p-8 pb-20")}>

            {/* HEADER */}
            {isSuperAdmin ? (
                <div className="space-y-6 mb-6">
                    <div className="flex justify-between items-center px-1">
                        <div>
                            <h1 className={isAdmin ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight" : "text-4xl font-black text-slate-700 dark:text-slate-100 tracking-tighter uppercase drop-shadow-sm"}>
                                Projects
                            </h1>
                            <p className={isAdmin ? "text-slate-500 dark:text-slate-400 mt-1 font-semibold text-[10px] tracking-wide" : "text-sm text-slate-500 dark:text-slate-400 font-bold mt-1"}>Manage and track organization projects.</p>
                        </div>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className={BUTTON_STYLE}
                        >
                            <Plus size={14} />
                            <span>New Project</span>
                        </button>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Projects', value: stats.total, icon: Folder, color: 'text-slate-600 dark:text-slate-400' },
                            { label: 'Ongoing', value: stats.ongoing, icon: Clock, color: 'text-emerald-550' },
                            { label: 'Upcoming', value: stats.upcoming, icon: Calendar, color: 'text-blue-550' },
                            { label: 'Terminated', value: stats.terminated, icon: AlertTriangle, color: 'text-red-555' }
                        ].map((stat, i) => (
                            isAdmin ? (
                                <div key={i} className={`${CARD_STYLE} !p-4.5 flex flex-col items-center justify-center text-center`}>
                                    <div className={`p-2.5 mb-3 rounded-xl bg-white/20 border border-white/30 ${stat.color}`}>
                                        <stat.icon size={16} />
                                    </div>
                                    <span className="text-2xl font-black text-slate-800 dark:text-slate-200 mb-1 leading-none">{stat.value}</span>
                                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mt-1">{stat.label}</span>
                                </div>
                            ) : (
                                <div key={i} className={`${CARD_STYLE} !p-6 flex flex-col items-center justify-center text-center transition-all duration-300 hover:-translate-y-1`}>
                                    <div className={`p-4 mb-4 rounded-2xl bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_3px_3px_6px_#b8b9be,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark ${stat.color}`}>
                                        <stat.icon size={24} />
                                    </div>
                                    <span className="text-4xl font-black text-slate-700 dark:text-slate-200 mb-1">{stat.value}</span>
                                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{stat.label}</span>
                                </div>
                            )
                        ))}
                    </div>

                    {/* Tabs / Filters */}
                    <div className={isAdmin
                        ? "flex gap-2.5 p-1.5 bg-white/20 border border-white/30 rounded-full shadow-sm w-fit"
                        : "flex gap-4 p-2 bg-[#E5E5E5] dark:bg-[#0F0F0F] rounded-2xl shadow-[inset_3px_3px_6px_#b8b9be,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark w-fit mx-auto md:mx-0 border border-white/20 dark:border-white/5"
                    }>
                        {tabs.map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={filter === f
                                    ? (isAdmin 
                                        ? "px-5 py-1.5 text-[10px] font-black rounded-full transition-all duration-300 border border-transparent uppercase tracking-wider bg-blue-500 text-white shadow-sm"
                                        : "px-6 py-2 text-[10px] font-bold rounded-xl transition-all duration-300 border border-transparent uppercase tracking-wider bg-[#EAEFEF] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5")
                                    : (isAdmin
                                        ? "px-5 py-1.5 text-[10px] font-bold rounded-full transition-all duration-300 text-slate-600 dark:text-slate-300 hover:bg-white/20 uppercase tracking-wider"
                                        : "text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")
                                }
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                /* EMPLOYEE HEADER */
                <div className="mb-12">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Projects</h1>
                            <p className="text-slate-500 font-bold mt-1">Overview of all ongoing and past projects.</p>
                        </div>
                    </div>
                    {user?.role !== Role.EMPLOYEE && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <div className={`${CARD_STYLE} !p-6 flex items-center justify-between`}>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total</p>
                                    <p className="text-2xl font-black text-slate-700 dark:text-slate-200">{stats.total}</p>
                                </div>
                                <Folder className="w-8 h-8 text-slate-400 opacity-50" />
                            </div>
                            <div className={`${CARD_STYLE} !p-6 flex items-center justify-between`}>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active</p>
                                    <p className="text-2xl font-black text-slate-700 dark:text-slate-200">{stats.active}</p>
                                </div>
                                <CheckCircle className="w-8 h-8 text-green-500 opacity-50" />
                            </div>
                            <div className={`${CARD_STYLE} !p-6 flex items-center justify-between`}>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
                                    <p className="text-2xl font-black text-slate-700 dark:text-slate-200">{stats.completed}</p>
                                </div>
                                <Clock className="w-8 h-8 text-blue-500 opacity-50" />
                            </div>
                            <div className={`${CARD_STYLE} !p-6 flex items-center justify-between`}>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Termination Req</p>
                                    <p className="text-2xl font-black text-slate-700 dark:text-slate-200">{stats.terminating}</p>
                                </div>
                                <AlertTriangle className="w-8 h-8 text-orange-500 opacity-50" />
                            </div>
                        </div>
                    )}
                    <div className="flex gap-2 border-b border-slate-200 pb-1">
                        {['ALL', 'ACTIVE', 'TERMINATED'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 text-xs font-black rounded-t-lg transition-colors uppercase tracking-wider ${filter === f
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                                    }`}
                            >
                                {f.charAt(0) + f.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Projects Grid */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
            ) : filteredList.length === 0 ? (
                <div className={isAdmin
                    ? "text-center py-16 border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] text-slate-400 font-bold"
                    : `text-center py-20 rounded-[30px] ${isSuperAdmin ? 'super-admin-card shadow-[inset_4px_4px_8px_#b8b9be,inset_4px_4px_8px_#ffffff] dark:shadow-neu-pressed-dark' : 'emp-card border border-white/20 dark:border-white/10 shadow-inner'} text-slate-500 dark:text-slate-400`
                }>
                    <Folder size={40} className="mx-auto mb-4 opacity-50" />
                    <p className="font-bold text-xs uppercase tracking-wider">No projects found matching current filter.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredList.map((project) => (
                        <div
                            key={project.id}
                            className={`${CARD_STYLE} flex flex-col hover:scale-[1.005]`}
                        >
                            <Link to={`/projects/${project.id}`} className="flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`${ICON_BOX_STYLE} group-hover:scale-115 transition-all`}>
                                        <Folder size={20} />
                                    </div>
                                    <span className={isAdmin
                                        ? "px-2 py-0.5 rounded-lg text-[9px] font-bold border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400 uppercase tracking-wider shadow-sm shrink-0"
                                        : (isSuperAdmin ? `px-4 py-1.5 text-[10px] font-black rounded-xl whitespace-nowrap tracking-wider uppercase bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_2px_2px_4px_#bebebe,inset_2px_2px_4px_#ffffff] dark:shadow-neu-pressed-dark text-slate-500 dark:text-slate-400` : `emp-badge emp-badge-info`)
                                    }>
                                        {user?.role === Role.SUPER_ADMIN ? project.computedStatus : project.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <h3 className={isAdmin
                                    ? "text-base font-extrabold mb-1.5 transition-colors leading-tight text-slate-800 dark:text-slate-100 group-hover:text-blue-500 uppercase tracking-tight"
                                    : "text-2xl font-black mb-2 transition-colors leading-tight text-slate-700 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 uppercase tracking-tight"
                                }>
                                    {project.title}
                                </h3>

                                {project.computedStatus === 'UPCOMING' && project.startDate && (
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                                        <p className="text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Starts: {new Date(project.startDate).toLocaleDateString()}</p>
                                    </div>
                                )}

                                <p className={isAdmin
                                    ? "text-xs mb-6 leading-relaxed line-clamp-2 text-slate-500 dark:text-slate-400 font-bold"
                                    : "text-sm mb-8 leading-relaxed line-clamp-2 text-slate-500 dark:text-slate-400 font-bold"
                                }>
                                    {project.cleanDescription}
                                </p>

                                <div className="space-y-3 pt-4 border-t mt-auto border-slate-200/50 dark:border-white/5">
                                    <div className="flex items-center justify-between text-xs font-bold">
                                        <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5 uppercase tracking-wide">
                                            <Calendar size={13} /> Due Date
                                        </span>
                                        <span className="text-slate-700 dark:text-slate-200 font-extrabold">
                                            {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No Deadline'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-xs font-bold">
                                        <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5 uppercase tracking-wide">
                                            <UserIcon size={13} /> Manager
                                        </span>
                                        <span className="truncate max-w-[150px] text-slate-700 dark:text-slate-200 font-extrabold">
                                            {project.projectManager
                                                ? `${project.projectManager.firstName} ${project.projectManager.lastName}`
                                                : project.seniorManager
                                                    ? `${project.seniorManager.firstName} ${project.seniorManager.lastName}`
                                                    : 'Unassigned'}
                                        </span>
                                    </div>
                                </div>
                            </Link>

                            {/* Action Button Area */}
                            {(user?.role === Role.SUPER_ADMIN && !project.seniorManagerId) || (user?.role === Role.SENIOR_MANAGER && !project.projectManagerId) ? (
                                <div className="pt-4 mt-4 border-t border-slate-200/50 dark:border-white/5">
                                    {user?.role === Role.SUPER_ADMIN && !project.seniorManagerId && (
                                        <button
                                            onClick={() => openAssignModal(project.id, 'SENIOR_MANAGER')}
                                            className={`${BUTTON_STYLE} w-full`}
                                        >
                                            <UserIcon size={14} />
                                            Assign Senior Manager
                                        </button>
                                    )}
                                    {user?.role === Role.SENIOR_MANAGER && !project.projectManagerId && project.seniorManagerId === user.id && (
                                        <button
                                            onClick={() => openAssignModal(project.id, 'PROJECT_MANAGER')}
                                            className={`${BUTTON_STYLE} w-full`}
                                        >
                                            Assign Project Manager
                                        </button>
                                    )}
                                </div>
                            ) : null}
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className={isAdmin
                        ? "border border-white/45 bg-white/80 dark:bg-[#151515]/80 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200"
                        : "super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5"
                    }>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Create New Project</h2>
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
                        <form onSubmit={handleCreateProject} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Project Title</label>
                                <input
                                    type="text"
                                    required
                                    className={INPUT_STYLE}
                                    placeholder="e.g. Website Redesign"
                                    value={newProject.title}
                                    onChange={e => setNewProject({ ...newProject, title: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Start Date</label>
                                    <input
                                        type="date"
                                        required
                                        className={INPUT_STYLE}
                                        value={newProject.startDate}
                                        onChange={e => setNewProject({ ...newProject, startDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Deadline Date</label>
                                    <input
                                        type="date"
                                        required
                                        className={INPUT_STYLE}
                                        value={newProject.deadline}
                                        onChange={e => setNewProject({ ...newProject, deadline: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Project Description</label>
                                <textarea
                                    required
                                    className={INPUT_STYLE + " h-28 resize-none rounded-2xl"}
                                    placeholder="Provide detailed description..."
                                    value={newProject.description}
                                    onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Attachment Reference (Optional)</label>
                                <input
                                    type="file"
                                    className={INPUT_STYLE + " text-slate-400 text-xs"}
                                    onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                                />
                            </div>
                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                Create Project
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Assign Manager Modal */}
            {showAssignModal && assignTarget && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className={isAdmin
                        ? "border border-white/45 bg-white/80 dark:bg-[#151515]/80 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200"
                        : "super-admin-card p-8 rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5"
                    }>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-tight">
                                Assign {assignTarget.role === 'SENIOR_MANAGER' ? 'Senior Manager' : 'Project Manager'}
                            </h2>
                            <button
                                onClick={() => setShowAssignModal(false)}
                                className={isAdmin
                                    ? "w-8 h-8 flex items-center justify-center rounded-full bg-white/20 border border-white/40 text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                    : "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                }
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div className="relative">
                                <select
                                    value={selectedUserId}
                                    onChange={e => setSelectedUserId(e.target.value)}
                                    className={INPUT_STYLE}
                                >
                                    <option value="">Select Manager</option>
                                    {availableUsers.map(u => (
                                        <option key={u.id} value={u.id}>
                                            {u.employee ? `${u.employee.firstName} ${u.employee.lastName}` : u.email}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                onClick={handleAssign}
                                className={BUTTON_STYLE + " w-full mt-2"}
                                disabled={!selectedUserId}
                            >
                                Assign Manager
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectsPage;
