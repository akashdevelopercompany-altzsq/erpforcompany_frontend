import React, { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { CheckCircle, Circle, AlertTriangle, FileText, Upload } from 'lucide-react';

interface TerminationRequest {
    status: string;
    teamLeadApproved: boolean;
    pmApproved: boolean;
    seniorPmApproved: boolean;
    hrApproved: boolean;
    ceoApproved: boolean;
    descriptionReport?: string;
    proofUrl?: string;
    discussionReport?: string;
}

interface Props {
    projectId: string;
    existingRequest?: TerminationRequest;
    onClose: () => void;
    onAction: () => void;
}

const ProjectTerminationModal: React.FC<Props> = ({ projectId, existingRequest, onClose, onAction }) => {
    const { user } = useAuth();
    const [reason, setReason] = useState('');
    const [reports, setReports] = useState({ description: '', proof: '', discussion: '', isOnline: true });

    // Determine active step
    // 1. Approvals
    // 2. Report Upload (needs to be done by Admins before CEO)
    // 3. CEO verify
    // 4. Final

    const handleAction = async (action: string) => {
        try {
            await api.post(`/projects/${projectId}/termination`, { action, data: reason ? { reason } : undefined });
            toast.success('Action recorded');
            onAction();
        } catch (error) {
            toast.error('Failed to process action');
        }
    };

    const handleUploadReports = async () => {
        try {
            await api.post(`/projects/${projectId}/termination`, {
                action: 'UPLOAD_REPORTS', // Service checks "if data.descriptionReport"
                data: {
                    descriptionReport: reports.description,
                    proofUrl: reports.proof,
                    discussionReport: reports.discussion,
                    isOnline: reports.isOnline
                }
            });
            toast.success('Termination reports uploaded');
            onAction();
        } catch (error) {
            toast.error('Failed to upload reports');
        }
    };

    const StatusIcon = ({ pending, approved }: { pending: boolean; approved: boolean }) => {
        if (approved) return <CheckCircle className="text-green-500" size={20} />;
        if (pending) return <div className="text-orange-500 font-bold text-sm">...</div>;
        return <Circle className="text-gray-300" size={20} />;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-red-600 flex items-center gap-2">
                        <AlertTriangle /> Project Termination Protocol
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">Close</button>
                </div>

                {!existingRequest && (
                    <div className="mb-6">
                        <p className="mb-2 text-gray-700">Initiate termination process. This will require multi-level approval.</p>
                        <textarea
                            className="w-full border p-2 rounded"
                            placeholder="Reason for termination..."
                            value={reason} onChange={e => setReason(e.target.value)}
                        />
                        <button
                            onClick={() => handleAction('INITIATE')}
                            className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            Initiate Termination
                        </button>
                    </div>
                )}

                {existingRequest && (
                    <div className="space-y-6">
                        {/* Step 1: Admin Approvals */}
                        <div className="border p-4 rounded-lg bg-gray-50">
                            <h3 className="font-semibold mb-3">Level 1: Administrative Approvals</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                                    <span>Team Lead</span>
                                    {existingRequest.teamLeadApproved ? <StatusIcon pending={false} approved={true} /> : (
                                        user?.role === 'DEPARTMENT_MANAGER' ?
                                            <button onClick={() => handleAction('APPROVE')} className="text-blue-600 text-sm">Approve</button> :
                                            <StatusIcon pending={true} approved={false} />
                                    )}
                                </div>
                                <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                                    <span>Project Manager</span>
                                    {existingRequest.pmApproved ? <StatusIcon pending={false} approved={true} /> : (
                                        user?.role === 'PROJECT_MANAGER' ?
                                            <button onClick={() => handleAction('APPROVE')} className="text-blue-600 text-sm">Approve</button> :
                                            <StatusIcon pending={true} approved={false} />
                                    )}
                                </div>
                                <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                                    <span>Senior Manager</span>
                                    {existingRequest.seniorPmApproved ? <StatusIcon pending={false} approved={true} /> : (
                                        user?.role === 'SENIOR_MANAGER' ?
                                            <button onClick={() => handleAction('APPROVE')} className="text-blue-600 text-sm">Approve</button> :
                                            <StatusIcon pending={true} approved={false} />
                                    )}
                                </div>
                                <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                                    <span>HR</span>
                                    {existingRequest.hrApproved ? <StatusIcon pending={false} approved={true} /> : (
                                        user?.role === 'HR' ?
                                            <button onClick={() => handleAction('APPROVE')} className="text-blue-600 text-sm">Approve</button> :
                                            <StatusIcon pending={true} approved={false} />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Termination Reports */}
                        <div className="border p-4 rounded-lg bg-gray-50">
                            <h3 className="font-semibold mb-3">Level 2: Termination Documentation</h3>
                            {existingRequest.descriptionReport ? (
                                <div className="bg-white p-3 rounded text-sm text-green-700 flex items-center gap-2">
                                    <CheckCircle size={16} /> Documentation Uploaded
                                    <a href={existingRequest.proofUrl} target="_blank" className="underline ml-2">View Proof</a>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-sm text-gray-500">Admins must upload discussion reports and proof.</p>
                                    <input placeholder="Termination Description Report" className="w-full border p-2 rounded text-sm" value={reports.description} onChange={e => setReports({ ...reports, description: e.target.value })} />
                                    <input placeholder="Discussion Report" className="w-full border p-2 rounded text-sm" value={reports.discussion} onChange={e => setReports({ ...reports, discussion: e.target.value })} />
                                    <input placeholder="Proof URL" className="w-full border p-2 rounded text-sm" value={reports.proof} onChange={e => setReports({ ...reports, proof: e.target.value })} />
                                    <div className="flex items-center gap-2">
                                        <label className="text-sm">Meeting Type:</label>
                                        <select className="border p-1 rounded text-sm" value={reports.isOnline ? 'online' : 'offline'} onChange={e => setReports({ ...reports, isOnline: e.target.value === 'online' })}>
                                            <option value="online">Online</option>
                                            <option value="offline">Offline</option>
                                        </select>
                                    </div>
                                    <button onClick={handleUploadReports} className="bg-blue-600 text-white px-3 py-1 rounded text-sm">Upload Reports</button>
                                </div>
                            )}
                        </div>

                        {/* Step 3: CEO Verification */}
                        <div className="border p-4 rounded-lg bg-gray-50">
                            <h3 className="font-semibold mb-3">Level 3: CEO Acceptance</h3>
                            {existingRequest.ceoApproved ? (
                                <div className="text-green-600 flex items-center gap-2"><CheckCircle size={16} /> Verified by CEO</div>
                            ) : (
                                <div>
                                    <p className="text-sm text-gray-600 mb-2">Requires verification of all reports and discussions.</p>
                                    {existingRequest.descriptionReport && user?.role === 'SUPER_ADMIN' ? (
                                        <button onClick={() => handleAction('CEO_VERIFY')} className="bg-purple-600 text-white px-4 py-2 rounded text-sm">Verify & Accept Reports</button>
                                    ) : (
                                        <p className="text-xs text-gray-400">Waiting for reports or CEO access...</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Final Step */}
                        {existingRequest.ceoApproved && user?.role === 'SUPER_ADMIN' && (
                            <div className="border-t pt-4">
                                <p className="text-sm font-bold text-gray-800 mb-2">Final Discussion Complete?</p>
                                <button onClick={() => handleAction('FINAL_APPROVE')} className="w-full bg-red-600 text-white py-2 rounded font-bold hover:bg-red-700">
                                    Approve Final Termination
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectTerminationModal;
