
import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import api from '../../api/axios';

interface CreateTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    user: any;
}

const CreateTeamModal: React.FC<CreateTeamModalProps> = ({ isOpen, onClose, onSuccess, user }) => {
    const [name, setName] = useState('');
    const [selectedProject, setSelectedProject] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState(user.departmentId || '');
    const [projects, setProjects] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(false);

    const isSuperAdmin = user.role === 'SUPER_ADMIN';

    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            setLoadingData(true);
            try {
                if (isSuperAdmin) {
                    const deptsRes = await api.get('/departments');
                    setDepartments(deptsRes.data);
                }

                // Fetch projects based on department (or all if super admin and no dept selected yet)
                const projectsRes = await api.get('/projects', {
                    params: selectedDepartment ? { departmentId: selectedDepartment } : {}
                });
                setProjects(projectsRes.data);

            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setLoadingData(false);
            }
        };

        fetchData();
    }, [isOpen, selectedDepartment, isSuperAdmin]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !selectedProject) return;

        setLoading(true);
        try {
            await api.post('/teams', {
                name,
                projectId: selectedProject,
                departmentId: selectedDepartment
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to create team', error);
            alert('Failed to create team');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-[#151515] rounded-2xl shadow-xl w-full max-w-md animate-in fade-in zoom-in-95 border border-white/20 dark:border-white/5 dark:shadow-neu-dark">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/5">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">Create New Team</h2>
                    <button onClick={onClose} className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleCreate} className="p-6 space-y-4">
                    {loadingData ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-neon-blue" />
                        </div>
                    ) : (
                        <>
                            {isSuperAdmin && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Department</label>
                                    <select
                                        value={selectedDepartment}
                                        onChange={(e) => setSelectedDepartment(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0a0a] text-gray-900 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-neon-blue/20 focus:border-neon-blue outline-none transition-all dark:shadow-neu-pressed-dark"
                                        required
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map((dept) => (
                                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Project</label>
                                <select
                                    value={selectedProject}
                                    onChange={(e) => setSelectedProject(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0a0a] text-gray-900 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-neon-blue/20 focus:border-neon-blue outline-none transition-all dark:shadow-neu-pressed-dark"
                                    required
                                    disabled={!isSuperAdmin && !selectedDepartment}
                                >
                                    <option value="">Select Project</option>
                                    {projects.map((proj) => (
                                        <option key={proj.id} value={proj.id}>{proj.name}</option>
                                    ))}
                                </select>
                                {projects.length === 0 && (
                                    <p className="text-xs text-orange-500 mt-1">
                                        No projects found. Please create a project first (Contact Admin/CEO).
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Team Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Frontend Team, Alpha Squad"
                                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0a0a] text-gray-900 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-neon-blue/20 focus:border-neon-blue outline-none transition-all dark:placeholder:text-slate-600 dark:shadow-neu-pressed-dark"
                                    required
                                    autoFocus
                                />
                            </div>
                        </>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 text-gray-600 dark:text-slate-400 bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || loadingData || !selectedProject}
                            className="flex-1 px-4 py-2 bg-neon-blue text-white rounded-xl font-medium hover:bg-neon-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 shadow-lg shadow-neon-blue/20"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Team'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTeamModal;
