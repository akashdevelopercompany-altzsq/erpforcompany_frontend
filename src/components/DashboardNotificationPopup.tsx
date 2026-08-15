import React, { useState, useEffect } from 'react';
import { Bell, X, ChevronRight, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import api from '../api/axios';

interface Notification {
    id: string;
    title: string;
    body: string;
    read: boolean;
    type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    createdAt: string;
}

const DashboardNotificationPopup: React.FC = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    const fetchNotifications = async () => {
        try {
            const response = await api.get('/notifications');
            const unread = response.data.filter((n: Notification) => !n.read);
            setNotifications(unread);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (notifications.length > 1) {
            const timer = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % notifications.length);
            }, 6000); // Cycle every 6 seconds
            return () => clearInterval(timer);
        }
    }, [notifications.length]);

    const handleClose = () => {
        setIsVisible(false);
        // Optionally mark as read or just hide for session
    };

    const getIcon = (type?: string) => {
        switch (type) {
            case 'SUCCESS': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'WARNING': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
            case 'ERROR': return <XCircle className="w-5 h-5 text-red-500" />;
            default: return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    if (!isVisible || notifications.length === 0) return null;

    const currentNotification = notifications[currentIndex];

    return (
        <div className={`mt-4 relative overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-start gap-4 transition-all duration-500 transform ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
            <div className="p-2 bg-white/10 rounded-xl">
                {getIcon(currentNotification.type)}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                    <h3 className="text-white font-semibold text-sm truncate">
                        {currentNotification.title}
                    </h3>
                    <span className="text-xs text-gray-400">
                        {new Date(currentNotification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                <p className="text-gray-400 text-sm line-clamp-2">
                    {currentNotification.body}
                </p>
                {notifications.length > 1 && (
                    <div className="mt-2 flex gap-1">
                        {notifications.map((_, idx) => (
                            <div
                                key={idx}
                                className={`h-1 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-4 bg-blue-500' : 'w-1 bg-gray-600'}`}
                            />
                        ))}
                    </div>
                )}
            </div>
            <button
                onClick={handleClose}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};

export default DashboardNotificationPopup;
