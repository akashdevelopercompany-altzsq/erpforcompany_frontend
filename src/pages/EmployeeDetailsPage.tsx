import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
    User, Mail, Phone, MapPin, Briefcase, Calendar, Shield,
    Activity, TrendingUp, CheckCircle, Clock, FileText, Download,
    Award, Star, AlertTriangle, Layers, BookOpen, Upload, File,
    MessageSquare, Heart, IndianRupee, ChevronRight, Users
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

// --- THEME CONSTANTS ---
// --- THEME CONSTANTS ---
const BG_COLOR = "bg-transparent min-h-screen text-slate-800 dark:text-slate-100 font-sans selection:bg-cyan-500/30";
const NEUMORPHIC_CARD = "bg-[#E5E5E5] dark:bg-[#0F0F0F] rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-hidden group transition-all duration-300 hover:translate-y-1 hover:shadow-[10px_10px_20px_#bebebe,10px_10px_20px_#ffffff] dark:hover:shadow-neu-dark";
const NEUMORPHIC_INSET = "bg-[#EAEFEF] dark:bg-[#151515] rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/50 dark:border-white/5";
const ICON_BTN = "p-3 rounded-xl bg-[#E5E5E5] dark:bg-[#151515] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all text-cyan-600 dark:text-cyan-400 active:scale-95 border border-white/60 dark:border-white/5";

// --- MOCK DATA FOR CHARTS ---

// 1. Week Data (Mon - Sun)
const weekData = [
    { name: 'Mon', score: 65 },
    { name: 'Tue', score: 72 },
    { name: 'Wed', score: 68 },
    { name: 'Thu', score: 85 },
    { name: 'Fri', score: 90 },
    { name: 'Sat', score: 75 },
    { name: 'Sun', score: 60 },
];

// 2. Month Data (Week 1 - Week 5)
const monthData = [
    { name: 'Week 1', score: 70 },
    { name: 'Week 2', score: 82 },
    { name: 'Week 3', score: 78 },
    { name: 'Week 4', score: 92 },
    { name: 'Week 5', score: 88 },
];

// 3. Year Data (Jan - Dec)
const yearData = [
    { name: 'Jan', score: 65 },
    { name: 'Feb', score: 70 },
    { name: 'Mar', score: 75 },
    { name: 'Apr', score: 68 },
    { name: 'May', score: 80 },
    { name: 'Jun', score: 85 },
    { name: 'Jul', score: 90 },
    { name: 'Aug', score: 88 },
    { name: 'Sep', score: 92 },
    { name: 'Oct', score: 95 },
    { name: 'Nov', score: 85 },
    { name: 'Dec', score: 80 },
];

const skillData = [
    { name: 'Skill', value: 85, color: '#06b6d4' }, // Cyan
    { name: 'Gap', value: 15, color: 'transparent' }
];

const taskTimeData = [
    { name: 'Completed', value: 92, color: '#0891b2' }, // Darker Cyan
    { name: 'Remaining', value: 8, color: 'transparent' }
];

const efficiencyData = [
    { name: 'Efficient', value: 88, color: '#22d3ee' },
    { name: 'Inefficient', value: 12, color: 'transparent' }
];


const EmployeeDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('Month'); // Week, Month, Year

    // Dynamic Data Selection
    const getChartData = () => {
        switch (timeRange) {
            case 'Week': return weekData;
            case 'Year': return yearData;
            case 'Month': default: return monthData;
        }
    };

    const currentData = getChartData();


    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get(`/profile/${id}`);
                setUser(res.data);
            } catch (error) {
                console.error("Failed to fetch employee", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-transparent">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
        </div>
    );
    if (!user) return <div className="text-center p-10 bg-transparent text-slate-500 dark:text-slate-400">Employee not found</div>;

    // Helper for circular charts
    const MiniDonut = ({ data, color, label, subLabel }: any) => (
        <div className="flex flex-col items-center">
            <div className="relative w-24 h-24">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={30}
                            outerRadius={40}
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                            stroke="none"
                        >
                            <Cell fill={color} style={{ filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.1))' }} />
                            <Cell fill="transparent" />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-sm font-black text-slate-600 dark:text-slate-300">{data[0].value}%</span>
                </div>
            </div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-1 text-center">{label}</p>
        </div>
    );

    return (
        <div className={BG_COLOR}>
            <div className="p-6 max-w-[1800px] mx-auto pb-32">

                {/* Header Navigation */}
                <div className="flex items-center gap-4 mb-8 text-slate-500">
                    <button onClick={() => navigate('/employees')} className={ICON_BTN}>
                        <ChevronRight className="w-4 h-4 rotate-180" />
                    </button>
                    <span className="text-xl font-bold text-slate-400 dark:text-slate-500 cursor-pointer hover:text-cyan-600 dark:hover:text-cyan-400 uppercase tracking-tight" onClick={() => navigate('/employees')}>Employees</span>
                    <ChevronRight className="w-5 h-5 opacity-50" />
                    <span className="text-xl font-black text-cyan-700 dark:text-cyan-400 uppercase tracking-tight">{user.employee?.firstName} {user.employee?.lastName}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* --- LEFT COLUMN: VERTICAL PROFILE CARD (Span 3) --- */}
                    <div className="lg:col-span-3 space-y-6">
                        <div className={`${NEUMORPHIC_CARD} flex flex-col items-center text-center h-full`}>
                            {/* Profile Picture */}
                            <div className="relative mb-6">
                                <div className="w-40 h-40 rounded-[40px] shadow-[inset_2px_2px_5px_rgba(0,0,1,0.1),inset_-2px_-2px_5px_rgba(255,255,255,1)] dark:shadow-neu-pressed-dark border-[6px] border-[#E5E5E5] dark:border-[#0F0F0F] overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-100 to-white dark:from-[#151515] dark:to-[#0a0a0a]">
                                    {user.profileImage ? (
                                        <img src={user.profileImage.startsWith('http') ? user.profileImage : `${api.defaults.baseURL}${user.profileImage.startsWith('/') ? user.profileImage.slice(1) : user.profileImage}`} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-5xl font-black text-slate-300 dark:text-slate-600">{user.employee?.firstName?.[0]}</span>
                                    )}
                                </div>
                                <div className="absolute bottom-2 right-2 p-2 rounded-xl bg-[#E5E5E5] dark:bg-[#151515] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5">
                                    <Shield className="w-5 h-5" />
                                </div>
                            </div>

                            {/* Name & Role */}
                            <h2 className="text-2xl font-black text-slate-700 dark:text-slate-200 tracking-tight mb-1 uppercase">{user.employee?.firstName} {user.employee?.lastName}</h2>
                            <p className="text-sm font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest mb-1">{user.employee?.jobTitle || 'No Title'}</p>
                            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-8">{user.department?.name || 'Department N/A'}</p>

                            {/* Micro Charts Row */}
                            <div className="flex gap-4 mb-8 w-full justify-center">
                                <MiniDonut data={skillData} color="#06b6d4" label="Skill Level" />
                                <MiniDonut data={taskTimeData} color="#0891b2" label="Task Time" />
                            </div>

                            {/* Professional Details List */}
                            <div className="w-full space-y-4 text-left">
                                <div className="flex items-center gap-4 p-3 rounded-2xl transition hover:bg-white/30 dark:hover:bg-white/5">
                                    <div className={`p-2 rounded-lg ${NEUMORPHIC_INSET} text-cyan-600 dark:text-cyan-400 bg-transparent shadow-none border-none ring-1 ring-white/20`}><Mail className="w-4 h-4" /></div>
                                    <div className="overflow-hidden">
                                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Email</p>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 rounded-2xl transition hover:bg-white/30 dark:hover:bg-white/5">
                                    <div className={`p-2 rounded-lg ${NEUMORPHIC_INSET} text-cyan-600 dark:text-cyan-400 bg-transparent shadow-none border-none ring-1 ring-white/20`}><Phone className="w-4 h-4" /></div>
                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Phone</p>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{user.employee?.phone || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 rounded-2xl transition hover:bg-white/30 dark:hover:bg-white/5">
                                    <div className={`p-2 rounded-lg ${NEUMORPHIC_INSET} text-cyan-600 dark:text-cyan-400 bg-transparent shadow-none border-none ring-1 ring-white/20`}><Calendar className="w-4 h-4" /></div>
                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Joined</p>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{user.employee?.joinDate ? new Date(user.employee.joinDate).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 rounded-2xl transition hover:bg-white/30 dark:hover:bg-white/5">
                                    <div className={`p-2 rounded-lg ${NEUMORPHIC_INSET} text-cyan-600 dark:text-cyan-400 bg-transparent shadow-none border-none ring-1 ring-white/20`}><MapPin className="w-4 h-4" /></div>
                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Location</p>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{user.employee?.address || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* --- RIGHT COLUMN: DASHBOARD GRID (Span 9) --- */}
                    <div className="lg:col-span-9 space-y-6">

                        {/* ROW 1: Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                { label: 'Leave Taken', value: '12 Days', sub: 'Calculated', icon: Calendar, color: 'text-orange-500' },
                                { label: 'Tasks Done', value: '45', sub: 'This Month', icon: CheckCircle, color: 'text-green-500' },
                                { label: 'Pending Tasks', value: '3', sub: 'High Priority', icon: Clock, color: 'text-red-500' },
                                { label: 'Tickets', value: '2', sub: 'Support / Wellness', icon: MessageSquare, color: 'text-purple-500' },
                            ].map((stat, i) => (
                                <div key={i} className={NEUMORPHIC_CARD}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-xl bg-[#E5E5E5] dark:bg-[#151515] shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:shadow-[5px_5px_10px_rgba(0,0,0,0.6),-5px_-5px_10px_rgba(255,255,255,0.05)] ${stat.color} border border-white/50 dark:border-white/5`}>
                                            <stat.icon className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-700 dark:text-slate-200">{stat.value}</h3>
                                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1">{stat.label}</p>
                                    <p className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 mt-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>{stat.sub}</p>
                                </div>
                            ))}
                        </div>

                        {/* ROW 2: Performance Chart */}
                        <div className={NEUMORPHIC_CARD}>
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-lg font-black text-slate-700 dark:text-slate-200 flex items-center gap-3 uppercase tracking-tight">
                                    <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" /> Performance Analysis
                                </h3>
                                {/* Filter Pills */}
                                <div className={`flex ${NEUMORPHIC_INSET} p-1`}>
                                    {['Week', 'Month', 'Year'].map(t => (
                                        <button
                                            key={t}
                                            onClick={() => setTimeRange(t)}
                                            className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all uppercase tracking-wide ${timeRange === t ? 'bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500 hover:text-cyan-500'}`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="h-[250px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={currentData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorPerf" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.3} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.3)' }}
                                            itemStyle={{ color: '#22d3ee', fontWeight: 'bold' }}
                                            labelStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="score"
                                            stroke="#06b6d4"
                                            strokeWidth={4}
                                            fillOpacity={1}
                                            fill="url(#colorPerf)"
                                            filter="drop-shadow(0px 4px 6px rgba(6,182,212,0.3))"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* ROW 3: Status Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Performance Score */}
                            <div className={NEUMORPHIC_CARD}>
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="p-2 bg-cyan-100 dark:bg-cyan-900/20 rounded-lg text-cyan-600 dark:text-cyan-400"><Award className="w-5 h-5" /></div>
                                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Perf. Score</span>
                                </div>
                                <div className="text-4xl font-black text-slate-700 dark:text-slate-200 mt-2">8.5<span className="text-lg text-slate-400 dark:text-slate-600">/10</span></div>
                                <div className="mt-4 h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                                    <div className="h-full bg-cyan-500 w-[85%] rounded-full shadow-[2px_0_5px_rgba(0,0,0,0.2)]"></div>
                                </div>
                            </div>

                            {/* Hike Status */}
                            <div className={NEUMORPHIC_CARD}>
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400"><TrendingUp className="w-5 h-5" /></div>
                                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Hike Status</span>
                                </div>
                                <div className="text-4xl font-black text-purple-600 dark:text-purple-400 mt-2">12%<span className="text-lg text-slate-400 dark:text-slate-600 ml-2">Proposed</span></div>
                                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-2">Effective: <span className="text-slate-600 dark:text-slate-300">Apr 2026</span></p>
                            </div>

                            {/* Total Salary */}
                            <div className={NEUMORPHIC_CARD}>
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg text-green-600 dark:text-green-400"><IndianRupee className="w-5 h-5" /></div>
                                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Gross Salary</span>
                                </div>
                                <div className="text-3xl font-black text-slate-700 dark:text-slate-200 mt-2">{user.employee?.salary && user.employee.salary !== 'Confidential' ? `₹${user.employee.salary}` : 'Confidential'}</div>
                                <p className="text-xs font-bold text-green-500 dark:text-green-400 mt-2 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Paid for this month</p>
                            </div>
                        </div>

                        {/* ROW 4: Efficiency, Activities, Uploads */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Monthly Efficiency */}
                            <div className={`${NEUMORPHIC_CARD} flex flex-col items-center justify-center`}>
                                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6 w-full text-left">Monthly Efficiency</h3>
                                <div className="relative w-48 h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={efficiencyData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                startAngle={90}
                                                endAngle={-270}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {efficiencyData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} style={{ filter: 'drop-shadow(4px 4px 8px rgba(0,0,0,0.2))' }} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <span className="text-4xl font-black text-slate-700 dark:text-slate-200">88%</span>
                                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Productive</span>
                                    </div>
                                </div>
                            </div>

                            {/* Employee Activities */}
                            <div className={NEUMORPHIC_CARD}>
                                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">Recent Activities</h3>
                                <div className="space-y-4 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                                    {[
                                        { title: 'Task Submitted', desc: 'Frontend API Integration', time: '2h ago', icon: CheckCircle, color: 'text-green-500' },
                                        { title: 'Course Completed', desc: 'Advanced React Patterns', time: '5h ago', icon: Award, color: 'text-purple-500' },
                                        { title: 'Meeting', desc: 'Design Sync', time: '1d ago', icon: Users, color: 'text-blue-500' },
                                    ].map((act, i) => (
                                        <div key={i} className="flex gap-3 items-start">
                                            <div className={`${NEUMORPHIC_INSET} p-2 ${act.color} bg-transparent border-none ring-1 ring-white/10`}><act.icon className="w-4 h-4" /></div>
                                            <div>
                                                <p className="text-xs font-black text-slate-700 dark:text-slate-300">{act.title}</p>
                                                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500">{act.desc}</p>
                                            </div>
                                            <span className="ml-auto text-[10px] font-bold text-slate-300 dark:text-slate-600">{act.time}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Upload History */}
                            <div className={NEUMORPHIC_CARD}>
                                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">Upload History</h3>
                                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                                    {user.employee?.documents?.slice(0, 4).map((doc: any, i: number) => (
                                        <div key={i} className={`flex items-center gap-3 p-3 rounded-2xl bg-[#EAEFEF] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.6),inset_-2px_-2px_4px_rgba(255,255,255,0.05)] group cursor-pointer hover:shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:hover:shadow-[3px_3px_6px_rgba(0,0,0,0.6),-3px_-3px_6px_rgba(255,255,255,0.05)] transition-all border border-white/50 dark:border-white/5`}>
                                            <div className="p-2 bg-white dark:bg-[#202020] rounded-lg shadow-sm">
                                                <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                                            </div>
                                            <div className="flex-1 overflow-hidden">
                                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{doc.title}</p>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{new Date(doc.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <Download className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-cyan-500" />
                                        </div>
                                    )) || <p className="text-xs text-slate-400 dark:text-slate-600 italic text-center">No uploads found</p>}
                                </div>
                            </div>

                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDetailsPage;
