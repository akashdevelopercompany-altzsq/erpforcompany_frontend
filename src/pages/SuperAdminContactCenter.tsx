import React, { useState, useEffect, useRef } from 'react';
import { Users, MessageSquare, Phone, Search, Send, Paperclip, Clock, CheckCheck, X, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCommunication } from '../context/CommunicationContext';
import { useWebRTC } from '../context/WebRTCContext';
import CallReasonModal from '../components/Communication/CallReasonModal';
import NeumorphicRecordingList from '../components/Communication/NeumorphicRecordingList';

// Neumorphism Styles
// const BACKGROUND_STYLE removed
const CARD_STYLE = "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 relative overflow-hidden transition-all duration-300";
const BUTTON_STYLE = "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center";
const INPUT_STYLE = "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark";
const CHAT_BUBBLE_RECEIVED = "max-w-[70%] px-5 py-3 rounded-2xl shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark bg-[#E5E5E5] dark:bg-[#1f1f1f] text-slate-700 dark:text-slate-200 rounded-tl-none border border-white/40 dark:border-white/5 font-medium text-sm";
const CHAT_BUBBLE_SENT = "max-w-[70%] px-5 py-3 rounded-2xl shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1),inset_-2px_-2px_4px_rgba(255,255,255,0.1)] bg-cyan-500 text-white rounded-tr-none font-medium text-sm";

interface DirectoryUser {
    userId: string;
    displayName: string;
    role: string;
    departmentName: string;
    departmentId: string;
    jobTitle: string;
    avatarInitial: string;
    email: string;
}

interface Department {
    id: string;
    name: string;
    users: DirectoryUser[];
}

interface Conversation {
    id: string;
    updatedAt: string;
    isUnread: boolean;
    lastMessage?: {
        body: string;
        createdAt: string;
    };
    otherUser: {
        userId: string;
        displayName: string;
        department?: {
            name: string;
        };
    };
}

interface Message {
    id: string;
    body: string;
    createdAt: string;
    senderUserId: string;
    conversationId: string;
    fileUrl?: string;
    sender: any;
}

