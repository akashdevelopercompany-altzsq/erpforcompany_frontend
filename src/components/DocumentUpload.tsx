import React, { useState } from 'react';
import { Upload, File, X } from 'lucide-react';
import api from '../api/axios';

interface DocumentUploadProps {
    userId: string;
    onUploadSuccess: () => void;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({ userId, onUploadSuccess }) => {
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [type, setType] = useState('OTHER');
    const [uploading, setUploading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file || !title) {
            alert('Please select a file and enter a title');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('type', type);
        formData.append('employeeId', userId); // Assuming userId is employeeId or handled by backend

        setUploading(true);
        try {
            await api.post('/profile/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setFile(null);
            setTitle('');
            setType('OTHER');
            onUploadSuccess();
        } catch (error) {
            console.error('Upload failed', error);
            alert('Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Upload Document</h3>

            <div className="space-y-4 mb-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Document Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        placeholder="e.g. Payslip Jan 2024"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    >
                        <option value="PAYSLIP">Payslip</option>
                        <option value="INSURANCE">Insurance</option>
                        <option value="AGREEMENT">Agreement</option>
                        <option value="PF">PF</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {!file ? (
                    <>
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="mt-4 flex text-sm text-gray-600 justify-center">
                            <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                                <span>Upload a file</span>
                                <input type="file" className="sr-only" onChange={handleFileChange} />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG up to 10MB</p>
                    </>
                ) : (
                    <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <div className="flex items-center">
                            <File className="h-5 w-5 text-blue-500 mr-2" />
                            <span className="text-sm text-gray-700 truncate max-w-xs">{file.name}</span>
                        </div>
                        <button onClick={() => setFile(null)} className="text-gray-400 hover:text-red-500">
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                )}
            </div>

            <button
                onClick={handleUpload}
                disabled={uploading || !file || !title}
                className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
        </div>
    );
};

export default DocumentUpload;
