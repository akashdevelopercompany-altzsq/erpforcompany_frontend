import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { FileText, Users, AlertTriangle, CheckCircle, XCircle, Upload } from 'lucide-react';
import ProjectTerminationModal from '../components/projects/ProjectTerminationModal';

const ProjectDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [project, setProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showTerminationModal, setShowTerminationModal] = useState(false);

    // Report Upload State
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportData, setReportData] = useState({ title: '', content: '', fileUrl: '' });

    useEffect(() => {
        fetchProjectDetails();
    }, [id]);

    const fetchProjectDetails = async () => {
        try {
            const response = await api.get(`/projects/${id}`);
            setProject(response.data);
        } catch (error) {
            toast.error('Failed to load project details');
            navigate('/projects');
        } finally {
            setLoading(false);
        }
    };

    const handleUploadReport = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/projects/${id}/reports`, reportData);
            toast.success('Report submitted');
            setShowReportModal(false);
            fetchProjectDetails();
        } catch (error) {
            toast.error('Failed to upload report');
        }
    };

    const handleVerifyReport = async (reportId: string, status: string) => {
        try {
            await api.patch(`/projects/reports/${reportId}/verify`, { status });
            toast.success('Report verification status updated');
            fetchProjectDetails();
        } catch (error) {
            toast.error('Failed to update verification');
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!project) return <div className="p-8 text-center">Project not found</div>;

    const canTerminate = user?.role === 'DEPARTMENT_MANAGER' || user?.role === 'PROJECT_MANAGER' || user?.role === 'SENIOR_MANAGER' || user?.role === 'SUPER_ADMIN' || user?.role === 'HR';
    const role = user?.role;

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold">{project.title}</h1>
                        <span className={`px-2 py-1 text-xs rounded-full ${project.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                            project.status === 'TERMINATED' ? 'bg-red-100 text-red-700' :
                                'bg-orange-100 text-orange-700'
                            }`}>
                            {project.status.replace('_', ' ')}
                        </span>
                    </div>
                    <p className="text-gray-600">{project.description}</p>
                </div>

                {canTerminate && project.status !== 'TERMINATED' && (
                    <button
                        onClick={() => setShowTerminationModal(true)}
                        className="flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors"
                    >
                        <AlertTriangle size={18} />
                        Termination
                    </button>
                )}
            </div>

            {/* Reports Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <FileText className="text-blue-600" />
                        Project Reports
                    </h2>
                    {role === 'EMPLOYEE' && (
                        <button
                            onClick={() => setShowReportModal(true)}
                            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-2"
                        >
                            <Upload size={16} /> Upload Report
                        </button>
                    )}
                </div>

                <div className="space-y-4">
                    {project.reports?.map((report: any) => (
                        <div key={report.id} className="border p-4 rounded-lg flex justify-between items-center">
                            <div>
                                <h4 className="font-semibold">{report.title}</h4>
                                <p className="text-sm text-gray-500">By {report.employee?.user?.firstName || 'Unknown'} - {new Date(report.createdAt).toLocaleDateString()}</p>
                                <a href={report.fileUrl} target="_blank" rel="noreferrer" className="text-blue-500 text-sm hover:underline">View File</a>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">Status</p>
                                    <p className={`text-sm font-medium ${report.status === 'APPROVED' ? 'text-green-600' :
                                        report.status === 'REJECTED' ? 'text-red-600' :
                                            'text-orange-500'
                                        }`}>{report.status}</p>
                                </div>

                                {/* Verification Actions */}
                                {role === 'DEPARTMENT_MANAGER' && report.status === 'PENDING' && (
                                    <div className="flex gap-2">
                                        <button onClick={() => handleVerifyReport(report.id, 'VERIFIED_L1')} className="p-1 bg-green-100 text-green-600 rounded"><CheckCircle size={18} /></button>
                                        <button onClick={() => handleVerifyReport(report.id, 'REJECTED')} className="p-1 bg-red-100 text-red-600 rounded"><XCircle size={18} /></button>
                                    </div>
                                )}
                                {role === 'PROJECT_MANAGER' && report.status === 'VERIFIED_L1' && (
                                    <div className="flex gap-2">
                                        <button onClick={() => handleVerifyReport(report.id, 'VERIFIED_L2')} className="p-1 bg-green-100 text-green-600 rounded"><CheckCircle size={18} /></button>
                                        <button onClick={() => handleVerifyReport(report.id, 'REJECTED')} className="p-1 bg-red-100 text-red-600 rounded"><XCircle size={18} /></button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {(!project.reports || project.reports.length === 0) && (
                        <p className="text-gray-500 text-center py-4">No reports uploaded yet.</p>
                    )}
                </div>
            </div>

            {showReportModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-bold mb-4">Upload Project Report</h3>
                        <form onSubmit={handleUploadReport}>
                            <div className="space-y-4">
                                <input
                                    placeholder="Report Title"
                                    className="w-full border p-2 rounded"
                                    required
                                    value={reportData.title}
                                    onChange={e => setReportData({ ...reportData, title: e.target.value })}
                                />
                                <textarea
                                    placeholder="Content/Description"
                                    className="w-full border p-2 rounded"
                                    value={reportData.content}
                                    onChange={e => setReportData({ ...reportData, content: e.target.value })}
                                />
                                <input
                                    placeholder="File URL (Proof)"
                                    className="w-full border p-2 rounded"
                                    required
                                    value={reportData.fileUrl}
                                    onChange={e => setReportData({ ...reportData, fileUrl: e.target.value })}
                                />
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowReportModal(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Upload</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showTerminationModal && (
                <ProjectTerminationModal
                    projectId={id!}
                    existingRequest={project.terminationRequest}
                    onClose={() => { setShowTerminationModal(false); fetchProjectDetails(); }}
                    onAction={() => fetchProjectDetails()}
                />
            )}
        </div>
    );
};

export default ProjectDetailsPage;
