import React, { useState, useEffect } from 'react';
import { Plus, Upload, X, FileText, Pencil, Trash2, Calendar, Megaphone, Clock, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Role } from '../types';
import type { Announcement } from '../types';
import { useAuth } from '../context/AuthContext';

const AnnouncementsPage: React.FC = () => {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const userRole = user?.role;

    const isSuperAdmin = userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN;
    const isAdmin = userRole === Role.ADMIN;

    const CARD_STYLE = isAdmin
        ? "border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.005]"
        : (isSuperAdmin
            ? "bg-[#E5E5E5] dark:bg-[#151515] rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300 hover:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark"
            : "emp-card p-8 relative overflow-visible");

    const BUTTON_STYLE = isAdmin
        ? "px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-500/10 hover:bg-blue-500 hover:text-white border border-blue-500/20 shadow-sm transition-all hover:scale-102 flex items-center gap-2 justify-center cursor-pointer shrink-0"
        : (isSuperAdmin
            ? "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center"
            : "emp-btn-primary py-3 text-xs uppercase tracking-widest");

    const INPUT_STYLE = isAdmin
        ? "w-full p-3 rounded-full border border-white/40 bg-white/20 focus:bg-white/45 transition-all outline-none font-bold text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400"
        : (isSuperAdmin
            ? "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark"
            : "emp-input");

    const ICON_BOX_STYLE = isAdmin
        ? "w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-sm"
        : (isSuperAdmin
            ? "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5"
            : "w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50 shadow-sm text-cyan-600 border border-white/50");

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        content: ''
    });
    const [file, setFile] = useState<File | null>(null);

    // Leave Announcement State
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [leaveDate, setLeaveDate] = useState('');
    const [leaveReason, setLeaveReason] = useState('');

    const fetchAnnouncements = async () => {
        try {
            const response = await api.get('/announcements');
            setAnnouncements(response.data);
        } catch (error) {
            console.error('Failed to fetch announcements', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const openCreateModal = () => {
        setEditingAnnouncement(null);
        setFormData({ title: '', content: '' });
        setFile(null);
        setShowModal(true);
    };

    const openEditModal = (announcement: Announcement) => {
        setEditingAnnouncement(announcement);
        setFormData({ title: announcement.title, content: announcement.body });
        setFile(null);
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('body', formData.content);
            if (file) {
                data.append('file', file);
            }

            if (editingAnnouncement) {
                await api.patch(`/announcements/${editingAnnouncement.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                toast.success('Announcement updated successfully');
            } else {
                await api.post('/announcements', data, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                toast.success('Announcement posted successfully');
            }

            setShowModal(false);
            setEditingAnnouncement(null);
            setFormData({ title: '', content: '' });
            setFile(null);
            fetchAnnouncements();
        } catch (error) {
            console.error('Failed to save announcement', error);
            toast.error('Failed to save announcement');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this announcement?')) return;
        try {
            await api.delete(`/announcements/${id}`);
            toast.success('Announcement deleted');
            fetchAnnouncements();
        } catch (error) {
            console.error('Failed to delete announcement', error);
            toast.error('Failed to delete announcement');
        }
    };

    const handleLeaveSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('title', `Company Holiday: ${leaveDate}`);
            data.append('body', leaveReason);

            await api.post('/announcements', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Company Holiday Announced successfully');
            setShowLeaveModal(false);
            setLeaveDate('');
            setLeaveReason('');
            fetchAnnouncements();
        } catch (error) {
            console.error('Failed to post holiday', error);
            toast.error('Failed to post holiday');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-8">
            <div className="text-blue-500 font-bold animate-pulse">Loading Announcements...</div>
        </div>
    );

    return (
        <div className={isAdmin ? "space-y-6 pb-24 bg-transparent font-sans select-none" : "p-8 pb-20"}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                <div>
                    <h1 className={isAdmin ? "text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight" : "text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight mb-2"}>
                        COMPANY ANNOUNCEMENTS
                    </h1>
                    <p className={isAdmin ? "text-slate-500 dark:text-slate-400 mt-1 font-semibold text-[10px] tracking-wide" : "text-sm text-slate-500 dark:text-slate-400 font-bold"}>Stay updated with the latest news and holidays.</p>
                </div>
                {(userRole === Role.ADMIN || userRole === Role.SUPER_ADMIN) && (
                    <div className="flex gap-4">
                        <button
                            onClick={() => setShowLeaveModal(true)}
                            className={BUTTON_STYLE}
                        >
                            <Calendar className="w-4 h-4" />
                            Declare Holiday
                        </button>
                        <button
                            onClick={openCreateModal}
                            className={BUTTON_STYLE}
                        >
                            <Plus className="w-4 h-4" />
                            Post Announcement
                        </button>
                    </div>
                )}
            </div>

            <div className="grid gap-6">
                {announcements.map((announcement) => (
                    <div key={announcement.id} className={CARD_STYLE + " hover:scale-[1.005] transition-transform duration-300"}>
                        <div className="flex justify-between items-start mb-6 gap-4">
                            <div className="flex items-start gap-4">
                                <div className={ICON_BOX_STYLE}>
                                    <Megaphone className="w-4.5 h-4.5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-200 leading-tight mb-1.5">{announcement.title}</h2>
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                                        <span className="mx-1">•</span>
                                        <User className="w-3.5 h-3.5" />
                                        <span>
                                            {announcement.createdBy.employee?.firstName} {announcement.createdBy.employee?.lastName}
                                            {!announcement.createdBy.employee && announcement.createdBy.email}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {(userRole === Role.ADMIN || userRole === Role.SUPER_ADMIN) && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => openEditModal(announcement)}
                                        className={isAdmin
                                            ? "w-9 h-9 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center text-slate-500 hover:text-blue-500 hover:bg-white/40 transition-all shadow-sm cursor-pointer"
                                            : "w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                        }
                                        title="Edit"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(announcement.id)}
                                        className={isAdmin
                                            ? "w-9 h-9 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-white/40 shadow-sm transition-all cursor-pointer"
                                            : "w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-slate-400 hover:text-red-500 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                        }
                                        title="Delete"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="pl-0 md:pl-14">
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-pre-line mb-6 leading-relaxed">{announcement.body}</p>

                            {announcement.mediaUrl && (
                                <div className={isAdmin
                                    ? "mb-4 p-1.5 rounded-2xl bg-white/20 border border-white/30 inline-block shadow-sm"
                                    : "mb-6 p-2 rounded-2xl bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark inline-block border border-white/40 dark:border-white/5"
                                }>
                                    {announcement.mediaType === 'IMAGE' ? (
                                        <img
                                            src={`${api.defaults.baseURL}${announcement.mediaUrl.startsWith('/') ? announcement.mediaUrl.slice(1) : announcement.mediaUrl}`}
                                            alt="Announcement attachment"
                                            className="rounded-xl max-h-96 object-cover"
                                        />
                                    ) : announcement.mediaType === 'VIDEO' ? (
                                        <video
                                            controls
                                            className="rounded-xl max-h-96 w-full bg-black"
                                        >
                                            <source src={`${api.defaults.baseURL}${announcement.mediaUrl.startsWith('/') ? announcement.mediaUrl.slice(1) : announcement.mediaUrl}`} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    ) : (
                                        <a
                                            href={`${api.defaults.baseURL}${announcement.mediaUrl.startsWith('/') ? announcement.mediaUrl.slice(1) : announcement.mediaUrl}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center px-4 py-2 hover:text-blue-500 transition-colors w-fit gap-2"
                                        >
                                            <FileText className="w-4 h-4" />
                                            <span className="font-bold text-[10px] uppercase tracking-wide">View Attached Document</span>
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {announcements.length === 0 && (
                    <div className={isAdmin
                        ? "text-center py-16 border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] shadow-[0_12px_36px_rgba(80,120,255,0.04)] text-slate-400 font-bold"
                        : `text-center py-16 rounded-[30px] ${isSuperAdmin ? 'shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515]' : 'emp-card border border-white/20 dark:border-white/10 shadow-inner'} text-slate-400 font-bold`
                    }>
                        <p className="text-xs uppercase tracking-widest">No announcements found.</p>
                    </div>
                )}
            </div>

            {/* Create/Edit Announcement Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className={isAdmin
                            ? "border border-white/45 bg-white/85 dark:bg-[#151515]/85 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200"
                            : "bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-md rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300"
                        }
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-850 dark:text-slate-100 uppercase tracking-tight">
                                {editingAnnouncement ? 'Edit Announcement' : 'Post New'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className={isAdmin
                                    ? "w-8 h-8 flex items-center justify-center rounded-full bg-white/20 border border-white/40 text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                    : "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                }
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest ml-1 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className={INPUT_STYLE}
                                    placeholder="Announcement Title"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest ml-1 mb-1">Content</label>
                                <textarea
                                    required
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    className={INPUT_STYLE + " h-32 resize-none rounded-2xl"}
                                    placeholder="Write your announcement content here..."
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest ml-1 mb-1">Attachment File (Optional)</label>
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className={INPUT_STYLE + " text-slate-400 text-xs"}
                                />
                            </div>
                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                {editingAnnouncement ? 'Save Changes' : 'Post Announcement'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Declare Holiday Modal */}
            {showLeaveModal && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowLeaveModal(false)}
                >
                    <div
                        className={isAdmin
                            ? "border border-white/45 bg-white/85 dark:bg-[#151515]/85 backdrop-blur-[50px] p-6 rounded-[24px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200"
                            : "bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-md rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300"
                        }
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-extrabold text-slate-850 dark:text-slate-100 uppercase tracking-tight">
                                Declare Company Holiday
                            </h2>
                            <button
                                onClick={() => setShowLeaveModal(false)}
                                className={isAdmin
                                    ? "w-8 h-8 flex items-center justify-center rounded-full bg-white/20 border border-white/40 text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                    : "w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                }
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleLeaveSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest ml-1 mb-1">Holiday Date</label>
                                <input
                                    type="date"
                                    required
                                    value={leaveDate}
                                    onChange={(e) => setLeaveDate(e.target.value)}
                                    className={INPUT_STYLE}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest ml-1 mb-1">Holiday Reason / Title</label>
                                <textarea
                                    required
                                    value={leaveReason}
                                    onChange={(e) => setLeaveReason(e.target.value)}
                                    className={INPUT_STYLE + " h-32 resize-none rounded-2xl"}
                                    placeholder="E.g., Diwali Festival Holiday. All operations will remain closed."
                                />
                            </div>
                            <button type="submit" className={BUTTON_STYLE + " w-full mt-2"}>
                                Declare Holiday
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnnouncementsPage;
