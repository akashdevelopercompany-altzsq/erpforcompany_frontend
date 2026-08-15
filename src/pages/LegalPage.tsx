import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Scale, FileText, Send, AlertCircle, Shield, FileCheck, Download, ChevronRight, ShieldCheck, CheckCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

import { Role } from '../types';

const LegalPage = () => {
    const { user } = useAuth();
    const isSuperAdmin = user?.role === Role.SUPER_ADMIN;

    const CARD_STYLE = isSuperAdmin
        ? "bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[0_10px_30px_rgba(0,0,0,0.15)] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300 hover:shadow-[inset_0_4px_10px_rgba(0,0,0,0.1)] dark:hover:shadow-neu-pressed-dark"
        : "emp-card p-8 relative overflow-visible";

    const BUTTON_STYLE = isSuperAdmin
        ? "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center"
        : "emp-btn-primary px-6 py-3.5 text-xs uppercase tracking-widest whitespace-nowrap";

    const INPUT_STYLE = isSuperAdmin
        ? "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark"
        : "emp-input";

    const ICON_BOX_STYLE = isSuperAdmin
        ? "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5"
        : "w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50 shadow-sm text-cyan-600 border border-white/50";
    const [showTicketModal, setShowTicketModal] = useState(false);
    const [ticketForm, setTicketForm] = useState({ subject: '', description: '' });

    // Mock Documents if none exist in profile (for demonstration)
    const mockDocuments = [
        { title: 'Employment Agreement 2024', type: 'Contract', date: '2024-01-15' },
        { title: 'Employee NDA & IP Agreement', type: 'Legal', date: '2024-01-15' },
        { title: 'Code of Conduct Sign-off', type: 'Compliance', date: '2024-01-20' },
        { title: 'Offer Letter', type: 'Contract', date: '2023-12-10' },
    ];

    const terms = [
        {
            title: 'Terms of Service',
            desc: 'General terms governing your employment and use of company resources.'
        },
        {
            title: 'Privacy Policy',
            desc: 'How we collect, use, and protect your personal and professional data.'
        },
        {
            title: 'Intellectual Property',
            desc: 'Ownership rights of code, designs, and content created during employment.'
        },
        {
            title: 'Anti-Harassment Policy',
            desc: 'Zero-tolerance policy aimed at maintaining a safe workplace.'
        }
    ];

    // Reading Timer State
    const [selectedPolicy, setSelectedPolicy] = useState<any>(null);
    const [timer, setTimer] = useState(300); // 5 minutes = 300 seconds
    const [canClose, setCanClose] = useState(false);

    React.useEffect(() => {
        let interval: any;
        if (selectedPolicy && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanClose(true);
        }
        return () => clearInterval(interval);
    }, [selectedPolicy, timer]);

    const handleOpenPolicy = (policy: any) => {
        setSelectedPolicy(policy);
        setTimer(300); // Reset to 300s (5 mins)
        setCanClose(false);
    };

    const handleClosePolicy = () => {
        if (!canClose) return;
        setSelectedPolicy(null);
        toast.success("Document acknowledged and marked as read.");
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/tickets', { ...ticketForm, category: 'LEGAL' });
            toast.success('Legal issue reported successfully. Our team will contact you shortly.');
            setShowTicketModal(false);
            setTicketForm({ subject: '', description: '' });
        } catch (error) {
            toast.error('Failed to submit ticket');
        }
    };

    return (
        <div className={`${isSuperAdmin ? 'p-8 pb-20' : 'emp-page p-8 pb-20'} animate-in fade-in duration-500`}>
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight mb-2">LEGAL & COMPLIANCE</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-bold">Manage legal documents, contracts, and compliance policies.</p>
                </div>
                <button
                    onClick={() => setShowTicketModal(true)}
                    className={BUTTON_STYLE}
                >
                    <Send className="w-4 h-4" />
                    Contact Legal Team
                </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">

                {/* NOTICE PERIOD SECTION */}
                <div className="lg:col-span-2 space-y-8">
                    <div className={`${CARD_STYLE} border-amber-500/10`}>
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <AlertCircle size={150} className="text-amber-500" />
                        </div>
                        <div className="relative z-10">
                            <h2 className="text-xl font-black text-amber-600 dark:text-amber-500 mb-6 flex items-center gap-2">
                                <AlertCircle className="w-5 h-5" /> Notice Period Terms & Procedures
                            </h2>
                            <div className="grid md:grid-cols-2 gap-6 mb-6">
                                <div className={`p-4 rounded-2xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                    <span className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest">Current Status</span>
                                    <div className="text-2xl font-black text-slate-700 dark:text-slate-200 mt-1">Not Serving Notice</div>
                                    <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-wide">You are currently an active employee.</p>
                                </div>
                                <div className={`p-4 rounded-2xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                    <span className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest">Policy Highlight</span>
                                    <div className="mt-2 text-sm font-bold text-slate-600 dark:text-slate-300">Standard Duration: <span className="text-slate-800 dark:text-slate-100 font-black">30 Days</span></div>
                                    <div className="mt-1 text-sm font-bold text-slate-600 dark:text-slate-300">Buyout Option: <span className="text-red-500 font-black">Not Available</span></div>
                                </div>
                            </div>
                            <div className={`p-6 rounded-2xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                <h3 className="font-black text-amber-700 dark:text-amber-500 text-sm mb-3 uppercase tracking-wide">Procedures if on Notice Period</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-4">If you are in the notification period, the following procedures will apply:</p>
                                <ul className="list-disc list-inside text-xs font-bold text-slate-600 dark:text-slate-300 space-y-2 marker:text-amber-500">
                                    <li>Resignation must be submitted formally via the HR Portal.</li>
                                    <li>Mandatory Knowledge Transfer (KT) sessions must be completed and signed off.</li>
                                    <li>All company assets (Laptop, ID Card, Access Keys) must be returned on the last working day.</li>
                                    <li>Exit interview is mandatory for full and final settlement processing.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* TERMS & CONDITIONS */}
                    <div className={CARD_STYLE}>
                        <h2 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-6 flex items-center gap-2">
                            <Scale className="w-5 h-5 text-cyan-600" /> Terms & Conditions
                        </h2>
                        <div className="grid gap-4">
                            {terms.map((term, i) => (
                                <div
                                    key={i}
                                    onClick={() => handleOpenPolicy(term)}
                                    className={`group p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] hover:bg-slate-200 dark:hover:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/80 hover:-translate-y-0.5'}`}
                                >
                                    <div>
                                        <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm group-hover:text-cyan-600 transition-colors">{term.title}</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">{term.desc}</p>
                                    </div>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark group-hover:scale-110' : 'bg-white/50 border border-white/40 shadow-sm'}`}>
                                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 transition-colors" />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className={BUTTON_STYLE + " w-full mt-6"}>
                            View All Company Policies
                        </button>
                    </div>
                </div>

                {/* LEGAL DOCUMENTS */}
                <div className="space-y-8">
                    <div className={`${CARD_STYLE} h-full flex flex-col`}>
                        <h2 className="text-lg font-black text-slate-700 dark:text-slate-200 mb-6 flex items-center gap-2">
                            <FileCheck className="w-5 h-5 text-emerald-500" /> Legal Documents
                        </h2>

                        <div className="space-y-4 flex-1">
                            {/* Real documents from user profile would ideally be mapped here */}
                            {mockDocuments.map((doc, i) => (
                                <div
                                    key={i}
                                    onClick={() => handleOpenPolicy(doc)}
                                    className={`p-4 rounded-2xl border transition-all group cursor-pointer ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5 hover:translate-y-[-2px]' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/85 hover:-translate-y-0.5'}`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`w-8 h-8 rounded-lg text-emerald-600 flex items-center justify-center transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark group-hover:scale-110' : 'bg-white/50 border border-white/40 shadow-sm'}`}>
                                            <FileText className="w-4 h-4" />
                                        </div>
                                        <button className="text-slate-400 hover:text-emerald-600 transition-colors">
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm line-clamp-1">{doc.title}</h3>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-[9px] font-black bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded uppercase tracking-wider">{doc.type}</span>
                                        <span className="text-[9px] text-slate-400 font-bold">{doc.date}</span>
                                    </div>
                                </div>
                            ))}

                            <div className="pt-2 border-t border-black/5 dark:border-white/5 mt-4 mb-4"></div>

                            {/* NOC Documents Subsection */}
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <FileCheck className="w-3 h-3 text-cyan-600" /> NOC Certificates
                            </h3>
                            {[
                                { title: 'Visa Application NOC', type: 'Certificate', date: '2023-11-10' },
                                { title: 'Address Proof NOC', type: 'Certificate', date: '2023-08-22' },
                            ].map((doc, i) => (
                                <div key={`noc-${i}`} className={`p-4 rounded-2xl border transition-all group ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border-white/40 dark:border-white/5 hover:translate-y-[-2px]' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/85 hover:-translate-y-0.5'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`w-8 h-8 rounded-lg text-blue-600 flex items-center justify-center transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#252525] shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark group-hover:scale-110' : 'bg-white/50 border border-white/40 shadow-sm'}`}>
                                            <FileText className="w-4 h-4" />
                                        </div>
                                        <button className="text-slate-400 hover:text-blue-600 transition-colors">
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm line-clamp-1">{doc.title}</h3>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-[9px] font-black bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded uppercase tracking-wider">{doc.type}</span>
                                        <span className="text-[9px] text-slate-400 font-bold">{doc.date}</span>
                                    </div>
                                </div>
                            ))}

                            <div className={`p-6 rounded-2xl mt-6 relative overflow-hidden text-center border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                <div className="relative z-10 flex flex-col items-center">
                                    <Shield className="w-8 h-8 text-emerald-500 mb-2" />
                                    <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm mb-1 uppercase tracking-wider">Your Legal Status</h3>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-3">All mandatory documents are signed and up to date.</p>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-emerald-500/20">
                                        <ShieldCheck className="w-3 h-3" /> Compliant
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Ticket Modal */}
            {showTicketModal && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowTicketModal(false)}
                >
                    <div
                        className={`w-full max-w-md p-8 relative animate-in fade-in zoom-in-95 duration-300 ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5' : 'emp-card border border-white/20 dark:border-white/10 shadow-2xl'}`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-700 dark:text-slate-100 flex items-center gap-2 uppercase tracking-tight">
                                <Shield className="w-5 h-5 text-slate-700 dark:text-slate-200" /> Report Legal Issue
                            </h2>
                            <button
                                onClick={() => setShowTicketModal(false)}
                                className={isSuperAdmin ? "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all" : "w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-6">If you are facing any legal issues from the company side, please fill out this form directly to our Legal Team.</p>

                        <form onSubmit={handleCreateTicket} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1">Subject</label>
                                <input
                                    type="text"
                                    className={INPUT_STYLE}
                                    value={ticketForm.subject}
                                    onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })}
                                    required
                                    placeholder="e.g. Contract Discrepancy"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1">Description</label>
                                <textarea
                                    className={`${INPUT_STYLE} resize-none`}
                                    rows={4}
                                    value={ticketForm.description}
                                    onChange={e => setTicketForm({ ...ticketForm, description: e.target.value })}
                                    required
                                    placeholder="Please provide details of the issue..."
                                ></textarea>
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowTicketModal(false)}
                                    className="px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={BUTTON_STYLE + " flex-1"}
                                >
                                    Submit Ticket
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reading Timer Modal */}
            {selectedPolicy && (
                <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/40 dark:border-white/5">
                        {/* Modal Header */}
                        <div className="bg-[#E5E5E5] dark:bg-[#151515] border-b border-black/5 dark:border-white/5 p-6 flex justify-between items-center shadow-lg z-10">
                            <div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-black text-slate-700 dark:text-slate-200 uppercase tracking-tight">{selectedPolicy.title || 'Document View'}</h2>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1">{selectedPolicy.type || 'Policy Document'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reading Timer</span>
                                <div className={`px-4 py-2 rounded-xl font-mono text-xl font-black transition-all ${isSuperAdmin ? 'shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark' : 'bg-white/40 border border-white/50 shadow-sm'} ${timer > 0 ? 'text-amber-600 dark:text-amber-500' : 'text-emerald-600 dark:text-emerald-500'}`}>
                                    {timer > 0 ? formatTime(timer) : 'COMPLETED'}
                                </div>
                            </div>
                        </div>

                        {/* Document Content (Scrollable) */}
                        <div className={`flex-1 overflow-y-auto p-8 lg:p-12 ${isSuperAdmin ? 'bg-[#F0F0F0] dark:bg-[#0a0a0a] shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:shadow-neu-pressed-dark' : 'bg-white/60 dark:bg-slate-900/60 shadow-inner'}`}>
                            <div className="max-w-3xl mx-auto prose prose-slate dark:prose-invert">
                                <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-6">{selectedPolicy.title}</h3>
                                <p className="lead text-lg text-slate-600 dark:text-slate-300 font-bold mb-6">
                                    Please read this document carefully. You are required to spend at least 5 minutes reviewing the contents before you can acknowledge it.
                                </p>
                                <p className="mb-4 text-slate-600 dark:text-slate-400 font-medium">
                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                                </p>
                                <h4 className="font-bold text-slate-800 dark:text-slate-200 mt-8 mb-4">1. Scope and Purpose</h4>
                                <p className="mb-4 text-slate-600 dark:text-slate-400 font-medium">
                                    Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                                </p>
                                <p className="mb-4 text-slate-600 dark:text-slate-400 font-medium">
                                    Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
                                </p>
                                <h4 className="font-bold text-slate-800 dark:text-slate-200 mt-8 mb-4">2. Obligations</h4>
                                <p className="mb-4 text-slate-600 dark:text-slate-400 font-medium">
                                    Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.
                                </p>
                                <p className="mb-4 text-slate-600 dark:text-slate-400 font-medium">
                                    Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur, vel illum qui dolorem eum fugiat quo voluptas nulla pariatur?
                                </p>
                                <p className="mb-4 text-slate-600 dark:text-slate-400 font-medium">
                                    At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident, similique sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga.
                                </p>
                                {[...Array(5)].map((_, i) => (
                                    <p key={i} className="mb-4 text-slate-400 dark:text-slate-600">
                                        [Additional legal text content block {i + 1} to simulate a longer document that requires actual reading time...]
                                    </p>
                                ))}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className={`border-t border-black/5 dark:border-white/5 p-6 flex justify-between items-center z-10 ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#151515]' : 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-md'}`}>
                            <div className="text-xs font-bold">
                                {timer > 0 ? (
                                    <span className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
                                        <AlertCircle className="w-4 h-4" /> Please finish reading. Close button enabled in {formatTime(timer)}.
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-500">
                                        <ShieldCheck className="w-4 h-4" /> You have completed the mandatory reading time.
                                    </span>
                                )}
                            </div>

                            <button
                                onClick={handleClosePolicy}
                                disabled={!canClose}
                                className={`
                                    px-8 py-3 rounded-2xl font-black flex items-center gap-2 transition-all duration-300 uppercase tracking-widest text-xs
                                    ${canClose
                                        ? 'bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark cursor-pointer'
                                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed grayscale'
                                    }
                                `}
                            >
                                {canClose ? (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Acknowledge & Close
                                    </>
                                ) : (
                                    <>
                                        <div className="w-4 h-4 border-2 border-slate-400/50 border-t-slate-500 rounded-full animate-spin"></div>
                                        Reading... ({formatTime(timer)})
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LegalPage;
