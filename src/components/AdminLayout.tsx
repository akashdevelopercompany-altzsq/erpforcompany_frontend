import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, Users, CheckCircle, Folder, Calendar, Star, Megaphone, 
    MessageSquare, Settings, LogOut, Search, Bell, Menu, ChevronDown, 
    User as UserIcon, Moon, Sun, ShieldAlert, HelpCircle, ContactRound, BookOpen
} from 'lucide-react';
import NotificationPopup from './NotificationPopup';
import CalendarModal from './CalendarModal';
import ChatbotModal from './ChatbotModal';
import EmergencyPopup from './EmergencyPopup';
import IncomingCallModal from './Communication/IncomingCallModal';
import ActiveCallModal from './Communication/ActiveCallModal';
import { SosButton } from './SosButton';
import api from '../api/axios';

interface AdminLayoutProps {
    user: any;
    isDark: boolean;
    toggleTheme: (e?: React.MouseEvent) => void;
    handleLogout: () => void;
    isCalendarOpen: boolean;
    setIsCalendarOpen: (open: boolean) => void;
    isNotificationOpen: boolean;
    setIsNotificationOpen: (open: boolean) => void;
    isChatbotOpen: boolean;
    setIsChatbotOpen: (open: boolean) => void;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
    user,
    isDark,
    toggleTheme,
    handleLogout,
    isCalendarOpen,
    setIsCalendarOpen,
    isNotificationOpen,
    setIsNotificationOpen,
    isChatbotOpen,
    setIsChatbotOpen
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [dashboardData, setDashboardData] = useState<any>(null);
    
    const profileMenuRef = useRef<HTMLDivElement>(null);

