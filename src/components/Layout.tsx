import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckCircle, Calendar, Star, MessageSquare, Users, MoreHorizontal, Settings, LogOut, Search, Bell, Megaphone, ContactRound, BookOpen, Coffee, Utensils, Bus, IndianRupee, Building, AlertTriangle, Menu, ChevronDown, User as UserIcon, Scale, Folder, BarChart2, Moon, Sun } from 'lucide-react';
import NotificationCenter from './NotificationCenter';
import NotificationPopup from './NotificationPopup';
import api from '../api/axios';
import { useSystemNotification } from '../hooks/useSystemNotification';
import IncomingCallModal from './Communication/IncomingCallModal';
import ActiveCallModal from './Communication/ActiveCallModal';
import EmergencyPopup from './EmergencyPopup';
import { SosButton } from './SosButton';
import CalendarModal from './CalendarModal';
import ChatbotModal from './ChatbotModal';
import AdminLayout from './AdminLayout';


import { useCommunication } from '../context/CommunicationContext';
import { useAuth } from '../context/AuthContext';

const Layout: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState<any>(null);
    const { activeCall } = useCommunication();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);
    const [isSidebarHovered, setIsSidebarHovered] = useState(false);
    const [isActiveItemHovered, setIsActiveItemHovered] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const profileMenuRef = useRef<HTMLDivElement>(null);
    const { requestPermission, triggerNotification } = useSystemNotification();
    const wasCallActive = useRef(false);
    // Add HelpCircle to imports if missing, or use AlertTriangle/similar
    const { HelpCircle } = { HelpCircle: AlertTriangle }; // Fallback if HelpCircle not imported, but we check imports.
    // Actually HelpCircle is probably not imported in the original file, let me check.
    // I added all imports in the first chunk, so it should be fine.

    // Theme State - System Default + Manual Override
    const [isDark, setIsDark] = useState(() => {
        try {
            if (typeof window !== 'undefined') {
                // 1. Check Local Storage (Manual Override)
                const stored = localStorage.getItem('theme');
                if (stored !== null) {
                    return stored === 'dark';
                }
                // 2. Fallback to System Preference
                return window.matchMedia('(prefers-color-scheme: dark)').matches;
            }
        } catch (e) { console.error(e); }
        return false; // Fallback default
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDark) {
            root.classList.add('dark');
            root.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.classList.remove('dark');
            root.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (!storedToken || !storedUser) {
            navigate("/login");
        } else {
            setUser(JSON.parse(storedUser));
            setIsLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
                setIsProfileMenuOpen(false);
            }
        };

        if (isProfileMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isProfileMenuOpen]);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/profile/me');
                setUser(response.data);
                localStorage.setItem('user', JSON.stringify(response.data));
            } catch (error) {
                console.error('Failed to fetch profile', error);
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    setUser(JSON.parse(userStr));
                }
            } finally {
                // Add a small delay for smoother transition or just set false
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: CheckCircle, label: 'Tasks', path: '/tasks' },
        { icon: Folder, label: 'Projects', path: '/projects' },
        { icon: Calendar, label: 'Leaves', path: '/leaves' },
        { icon: Star, label: 'Performance', path: '/performance' },
        { icon: Megaphone, label: 'Announcements', path: '/announcements' },
        { icon: MessageSquare, label: 'Support', path: '/support' },
        { icon: ContactRound, label: 'Contact', path: '/contact' },
        { icon: Users, label: 'Team Chat', path: '/teams' },
        { icon: BookOpen, label: 'Self Development', path: '/development' },
        { icon: Utensils, label: 'Utilities', path: '/utilities' },
        { icon: Bus, label: 'Transport', path: '/transport' },
        { icon: IndianRupee, label: 'Finance', path: '/finance' },
        { icon: Scale, label: 'Legal', path: '/legal' },
        { icon: Users, label: 'Employees', path: '/employees', hidden: user?.role !== 'SUPER_ADMIN' },
        { icon: Building, label: 'Departments', path: '/departments', hidden: user?.role !== 'SUPER_ADMIN' },
        { icon: AlertTriangle, label: 'SOS Console', path: '/admin/sos', hidden: user?.role !== 'SUPER_ADMIN' },
    ];

    const SUPER_ADMIN_MENU_ITEMS = [
        { label: 'Overview', icon: LayoutDashboard, path: '/' },
        { label: 'Global Analytics', icon: BarChart2, path: '/admin/analytics' },
        { label: 'Projects', icon: Folder, path: '/projects' },
        { label: 'Tasks', icon: CheckCircle, path: '/tasks' },
        { label: 'Support', icon: MessageSquare, path: '/support' },
        { label: 'SOS Console', icon: AlertTriangle, path: '/admin/sos-console' },
        { label: 'Departments', icon: Building, path: '/departments' },
        { label: 'Employees', icon: UserIcon, path: '/employees' },
        { label: 'Attendance', icon: UserIcon, path: '/attendance' },
        { label: 'Leaves', icon: Calendar, path: '/leaves' },
        { label: 'Contact Center', icon: ContactRound, path: '/contact' },
        { label: 'Teams', icon: Users, path: '/teams' },
        { label: 'Self development', icon: BookOpen, path: '/development' },
        { label: 'Food & Pantry', icon: Utensils, path: '/admin/food-pantry' },
        { label: 'Transport', icon: Bus, path: '/transport' },
        { label: 'Finance', icon: IndianRupee, path: '/finance' },
        { label: 'Legal', icon: Scale, path: '/legal' },
        { label: 'Announcement', icon: Megaphone, path: '/announcements' },
    ];

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-[#FDFBF7]">
                <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const toggleTheme = (e?: React.MouseEvent) => {
        if (e) e.preventDefault();
        setIsDark(prev => !prev);
    };

    // If Super Admin, render clean layout without global styles/wrappers
    if (user?.role === 'SUPER_ADMIN') {
        return (
            <div
                style={{ backgroundColor: isDark ? '#050505' : '#BFC9D1', color: isDark ? '#E2E8F0' : '#1e293b' }}
                className={`h-screen w-screen bg-[#BFC9D1] dark:bg-[#050505] text-slate-800 dark:text-slate-100 font-sans selection:bg-cyan-500/30 overflow-hidden flex fixed inset-0 transition-colors duration-300 ${isDark ? 'dark' : ''}`}
            >
                <EmergencyPopup />
                <IncomingCallModal />
                <ActiveCallModal />

                {/* ================= SIDEBAR ================= */}
                <aside
                    style={{ backgroundColor: isDark ? '#050505' : '#BFC9D1' }}
                    className="w-72 bg-[#BFC9D1] dark:bg-[#050505] flex-shrink-0 flex flex-col py-6 fixed top-0 bottom-0 left-0 z-40 border-r border-white/5 shadow-[0px_4px_8px_#bebebe] dark:shadow-none overflow-hidden transition-colors duration-300">
                    {/* LOGO AREA */}
                    <div className="flex items-center justify-center mb-8">
                        <div
                            className="relative group cursor-pointer transition-transform duration-300 hover:-translate-y-1"
                            onClick={() => navigate('/')}
                        >
                            <img
                                src="/logo.svg"
                                alt="Logo"
                                className="w-16 h-16 transition-all duration-300 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] drop-shadow-[0_0_15px_rgba(0,240,255,0.4)] group-hover:scale-110 group-hover:drop-shadow-[0_15px_20px_rgba(0,0,0,0.6)] group-hover:drop-shadow-[0_0_25px_rgba(0,240,255,0.6)]"
                            />
                        </div>
                    </div>

                    {/* SCROLLABLE MENU AREA */}
                    <div className="flex-1 overflow-y-auto px-4 space-y-2 [&::-webkit-scrollbar]:hidden">
                        {/* MAIN MENU */}
                        <nav className="space-y-2 mb-8">
                            {SUPER_ADMIN_MENU_ITEMS.map((item, index) => {
                                const isActive = location.pathname === item.path ||
                                    (item.label === 'Overview' && location.pathname === '/') ||
                                    (item.path === '/admin/food-pantry' && location.pathname === '/admin/food-pantry');
                                return (
                                    <button
                                        key={index}
                                        onClick={() => navigate(item.path)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 font-bold text-[18px] tracking-wide border-y border-r border-l-[4px] border-transparent
                                            ${isActive
                                                ? (isDark
                                                    ? 'bg-[#000000] text-[#8fd8f9] border-l-[#8fd8f9] shadow-[inset_2px_2px_5px_rgba(0,0,0,0.7),inset_-1px_-1px_2px_rgba(255,255,255,0.05)]'
                                                    : 'bg-[#E5E5E5] text-[#8fd8f9] border-l-[#8fd8f9] shadow-[inset_4px_4px_8px_rgba(0,0,0,0.35),inset_-4px_-4px_8px_rgba(255,255,255,0.7)]')
                                                : (isDark
                                                    ? 'text-slate-400 hover:shadow-neu-dark'
                                                    : 'text-slate-500 hover:shadow-[5px_5px_10px_rgba(0,0,0,0.35),-5px_-5px_10px_rgba(255,255,255,0.6)]')
                                            }
                                        `}
                                    >
                                        <item.icon className="w-6 h-6" />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="mt-auto space-y-3 pb-6">
                            <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-bold text-[18px] tracking-wide border border-transparent hover:border-white/5 ${isDark ? 'text-slate-400 hover:shadow-neu-dark' : 'text-slate-500 hover:shadow-[5px_5px_10px_rgba(0,0,0,0.35),-5px_-5px_10px_rgba(255,255,255,0.6)]'}`}>
                                <Settings className="w-6 h-6" />
                                <span className='text-[18px]'>Setting</span>
                            </button>
                            <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-bold text-[18px] tracking-wide border border-transparent hover:border-white/5 ${isDark ? 'text-slate-400 hover:shadow-neu-dark' : 'text-slate-500 hover:shadow-[5px_5px_10px_rgba(0,0,0,0.35),-5px_-5px_10px_rgba(255,255,255,0.6)]'}`}>
                                <HelpCircle className="w-6 h-6" />
                                <span className='text-[18px]'>Help & Support</span>
                            </button>
                        </div>
                    </div>
                </aside>

                {/* ================= MAIN CONTENT AREA ================= */}
                <div className="flex-1 ml-72 flex flex-col h-full overflow-hidden">

                    {/* HEADER */}
                    <header
                        style={{ backgroundColor: isDark ? '#050505' : '#BFC9D1' }}
                        className="sticky top-0 z-30 px-8 py-9 flex items-center justify-end gap-12 relative transition-colors duration-300"
                    >
                        {/* Left Title - Metallic Gray 3D */}
                        <div className="relative select-none">
                            <span className="relative inline-block font-black text-[40px] tracking-[0.2em] uppercase" style={{ letterSpacing: '0.15em' }}>
                                {/* DEPTH LAYER (BASE) */}
                                <span aria-hidden className="absolute inset-0 text-black/40 dark:text-white/10 translate-x-[3px] translate-y-[3px] blur-[1px]">ARTIBOTS</span>
                                {/* MID DEPTH */}
                                <span aria-hidden className="absolute inset-0 text-slate-800 dark:text-slate-500 translate-x-[1.5px] translate-y-[1.5px] opacity-60">ARTIBOTS</span>
                                {/* FRONT TEXT */}
                                <span className="relative text-slate-600 dark:text-slate-200 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.1)] dark:drop-shadow-none">ARTIBOTS</span>
                            </span>
                        </div>

                        {/* Right: Search + Actions */}
                        <div className="flex items-center gap-5">

                            {/* Search (Neumorphic Inset) */}
                            <div className={`hidden md:flex items-center px-4 py-2.5 rounded-full w-80 border border-white/5 transition-all
                                ${isDark
                                    ? 'bg-[#101010] shadow-[inset_3px_3px_6px_rgba(0,0,0,0.8)] focus-within:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.9)]'
                                    : 'bg-[#BFC9D1] shadow-[inset_3px_3px_6px_rgba(0,0,0,0.25),inset_-3px_-3px_6px_rgba(255,255,255,0.6)] focus-within:shadow-[inset_5px_5px_10px_rgba(0,0,0,0.35),inset_-5px_-5px_10px_rgba(255,255,255,0.7)]'
                                }`}>
                                <Search className={`w-4 h-4 mr-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                                <input
                                    type="text"
                                    className={`bg-transparent border-none outline-none text-[9px] w-full font-bold
                                        ${isDark ? 'placeholder:text-slate-500 text-slate-200' : 'placeholder:text-slate-600 text-slate-700'}`}
                                />
                            </div>

                            {/* Theme Switcher Button */}
                            <button
                                onClick={toggleTheme}
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group relative border border-white/5
                                    ${isDark
                                        ? 'bg-[#232323] shadow-neu-dark hover:shadow-[5px_5px_10px_rgba(0,1,5,0.6)] active:shadow-[inset_2px_2px_4px_rgba(0,1,5,0.8)]'
                                        : 'bg-[#BFC9D1] shadow-[6px_6px_12px_rgba(0,0,0,0.35),-6px_-6px_12px_rgba(255,255,255,0.6)] hover:shadow-[8px_8px_16px_rgba(0,0,0,0.45),-8px_-8px_16px_rgba(255,255,255,0.7)] active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.35),inset_-3px_-3px_6px_rgba(255,255,255,0.6)]'
                                    }`}
                            >
                                {isDark ? (
                                    <Sun className="w-4 h-4 text-slate-400 dark:text-yellow-400 group-hover:text-yellow-400 transition-colors" />
                                ) : (
                                    <Moon className="w-4 h-4 text-slate-500 group-hover:text-[#8fd8f9] transition-colors" />
                                )}
                            </button>

                            {/* Calendar Widget (Neumorphic Button) */}
                            <button
                                onClick={() => setIsCalendarOpen(true)}
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group relative border border-white/5
                                    ${isDark
                                        ? 'bg-[#232323] shadow-neu-dark hover:shadow-[5px_5px_10px_rgba(0,1,5,0.6)] active:shadow-[inset_2px_2px_4px_rgba(0,1,5,0.8)]'
                                        : 'bg-[#BFC9D1] shadow-[6px_6px_12px_rgba(0,0,0,0.35),-6px_-6px_12px_rgba(255,255,255,0.6)] hover:shadow-[8px_8px_16px_rgba(0,0,0,0.45),-8px_-8px_16px_rgba(255,255,255,0.7)] active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.35),inset_-3px_-3px_6px_rgba(255,255,255,0.6)]'
                                    }`}
                            >
                                <Calendar className={`w-4 h-4 group-hover:text-orange-500 transition-colors ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-yellow-400 rounded-full border border-[#FF9B51]"></span>
                            </button>

                            {/* Notification Widget (Neumorphic Button) */}
                            <div className="relative">
                                <button
                                    onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group relative border border-white/5
                                        ${isDark
                                            ? 'bg-[#232323] shadow-neu-dark hover:shadow-[5px_5px_10px_rgba(0,1,5,0.6)] active:shadow-[inset_2px_2px_4px_rgba(0,1,5,0.8)]'
                                            : 'bg-[#BFC9D1] shadow-[6px_6px_12px_rgba(0,0,0,0.35),-6px_-6px_12px_rgba(255,255,255,0.6)] hover:shadow-[8px_8px_16px_rgba(0,0,0,0.45),-8px_-8px_16px_rgba(255,255,255,0.7)] active:shadow-[inset_3px_3px_6px_rgba(0,0,0,0.35),inset_-3px_-3px_6px_rgba(255,255,255,0.6)]'
                                        }`}
                                >
                                    <Bell className={`w-4 h-4 group-hover:text-orange-500 transition-colors ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#FF9B51]"></span>
                                </button>

                                <NotificationPopup
                                    isOpen={isNotificationOpen}
                                    onClose={() => setIsNotificationOpen(false)}
                                    theme="neumorphic"
                                />
                            </div>

                            <CalendarModal
                                isOpen={isCalendarOpen}
                                onClose={() => setIsCalendarOpen(false)}
                                theme="neumorphic"
                            />

                            {/* Profile (Neumorphic Card) */}
                            <div
                                onClick={() => navigate('/profile')}
                                className={`flex items-center gap-3 pl-2 pr-4 py-1.5 rounded-2xl cursor-pointer transition-all duration-300 border border-white/5
                                    ${isDark
                                        ? 'bg-[#232323] shadow-neu-dark hover:shadow-[5px_5px_10px_rgba(0,1,5,0.6)] active:scale-[0.98]'
                                        : 'bg-[#BFC9D1] shadow-[6px_6px_12px_rgba(0,0,0,0.35),-6px_-6px_12px_rgba(255,255,255,0.6)] hover:shadow-[8px_8px_16px_rgba(0,0,0,0.45),-8px_-8px_16px_rgba(255,255,255,0.7)] active:scale-[0.98]'
                                    }`}
                            >
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 p-[2px] shadow-inner">
                                    <div className="w-full h-full rounded-[10px] overflow-hidden bg-[#EAEFEF]">
                                        {user?.profileImage ? (
                                            <img
                                                src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <img src={`https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=transparent&color=fff`} alt="Profile" className="w-full h-full object-cover opacity-80" />
                                        )}
                                    </div>
                                </div>
                                <div className="hidden lg:block text-left">
                                    <p className="text-[11px] font-black text-slate-800 leading-tight">Arun Jetly</p>
                                    <p className="text-[9px] text-slate-500 font-bold leading-tight uppercase tracking-wider">Super Admin</p>
                                </div>
                                <ChevronDown className="w-3 h-3 text-slate-500" />
                            </div>
                        </div>
                    </header>

                    {/* OVERVIEW CONTENT */}
                    <main className="flex-1 px-6 pt-2 w-full max-w-[1600px] mx-auto pb-4 overflow-y-auto overflow-x-hidden scrollbar-hide">
                        <Outlet />
                    </main>

                </div>
            </div>
        );
    }

    if (user?.role === 'ADMIN') {
        return (
            <AdminLayout
                user={user}
                isDark={isDark}
                toggleTheme={toggleTheme}
                handleLogout={handleLogout}
                isCalendarOpen={isCalendarOpen}
                setIsCalendarOpen={setIsCalendarOpen}
                isNotificationOpen={isNotificationOpen}
                setIsNotificationOpen={setIsNotificationOpen}
                isChatbotOpen={isChatbotOpen}
                setIsChatbotOpen={setIsChatbotOpen}
            />
        );
    }

    return (
        <div className="flex h-screen bg-[#FDFBF7] font-sans text-base-deep overflow-hidden relative selection:bg-accent-yellow selection:text-base-deep">
            {/* Background Gradients */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[20%] w-[600px] h-[600px] blur-orb bg-[var(--accent-yellow-light)] opacity-40 mix-blend-multiply filter blur-[100px] rounded-full animate-liquid-blob-1"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] blur-orb bg-[#E0F2FE] opacity-40 mix-blend-multiply filter blur-[80px] rounded-full animate-liquid-blob-2"></div>
            </div>

            <EmergencyPopup />
            <IncomingCallModal />
            <ActiveCallModal />
            <CalendarModal isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} />
            <ChatbotModal isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                ></div>
            )}

            {/* BRANDING: Logo Fixed Top Left (Floating Above Sidebar) - Hide for Super Admin */}
            {user?.role !== 'SUPER_ADMIN' && (
                <div
                    className="fixed top-4 left-8 z-[60] cursor-pointer group"
                    onClick={() => navigate('/')}
                >
                    <div className="relative">
                        {/* Logo with Contoured Depth & Glow */}
                        <img
                            src="/logo.svg"
                            alt="Logo"
                            className="
    relative w-16 h-16
    transition-all duration-500
    group-hover:scale-110
    group-hover:-translate-y-1

    drop-shadow-[0_8px_10px_rgba(0,0,0,0.75)]
    drop-shadow-[0_0_10px_rgba(0,240,255,0.35)]
    group-hover:drop-shadow-[0_12px_14px_rgba(0,0,0,0.85)]
    group-hover:drop-shadow-[0_0_18px_rgba(0,240,255,0.5)]
  "
                        />

                    </div>
                </div>
            )}

            {/* BRANDING: Text Fixed Top Center - Hide for Super Admin */}
            {user?.role !== 'SUPER_ADMIN' && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[40] select-none pointer-events-none">
                    <span className="relative inline-block font-black text-5xl tracking-[0.15em] uppercase center">

                        {/* DEPTH LAYER (BASE) */}
                        <span
                            aria-hidden
                            className="
        absolute inset-0
        text-black
        translate-x-[3px] translate-y-[3px]
        opacity-70
        blur-[0.3px]
      "
                        >
                            ARTIBOTS
                        </span>

                        {/* MID DEPTH */}
                        <span
                            aria-hidden
                            className="
        absolute inset-0
        text-black
        translate-x-[1.5px] translate-y-[1.5px]
        opacity-45
      "
                        >
                            ARTIBOTS
                        </span>

                        {/* FRONT TEXT */}
                        <span className="relative text-gray-400 drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]">
                            ARTIBOTS
                        </span>

                    </span>
                </div>
            )}




            {/* VISUAL SIDEBAR RAIL (FIXED BACKGROUND) - Hide for Super Admin */}
            {user?.role !== 'SUPER_ADMIN' && (
                <div
                    className={`fixed z-40 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]
                    /* Mobile: Full Height, Left 0 */
                    top-0 left-0 bottom-0
                    /* Desktop: Fixed, Top 28, Left 6 */
                    md:top-28 md:bottom-6 md:left-6 md:rounded-[32px] md:border md:border-white/60
                    bg-white/50 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.1)]
                    ${isMobileMenuOpen ? 'w-72 translate-x-0' : 'w-24 -translate-x-full md:translate-x-0'}
                `}
                >
                    {/* Yellow Blur Backdrop */}
                    <div className="absolute top-[-10%] left-[-20%] w-[150%] h-[50%] bg-accent-yellow opacity-10 blur-3xl pointer-events-none"></div>
                </div>
            )}

            {/* INTERACTIVE SIDEBAR WRAPPER (SCROLL & POPOUT CONTAINER) - Hide for Super Admin */}
            {user?.role !== 'SUPER_ADMIN' && (
                <aside
                    className={`fixed z-50 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]
                    flex flex-col py-4 group pointer-events-none /* Click-through empty space */
                    /* Mobile: Full Height, Left 0 */
                    top-0 left-0 bottom-0
                    /* Desktop: Floating, Top 28, Left 6 */
                    md:top-28 md:bottom-6 md:left-6 md:rounded-[32px]
                    /* Wide enough for popped out item but transparent */
                    ${isMobileMenuOpen
                            ? 'translate-x-0 w-72 px-4 shadow-none overflow-hidden'
                            : 'w-72 -translate-x-full md:translate-x-0 overflow-visible' /* w-72 to allow popout, overflow-visible on wrapper? No, overflow-y-auto on nav */
                        }
                `}
                >

                    {/* Nav Items - Scrollable */}
                    <nav className="flex-1 w-full space-y-2 overflow-y-auto [&::-webkit-scrollbar]:hidden px-4 pt-2 relative z-10 pointer-events-none">
                        {navItems.filter((item: any) => !item.hidden).map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    title={item.label}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    onMouseEnter={() => isActive && setIsActiveItemHovered(true)}
                                    onMouseLeave={() => isActive && setIsActiveItemHovered(false)}
                                    className={`relative flex items-center gap-3 px-3 py-3 rounded-2xl font-bold text-[11px] transition-all duration-[200ms] ease-[cubic-bezier(0.25,1,0.5,1)] group/item overflow-visible h-12 pointer-events-auto
                                    ${isActive
                                            ? 'bg-slate-300 text-black shadow-xl scale-105 z-50 w-12 hover:w-fit hover:pr-5' /* Collapsed by default, auto-expand on hover */
                                            : 'bg-transparent text-black hover:scale-[1.08] hover:bg-gray-200 hover:shadow-[0_0_15px_rgba(#c0c0c0)] w-12'
                                        }
                                    ${isActive ? 'justify-start pl-4' : 'ml-2 justify-center'}
                                `}
                                >
                                    {/* Active Left Indicator */}
                                    {isActive && (
                                        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1 h-5 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
                                    )}

                                    <div className={`min-w-[1.5rem] flex items-center justify-center relative z-10 transition-all duration-200 group-hover/item:min-w-[1.5rem] ${isActive ? '' : ''}`}>
                                        {/* Icon centered when collapsed, left aligned when expanded - handled by flex gap and standard flow */}
                                        <Icon className={`w-5 h-5 transition-transform duration-[200ms] ease-out ${isActive ? 'rotate-3 scale-100' : ''}`} />
                                    </div>

                                    <span className={`whitespace-nowrap transition-all duration-[200ms] font-bold tracking-wide relative z-10
                                     ${isActive ? 'opacity-0 -translate-x-4 w-0 hidden group-hover/item:opacity-100 group-hover/item:translate-x-0 group-hover/item:w-auto group-hover/item:block' : 'hidden'}
                                `}>
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>
            )}

            {/* Main Content Wrapper */}
            <div className={`flex-1 flex flex-col min-w-0 overflow-hidden relative transition-all duration-500 z-10 
                ${user?.role === 'SUPER_ADMIN' ? 'ml-0' : (isActiveItemHovered ? 'md:ml-60' : 'md:ml-32')}
            `}>

                {/* Top Header: Actions Only - Hidden for Super Admin to allow custom dashboard header */}
                {user?.role !== 'SUPER_ADMIN' && (
                    <header className="px-8 py-6 flex items-center justify-end z-[40] sticky top-0 pointer-events-none">
                        {/* Mobile Menu Toggle */}
                        <div className="absolute left-4 top-6 pointer-events-auto md:hidden">
                            <button onClick={() => setIsMobileMenuOpen(true)}>
                                <Menu className="w-8 h-8 text-base-deep" />
                            </button>
                        </div>

                        {/* Right Actions Cluster */}
                        <div className="flex items-center gap-3 pointer-events-auto">

                            {/* SOS Button */}
                            <SosButton variant="header" />

                            {/* Calendar */}
                            <button
                                onClick={() => setIsCalendarOpen(true)}
                                className="w-12 h-12 bg-white/80 backdrop-blur-xl rounded-full flex items-center justify-center shadow-lg shadow-black/20 border border-white/60 hover:shadow-xl hover:shadow-black/30 hover:scale-105 active:scale-95 transition-all duration-300 ease-out group relative z-50 hover:-translate-y-0.5"
                            >
                                <Calendar className="w-5 h-5 text-slate-700 group-hover:text-black transition-colors" />
                                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-accent-yellow rounded-full border border-white shadow-sm"></span>
                            </button>


                            {/* Enable System Notifications Button (if needed) */}


                            {/* Notification Center */}
                            <div className="w-12 h-12 bg-white/80 backdrop-blur-xl rounded-full flex items-center justify-center shadow-lg shadow-black/20 border border-white/60 hover:shadow-xl hover:shadow-black/30 hover:scale-105 active:scale-95 transition-all duration-300 ease-out hover:-translate-y-0.5 z-50 cursor-pointer group">
                                <div className="group-hover:animate-swing"> {/* Slight shake/swing on hover if supported, else just scaling from parent */}
                                    <NotificationCenter />
                                </div>
                            </div>

                            {/* Profile */}
                            <div className="pl-2 relative" ref={profileMenuRef}>
                                <button
                                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                    className="relative group outline-none ml-2"
                                >
                                    <div className="flex items-center gap-3 pl-5 pr-1 py-1 bg-white/60 backdrop-blur-md rounded-full border border-white/50 shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-300 hover:scale-105 active:scale-95">
                                        <div className="hidden md:flex flex-col items-end">
                                            <span className="font-bold text-[11px] text-slate-900 leading-none tracking-tight">{user?.firstName}</span>
                                            <span className="text-[7px] text-slate-600 font-semibold leading-none mt-1 uppercase tracking-wide opacity-80">{user?.role?.replace('_', ' ') || 'Employee'}</span>
                                        </div>
                                        <div className="w-11 h-11 rounded-full p-0.5 bg-white backdrop-blur-xl border border-white shadow-inner" style={{ transform: 'translateZ(0)', isolation: 'isolate', borderRadius: '50%', overflow: 'hidden' }}>
                                            {user?.profileImage ? (
                                                <img
                                                    src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`}
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        target.onerror = null; // Prevent infinite loop
                                                        target.src = `https://ui-avatars.com/api/?name=${user?.firstName}&background=random`;
                                                    }}
                                                    alt="Profile"
                                                    className="w-full h-full rounded-full object-cover"

                                                />
                                            ) : (
                                                <div className="w-full h-full rounded-full bg-accent-yellow flex items-center justify-center text-[18px] font-bold text-base-deep shadow-inner">
                                                    {user?.firstName?.charAt(0) || 'U'}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                </button>

                                {/* Dropdown Menu */}
                                {isProfileMenuOpen && (
                                    <div className="absolute right-0 top-full mt-2 w-60 bg-white/90 backdrop-blur-xl border border-white/50 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
                                        <div className="p-2 space-y-1">
                                            <div className="px-3 py-3 border-b border-gray-100 mb-1">
                                                <p className="text-[11px] font-bold text-slate-800">{user?.firstName} {user?.lastName}</p>
                                                <p className="text-[7px] text-slate-500 truncate">{user?.email}</p>
                                            </div>

                                            <Link
                                                to="/profile"
                                                className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all mb-1"
                                                onClick={() => setIsProfileMenuOpen(false)}
                                            >
                                                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-600 shadow-sm">
                                                    <UserIcon className="w-4 h-4" />
                                                </div>
                                                View Profile
                                            </Link>

                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-red-500 shadow-sm">
                                                    <LogOut className="w-4 h-4" />
                                                </div>
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>
                )}

                {/* Page Content - Adjusted padding for fixed logo/header */}
                <main className="flex-1 overflow-y-auto px-5 pt-4 pb-5 scroll-smooth custom-scrollbar">
                    <Outlet />
                </main>

                {/* Floating Chatbot Button (3D Style) */}
                <button
                    onClick={() => setIsChatbotOpen(true)}
                    className="
                        fixed bottom-4 right-4 z-[70]
                        w-32 h-32
                        flex items-end justify-center
                        transition-all duration-900 ease-out
                        hover:scale-105 hover:-translate-y-2
                        group focus:outline-none cursor-pointer
                    "
                    title="AI Assistant"
                >
                    <div className="relative w-full h-full">
                        <img
                            src="/public/Assets/Avatar.png"
                            alt="chatbot"
                            className="absolute inset-0 w-full h-full object-cover drop-shadow-2xl mix-blend-screen transition-opacity duration-300 opacity-100 group-hover:opacity-0"
                        />
                        <img
                            src="/public/Assets/Helo.png"
                            alt="chatbot-active"
                            className="absolute inset-0 w-full h-full object-cover drop-shadow-2xl mix-blend-screen transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                        />
                    </div>
                </button>
            </div>
        </div >
    );
};

export default Layout;
