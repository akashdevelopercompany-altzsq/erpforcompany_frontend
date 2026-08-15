import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '../context/NotificationsContext';
import NotificationPopup from './NotificationPopup';

const NotificationCenter: React.FC = () => {
    const { unreadCount } = useNotifications();
    const [showDropdown, setShowDropdown] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="relative w-full h-full flex items-center justify-center outline-none group"
            >
                <Bell className={`w-5 h-5 text-slate-700 group-hover:text-black transition-colors duration-300 ${unreadCount > 0 ? 'animate-bounce-slow' : ''}`} />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-red-500 rounded-full border-2 border-white shadow-sm">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            <NotificationPopup
                isOpen={showDropdown}
                onClose={() => setShowDropdown(false)}
            />
        </div>
    );
};

export default NotificationCenter;
