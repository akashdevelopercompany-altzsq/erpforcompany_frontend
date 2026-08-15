import React from 'react';
import { createPortal } from 'react-dom';
import { Bell, Check, Info, AlertTriangle, XCircle, ListChecks, FileText, MessageSquare, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications, type AppNotification } from '../context/NotificationsContext';

interface NotificationPopupProps {
    isOpen: boolean;
    onClose: () => void;
    theme?: 'default' | 'neumorphic' | 'liquid-glass';
}

const NotificationPopup: React.FC<NotificationPopupProps> = ({ isOpen, onClose, theme = 'default' }) => {
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const navigate = useNavigate();

    if (!isOpen) return null;

    const handleNotificationClick = async (notification: AppNotification) => {
        if (!notification.read) {
            await markAsRead(notification.id);
        }

        switch (notification.type) {
            case 'LEAVE_REQUEST':
            case 'LEAVE_RESPONSE':
                navigate('/leaves');
                break;
            case 'TASK_ASSIGN':
            case 'TASK_SUBMIT':
            case 'TASK_REVIEW':
                navigate('/tasks');
                break;
            case 'REPORT_SUBMIT':
                navigate('/performance');
                break;
            case 'TICKET_CREATE':
            case 'TICKET_REPLY':
                navigate('/support');
                break;
            default:
                break;
        }
        onClose();
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'LEAVE_REQUEST':
            case 'LEAVE_RESPONSE':
                return <Calendar className="w-4 h-4 text-purple-500" />;
            case 'TASK_ASSIGN':
            case 'TASK_SUBMIT':
            case 'TASK_REVIEW':
                return <ListChecks className="w-4 h-4 text-blue-500" />;
            case 'REPORT_SUBMIT':
                return <FileText className="w-4 h-4 text-green-500" />;
            case 'TICKET_CREATE':
            case 'TICKET_REPLY':
                return <MessageSquare className="w-4 h-4 text-orange-500" />;
            case 'SUCCESS': return <Check className="w-4 h-4 text-green-500" />;
            case 'WARNING': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
            case 'ERROR': return <XCircle className="w-4 h-4 text-red-500" />;
            default: return <Info className="w-4 h-4 text-blue-500" />;
        }
    };

    const isNeu = theme === 'neumorphic';
    const isLiquid = theme === 'liquid-glass';

    // Container: Metallic Grey vs White Glass
    const containerClass = isLiquid
        ? "border border-white/45 bg-white/80 dark:bg-[#151515]/80 backdrop-blur-[50px] shadow-[0_20px_50px_rgba(80,120,255,0.15)] text-slate-800 dark:text-slate-200"
        : (isNeu
            ? "bg-[#E5E5E5] dark:bg-[#1E1E1E] shadow-[10px_10px_20px_#bebebe,-10px_-10px_20px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 text-slate-700 dark:text-slate-200"
            : "bg-white/90 backdrop-blur-3xl shadow-2xl border border-white/20");

    // Header: 
    const headerClass = isLiquid
        ? "bg-transparent border-b border-white/30"
        : (isNeu
            ? "bg-[#E5E5E5] dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-800"
            : "bg-white/50 backdrop-blur-md border-gray-100 initial-blur");

    // Item:
    const itemHoverClass = isLiquid
        ? "hover:bg-white/30 dark:hover:bg-white/5 transition-all duration-200"
        : (isNeu
            ? "hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-[inset_2px_2px_5px_#000000] hover:bg-[#E5E5E5] dark:hover:bg-[#1E1E1E]"
            : "hover:bg-gray-50");

    const unreadIndicator = isLiquid
        ? "bg-blue-500"
        : (isNeu
            ? "bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.6)]"
            : "bg-neon-blue");

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-[60]"
                onClick={onClose}
            ></div>
            <div className={`fixed top-20 right-6 w-96 rounded-3xl z-[70] max-h-[32rem] overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200 ring-1 ring-black/5 ${containerClass}`}>

                {/* Header */}
                <div className={`p-4 border-b flex justify-between items-center ${headerClass}`}>
                    <h3 className={`font-extrabold text-sm uppercase tracking-wider ${isNeu ? 'text-slate-750 dark:text-slate-200' : 'text-slate-800 dark:text-white'}`}>Notifications</h3>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 cursor-pointer
                                ${isLiquid
                                    ? 'text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 shadow-sm'
                                    : (isNeu
                                        ? 'text-cyan-700 dark:text-cyan-400 bg-[#E5E5E5] dark:bg-[#2A2A2A] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95'
                                        : 'text-neon-blue hover:text-blue-700 bg-blue-50 hover:bg-blue-100'
                                    )}`}
                        >
                            <Check className="w-3 h-3" />
                            Mark all read
                        </button>
                    )}
                </div>

                {/* List */}
                <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/40 flex-1 scrollbar-none">
                    {notifications.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                            <Bell className="w-10 h-10 mb-3 opacity-20" />
                            <p className="text-xs font-bold uppercase tracking-wider">No notifications yet</p>
                        </div>
                    ) : (
                        notifications.map((notification) => (
                            <div
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className={`p-4 transition-all cursor-pointer relative group ${itemHoverClass} ${!notification.read ? (isLiquid ? 'bg-blue-500/5' : (isNeu ? 'bg-[#E5E5E5] dark:bg-[#1E1E1E]' : 'bg-blue-50/40')) : ''}`}
                            >
                                {!notification.read && (
                                    <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-r-full ${unreadIndicator}`}></div>
                                )}
                                <div className="flex items-start gap-4">
                                    <div className={`flex-shrink-0 mt-0.5 p-2 rounded-xl transition-transform group-hover:scale-105 ${
                                        isLiquid 
                                            ? 'bg-white/30 dark:bg-white/5 border border-white/40 shadow-sm' 
                                            : (isNeu ? 'bg-[#E5E5E5] dark:bg-[#2A2A2A] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark' : 'bg-white shadow-sm ring-1 ring-gray-100')
                                    }`}>
                                        {getIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <p className={`text-xs font-extrabold truncate pr-2 uppercase tracking-wide ${!notification.read ? 'text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                                {notification.title || notification.type}
                                            </p>
                                            <span className={`text-[9px] font-bold whitespace-nowrap px-2 py-0.5 rounded-full ${
                                                isLiquid 
                                                    ? 'text-slate-500 dark:text-slate-400 bg-white/20 border border-white/30 shadow-sm' 
                                                    : (isNeu ? 'text-slate-500 dark:text-slate-400 bg-[#E5E5E5] dark:bg-[#2A2A2A] shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark' : 'text-gray-400 bg-gray-100')
                                            }`}>
                                                {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className={`text-xs mt-1.5 leading-relaxed ${!notification.read ? 'text-slate-700 dark:text-slate-200 font-semibold' : 'text-slate-500 dark:text-slate-400 font-semibold'}`}>
                                            {notification.body}
                                        </p>
                                        <p className="text-[9px] mt-2 font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                            {new Date(notification.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className={`p-3 border-t text-center ${isLiquid ? 'bg-transparent border-white/30' : (isNeu ? 'bg-[#E5E5E5] dark:bg-[#1E1E1E] border-slate-300 dark:border-slate-800' : 'bg-gray-50 border-gray-100')}`}>
                    <button onClick={onClose} className="text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer">
                        Close
                    </button>
                </div>
            </div>
        </>,
        document.body
    );
};

export default NotificationPopup;
