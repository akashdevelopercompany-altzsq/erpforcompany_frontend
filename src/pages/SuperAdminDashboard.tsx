import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import SuperAdminOverview from '../components/SuperAdminOverview';
import {
    Search, Bell, Settings,
    LayoutDashboard, Calendar, Briefcase, BarChart2, FileText,
    Users, UserCheck, MessageSquare, HelpCircle, AlertTriangle,
    Folder, CheckCircle, Building, User as UserIcon, ContactRound, BookOpen, Utensils, Bus, IndianRupee, Scale, Megaphone
} from 'lucide-react';

import api from '../api/axios'; // Import API
import toast from 'react-hot-toast';
import { X, Upload, ChevronDown } from 'lucide-react';

/* ===============================
   TIMETASK STYLE CONSTANTS
================================ */
// Modern 3D/Glass Style - Silver & Cyan Theme
// Modern Metallic 3D Neumorphism Theme
export const CARD_STYLE = "super-admin-card rounded-[30px] border border-white/40 dark:border-white/5 p-8 relative overflow-visible group transition-all duration-300";
export const ICON_BOX = "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#BFC9D1] shadow-[0px_5px_10px_#c8ced8,0px_-5px_10px_#ffffff60] text-cyan-600 border border-white/50 group-hover:shadow-[inset_0px_3px_6px_#c8ced8,inset_0px_-3px_6px_#ffffff60] group-hover:scale-95 duration-200";

