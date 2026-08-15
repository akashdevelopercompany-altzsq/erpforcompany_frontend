import React, { useState, useEffect } from 'react';
import { Search, MessageSquare, Phone } from 'lucide-react';
import api from '../../api/axios';

import { useCommunication } from '../../context/CommunicationContext';

interface DirectoryUser {
    userId: string;
    displayName: string;
    role: string;
    departmentName: string;
    jobTitle: string;
    avatarInitial: string;
}

interface ContactDirectoryProps {
    onStartMessage: (userId: string) => void;
    onStartCall: (userId: string) => void;
}

export default function ContactDirectory({ onStartMessage, onStartCall }: ContactDirectoryProps) {
    const [users, setUsers] = useState<DirectoryUser[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const { onlineUsers } = useCommunication();


    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }
    }, []);

    useEffect(() => {
        if (currentUser) {
            fetchDirectory();
        }
    }, [search, currentUser]);

    const fetchDirectory = async () => {
        try {
            const res = await api.get(`/communication/directory?q=${search}`);
            let allUsers = res.data.filter((u: any) => u.role !== 'SUPER_ADMIN' && u.userId !== currentUser?.id);

            // Sorting: My Department First
            if (currentUser?.department?.name) { // Assuming user object has department.name populated or we match by ID
                // Fallback: If localStorage user doesn't have department name, we might rely on fetching profile.
                // Ideally backend directory returns departmentName.
                const myDept = currentUser.department?.name || '';

                allUsers.sort((a: DirectoryUser, b: DirectoryUser) => {
                    const aIsMyDept = a.departmentName === myDept;
                    const bIsMyDept = b.departmentName === myDept;
                    if (aIsMyDept && !bIsMyDept) return -1;
                    if (!aIsMyDept && bIsMyDept) return 1;
                    return 0;
                });
            }

            setUsers(allUsers);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Grouping Logic Enhanced
    const groupedUsers = users.reduce((acc, user) => {
        const myDept = currentUser?.department?.name;
        let category = 'Other Departments';

        if (user.role === 'ADMIN') category = 'Management';
        else if (user.departmentName === myDept) category = 'My Team';
        else if (user.departmentName) category = user.departmentName;

        if (!acc[category]) acc[category] = [];
        acc[category].push(user);
        return acc;
    }, {} as Record<string, DirectoryUser[]>);

    // Custom sort for keys to ensure My Team is on top
    const sortedCategories = Object.keys(groupedUsers).sort((a, b) => {
        if (a === 'My Team') return -1;
        if (b === 'My Team') return 1;
        if (a === 'Management') return -1;
        if (b === 'Management') return 1;
        return a.localeCompare(b);
    });

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Search Bar */}
            <div className="p-1 mx-2 mt-2">
                <div className="relative group">
                    <div className="absolute inset-0 bg-blue-400 rounded-[20px] blur-md opacity-10 group-hover:opacity-20 transition-opacity"></div>
                    <div className="relative bg-white/[0.18] backdrop-blur-[40px] rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.03),inset_0_2px_8px_rgba(255,255,255,0.6)] flex items-center p-1.5 border border-white/45">
                        <div className="pl-4 text-slate-400 dark:text-slate-300">
                            <Search size={20} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search colleagues..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full px-4 py-2.5 bg-transparent focus:outline-none text-slate-700 dark:text-slate-200 font-medium placeholder:text-slate-400/80"
                        />
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-2 pb-2 no-scrollbar">
                {loading ? (
                    <div className="text-center py-10 text-slate-400 font-medium animate-pulse">Loading directory...</div>
                ) : (
                    <div className="space-y-10">
                        {sortedCategories.map((category) => (
                            <div key={category} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-5 px-2 flex items-center gap-3 drop-shadow-sm">
                                    <span className={`w-1.5 h-1.5 rounded-full ${category === 'My Team' ? 'bg-neon-blue shadow-[0_0_10px_#7BBDE8]' : 'bg-slate-300'}`}></span>
                                    {category}
                                    <div className="h-px bg-slate-100 flex-1 ml-4 shadow-sm"></div>
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {groupedUsers[category].map((user) => (
                                        <div key={user.userId} className="p-5 flex items-center justify-between group hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 border border-white/45 bg-white/[0.18] backdrop-blur-[40px] rounded-[24px] relative overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.02),inset_0_2px_8px_rgba(255,255,255,0.6)]">
                                            <div className="absolute top-[-30%] left-[-30%] w-[160%] h-[160%] bg-gradient-to-tr from-white/10 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                                            <div className="flex items-center gap-4 flex-1 min-w-0 z-10">
                                                <div className="relative">
                                                    <div className="w-14 h-14 rounded-[20px] bg-gradient-to-br from-white/40 to-white/10 border border-white/40 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.6)] flex items-center justify-center text-blue-500 font-black text-xl group-hover:scale-105 group-hover:shadow-[0_8px_16px_rgba(59,130,246,0.15)] transition-all duration-300">
                                                        {user.avatarInitial}
                                                    </div>
                                                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white/80 shadow-sm ${onlineUsers.has(user.userId) ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate text-base mb-0.5 tracking-tight">{user.displayName}</h3>
                                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-black bg-white/30 dark:bg-slate-800/50 backdrop-blur-sm w-fit px-2.5 py-1 rounded-[10px] border border-white/20 dark:border-white/5 truncate shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3)]">
                                                        {user.jobTitle || user.role}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 ml-4 z-10">
                                                <button
                                                    onClick={() => onStartMessage(user.userId)}
                                                    className="p-2.5 text-slate-500 dark:text-slate-400 bg-white/30 dark:bg-white/5 backdrop-blur-md hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 hover:text-white rounded-[14px] transition-all duration-300 border border-white/40 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_16px_rgba(59,130,246,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 group/btn"
                                                    title="Message"
                                                >
                                                    <MessageSquare size={18} className="group-hover/btn:scale-110 transition-transform" />
                                                </button>
                                                <button
                                                    onClick={() => onStartCall(user.userId)}
                                                    className="p-2.5 text-slate-500 dark:text-slate-400 bg-white/30 dark:bg-white/5 backdrop-blur-md hover:bg-gradient-to-r hover:from-emerald-500 hover:to-teal-400 hover:text-white rounded-[14px] transition-all duration-300 border border-white/40 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_16px_rgba(16,185,129,0.3),inset_0_2px_4px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 group/btn"
                                                    title="Call"
                                                >
                                                    <Phone size={18} className="group-hover/btn:scale-110 transition-transform" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {users.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-slate-400 font-medium">No contacts found.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
