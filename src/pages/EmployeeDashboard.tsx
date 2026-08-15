import React, { useEffect, useState } from 'react';
import {
    Clock,
    Calendar,
    TrendingUp,
    CheckCircle,
    MessageSquare,
    BarChart2,
    MessageCircle,
    FileText
} from 'lucide-react';
import AttendanceWidget from '../components/AttendanceWidget';
import ChatbotModal from '../components/ChatbotModal';
import { SosButton } from '../components/SosButton';
import CountdownWidget from '../components/CountdownWidget';
import UrgentNotificationModal from '../components/UrgentNotificationModal';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

/* ===============================
   SHARED GLASS CARD STYLE
================================ */
const GLASS_CARD = `emp-card`;

const EDGE_GLOW = `hidden`;

const INNER_PANEL = `bg-white/40 rounded-2xl border border-white/50 shadow-inner`;

const BTN_3D_GLOW = `emp-btn-primary py-2 px-4`;

const BTN_3D_ACTIVE = `emp-btn-primary border-b-0 translate-y-1 !shadow-none !bg-white/50 !text-sky-600`;

/* ===============================
   WEEKLY GRAPH
================================ */
const WeeklyPerformanceGraph = () => {
    const dataPoints = [45, 52, 49, 60, 55, 65, 70];
    const step = 100 / (dataPoints.length - 1);

    const points = dataPoints
        .map((v, i) => `${i * step},${100 - v}`)
        .join(' ');

    return (
        <svg viewBox="0 0 100 100" className="w-full h-40">
            <polyline
                points={points}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
};

/* ===============================
   DASHBOARD
================================ */
const DashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState({
        pendingLeaves: 0,
        pendingTasks: 0,
        performanceScore: 85,
        efficiency: 88
    });

    const [isChatOpen, setIsChatOpen] = useState(false);
    const [period, setPeriod] = useState('Weekly');

    // Reminder States
    const [showCountdown, setShowCountdown] = useState(false);
    const [deadline, setDeadline] = useState<Date | null>(null);
    const [urgentModalOpen, setUrgentModalOpen] = useState(false);
    const [urgentMessage, setUrgentMessage] = useState({ title: '', body: '' });

    useEffect(() => {
        const checkTime = () => {
            const now = new Date();
            // Daily Report Deadline: 6:00 PM
            const deadlineTime = new Date();
            deadlineTime.setHours(18, 0, 0, 0);

            // If it's between 5:55 PM and 6:00 PM, show countdown
            const fiveFiftyFive = new Date();
            fiveFiftyFive.setHours(17, 55, 0, 0);

            if (now >= fiveFiftyFive && now < deadlineTime) {
                setShowCountdown(true);
                setDeadline(deadlineTime);
            } else {
                setShowCountdown(false);
            }
        };

        const interval = setInterval(checkTime, 10000); // Check every 10s
        checkTime(); // Initial check

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        // Poll for urgent notifications (simplified connection to Notification system)
        const fetchNotifications = async () => {
            try {
                const res = await api.get('/notifications/me');
                const warnings = res.data.filter((n: any) => n.type === 'WARNING' && !n.read);
                if (warnings.length > 0) {
                    const latest = warnings[0];
                    setUrgentMessage({ title: latest.title, body: latest.body });
                    setUrgentModalOpen(true);

                    // Mark as read so it doesn't pop up again immediately
                    await api.patch(`/notifications/${latest.id}/read`);
                }
            } catch (error) {
                // Silent fail
            }
        };

        const poll = setInterval(fetchNotifications, 30000); // Poll every 30s
        fetchNotifications();

        return () => clearInterval(poll);
    }, []);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) setUser(JSON.parse(userStr));

        // Fetch stats if needed, or keep mock for style copy
        // Restoring basic fetch logic from previous version to ensure data consistency
        const fetchDashboardData = async () => {
            try {
                const [leavesRes, profileRes, tasksRes, performanceRes] = await Promise.all([
                    api.get('/leave/me'),
                    api.get('/profile/me'),
                    api.get('/tasks'),
                    api.get('/performance/analysis?period=MONTHLY')
                ]);

                const pendingLeaves = leavesRes.data.filter((l: any) => l.status === 'PENDING').length;
                const documents = profileRes.data.documents?.length || 0;
                const pendingTasks = tasksRes.data.filter((t: any) => t.status !== 'COMPLETED').length;
                const performanceScore = performanceRes.data?.score || 85;
                const attendanceScore = Math.max(0, 100 - (pendingLeaves * 5));
                const efficiency = Math.round((performanceScore + attendanceScore) / 2);

                setStats({ pendingLeaves, pendingTasks, performanceScore, efficiency });
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            }
        };
        if (userStr) fetchDashboardData();

    }, []);

    if (!user)
        return (
            <div className="h-screen flex items-center justify-center text-slate-400">
                Loading…
            </div>
        );

    return (
        <div className="emp-page space-y-8 p-6 pb-24">

            {/* ================= HERO CARD ================= */}
            <div className={`${GLASS_CARD} p-8`}>
                <div className={EDGE_GLOW} />

                <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
                    <div>
                        <span className="inline-block mb-3 px-4 py-1 text-xs font-semibold uppercase rounded-full bg-white/60 border border-white/50">
                            {new Date().toDateString()}
                        </span>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900">
                            Welcome back, {user.firstName}
                        </h1>
                        <p className="mt-2 text-slate-600">
                            Your workspace overview for today
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/tasks')}
                        className="emp-btn-primary self-start px-6 py-3"
                    >
                        Show My Tasks
                    </button>
                </div>
            </div>


            {/* ================= COUNTDOWN WIDGET (CONDITIONAL) ================= */}
            {
                showCountdown && deadline && (
                    <div className="animate-in slide-in-from-top-4 duration-500">
                        <CountdownWidget
                            targetDate={deadline}
                            title="DAILY REPORT DEADLINE"
                            onComplete={() => setShowCountdown(false)}
                        />
                    </div>
                )
            }

            {/* ================= QUICK ACTIONS ================= */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { icon: FileText, title: 'Reports', value: 'Pending' },
                    { icon: TrendingUp, title: 'Performance', value: 'Good' },
                    { icon: Calendar, title: 'Leaves', value: 'Approved' },
                    { icon: MessageSquare, title: 'IT Support', value: 'Resolved' }
                ].map((item, i) => (
                    <div
                        key={i}
                        className={`${GLASS_CARD} p-6 h-48 cursor-pointer group`}
                        onClick={() => {
                            if (item.title === 'Reports') navigate('/tasks');
                            if (item.title === 'Performance') navigate('/performance');
                            if (item.title === 'Leaves') navigate('/leaves');
                            if (item.title === 'IT Support') navigate('/support');
                        }}
                    >
                        <div className={EDGE_GLOW} />

                        {/* 3D Glow Icon Button */}
                        <div className={`w-14 h-14 mb-4 rounded-2xl flex items-center justify-center group-hover:-translate-y-2 transition-transform duration-300 ${BTN_3D_GLOW}`}>
                            <item.icon className="w-7 h-7 text-slate-800" />
                        </div>

                        <h3 className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">{item.value}</p>
                    </div>
                ))}
            </div>

            {/* ================= ANALYTICS ================= */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Attendance */}
                <div className={`${GLASS_CARD} p-6`}>
                    <div className={EDGE_GLOW} />
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5" /> Attendance
                    </h3>
                    <div className={`${INNER_PANEL} p-4`}>
                        <AttendanceWidget />
                    </div>
                </div>

                {/* Performance */}
                <div className={`lg:col-span-2 ${GLASS_CARD} p-8`}>
                    <div className={EDGE_GLOW} />
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <BarChart2 className="w-5 h-5" /> Performance Analysis
                        </h3>

                        {/* 3D Toggles */}
                        <div className="flex bg-slate-200/50 p-1.5 rounded-xl self-start md:self-auto">
                            {['Weekly', 'Monthly', 'Yearly'].map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPeriod(p)}
                                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${period === p
                                        ? BTN_3D_ACTIVE
                                        : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
                                        }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className={`${INNER_PANEL} p-6`}>
                            <WeeklyPerformanceGraph />
                        </div>

                        <div className={`${INNER_PANEL} p-6 flex flex-col items-center`}>
                            <span className="text-4xl font-black text-slate-900">
                                {stats.efficiency}%
                            </span>
                            <span className="text-xs uppercase tracking-wider text-slate-500 mb-4">
                                Efficiency
                            </span>

                            <button className={`mt-auto w-full py-2 rounded-xl text-sm ${BTN_3D_GLOW}`}>
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= CHAT BUTTON ================= */}
            <button
                onClick={() => setIsChatOpen(true)}
                className="emp-btn-primary fixed bottom-8 right-8 w-16 h-16 !rounded-full text-white shadow-2xl hover:scale-110 flex items-center justify-center z-50"
            >
                <MessageCircle className="w-7 h-7" />
            </button>

            <ChatbotModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

            <UrgentNotificationModal
                isOpen={urgentModalOpen}
                onClose={() => setUrgentModalOpen(false)}
                title={urgentMessage.title}
                message={urgentMessage.body}
                onAction={() => {
                    setUrgentModalOpen(false);
                    navigate('/tasks'); // Navigate to report submission
                }}
                actionLabel="Submit Daily Report"
            />
        </div >
    );
};

export default DashboardPage;
