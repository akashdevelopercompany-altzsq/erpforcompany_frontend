import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../api/axios'; // Assuming you have an axios instance
import { useSystemNotification } from '../hooks/useSystemNotification';


export interface AppNotification {
    id: string;
    type: string;
    title?: string;
    body?: string;
    referenceId?: string;
    payload?: any;
    read: boolean;
    createdAt: string;
}

interface NotificationsContextType {
    notifications: AppNotification[];
    unreadCount: number;
    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    socket: Socket | null;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, token } = useAuth(); // Assuming AuthContext provides token
    const [socket, setSocket] = useState<Socket | null>(null);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const { triggerNotification } = useSystemNotification();

    // Fetch initial notifications
    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
            setUnreadCount(res.data.filter((n: AppNotification) => !n.read).length);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    };

    useEffect(() => {
        if (token) {
            fetchNotifications();

            // Initialize Socket
            const newSocket = io('https://erpforcompany-backend-rfhy.onrender.com/notifications', {
                query: { token },
                transports: ['websocket'],
            });

            newSocket.on('connect', () => {
                console.log('Socket connected');
            });

            newSocket.on('notification', (notification: AppNotification) => {
                console.log('New notification received:', notification);
                setNotifications(prev => [notification, ...prev]);
                setUnreadCount(prev => prev + 1);

                // Trigger system notification
                triggerNotification(notification.title || 'New Notification', {
                    body: notification.body || 'You have a new notification'
                });
            });

            newSocket.on('disconnect', () => {
                console.log('Socket disconnected');
            });

            setSocket(newSocket);

            return () => {
                newSocket.disconnect();
            };
        } else {
            if (socket) {
                socket.disconnect();
                setSocket(null);
            }
            setNotifications([]);
            setUnreadCount(0);
        }
    }, [token]);

    const markAsRead = async (id: string) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(prev =>
                prev.map(n => (n.id === id ? { ...n, read: true } : n))
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error: any) {
            console.error('Failed to mark notification as read', {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message
            });
        }
    };

    const markAllAsRead = async () => {
        try {
            // optimized: optimistic update
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all as read');
        }
    };

    return (
        <NotificationsContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, socket }}>
            {children}
        </NotificationsContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationsContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationsProvider');
    }
    return context;
};