    // Fetch dashboard stats to get total employees count dynamically
    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get('/profile/dashboard');
                setDashboardData(response.data);
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
            }
        };
        fetchDashboard();
    }, []);

    const departmentName = user?.department?.name || 'IT Department';
    
    // Derived department code
    const getDeptCode = (name: string) => {
        if (!name) return 'IT-101';
        const cleanName = name.replace(/department/i, '').trim();
        if (cleanName.length <= 3) return cleanName.toUpperCase() + '-101';
        const words = cleanName.split(/\s+/);
        if (words.length > 1) {
            return words.map(w => w[0]).join('').toUpperCase() + '-101';
        }
        return cleanName.substring(0, 3).toUpperCase() + '-101';
    };
    const departmentCode = getDeptCode(departmentName);

    // Dynamic dept head mapping
    const getDeptHead = (name: string) => {
        if (!name) return 'Arun Prakash';
        const lowercase = name.toLowerCase();
        if (lowercase.includes('it') || lowercase.includes('tech') || lowercase.includes('information')) return 'Arun Prakash';
        if (lowercase.includes('hr') || lowercase.includes('human')) return 'Priya Dharshini';
        if (lowercase.includes('finance') || lowercase.includes('account')) return 'Kavya S';
        if (lowercase.includes('operation') || lowercase.includes('admin')) return 'Vignesh M';
        if (lowercase.includes('marketing') || lowercase.includes('sales')) return 'Saran Kumar';
        return 'Arun Prakash';
    };
    const departmentHead = getDeptHead(departmentName);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Menu list items matching the exact spec:
    // Dashboard, Team Members, Projects, Tasks, Attendance, Leaves, Reports, Announcements, Department Settings, Help & Support, Feedback, Logout
    const menuItems = [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { label: 'Team Members', icon: Users, path: '/employees' },
        { label: 'Teams', icon: Users, path: '/teams' },
        { label: 'Projects', icon: Folder, path: '/projects' },
        { label: 'Tasks', icon: CheckCircle, path: '/tasks' },
        { label: 'Attendance', icon: UserIcon, path: '/attendance' },
        { label: 'Leaves', icon: Calendar, path: '/leaves' },
        { label: 'Reports', icon: Star, path: '/admin/analytics' },
        { label: 'Announcements', icon: Megaphone, path: '/announcements' },
        { label: 'Self Development', icon: BookOpen, path: '/development' },
        { label: 'Contact Center', icon: ContactRound, path: '/contact' },
        { label: 'Department Settings', icon: Settings, path: '/settings' },
        { label: 'Help & Support', icon: HelpCircle, path: '/support' },
        { label: 'Feedback', icon: MessageSquare, path: '/support' }
    ];

    // Format current date for welcome section
    const getFormattedDate = () => {
        const d = new Date();
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const weekdayStr = d.toLocaleDateString('en-US', { weekday: 'long' });
        return { dateStr, weekdayStr };
    };
    const { dateStr, weekdayStr } = getFormattedDate();

    return (
        <div className="flex h-screen bg-gradient-to-br from-[#E0F2FE] via-[#FFFFFF] to-[#F0FDFA] font-sans text-slate-800 dark:text-slate-200 overflow-hidden relative transition-colors duration-500">
            
            {/* Animated Organic Liquid Background Blobs */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[10%] w-[550px] h-[550px] bg-cyan-400/35 dark:bg-cyan-600/20 rounded-full filter blur-[80px] animate-blob-cyan"></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-purple-400/25 dark:bg-purple-600/15 rounded-full filter blur-[100px] animate-blob-purple"></div>
                <div className="absolute top-[30%] right-[10%] w-[450px] h-[450px] bg-pink-400/25 dark:bg-pink-600/15 rounded-full filter blur-[90px] animate-blob-pink"></div>
                <div className="absolute bottom-[20%] left-[-5%] w-[500px] h-[500px] bg-amber-400/25 dark:bg-amber-600/15 rounded-full filter blur-[90px] animate-blob-yellow"></div>
            </div>

            {/* Core Modal Integrations */}
            <EmergencyPopup />
            <IncomingCallModal />
            <ActiveCallModal />
            <CalendarModal isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} />
            <ChatbotModal isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                ></div>
            )}

            {/* ================= SIDEBAR ================= */}
            <aside className={`
                fixed md:relative z-50 md:z-10
                flex flex-col h-full w-72 pt-5 pb-5 px-1.5
                transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]
                liquid-glass-sidebar
                ${isMobileMenuOpen ? 'left-0' : '-left-full md:left-0'}
            `}>
                {/* Branding */}
                <div className="flex items-center gap-2.5 mb-4 cursor-pointer shrink-0 px-3.5" onClick={() => navigate('/')}>
                    <img src="/logo.svg" alt="Artibots Logo" className="w-8 h-8 drop-shadow-md" />
                    <span className="text-lg font-black text-slate-800 dark:text-white tracking-tight">ARTIBOTS</span>
                </div>

                {/* Navigation Items - Scrollbar hidden */}
                <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-none px-3.5">
                    <p className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest pl-3 mb-1.5">Menu</p>
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path || (item.path === '/' && location.pathname === '/');
                        return (
                            <Link
                                key={item.label}
                                to={item.path}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                                    isActive 
                                        ? 'liquid-glass-pill-active scale-[1.02]' 
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/5 hover:translate-x-0.5'
                                }`}
                            >
                                <Icon className="w-4.5 h-4.5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>

                {/* Department Information Bottom Card - More compact */}
                <div className="mt-2.5 mx-3.5 p-3 rounded-[20px] bg-white/18 border border-white/40 dark:border-white/10 shadow-[0_12px_30px_rgba(80,120,255,0.04)] relative overflow-hidden backdrop-blur-[40px] shrink-0">
                    <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[60%] bg-blue-500/5 blur-xl pointer-events-none"></div>
                    <h5 className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 pb-1 border-b border-slate-200/20">
                        Department Info
                    </h5>
                    <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                        <div>
                            <p className="text-[7.5px] text-slate-400 uppercase tracking-wider font-bold">Department Name</p>
                            <p className="text-[10px] font-black text-slate-800 dark:text-white truncate">{departmentName}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <p className="text-[7.5px] text-slate-400 uppercase tracking-wider font-bold">Code</p>
                                <p className="text-[10px] font-black text-slate-800 dark:text-white">{departmentCode}</p>
                            </div>
                            <div>
                                <p className="text-[7.5px] text-slate-400 uppercase tracking-wider font-bold">Employees</p>
                                <p className="text-[10px] font-black text-slate-800 dark:text-white">{dashboardData?.totalEmployees ?? 42}</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-[7.5px] text-slate-400 uppercase tracking-wider font-bold">Department Head</p>
                            <p className="text-[10px] font-black text-slate-800 dark:text-white truncate">{departmentHead}</p>
                        </div>
                    </div>
                </div>

                {/* Logout Button */}
                <div className="pt-2.5 mx-3.5 border-t border-slate-200/50 dark:border-slate-800/50 shrink-0">
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-[18px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 text-xs font-bold transition-all hover:scale-[1.01]"
                    >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Logout</span>
                    </button>
                    <div className="text-[8px] text-slate-400/80 dark:text-slate-500/80 text-center mt-2 leading-relaxed">
                        <p>© 2025 Artibots. All rights reserved.</p>
                    </div>
                </div>
            </aside>

            {/* ================= MAIN CONTENT AREA ================= */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
                
                {/* Search Bar / Header Actions - Compact height */}
                <header className="px-6 py-4 flex items-center justify-between z-10 sticky top-0 bg-transparent backdrop-blur-md border-b border-white/20 shrink-0">
                    {/* Left: Dynamic Header Title & Welcome Block */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-3 md:hidden">
                            <button 
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="p-2 rounded-xl liquid-glass-pill hover:bg-black/5"
                            >
                                <Menu className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                            </button>
                        </div>

                        {location.pathname === '/' ? (
                            <div className="flex flex-col">
                                <h1 className="text-lg font-black text-slate-800 dark:text-white tracking-tight leading-none">
                                    Welcome back, Admin 👋
                                </h1>
                                <p className="text-[8.5px] font-black text-slate-400 dark:text-slate-500 mt-1.5 flex items-center gap-1.5">
                                    <span>{departmentName}</span>
                                    <span>•</span>
                                    <span>{dateStr}</span>
                                    <span>•</span>
                                    <span>{weekdayStr}</span>
                                    <span>•</span>
                                    <span className="text-emerald-500 dark:text-emerald-400 font-bold">Working Day</span>
                                </p>
                            </div>
                        ) : (
                            <h1 className="text-lg font-black text-slate-800 dark:text-white tracking-tight capitalize leading-none">
                                {location.pathname.replace('/', '').replace('-', ' ') || 'Dashboard'}
                            </h1>
                        )}
                    </div>

                    {/* Right: Actions Cluster */}
                    <div className="flex items-center gap-3">
                        
                        {/* Search box */}
                        <div className="hidden md:flex items-center relative w-60">
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className="w-full pl-4 pr-10 py-1.5 rounded-full liquid-glass-input text-[10px] font-bold text-slate-800 dark:text-white"
                            />
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3" />
                        </div>

                        {/* Dark/Light Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="w-9 h-9 rounded-full flex items-center justify-center liquid-glass-pill hover:scale-105 active:scale-95 transition-all"
                            title="Toggle Theme"
                        >
                            {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
                        </button>

                        {/* Calendar */}
                        <button
                            onClick={() => setIsCalendarOpen(true)}
                            className="w-9 h-9 rounded-full flex items-center justify-center liquid-glass-pill hover:scale-105 active:scale-95 relative transition-all"
                            title="Calendar"
                        >
                            <Calendar className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-400 rounded-full border border-white shadow-sm"></span>
                        </button>

                        {/* Notifications */}
                        <div className="relative">
                            <button
                                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                                className="w-9 h-9 rounded-full flex items-center justify-center liquid-glass-pill hover:scale-105 active:scale-95 relative transition-all"
                                title="Notifications"
                            >
                                <Bell className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                                <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 rounded-full border border-white text-[8px] font-black text-white flex items-center justify-center shadow-sm font-sans">5</span>
                            </button>
                            <NotificationPopup
                                isOpen={isNotificationOpen}
                                onClose={() => setIsNotificationOpen(false)}
                                theme="liquid-glass"
                            />
                        </div>

                        {/* Emergency / SOS Trigger */}
                        <SosButton variant="header" />

                        {/* Profile Dropdown Capsule */}
                        <div className="relative" ref={profileMenuRef}>
                            <button
                                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                className="flex items-center gap-2.5 pl-3 pr-1 py-1 rounded-full liquid-glass-pill hover:scale-102 active:scale-98"
                            >
                                <div className="hidden lg:flex flex-col items-end">
                                    <span className="font-black text-[9.5px] text-slate-800 dark:text-white leading-none tracking-tight">Admin</span>
                                    <span className="text-[7px] text-slate-500 font-bold leading-none mt-1 uppercase tracking-wide opacity-80">{departmentName}</span>
                                </div>
                                <div className="w-7.5 h-7.5 rounded-full overflow-hidden bg-slate-200 border-2 border-white/60 dark:border-white/5 shadow-md flex items-center justify-center shrink-0">
                                    {user?.profileImage ? (
                                        <img
                                            src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.onerror = null;
                                                target.src = `https://ui-avatars.com/api/?name=Admin&background=transparent&color=000&bold=true`;
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-[9px] font-black text-white">
                                            A
                                        </div>
                                    )}
                                </div>
                            </button>

                            {isProfileMenuOpen && (
                                <div className="absolute right-0 top-full mt-2 w-56 border border-white/40 dark:border-white/5 bg-white/90 dark:bg-[#1a1a24]/90 backdrop-blur-xl rounded-[20px] shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
                                    <div className="p-2 space-y-1 font-sans">
                                        <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                                            <p className="text-xs font-bold text-slate-800 dark:text-white">{user?.firstName || 'Admin'} {user?.lastName || ''}</p>
                                            <p className="text-[9px] text-slate-500 truncate">{user?.email || 'admin@artibots.com'}</p>
                                        </div>

                                        <Link
                                            to="/profile"
                                            className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all mb-1"
                                            onClick={() => setIsProfileMenuOpen(false)}
                                        >
                                            <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm">
                                                <UserIcon className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                                            </div>
                                            View Profile
                                        </Link>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-red-600 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-colors"
                                        >
                                            <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm">
                                                <LogOut className="w-3.5 h-3.5 text-red-500" />
                                            </div>
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                </header>

                {/* Main Content Render Area - Tighter padding to give max viewport height */}
                <main className="flex-1 overflow-y-auto p-6 relative">
                    <Outlet />
                </main>

                {/* Floating Chatbot Assistant */}
                <button
                    onClick={() => setIsChatbotOpen(true)}
                    className="
                        fixed bottom-4 right-4 z-[70]
                        w-20 h-20
                        flex items-end justify-center
                        transition-all duration-300 ease-out
                        hover:scale-105 hover:-translate-y-1
                        group focus:outline-none cursor-pointer
                    "
                    title="AI Assistant"
                >
                    <div className="relative w-full h-full">
                        <img
                            src="/public/Assets/Avatar.png"
                            alt="chatbot"
                            className="absolute inset-0 w-full h-full object-contain drop-shadow-2xl mix-blend-screen transition-opacity duration-300 opacity-100 group-hover:opacity-0"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                            }}
                        />
                        <img
                            src="/public/Assets/Helo.png"
                            alt="chatbot-active"
                            className="absolute inset-0 w-full h-full object-contain drop-shadow-2xl mix-blend-screen transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                            }}
                        />
                    </div>
                </button>

            </div>
        </div>
    );
};

export default AdminLayout;