const SuperAdminDashboard = ({ user: propUser, dashboardData }: any) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState<any>(propUser || null);
    const [departmentCount, setDepartmentCount] = useState<number>(0); // State for department count
    const [projectCount, setProjectCount] = useState<number>(0);
    const [leaveCount, setLeaveCount] = useState<number>(0);

    // Task & Employee State
    const [tasks, setTasks] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);
    const [todayTasks, setTodayTasks] = useState<any[]>([]);

    // Assign Task Modal State
    const [showAssignTaskModal, setShowAssignTaskModal] = useState(false);
    const [newTaskData, setNewTaskData] = useState({
        title: '',
        description: '',
        dueDate: '',
        employeeId: '',
        priority: 'Normal'
    });
    const [creationFile, setCreationFile] = useState<File | null>(null);

    // Meeting State
    const [meetings, setMeetings] = useState<any[]>([]);
    const [projects, setProjects] = useState<any[]>([]); // Added Projects State
    const [showMeetingModal, setShowMeetingModal] = useState(false);
    const [newMeetingData, setNewMeetingData] = useState({
        title: '',
        description: '',
        scheduledAt: '',
        time: '',
        duration: 30,
        type: 'DISCUSSION',
        participantIds: [] as string[]
    });

    useEffect(() => {
        if (!user) {
            const userStr = localStorage.getItem('user');
            if (userStr) setUser(JSON.parse(userStr));
        }

        // Fetch Data
        const fetchData = async () => {
            // Departments
            try {
                const deptRes = await api.get('/departments');
                if (Array.isArray(deptRes.data) && deptRes.data.length > 0) {
                    setDepartmentCount(deptRes.data.length);
                } else {
                    setDepartmentCount(12); // Demo Data
                }
            } catch (error) {
                console.error("Failed to fetch departments:", error);
                setDepartmentCount(12); // Demo Data
            }

            // Projects
            try {
                const projRes = await api.get('/projects');
                if (Array.isArray(projRes.data) && projRes.data.length > 0) {
                    setProjectCount(projRes.data.length);
                    setProjects(projRes.data);
                } else {
                    // Demo Projects
                    const demoProjects = [
                        { id: '1', title: 'AI Automation', status: 'IN_PROGRESS', reports: Array(10).fill({ status: 'APPROVED', employee: { user: { department: { name: 'IT' } } } }) },
                        { id: '2', title: 'Website Redesign', status: 'PENDING', reports: Array(5).fill({ status: 'PENDING', employee: { user: { department: { name: 'Design' } } } }) },
                        { id: '3', title: 'Mobile App Revamp', status: 'IN_PROGRESS', reports: Array(8).fill({ status: 'APPROVED', employee: { user: { department: { name: 'Mobile' } } } }) },
                        { id: '4', title: 'Cloud Migration', status: 'DONE', reports: [] },
                        { id: '5', title: 'Marketing Campaign', status: 'PENDING', reports: [] },
                    ];
                    setProjectCount(24); // Demo Count
                    setProjects(demoProjects);
                }
            } catch (error) {
                console.error("Failed to fetch projects:", error);
                setProjectCount(24);
                setProjects([
                    { id: '1', title: 'AI Automation', status: 'IN_PROGRESS', reports: Array(10).fill({ status: 'APPROVED', employee: { user: { department: { name: 'IT' } } } }) },
                    { id: '2', title: 'Website Redesign', status: 'PENDING', reports: Array(5).fill({ status: 'PENDING', employee: { user: { department: { name: 'Design' } } } }) },
                    { id: '3', title: 'Mobile App Revamp', status: 'IN_PROGRESS', reports: Array(8).fill({ status: 'APPROVED', employee: { user: { department: { name: 'Mobile' } } } }) }
                ]);
            }

            // Leaves
            try {
                const leaveRes = await api.get('/leaves');
                if (Array.isArray(leaveRes.data) && leaveRes.data.length > 0) {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const todayTime = today.getTime();

                    const activeLeavesCount = leaveRes.data.filter((leave: any) => {
                        if (leave.status === 'REJECTED') return false;
                        const start = new Date(leave.startDate);
                        const end = new Date(leave.endDate);
                        start.setHours(0, 0, 0, 0);
                        end.setHours(0, 0, 0, 0);
                        return todayTime >= start.getTime() && todayTime <= end.getTime();
                    }).length;

                    setLeaveCount(activeLeavesCount);
                } else {
                    setLeaveCount(8); // Demo Data
                }
            } catch (error) {
                console.error("Failed to fetch leaves:", error);
                setLeaveCount(8); // Demo Data
            }

            // Tasks
            try {
                const tasksRes = await api.get('/tasks');
                if (Array.isArray(tasksRes.data) && tasksRes.data.length > 0) {
                    setTasks(tasksRes.data);

                    // Filter "Today's Tasks" logic...
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const todayTime = today.getTime();

                    const filtered = tasksRes.data.filter((t: any) => {
                        const created = new Date(t.createdAt);
                        created.setHours(0, 0, 0, 0);
                        if (created.getTime() === todayTime) return true;
                        if (t.dueDate) {
                            const due = new Date(t.dueDate);
                            due.setHours(0, 0, 0, 0);
                            if (due.getTime() === todayTime) return true;
                        }
                        return false;
                    });

                    if (filtered.length > 0) {
                        setTodayTasks(filtered);
                    } else {
                        // Demo Tasks if none found for today
                        setTodayTasks([
                            { id: 't1', title: 'Review PR #102', priority: 'URGENT', status: 'PENDING', employee: { firstName: 'Alice', lastName: 'Johnson' } },
                            { id: 't2', title: 'Update Documentation', priority: 'HIGH', status: 'IN_PROGRESS', employee: { firstName: 'Bob', lastName: 'Smith' } },
                            { id: 't3', title: 'Client Meeting Prep', priority: 'NORMAL', status: 'PENDING', employee: { firstName: 'Charlie', lastName: 'Davis' } },
                            { id: 't4', title: 'Fix Login Bug', priority: 'URGENT', status: 'IN_PROGRESS', employee: { firstName: 'David', lastName: 'Wilson' } },
                        ]);
                    }

                } else {
                    // Demo Tasks
                    setTodayTasks([
                        { id: 't1', title: 'Review PR #102', priority: 'URGENT', status: 'PENDING', employee: { firstName: 'Alice', lastName: 'Johnson' } },
                        { id: 't2', title: 'Update Documentation', priority: 'HIGH', status: 'IN_PROGRESS', employee: { firstName: 'Bob', lastName: 'Smith' } },
                        { id: 't3', title: 'Client Meeting Prep', priority: 'NORMAL', status: 'PENDING', employee: { firstName: 'Charlie', lastName: 'Davis' } },
                        { id: 't4', title: 'Fix Login Bug', priority: 'URGENT', status: 'IN_PROGRESS', employee: { firstName: 'David', lastName: 'Wilson' } },
                    ]);
                }
            } catch (error) {
                console.error("Failed to fetch tasks:", error);
                setTodayTasks([
                    { id: 't1', title: 'Review PR #102', priority: 'URGENT', status: 'PENDING', employee: { firstName: 'Alice', lastName: 'Johnson' } },
                    { id: 't2', title: 'Update Documentation', priority: 'HIGH', status: 'IN_PROGRESS', employee: { firstName: 'Bob', lastName: 'Smith' } },
                ]);
            }

            // Employees
            try {
                const empRes = await api.get('/employees');
                if (Array.isArray(empRes.data)) {
                    setEmployees(empRes.data);
                }
            } catch (error) {
                console.error("Failed to fetch employees:", error);
            }

            // Meetings
            try {
                const today = new Date();
                const meetingRes = await api.get(`/meetings?date=${today.toISOString()}`);
                if (Array.isArray(meetingRes.data) && meetingRes.data.length > 0) {
                    setMeetings(meetingRes.data);
                } else {
                    // Demo Meetings
                    setMeetings([
                        { id: 'm1', title: 'Daily Standup', scheduledAt: new Date().setHours(10, 0), attendees: [{ employee: { firstName: 'Alice' } }, { employee: { firstName: 'Bob' } }] },
                        { id: 'm2', title: 'Product Review', scheduledAt: new Date().setHours(14, 30), attendees: [{ employee: { firstName: 'Charlie' } }, { employee: { firstName: 'David' } }, { employee: { firstName: 'Eve' } }, { employee: { firstName: 'Frank' } }] },
                        { id: 'm3', title: 'Client Call', scheduledAt: new Date().setHours(16, 0), attendees: [{ employee: { firstName: 'Grace' } }] },
                    ]);
                }
            } catch (error) {
                console.error("Failed to fetch meetings:", error);
                setMeetings([
                    { id: 'm1', title: 'Daily Standup', scheduledAt: new Date().setHours(10, 0), attendees: [{ employee: { firstName: 'Alice' } }, { employee: { firstName: 'Bob' } }] },
                    { id: 'm2', title: 'Product Review', scheduledAt: new Date().setHours(14, 30), attendees: [{ employee: { firstName: 'Charlie' } }, { employee: { firstName: 'David' } }, { employee: { firstName: 'Eve' } }, { employee: { firstName: 'Frank' } }] },
                ]);
            }
        };

        fetchData();
    }, [user]);

    if (!user)
        return (
            <div className="h-screen flex items-center justify-center text-slate-400 bg-[#F2F4F7]">
                Loading...
            </div>
        );



    return (
        <div className="w-full h-full">
            {/* OVERVIEW CONTENT */}
            <SuperAdminOverview
                user={user}
                dashboardData={dashboardData}
                departmentCount={departmentCount}
                projectCount={projectCount}
                leaveCount={leaveCount}
                todayTasks={todayTasks}
                onAssignTaskClient={() => setShowAssignTaskModal(true)}
                meetings={meetings}
                onNewMeeting={() => setShowMeetingModal(true)}
                projects={projects}
            />


            {/* ================= ASSIGN TASK MODAL ================= */}
            {showAssignTaskModal && (
                <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-[60] p-4 font-sans" onClick={(e) => {
                    if (e.target === e.currentTarget) setShowAssignTaskModal(false);
                }}>
                    <div className="super-admin-card w-full max-w-lg rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-black text-slate-600 dark:text-white tracking-tight">ASSIGN NEW TASK</h2>
                            <button onClick={() => setShowAssignTaskModal(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 transition-all">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                                const payload = new FormData();
                                payload.append('title', newTaskData.title);
                                if (newTaskData.description) payload.append('description', newTaskData.description);
                                if (newTaskData.dueDate) payload.append('dueDate', newTaskData.dueDate);
                                payload.append('employeeId', newTaskData.employeeId);
                                payload.append('priority', newTaskData.priority.toUpperCase());
                                if (creationFile) payload.append('file', creationFile);

                                await api.post('/tasks', payload, {
                                    headers: { 'Content-Type': 'multipart/form-data' }
                                });
                                toast.success('Task assigned successfully');
                                setShowAssignTaskModal(false);
                                setNewTaskData({ title: '', description: '', dueDate: '', employeeId: '', priority: 'Normal' });
                                setCreationFile(null);

                                // Refresh Tasks
                                const refreshRes = await api.get('/tasks');
                                if (Array.isArray(refreshRes.data)) {
                                    setTasks(refreshRes.data);
                                    // Filter "Today's Tasks" logic
                                    const today = new Date();
                                    today.setHours(0, 0, 0, 0);
                                    const todayTime = today.getTime();
                                    const filtered = refreshRes.data.filter((t: any) => {
                                        const created = new Date(t.createdAt);
                                        created.setHours(0, 0, 0, 0);
                                        if (created.getTime() === todayTime) return true;
                                        if (t.dueDate) {
                                            const due = new Date(t.dueDate);
                                            due.setHours(0, 0, 0, 0);
                                            if (due.getTime() === todayTime) return true;
                                        }
                                        return false;
                                    });
                                    setTodayTasks(filtered);
                                }

                            } catch (error) {
                                console.error("Failed to assign task", error);
                                toast.error('Failed to assign task');
                            }
                        }} className="space-y-6">

                            {/* Title & Priority */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="md:col-span-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Task Title <span className="text-red-400">*</span></label>
                                    <input
                                        type="text"
                                        required
                                        value={newTaskData.title}
                                        onChange={(e) => setNewTaskData({ ...newTaskData, title: e.target.value })}
                                        className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all"
                                        placeholder="Enter task title"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Priority</label>
                                    <div className="relative">
                                        <select
                                            value={newTaskData.priority}
                                            onChange={(e) => setNewTaskData({ ...newTaskData, priority: e.target.value })}
                                            className="w-full bg-[#E5E5E5] dark:bg-[#252525] py-3 px-4 rounded-2xl shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark outline-none border border-white/40 dark:border-white/5 text-slate-600 dark:text-slate-200 font-bold text-sm Appearance-none cursor-pointer hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all"
                                        >
                                            <option value="Normal">Normal</option>
                                            <option value="High">High</option>
                                            <option value="Urgent">Urgent</option>
                                        </select>
                                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            {/* Assignee & Date */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Assign To</label>
                                    <div className="relative">
                                        <select
                                            required
                                            value={newTaskData.employeeId}
                                            onChange={(e) => setNewTaskData({ ...newTaskData, employeeId: e.target.value })}
                                            className="w-full bg-[#E5E5E5] dark:bg-[#252525] py-3 px-4 rounded-2xl shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark outline-none border border-white/40 dark:border-white/5 text-slate-600 dark:text-slate-200 font-bold text-sm Appearance-none cursor-pointer hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark transition-all"
                                        >
                                            <option value="">Select Employee</option>
                                            {employees.map(emp => (
                                                <option key={emp.id} value={emp.id}>
                                                    {emp.firstName} {emp.lastName}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Due Date</label>
                                    <input
                                        type="date"
                                        value={newTaskData.dueDate}
                                        onChange={(e) => setNewTaskData({ ...newTaskData, dueDate: e.target.value })}
                                        className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm uppercase transition-all"
                                    />
                                </div>
                            </div>

                            {/* Desc & File */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Description</label>
                                    <textarea
                                        rows={4}
                                        value={newTaskData.description}
                                        onChange={(e) => setNewTaskData({ ...newTaskData, description: e.target.value })}
                                        className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-medium text-sm placeholder:text-slate-400 transition-all resize-none h-32"
                                        placeholder="Detailed description..."
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Attachments</label>
                                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-[20px] h-32 flex flex-col items-center justify-center text-center bg-[#E5E5E5] dark:bg-[#0a0a0a] hover:bg-[#E5E5E5]/80 dark:hover:bg-[#0a0a0a]/80 shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark transition-all cursor-pointer group relative">
                                        <Upload className="w-6 h-6 text-slate-400 group-hover:text-cyan-600 transition-colors mb-2" />
                                        <span className="text-[10px] font-black text-slate-400 group-hover:text-slate-600 uppercase tracking-wide">
                                            {creationFile ? creationFile.name : 'Click to upload files'}
                                        </span>
                                        <input
                                            type="file"
                                            onChange={(e) => setCreationFile(e.target.files?.[0] || null)}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    type="submit"
                                    className="px-8 py-3.5 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:text-cyan-500 active:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all text-xs uppercase tracking-widest"
                                >
                                    Assign Task
                                </button>
                            </div>
                        </form>
                    </div >
                </div >
            )}

            {/* ================= CREATE MEETING MODAL ================= */}
            {
                showMeetingModal && (
                    <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-[60] p-4 font-sans" onClick={(e) => {
                        if (e.target === e.currentTarget) setShowMeetingModal(false);
                    }}>
                        <div className="super-admin-card w-full max-w-lg rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-600 dark:text-white tracking-tight">SCHEDULE MEETING</h2>
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mt-1">Invite team members</p>
                                </div>
                                <button onClick={() => setShowMeetingModal(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 transition-all">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                try {
                                    let finalDate = new Date();
                                    if (newMeetingData.scheduledAt && newMeetingData.time) {
                                        const d = new Date(newMeetingData.scheduledAt);
                                        const [h, m] = newMeetingData.time.split(':');
                                        d.setHours(Number(h), Number(m));
                                        finalDate = d;
                                    }

                                    const payload = {
                                        title: newMeetingData.title,
                                        description: newMeetingData.description,
                                        scheduledAt: finalDate.toISOString(),
                                        duration: Number(newMeetingData.duration),
                                        type: newMeetingData.type,
                                        participantIds: newMeetingData.participantIds
                                    };

                                    await api.post('/meetings', payload);
                                    toast.success('Meeting scheduled & invites sent!');
                                    setShowMeetingModal(false);
                                    setNewMeetingData({ title: '', description: '', scheduledAt: '', time: '', duration: 30, type: 'DISCUSSION', participantIds: [] });

                                    // Refresh Meetings
                                    const today = new Date();
                                    const mRes = await api.get(`/meetings?date=${today.toISOString()}`);
                                    if (Array.isArray(mRes.data)) setMeetings(mRes.data);

                                } catch (error) {
                                    console.error("Failed to schedule meeting", error);
                                    toast.error('Failed to schedule meeting');
                                }
                            }} className="space-y-5">

                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={newMeetingData.title}
                                        onChange={(e) => setNewMeetingData({ ...newMeetingData, title: e.target.value })}
                                        className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all"
                                        placeholder="Meeting Subject"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Date</label>
                                        <input
                                            type="date"
                                            required
                                            value={newMeetingData.scheduledAt}
                                            onChange={(e) => setNewMeetingData({ ...newMeetingData, scheduledAt: e.target.value })}
                                            className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Time</label>
                                        <input
                                            type="time"
                                            required
                                            value={newMeetingData.time}
                                            onChange={(e) => setNewMeetingData({ ...newMeetingData, time: e.target.value })}
                                            className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Duration (min)</label>
                                        <input
                                            type="number"
                                            value={newMeetingData.duration}
                                            onChange={(e) => setNewMeetingData({ ...newMeetingData, duration: Number(e.target.value) })}
                                            className="w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">Participants</label>
                                        <div className="w-full h-32 rounded-2xl bg-[#E5E5E5] dark:bg-[#0a0a0a] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark p-3 overflow-y-auto custom-scrollbar">
                                            {employees.length > 0 ? (
                                                employees.map(emp => (
                                                    <label key={emp.id} className="flex items-center gap-3 p-2 hover:bg-black/5 rounded-xl cursor-pointer transition-colors group">
                                                        <div className="relative flex items-center">
                                                            <input
                                                                type="checkbox"
                                                                value={emp.id}
                                                                checked={newMeetingData.participantIds.includes(emp.id)}
                                                                onChange={(e) => {
                                                                    const isChecked = e.target.checked;
                                                                    setNewMeetingData(prev => {
                                                                        const currentIds = prev.participantIds || [];
                                                                        if (isChecked) {
                                                                            return { ...prev, participantIds: [...currentIds, emp.id] };
                                                                        } else {
                                                                            return { ...prev, participantIds: currentIds.filter(id => id !== emp.id) };
                                                                        }
                                                                    });
                                                                }}
                                                                className="peer w-4 h-4 border-2 border-slate-400 rounded-md checked:bg-cyan-600 checked:border-cyan-600 transition-colors appearance-none cursor-pointer"
                                                            />
                                                            <CheckCircle className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100 left-[2px] top-[2px]" />
                                                        </div>
                                                        <div className="flex flex-col select-none">
                                                            <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300 leading-none group-hover:text-cyan-600 transition-colors">{emp.firstName} {emp.lastName}</span>
                                                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wide mt-0.5">{emp.jobTitle || emp.user?.role || 'Employee'}</span>
                                                        </div>
                                                    </label>
                                                ))
                                            ) : (
                                                <div className="text-center text-xs text-slate-400 py-4 font-bold">No employees found</div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-3.5 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:text-cyan-500 active:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all text-xs uppercase tracking-widest mt-4"
                                >
                                    Send Invites
                                </button>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default SuperAdminDashboard;