const SuperAdminContactCenter: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'directory' | 'conversations' | 'calls' | 'recordings'>('directory');
    const { socket, startCall, onlineUsers } = useCommunication();
    const { produceAudio } = useWebRTC();
    const [isConnected, setIsConnected] = useState(socket?.connected || false);

    // Directory State
    const [directories, setDirectories] = useState<Department[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingDirectory, setLoadingDirectory] = useState(true);

    // Conversations State
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loadingConversations, setLoadingConversations] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Call State
    const [callHistory, setCallHistory] = useState<any[]>([]);
    const [loadingCalls, setLoadingCalls] = useState(true);
    const [isCallModalOpen, setIsCallModalOpen] = useState(false);
    const [pendingCallUserId, setPendingCallUserId] = useState<string | null>(null);
    const [pendingCallUserName, setPendingCallUserName] = useState('');

    // Current user
    const [currentUser] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));

    // Socket Connection Status
    useEffect(() => {
        if (!socket) return;
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        setIsConnected(socket.connected);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
        };
    }, [socket]);

    // Fetch Directory
    useEffect(() => {
        if (activeTab === 'directory') {
            fetchDirectory();
        }
    }, [activeTab, searchQuery]);

    const fetchDirectory = async () => {
        try {
            const res = await api.get(`/communication/directory?q=${searchQuery}`);
            const allUsers: DirectoryUser[] = res.data.filter((u: any) => u.userId !== currentUser?.id);

            // Group by department
            const departmentMap = new Map<string, DirectoryUser[]>();
            const admins: DirectoryUser[] = [];
            const employees: DirectoryUser[] = [];

            allUsers.forEach((user: DirectoryUser) => {
                if (user.role === 'ADMIN' || user.role === 'DEPARTMENT_MANAGER') {
                    admins.push(user);
                } else {
                    employees.push(user);
                }
            });

            employees.forEach((user: DirectoryUser) => {
                const deptName = user.departmentName || 'Other';
                if (!departmentMap.has(deptName)) {
                    departmentMap.set(deptName, []);
                }
                departmentMap.get(deptName)!.push(user);
            });

            const finalDirectories: Department[] = [];
            if (admins.length > 0) {
                finalDirectories.push({
                    id: 'admins',
                    name: 'Management & Admins',
                    users: admins
                });
            }

            Array.from(departmentMap.entries())
                .sort((a, b) => a[0].localeCompare(b[0]))
                .forEach(([deptName, users]) => {
                    finalDirectories.push({
                        id: deptName.toLowerCase().replace(/\s+/g, '-'),
                        name: deptName,
                        users: users
                    });
                });

            setDirectories(finalDirectories);
        } catch (error) {
            console.error('Failed to fetch directory', error);
            toast.error('Failed to load directory');
        } finally {
            setLoadingDirectory(false);
        }
    };

    // Fetch Conversations
    useEffect(() => {
        if (activeTab === 'conversations') {
            fetchConversations();
        }
    }, [activeTab]);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/communication/conversations');
            setConversations(res.data);
        } catch (error) {
            console.error('Failed to fetch conversations', error);
            toast.error('Failed to load conversations');
        } finally {
            setLoadingConversations(false);
        }
    };

    // Fetch Messages
    useEffect(() => {
        if (selectedConversation && socket) {
            fetchMessages(selectedConversation.id);
            socket.emit('conversation:join', { conversationId: selectedConversation.id });

            return () => {
                socket.emit('conversation:leave', { conversationId: selectedConversation.id });
            };
        }
    }, [selectedConversation, socket]);

    const fetchMessages = async (conversationId: string) => {
        try {
            const res = await api.get(`/communication/conversations/${conversationId}/messages`);
            setMessages(res.data);
            scrollToBottom();
        } catch (error) {
            console.error('Failed to fetch messages', error);
        }
    };

    // Socket listener for new messages
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (msg: Message) => {
            if (selectedConversation && msg.conversationId === selectedConversation.id) {
                setMessages(prev => [...prev, msg]);
                scrollToBottom();
            }

            setConversations(prev => {
                const updated = prev.map(c =>
                    c.id === msg.conversationId
                        ? {
                            ...c,
                            isUnread: msg.conversationId === selectedConversation?.id ? false : true,
                            lastMessage: { body: msg.body, createdAt: msg.createdAt },
                            updatedAt: msg.createdAt
                        }
                        : c
                );
                return updated.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            });

            if (msg.senderUserId !== currentUser.id && msg.conversationId !== selectedConversation?.id) {
                toast.success(`New message from ${msg.sender?.employee?.firstName || 'User'}`, {
                    icon: '💬'
                });
            }
        };

        socket.on('dm:new-message', handleNewMessage);
        return () => {
            socket.off('dm:new-message', handleNewMessage);
        };
    }, [socket, selectedConversation]);

    // Fetch Call History
    useEffect(() => {
        if (activeTab === 'calls') {
            fetchCallHistory();
        }
    }, [activeTab]);

    const fetchCallHistory = async () => {
        try {
            const res = await api.get('/communication/call-history');
            setCallHistory(res.data);
        } catch (error) {
            console.error('Failed to fetch call history', error);
        } finally {
            setLoadingCalls(false);
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleStartMessage = async (userId: string) => {
        try {
            const res = await api.post('/communication/conversations', { targetUserId: userId });
            setSelectedConversation(res.data);
            setActiveTab('conversations');
        } catch (error) {
            console.error('Failed to start conversation', error);
            toast.error('Failed to start conversation');
        }
    };

    const initiateCall = (userId: string, userName: string) => {
        setPendingCallUserId(userId);
        setPendingCallUserName(userName);
        setIsCallModalOpen(true);
    };

    const handleConfirmCall = async (reason: string, priority?: string) => {
        if (!pendingCallUserId) return;

        try {
            const res = await api.post('/communication/conversations', { targetUserId: pendingCallUserId });
            const conversationId = res.data.id;

            const sessionId = await startCall(pendingCallUserId, conversationId, reason, {
                name: pendingCallUserName,
                priority: priority
            });

            await produceAudio();

            toast.success(`Calling ${pendingCallUserName}...`);
        } catch (error) {
            console.error('Failed to start call', error);
            toast.error('Failed to start call');
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedConversation) return;

        try {
            const formData = new FormData();
            formData.append('content', newMessage);

            await api.post(`/communication/conversations/${selectedConversation.id}/messages`, formData);
            setNewMessage('');
        } catch (error) {
            console.error('Failed to send message', error);
            toast.error('Failed to send message');
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 48) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
    };

    // Group conversations by department
    const groupedConversations = conversations.reduce((acc, conv) => {
        const deptName = conv.otherUser.department?.name || 'Other';
        if (!acc[deptName]) acc[deptName] = [];
        acc[deptName].push(conv);
        return acc;
    }, {} as Record<string, Conversation[]>);

    // Group calls by role (admins first, then by department)
    const groupedCalls = callHistory.reduce((acc, call) => {
        const isAdmin = call.otherUser?.role === 'ADMIN' || call.otherUser?.role === 'DEPARTMENT_MANAGER';
        const key = isAdmin ? 'Management & Admins' : (call.otherUser?.department?.name || 'Other');
        if (!acc[key]) acc[key] = [];
        acc[key].push(call);
        return acc;
    }, {} as Record<string, any[]>);

    const sortedCallCategories = Object.keys(groupedCalls).sort((a, b) => {
        if (a === 'Management & Admins') return -1;
        if (b === 'Management & Admins') return 1;
        return a.localeCompare(b);
    });

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-white tracking-tight">
                        CONTACT CENTER
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-200 font-bold mt-1">Manage all communications and connections</p>
                </div>

                {/* System Status */}
                <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold text-xs transition-all shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark bg-[#E5E5E5] dark:bg-[#151515] ${isConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                    {isConnected ? 'SYSTEM ONLINE' : 'DISCONNECTED'}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-4 mb-8">
                {[
                    { id: 'directory', icon: Users, label: 'Directory' },
                    { id: 'conversations', icon: MessageSquare, label: 'Conversations' },
                    { id: 'calls', icon: Phone, label: 'Calls' },
                    { id: 'recordings', icon: Play, label: 'Recordings' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === tab.id
                            ? 'bg-[#E5E5E5] dark:bg-[#202020] text-cyan-600 dark:text-cyan-300 shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark'
                            : 'bg-[#E5E5E5] dark:bg-[#151515] text-slate-500 dark:text-slate-300 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:text-slate-700 dark:hover:text-white'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className={`${CARD_STYLE} flex-1 flex flex-col p-6 overflow-hidden`}>
                {/* DIRECTORY TAB */}
                {activeTab === 'directory' && (
                    <div className="flex flex-col h-full">
                        {/* Search Bar */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search contacts..."
                                    className={`${INPUT_STYLE} pl-12 bg-[#E5E5E5] dark:bg-[#0F0F0F] text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark`}
                                />
                            </div>
                        </div>

                        {/* Directory List */}
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            {loadingDirectory ? (
                                <div className="flex items-center justify-center h-48">
                                    <div className="text-cyan-600 font-black animate-pulse">Loading directory...</div>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {directories.map((dept) => (
                                        <div key={dept.id}>
                                            <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                                                {dept.name}
                                                <span className="text-orange-500 dark:text-orange-400">({dept.users.length})</span>
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                                {dept.users.map((user) => (
                                                    <div
                                                        key={user.userId}
                                                        className="group bg-[#E5E5E5] dark:bg-[#1f1f1f] p-5 rounded-2xl shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 hover:translate-y-[-2px] transition-all"
                                                    >
                                                        <div className="flex items-center gap-4 mb-4">
                                                            <div className="relative">
                                                                <div className="w-12 h-12 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-black shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                                                    {user.avatarInitial}
                                                                </div>
                                                                <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#E5E5E5] dark:border-[#1f1f1f] ${onlineUsers.has(user.userId) ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]' : 'bg-slate-400'
                                                                    }`}></div>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <h4 className="font-black text-sm text-slate-700 dark:text-white truncate">
                                                                    {user.displayName}
                                                                </h4>
                                                                <p className="text-[10px] text-slate-500 dark:text-slate-300 font-bold truncate uppercase tracking-wider">
                                                                    {user.jobTitle || user.role}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-3">
                                                            <button
                                                                onClick={() => handleStartMessage(user.userId)}
                                                                className="flex-1 py-2 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-wider"
                                                            >
                                                                <MessageSquare className="w-3 h-3" /> Message
                                                            </button>
                                                            <button
                                                                onClick={() => initiateCall(user.userId, user.displayName)}
                                                                className="flex-1 py-2 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-wider"
                                                            >
                                                                <Phone className="w-3 h-3" /> Call
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* CONVERSATIONS TAB */}
                {activeTab === 'conversations' && (
                    <div className="flex h-full gap-8 -m-6">
                        {/* Conversation List */}
                        <div className="w-[350px] border-r border-black/5 dark:border-white/5 flex flex-col bg-[#E5E5E5] dark:bg-[#121212] p-6">
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Recent Messages</h2>
                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2">
                                {loadingConversations ? (
                                    <div className="text-center py-8 text-slate-400 text-xs font-bold">Loading...</div>
                                ) : Object.keys(groupedConversations).length === 0 ? (
                                    <div className="text-center py-8 text-slate-400 text-xs font-bold">No conversations</div>
                                ) : (
                                    Object.entries(groupedConversations).map(([deptName, convs]) => (
                                        <div key={deptName} className="mb-6">
                                            <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 px-2">
                                                {deptName}
                                            </h4>
                                            {convs.map((conv) => (
                                                <div
                                                    key={conv.id}
                                                    onClick={() => setSelectedConversation(conv)}
                                                    className={`p-3 cursor-pointer transition-all rounded-2xl mb-2 border border-transparent ${selectedConversation?.id === conv.id
                                                        ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-black/5 dark:border-white/5'
                                                        : 'hover:bg-slate-200 dark:hover:bg-[#1f1f1f]'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-bold text-xs shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark flex-shrink-0">
                                                            {conv.otherUser.displayName[0]}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <h4 className={`font-black text-xs truncate ${selectedConversation?.id === conv.id ? 'text-cyan-600 dark:text-cyan-300' : 'text-slate-700 dark:text-white'}`}>
                                                                    {conv.otherUser.displayName}
                                                                </h4>
                                                                <span className="text-[9px] text-slate-400 font-bold">
                                                                    {formatTime(conv.updatedAt)}
                                                                </span>
                                                            </div>
                                                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-medium">
                                                                {conv.lastMessage?.body || 'No messages yet'}
                                                            </p>
                                                        </div>
                                                        {conv.isUnread && (
                                                            <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 shadow-[0_0_5px_rgba(249,115,22,0.8)]"></div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 flex flex-col min-w-0 bg-[#E5E5E5] dark:bg-[#0F0F0F] relative">
                            {selectedConversation ? (
                                <>
                                    {/* Chat Header */}
                                    <div className="px-8 py-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-[#E5E5E5] dark:bg-[#0F0F0F]">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-black shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                                {selectedConversation.otherUser.displayName[0]}
                                            </div>
                                            <div>
                                                <h3 className="font-black text-slate-800 dark:text-white text-sm uppercase tracking-wide">
                                                    {selectedConversation.otherUser.displayName}
                                                </h3>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                                                    {selectedConversation.otherUser.department?.name || 'Employee'}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => initiateCall(selectedConversation.otherUser.userId, selectedConversation.otherUser.displayName)}
                                            className="w-10 h-10 rounded-full bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                        >
                                            <Phone className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4 custom-scrollbar">
                                        {messages.map((msg) => {
                                            const isMe = msg.senderUserId === currentUser.id;
                                            return (
                                                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={isMe ? CHAT_BUBBLE_SENT : CHAT_BUBBLE_RECEIVED}>
                                                        <p className="leading-relaxed whitespace-pre-wrap break-words">
                                                            {msg.body}
                                                        </p>
                                                        <div className={`flex items-center gap-1 justify-end mt-1 text-[9px] font-bold ${isMe ? 'text-cyan-100' : 'text-slate-400'
                                                            }`}>
                                                            <span>
                                                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </span>
                                                            {isMe && <CheckCheck className="w-3 h-3" />}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Message Input */}
                                    <div className="p-6 pt-2 bg-[#E5E5E5] dark:bg-[#0F0F0F]">
                                        <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                                            <button
                                                type="button"
                                                className="w-12 h-12 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                            >
                                                <Paperclip className="w-5 h-5" />
                                            </button>
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                placeholder="Type a message..."
                                                className={INPUT_STYLE}
                                            />
                                            <button
                                                type="submit"
                                                disabled={!newMessage.trim()}
                                                className="w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center text-white shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.2),inset_-2px_-2px_4px_rgba(255,255,255,0.2)] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Send className="w-5 h-5" />
                                            </button>
                                        </form>
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                                    <div className="w-20 h-20 rounded-[20px] bg-[#E5E5E5] dark:bg-[#1a1a1a] shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] dark:shadow-neu-pressed-dark flex items-center justify-center mb-6">
                                        <MessageSquare className="w-8 h-8 text-cyan-500/50" />
                                    </div>
                                    <h3 className="font-black text-slate-500 dark:text-slate-400 text-lg mb-2 uppercase tracking-wide">Select a Conversation</h3>
                                    <p className="text-xs text-slate-400 font-bold">Choose a chat from the left to start messaging</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* CALLS TAB */}
                {activeTab === 'calls' && (
                    <div className="flex flex-col h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">Recent Calls</h2>
                        </div>
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            {loadingCalls ? (
                                <div className="flex items-center justify-center h-48">
                                    <div className="text-cyan-600 font-black animate-pulse">Loading calls...</div>
                                </div>
                            ) : callHistory.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-48 text-center">
                                    <Phone className="w-10 h-10 text-slate-300 mb-2" />
                                    <p className="text-slate-400 font-bold text-xs uppercase tracking-wide">No call history</p>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {sortedCallCategories.map((category) => (
                                        <div key={category}>
                                            <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                                                {category}
                                                <span className="text-orange-500 dark:text-orange-400">({groupedCalls[category].length})</span>
                                            </h3>
                                            <div className="space-y-3">
                                                {groupedCalls[category].map((call: any) => (
                                                    <div
                                                        key={call.id}
                                                        className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-4 rounded-2xl shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 flex items-center justify-between hover:translate-y-[-2px] transition-all"
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-12 h-12 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-black text-sm shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                                                {call.otherUser?.displayName?.[0] || '?'}
                                                            </div>
                                                            <div>
                                                                <h4 className="font-black text-sm text-slate-700 dark:text-slate-200">
                                                                    {call.otherUser?.displayName || 'Unknown'}
                                                                </h4>
                                                                <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-1">
                                                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(call.startedAt)}</span>
                                                                    {call.duration && <span className="text-cyan-600 dark:text-cyan-400">• {call.duration}s</span>}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => initiateCall(call.otherUser?.userId, call.otherUser?.displayName)}
                                                            className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-slate-400 hover:text-cyan-600 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                                                        >
                                                            <Phone className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* RECORDINGS TAB */}
                {activeTab === 'recordings' && (
                    <NeumorphicRecordingList />
                )}
            </div>

            {/* Call Reason Modal */}
            <CallReasonModal
                isOpen={isCallModalOpen}
                onClose={() => setIsCallModalOpen(false)}
                onStartCall={handleConfirmCall}
                userName={pendingCallUserName}
                showPriority={false}
            />
        </div>
    );
};

export default SuperAdminContactCenter;
