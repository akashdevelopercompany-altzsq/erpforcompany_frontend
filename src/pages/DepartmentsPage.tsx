import React, { useState, useEffect } from 'react';
import { Building, Plus, Users, FolderKanban, Briefcase, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Role } from '../types';
import CreateDepartmentModal from '../components/CreateDepartmentModal';

interface Department {
    id: string;
    name: string;
    users?: any[];
    projects?: any[];
}

const SA_CARD_STYLE = "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible group transition-all duration-300 hover:translate-y-1 cursor-pointer";
const EMP_CARD_STYLE = "emp-card p-8 relative overflow-visible group transition-all duration-300 hover:translate-y-1 cursor-pointer";

const SA_ICON_BOX_STYLE = "w-16 h-16 rounded-2xl bg-[#EAEFEF] dark:bg-[#151515] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark flex items-center justify-center text-cyan-600 dark:text-cyan-400 mb-6 group-hover:scale-105 transition-transform duration-300 border border-white/40 dark:border-white/5";
const EMP_ICON_BOX_STYLE = "w-16 h-16 rounded-2xl bg-white/50 shadow-sm flex items-center justify-center text-cyan-600 mb-6 group-hover:scale-105 transition-transform duration-300 border border-white/50";

const SA_BUTTON_STYLE = "px-6 py-3 bg-[#E5E5E5] dark:bg-[#151515] text-slate-600 dark:text-slate-300 rounded-xl font-bold shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 transition-all text-xs uppercase tracking-wider flex items-center gap-2 border border-white/20 dark:border-white/5";
const EMP_BUTTON_STYLE = "emp-btn-primary py-3 text-xs uppercase tracking-wider flex items-center gap-2";

const DepartmentsPage: React.FC = () => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const navigate = useNavigate();

    const fetchDepartments = async () => {
        try {
            const [deptRes, userRes] = await Promise.all([
                api.get('/departments'),
                api.get('/profile/me')
            ]);
            setDepartments(deptRes.data);
            setCurrentUser(userRes.data);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const canCreate = currentUser?.role === Role.ADMIN || currentUser?.role === Role.SUPER_ADMIN;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-transparent">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-transparent p-0 pb-32 transition-colors duration-300 font-sans">
            {/* Header */}
            <div className="flex justify-between items-center mb-10 px-1">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tighter drop-shadow-sm uppercase flex items-center gap-4">
                        <Building className="w-10 h-10 text-cyan-600 dark:text-cyan-400 drop-shadow-md" />
                        Departments
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-bold ml-14 text-xs uppercase tracking-widest">
                        Manage organization structure & teams
                    </p>
                </div>
                {canCreate && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className={currentUser?.role === Role.SUPER_ADMIN || currentUser?.role === Role.ADMIN ? SA_BUTTON_STYLE : EMP_BUTTON_STYLE}
                    >
                        <Plus className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        <span className="text-cyan-700 dark:text-cyan-400">Add Department</span>
                    </button>
                )}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {departments.map((dept) => (
                    <div
                        key={dept.id}
                        className={currentUser?.role === Role.SUPER_ADMIN || currentUser?.role === Role.ADMIN ? SA_CARD_STYLE : EMP_CARD_STYLE}
                        onClick={() => navigate('/employees', {
                            state: {
                                departmentId: dept.id,
                                departmentName: dept.name
                            }
                        })}
                    >
                        {/* Icon & Title */}
                        <div className="flex items-start justify-between">
                            <div className={currentUser?.role === Role.SUPER_ADMIN || currentUser?.role === Role.ADMIN ? SA_ICON_BOX_STYLE : EMP_ICON_BOX_STYLE}>
                                <Briefcase className="w-8 h-8" />
                            </div>
                            <div className={currentUser?.role === Role.SUPER_ADMIN || currentUser?.role === Role.ADMIN ? "w-9 h-9 rounded-full bg-[#EAEFEF] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark flex items-center justify-center group-hover:bg-cyan-100 dark:group-hover:bg-cyan-900/30 transition-colors border border-white/20 dark:border-white/5" : "w-9 h-9 rounded-full bg-white/50 flex items-center justify-center group-hover:bg-cyan-100 transition-colors border border-white/50 shadow-sm"}>
                                <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                            </div>
                        </div>

                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2 group-hover:text-cyan-700 dark:group-hover:text-cyan-400 transition-colors uppercase tracking-tight">
                            {dept.name}
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-widest mb-8">
                            Managed by Admin
                        </p>

                        {/* Stats Row */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Employee Count */}
                            <div className="bg-[#EAEFEF] dark:bg-[#151515] rounded-2xl p-4 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/20 dark:border-white/5 flex flex-col items-center justify-center group/stat">
                                <Users className="w-5 h-5 text-slate-400 dark:text-slate-500 mb-2 group-hover/stat:text-cyan-600 dark:group-hover/stat:text-cyan-400 transition-colors" />
                                <span className="text-xl font-black text-slate-700 dark:text-white">{dept.users?.length || 0}</span>
                                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-widest mt-1">Employees</span>
                            </div>

                            {/* Project Count */}
                            <div className="bg-[#EAEFEF] dark:bg-[#151515] rounded-2xl p-4 shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/20 dark:border-white/5 flex flex-col items-center justify-center group/stat">
                                <FolderKanban className="w-5 h-5 text-slate-400 dark:text-slate-500 mb-2 group-hover/stat:text-purple-500 dark:group-hover/stat:text-purple-400 transition-colors" />
                                <span className="text-xl font-black text-slate-700 dark:text-white">{dept.projects?.length || 0}</span>
                                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-widest mt-1">Projects</span>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Empty State / Add New Card Shortcut */}
                {departments.length === 0 && !loading && (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-600">
                        <Building className="w-20 h-20 mb-6 opacity-20" />
                        <p className="font-bold text-sm uppercase tracking-widest">No departments found.</p>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <CreateDepartmentModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        fetchDepartments();
                        setIsModalOpen(false);
                    }}
                />
            )}
        </div>
    );
};

export default DepartmentsPage;
