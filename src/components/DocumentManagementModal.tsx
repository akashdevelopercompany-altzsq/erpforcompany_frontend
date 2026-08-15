import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, Download, Trash2, File } from 'lucide-react';
import api from '../api/axios';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface Document {
    id: string;
    title: string;
    type: string;
    fileUrl: string;
    createdAt: string;
    uploadedBy: {
        email: string;
        role: string;
    };
}

interface DocumentManagementModalProps {
    employeeId: string;
    employeeName: string;
    onClose: () => void;
}

const DocumentManagementModal: React.FC<DocumentManagementModalProps> = ({ employeeId, employeeName, onClose }) => {
    const theme = useThemeStyles();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    // Upload Form State
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [type, setType] = useState('OTHER');

    const fetchDocuments = async () => {
        try {
            const response = await api.get(`/documents/employee/${employeeId}`);
            setDocuments(response.data);
        } catch (error) {
            console.error('Failed to fetch documents', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [employeeId]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !title) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('type', type);
        formData.append('employeeId', employeeId);

        setUploading(true);
        try {
            await api.post('/profile/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            // Reset form and refresh list
            setFile(null);
            setTitle('');
            setType('OTHER');
            fetchDocuments();
        } catch (error) {
            console.error('Upload failed', error);
            alert('Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    const inputClasses = `w-full px-4 py-3 rounded-[16px] outline-none transition-all font-medium ${theme.input} placeholder:text-slate-500`;
    const labelClasses = `text-xs font-bold uppercase tracking-wider ml-1 mb-1 block ${theme.inputLabel}`;

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300 ${theme.overlay}`}>
            <div className={`${theme.modalContainer} w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300 relative`}>
                <div className="absolute top-[-20%] left-[-10%] w-[120%] h-[120%] bg-gradient-to-br from-blue-100/40 via-transparent to-cyan-100/40 pointer-events-none rounded-[32px] mix-blend-overlay z-0"></div>

                {/* Header */}
                <div className={`flex justify-between items-center p-6 border-b relative z-10 ${theme.modalHeader}`}>
                    <div>
                        <h2 className={`text-xl font-bold flex items-center gap-2 ${theme.textTitle}`}>
                            <span className="p-2.5 rounded-[12px] bg-gradient-to-br from-white/40 to-white/10 text-blue-500 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.6)] border border-white/40">
                                <FileText className="w-5 h-5" />
                            </span>
                            Manage Documents
                        </h2>
                        <p className={`text-sm mt-1 ml-11 ${theme.textSubtitle}`}>For {employeeName}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className={`p-2 rounded-full transition-all flex items-center justify-center ${theme.closeButton}`}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-transparent relative z-10 custom-scrollbar">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Upload Section */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[24px] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] border border-white/45">
                                <h3 className={`font-bold mb-6 flex items-center gap-2 ${theme.textTitle}`}>
                                    <Upload className="w-4 h-4 text-blue-500" />
                                    Upload New Document
                                </h3>
                                <form onSubmit={handleUpload} className="space-y-4">
                                    <div>
                                        <label className={labelClasses}>Title</label>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className={inputClasses}
                                            placeholder="e.g. Payslip Oct 2023"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Type</label>
                                        <select
                                            value={type}
                                            onChange={(e) => setType(e.target.value)}
                                            className={`${inputClasses} cursor-pointerAppearance-none`}
                                        >
                                            <option value="PAYSLIP">Payslip</option>
                                            <option value="INSURANCE">Insurance</option>
                                            <option value="AGREEMENT">Agreement</option>
                                            <option value="PF">PF Document</option>
                                            <option value="EDUCATIONAL">Educational</option>
                                            <option value="PERSONAL">Personal</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClasses}>File</label>
                                        <div className="mt-2 group">
                                            <label className="block w-full cursor-pointer">
                                                <input type="file" onChange={handleFileChange} className="hidden" required />
                                                <div className="border border-dashed border-slate-300 dark:border-white/20 bg-white/20 backdrop-blur-sm rounded-[24px] p-6 hover:border-blue-400 hover:shadow-[inset_0_2px_8px_rgba(255,255,255,0.6),0_8px_20px_rgba(59,130,246,0.1)] hover:bg-white/40 transition-all text-center group-hover:-translate-y-1 relative overflow-hidden">
                                                    <File className="mx-auto h-8 w-8 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide block mt-2">
                                                        {file ? 'Change File' : 'Select File'}
                                                    </span>
                                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">PDF, PNG, JPG up to 10MB</p>
                                                    {file && (
                                                        <div className="mt-2 px-3 py-1 bg-blue-100/50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs rounded-lg truncate border border-blue-200/50">
                                                            {file.name}
                                                        </div>
                                                    )}
                                                </div>
                                            </label>
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={uploading || !file}
                                        className={`w-full py-3 text-sm font-bold rounded-[14px] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider ${theme.primaryButton}`}
                                    >
                                        {uploading ? 'Uploading...' : 'Upload Document'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Documents List */}
                        <div className="lg:col-span-2">
                            <h3 className={`font-bold mb-6 flex items-center gap-2 ${theme.textTitle}`}>
                                <FileText className="w-4 h-4 text-blue-500" />
                                Existing Documents
                            </h3>

                            {loading ? (
                                <div className="flex justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            ) : documents.length === 0 ? (
                                <div className="text-center py-12 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md rounded-[24px] border border-dashed border-slate-300 dark:border-white/20 shadow-[inset_0_2px_8px_rgba(255,255,255,0.4)]">
                                    <FileText className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
                                    <p className={`font-medium ${theme.textSubtitle}`}>No documents uploaded yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {documents.map((doc) => (
                                        <div key={doc.id} className="flex items-center justify-between p-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-[20px] shadow-[inset_0_2px_6px_rgba(255,255,255,0.6)] border border-white/45 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,0,0,0.05),inset_0_2px_8px_rgba(255,255,255,0.8)] transition-all group">
                                            <div className="flex items-center gap-4">
                                                <div className={`p-3 rounded-[14px] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] bg-white/50 dark:bg-slate-900/50 ${doc.type === 'PAYSLIP' ? 'text-green-500' :
                                                    doc.type === 'INSURANCE' ? 'text-purple-500' :
                                                        'text-blue-500'
                                                    }`}>
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className={`font-bold ${theme.textTitle}`}>{doc.title}</h4>
                                                    <div className={`flex items-center gap-3 text-xs mt-1 font-medium ${theme.textSubtitle}`}>
                                                        <span className="px-2 py-0.5 rounded-[6px] bg-white/40 dark:bg-slate-900/40 border border-white/30">{doc.type}</span>
                                                        <span>•</span>
                                                        <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                                                        <span>•</span>
                                                        <span>By {doc.uploadedBy.role}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                    <a
                                                        href={`http://localhost:5000${doc.fileUrl}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={`p-3 rounded-[12px] flex items-center justify-center ${theme.closeButton}`}
                                                        title="Download"
                                                    >
                                                    <Download className="w-4 h-4" />
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentManagementModal;
