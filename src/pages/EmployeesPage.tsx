import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Briefcase, Search, Filter, Building } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Role } from '../types';
import CreateEmployeeModal from '../components/CreateEmployeeModal';
import DocumentManagementModal from '../components/DocumentManagementModal';
import CreateAdminModal from '../components/CreateAdminModal';

interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    jobTitle: string;
    user: {
        email: string;
        role: Role;
        id: string;
        department?: { name: string };
        profileImage?: string;
    };
}

interface EmployeesPageProps {
    onlyAdmins?: boolean;
}

const EmployeesPage: React.FC<EmployeesPageProps> = ({ onlyAdmins = false }) => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
    const [selectedEmployeeForDocs, setSelectedEmployeeForDocs] = useState<Employee | null>(null);
    const [userRole, setUserRole] = useState<Role>(Role.EMPLOYEE);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState<'name' | 'role' | 'department' | 'jobTitle'>('department');
    const [filterRole, setFilterRole] = useState<string>('all');
    const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
    const [filterTitle, setFilterTitle] = useState<string>('all');
    const navigate = useNavigate();

    const fetchEmployees = async () => {
        try {
            const [empRes, userRes] = await Promise.all([
                api.get('/employees'),
                api.get('/profile/me')
            ]);
            setEmployees(empRes.data);
            setUserRole(userRes.data.role);
            setCurrentUser(userRes.data);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
            try {
                await api.delete(`/employees/${id}`);
                setEmployees(employees.filter(e => e.id !== id));
            } catch (error) {
                console.error('Failed to delete employee', error);
                toast.error('Failed to delete employee: ' + ((error as any)?.response?.data?.message || 'Unknown error'));
            }
        }
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingEmployee(null);
        setIsModalOpen(true);
    };

    const location = useLocation();
    const departmentFilterName = location.state?.departmentName;

    useEffect(() => {
        if (departmentFilterName) {
            setSelectedDepartment(departmentFilterName);
        }
    }, [departmentFilterName]);

    const filteredEmployees = employees.filter(emp => {
        const matchesSearch =
            emp.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesPageRole = onlyAdmins
            ? (emp.user?.role === Role.ADMIN || emp.user?.role === Role.SUPER_ADMIN)
            : true;

        const matchesFilterRole = filterRole === 'all'
            ? true
            : emp.user?.role === filterRole;

        const matchesDepartment = selectedDepartment === 'all'
            ? true
            : emp.user?.department?.name === selectedDepartment;

        const matchesTitle = filterTitle === 'all'
            ? true
            : emp.jobTitle === filterTitle;

        return matchesSearch && matchesPageRole && matchesFilterRole && matchesDepartment && matchesTitle;
    }).sort((a, b) => {
        const rolePriority = (role?: Role) => {
            if (role === Role.SUPER_ADMIN) return 3;
            if (role === Role.ADMIN) return 2;
            return 1;
        };

        if (sortBy === 'department') {
            const deptA = a.user?.department?.name || 'Z';
            const deptB = b.user?.department?.name || 'Z';
            if (deptA !== deptB) return deptA.localeCompare(deptB);

            const priA = rolePriority(a.user?.role);
            const priB = rolePriority(b.user?.role);
            if (priA !== priB) return priB - priA;

            return a.firstName.localeCompare(b.firstName);
        }

        if (sortBy === 'role') {
            const priA = rolePriority(a.user?.role);
            const priB = rolePriority(b.user?.role);
            if (priA !== priB) return priB - priA;
            return a.firstName.localeCompare(b.firstName);
        }

        if (sortBy === 'jobTitle') {
            const titleA = a.jobTitle || 'Z';
            const titleB = b.jobTitle || 'Z';
            return titleA.localeCompare(titleB);
        }

        return a.firstName.localeCompare(b.firstName);
    });

    // Style Mappings
    const isAdmin = userRole === Role.ADMIN;

    const styles = {
        container: isAdmin 
            ? "space-y-6 pb-24 bg-transparent font-sans select-none"
            : "space-y-8 pb-32 bg-transparent transition-colors duration-300 font-sans",
        headerTitle: isAdmin
            ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2"
            : "text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tighter uppercase flex items-center gap-4 drop-shadow-sm",
        headerIcon: isAdmin
            ? "w-7 h-7 text-blue-500 shrink-0"
            : "w-10 h-10 text-cyan-600 dark:text-cyan-400 drop-shadow-md",
        headerDesc: isAdmin
            ? "text-slate-500 dark:text-slate-400 mt-1 font-semibold text-[10px] tracking-wide"
            : "text-slate-500 dark:text-slate-400 mt-2 ml-14 font-bold text-xs uppercase tracking-widest",
        button: isAdmin
            ? "flex items-center px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 shadow-sm transition-all hover:scale-102 active:scale-98 cursor-pointer"
            : "flex items-center px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5 transition-all duration-300 border border-white/20 dark:border-white/5",
        searchContainer: isAdmin
            ? "p-3 rounded-[24px] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] flex gap-3 items-center"
            : "bg-[#E5E5E5] dark:bg-[#151515] p-4 rounded-2xl shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 flex gap-4 items-center",
        searchInput: isAdmin
            ? "w-full pl-10 pr-4 py-2 rounded-full border border-white/40 bg-white/20 focus:bg-white/45 transition-all outline-none font-bold text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400"
            : "w-full pl-12 pr-4 py-3.5 rounded-xl border-none bg-[#EAEFEF] dark:bg-[#0F0F0F] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark transition-all outline-none font-bold text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600",
        filterButtonActive: isAdmin
            ? "px-5 py-2 flex items-center gap-1.5 rounded-full transition-all text-[10px] font-black uppercase tracking-wider border border-blue-500/20 bg-blue-500/10 text-blue-600 shadow-sm"
            : "px-8 py-3.5 flex items-center gap-2 rounded-xl transition-all text-xs font-bold uppercase tracking-wider border border-white/20 dark:border-white/5 bg-[#EAEFEF] dark:bg-[#0F0F0F] text-cyan-600 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark",
        filterButtonInactive: isAdmin
            ? "px-5 py-2 flex items-center gap-1.5 rounded-full transition-all text-[10px] font-black uppercase tracking-wider border border-white/30 bg-white/20 hover:bg-white/40 text-slate-700 shadow-sm"
            : "px-8 py-3.5 flex items-center gap-2 rounded-xl transition-all text-xs font-bold uppercase tracking-wider border border-white/20 dark:border-white/5 bg-[#E5E5E5] dark:bg-[#1f1f1f] text-slate-600 dark:text-slate-400 shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5",
        filterPanel: isAdmin
            ? "p-4 rounded-[24px] border border-white/45 bg-white/[0.18] backdrop-blur-[40px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2 duration-300"
            : "bg-[#E5E5E5] dark:bg-[#151515] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/40 dark:border-white/5 grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-2 duration-300",
        selectInput: isAdmin
            ? "w-full p-2 rounded-full border border-white/40 bg-white/20 outline-none text-[10px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            : "w-full p-3 rounded-xl border-none bg-[#E5E5E5] dark:bg-[#0a0a0a] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark focus:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:focus:shadow-neu-pressed-dark outline-none text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer appearance-none uppercase tracking-wide",
        card: isAdmin
            ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] hover:scale-[1.01] hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(80,120,255,0.08)] transition-all duration-300 group cursor-pointer p-6"
            : "super-admin-card rounded-[30px] p-8 shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 hover:translate-y-0.5 transition-all duration-300 group cursor-pointer",
        avatar: isAdmin
            ? "w-14 h-14 rounded-2xl bg-white/20 border border-white/40 flex items-center justify-center text-slate-800 dark:text-white font-extrabold text-base shadow-sm overflow-hidden"
            : "w-16 h-16 rounded-2xl bg-[#EAEFEF] dark:bg-[#151515] flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-black text-xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/40 dark:border-white/5 overflow-hidden ring-4 ring-transparent group-hover:ring-cyan-50/50 dark:group-hover:ring-cyan-900/20 transition-all",
        contactField: isAdmin
            ? "flex items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 bg-white/20 border border-white/30 p-2.5 rounded-xl shadow-sm"
            : "flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300 bg-[#EAEFEF] dark:bg-[#252525] p-3 rounded-xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/20 dark:border-white/5",
        cardBtn: isAdmin
            ? "px-3.5 py-1.5 text-[9.5px] font-bold text-slate-600 dark:text-slate-300 bg-white/20 hover:bg-white/40 border border-white/45 rounded-lg hover:translate-y-[-0.5px] transition-all shadow-sm uppercase tracking-wider"
            : "px-4 py-2 text-[10px] font-black text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 bg-[#E5E5E5] dark:bg-[#181818] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-[1px] rounded-lg transition-all border border-white/50 dark:border-white/5 uppercase tracking-wider",
        cardBtnDelete: isAdmin
            ? "px-3.5 py-1.5 text-[9.5px] font-bold text-rose-600 bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 rounded-lg hover:translate-y-[-0.5px] transition-all shadow-sm uppercase tracking-wider"
            : "px-4 py-2 text-[10px] font-black text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 bg-[#E5E5E5] dark:bg-[#181818] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-[1px] rounded-lg transition-all border border-white/50 dark:border-white/5 uppercase tracking-wider",
        cardBtnPrimary: isAdmin
            ? "px-3.5 py-1.5 text-[9.5px] font-bold text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 rounded-lg hover:translate-y-[-0.5px] transition-all shadow-sm uppercase tracking-wider"
            : "px-4 py-2 text-[10px] font-black text-cyan-600 dark:text-cyan-500 hover:text-cyan-700 dark:hover:text-cyan-300 bg-[#E5E5E5] dark:bg-[#181818] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-[1px] rounded-lg transition-all border border-white/50 dark:border-white/5 uppercase tracking-wider"
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-transparent">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header Section */}
            <div className="flex justify-between items-center px-1">
                <div>
                    <h1 className={styles.headerTitle}>
                        <User className={styles.headerIcon} />
                        {onlyAdmins ? 'Admins' : 'Employees'}
                    </h1>
                    <p className={styles.headerDesc}>Manage and view all {onlyAdmins ? 'admin' : 'employee'} details</p>
                </div>
                <div className="flex gap-4">
                    {userRole === Role.SUPER_ADMIN && (
                        <button onClick={() => setIsAdminModalOpen(true)} className={styles.button}>
                            <Building className="w-4 h-4 mr-2" />
                            Add Admin
                        </button>
                    )}
                    {(userRole === Role.ADMIN || userRole === Role.SUPER_ADMIN) && (
                        <button onClick={handleCreate} className={styles.button}>
                            <User className="w-4 h-4 mr-2" />
                            Add Employee
                        </button>
                    )}
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col gap-6">
                <div className={styles.searchContainer}>
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className={styles.searchInput}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={showFilters ? styles.filterButtonActive : styles.filterButtonInactive}
                    >
                        <Filter className="w-4 h-4" />
                        Filters
                    </button>
                </div>

                {/* Expanded Filters */}
                {showFilters && (
                    <div className={styles.filterPanel}>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Sort By</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className={styles.selectInput}
                            >
                                <option value="department">Department</option>
                                <option value="name">Alphabetical</option>
                                <option value="role">Role</option>
                                <option value="jobTitle">Job Title</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Filter by Role</label>
                            <select
                                value={filterRole}
                                onChange={(e) => setFilterRole(e.target.value)}
                                className={styles.selectInput}
                            >
                                <option value="all">All Roles</option>
                                <option value={Role.SUPER_ADMIN}>Super Admin</option>
                                <option value={Role.ADMIN}>Admin</option>
                                <option value={Role.EMPLOYEE}>Employee</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Filter by Department</label>
                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className={styles.selectInput}
                            >
                                <option value="all">All Departments</option>
                                {Array.from(new Set(employees.map(e => e.user?.department?.name).filter(Boolean))).map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Filter by Position</label>
                            <select
                                value={filterTitle}
                                onChange={(e) => setFilterTitle(e.target.value)}
                                className={styles.selectInput}
                            >
                                <option value="all">All Positions</option>
                                {Array.from(new Set(employees.map(e => e.jobTitle).filter(Boolean))).map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
            </div>

            {/* Grid display */}
            <div className="flex flex-col gap-6">
                {Object.entries(filteredEmployees.reduce((acc, emp) => {
                    const dept = emp.user?.department?.name || 'Unassigned';
                    if (!acc[dept]) acc[dept] = [];
                    acc[dept].push(emp);
                    return acc;
                }, {} as Record<string, Employee[]>))
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([deptName, deptEmployees]) => (
                        <div key={deptName}>
                            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight mb-4 flex items-center gap-2 pl-1">
                                <span className="w-1 h-5 rounded-full bg-blue-500 shadow-sm"></span>
                                {deptName}
                                <span className="ml-2 px-2 py-0.5 rounded-lg bg-white/20 border border-white/30 text-[9px] text-slate-600 dark:text-slate-400 font-bold shadow-sm">
                                    {deptEmployees.length}
                                </span>
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {deptEmployees.sort((a, b) => {
                                    const rolePriority = (role?: Role) => {
                                        if (role === Role.SUPER_ADMIN) return 3;
                                        if (role === Role.ADMIN) return 2;
                                        return 1;
                                    };
                                    const priA = rolePriority(a.user?.role);
                                    const priB = rolePriority(b.user?.role);
                                    if (priA !== priB) return priB - priA;
                                    return a.firstName.localeCompare(b.firstName);
                                }).map((emp) => (
                                    <div
                                        key={emp.id}
                                        onClick={() => userRole === Role.SUPER_ADMIN ? navigate(`/employee-details/${emp.user.id}`) : navigate(`/profile/${emp.user.id}`)}
                                        className={styles.card}
                                    >
                                        <div className="flex items-start justify-between mb-6">
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className={styles.avatar}>
                                                    {emp.user?.profileImage ? (
                                                        <img src={emp.user.profileImage.startsWith('http') ? emp.user.profileImage : `${api.defaults.baseURL}${emp.user.profileImage.startsWith('/') ? emp.user.profileImage.slice(1) : emp.user.profileImage}`} alt={emp.firstName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="translate-y-[-0.5px]">{emp.firstName?.[0]}{emp.lastName?.[0]}</span>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight truncate leading-none">
                                                        {emp.firstName} {emp.lastName}
                                                    </h3>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5 leading-none">{emp.jobTitle || 'No Title'}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black tracking-widest uppercase border shrink-0 ${emp.user?.role === 'ADMIN' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800 shadow-purple-500/10' :
                                                emp.user?.role === 'SUPER_ADMIN' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800 shadow-indigo-500/10' :
                                                    'bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                                                }`}>
                                                {emp.user?.role || 'EMPLOYEE'}
                                            </span>
                                        </div>

                                        <div className="space-y-2 mb-6">
                                            <div className={styles.contactField}>
                                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                <span className="truncate">{emp.user?.email}</span>
                                            </div>
                                            <div className={styles.contactField}>
                                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                <span className="truncate">{emp.phone || 'N/A'}</span>
                                            </div>
                                            <div className={styles.contactField}>
                                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                                <span className="truncate">{emp.address || 'N/A'}</span>
                                            </div>
                                            <div className={styles.contactField}>
                                                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                                <span className="truncate">{emp.user?.department?.name || 'No Department'}</span>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-slate-200/50 dark:border-white/5 flex justify-end gap-2 shrink-0">
                                            {(userRole === Role.ADMIN || userRole === Role.SUPER_ADMIN) && (
                                                <>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleEdit(emp); }}
                                                        className={styles.cardBtn}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleDelete(emp.id); }}
                                                        className={styles.cardBtnDelete}
                                                    >
                                                        Delete
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedEmployeeForDocs(emp);
                                                            setIsDocsModalOpen(true);
                                                        }}
                                                        className={styles.cardBtn}
                                                    >
                                                        Docs
                                                    </button>
                                                </>
                                            )}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    userRole === Role.SUPER_ADMIN ? navigate(`/employee-details/${emp.user.id}`) : navigate(`/profile/${emp.user.id}`);
                                                }}
                                                className={styles.cardBtnPrimary}
                                            >
                                                {userRole === Role.SUPER_ADMIN ? 'Details' : 'Profile'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
            </div>

            {filteredEmployees.length === 0 && (
                <div className={isAdmin ? "text-center py-16 border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)]" : "text-center py-20 super-admin-card rounded-[30px] border border-white/40 dark:border-white/5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)]"}>
                    <p className="text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-widest">No employees found matching your search.</p>
                </div>
            )}
            {isModalOpen && (
                <CreateEmployeeModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        fetchEmployees();
                        setIsModalOpen(false);
                    }}
                    userRole={userRole}
                    userDepartmentId={currentUser?.departmentId}
                    initialData={editingEmployee}
                />
            )}
            {isAdminModalOpen && (
                <CreateAdminModal
                    onClose={() => setIsAdminModalOpen(false)}
                    onSuccess={() => {
                        fetchEmployees();
                        setIsAdminModalOpen(false);
                    }}
                />
            )}
            {isDocsModalOpen && selectedEmployeeForDocs && (
                <DocumentManagementModal
                    employeeId={selectedEmployeeForDocs.id}
                    employeeName={`${selectedEmployeeForDocs.firstName} ${selectedEmployeeForDocs.lastName}`}
                    onClose={() => setIsDocsModalOpen(false)}
                />
            )}
        </div>
    );
};

export default EmployeesPage;
