import React, { useState, useEffect, useRef } from 'react';
import { useCommunication } from '../context/CommunicationContext';
import api from '../api/axios';
import { Send, Paperclip, Phone, Hash, Plus, Users, X, Search, Clock, Check, CheckCheck, Smile, MoreVertical, Image as ImageIcon, File } from 'lucide-react';
import toast from 'react-hot-toast';
import CreateTeamModal from '../components/Teams/CreateTeamModal';

// Neumorphism Card Styles - Updated to match Super Admin Dashboard
const CARD_STYLE = "super-admin-card rounded-[30px] shadow-neu-flat border border-neu-border relative overflow-visible transition-all duration-300 bg-neu-bg";

interface Team {
    id: string;
    name: string;
    description: string;
    project: {
        id: string;
        name: string;
    };
    department: {
        id: string;
        name: string;
    };
    members: any[];
    createdAt: string;
    updatedAt: string;
}

interface Message {
    id: string;
    body: string;
    createdAt: string;
    senderUserId: string;
    teamId: string;
    attachmentUrl?: string;
    sender: {
        email: string;
        employee?: {
            firstName: string;
            lastName: string;
        };
    };
}

const SuperAdminTeamsPage: React.FC = () => {
    const { socket } = useCommunication();
    const [teams, setTeams] = useState<Team[]>([]);
    const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loadingTeams, setLoadingTeams] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));

    // Fetch Teams
    const fetchTeams = async () => {
        try {
            const res = await api.get('/teams/my');
            setTeams(res.data);
            if (res.data.length > 0 && !selectedTeam) {
                setSelectedTeam(res.data[0]);
            }
        } catch (error) {
            console.error('Failed to fetch teams', error);
            toast.error('Failed to load teams');
        } finally {
            setLoadingTeams(false);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    // Fetch Messages when team selected
    useEffect(() => {
        if (!selectedTeam) return;

        const fetchMessages = async () => {
            try {
                const res = await api.get(`/teams/${selectedTeam.id}/messages`);
                setMessages(res.data);
                scrollToBottom();
            } catch (error) {
                console.error('Failed to fetch messages', error);
                toast.error('Failed to load messages');
            }
        };
        fetchMessages();
    }, [selectedTeam]);

    // Socket Listener for new messages
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (msg: Message) => {
            console.log('New Team Message:', msg);
            if (selectedTeam && msg.teamId === selectedTeam.id) {
                setMessages((prev) => [...prev, msg]);
                scrollToBottom();
            }
        };

        socket.on('team:new-message', handleNewMessage);

        return () => {
            socket.off('team:new-message', handleNewMessage);
        };
    }, [socket, selectedTeam]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedTeam) return;

        try {
            await api.post(`/teams/${selectedTeam.id}/messages`, {
                content: newMessage
            });
            setNewMessage('');
        } catch (error) {
            console.error('Failed to send message', error);
            toast.error('Failed to send message');
        }
    };

    const handleSelectTeam = (team: Team) => {
        setSelectedTeam(team);
        setSearchQuery('');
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

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const filteredTeams = teams.filter(team =>
        team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        team.project.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col p-8 transition-colors duration-300">
            {/* Header with Create Button */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-white tracking-tight">
                        TEAMS
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-200 font-bold mt-1">Manage team communications and collaboration</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-neu-bg text-cyan-600 dark:text-cyan-300 rounded-2xl font-bold text-sm shadow-neu-flat-sm hover:shadow-neu-flat active:shadow-neu-pressed-sm active:scale-95 transition-all duration-300 border border-neu-border"
                >
                    <Plus className="w-4 h-4" />
                    NEW TEAM
                </button>
            </div>

            {/* Main Chat Interface - WhatsApp Style */}
            <div className={`${CARD_STYLE} flex-1 flex overflow-hidden p-0`}>
                {/* Left Sidebar - Team List (Chat List Style) */}
                <div className="w-[380px] border-r border-neu-border flex flex-col bg-neu-bg transition-colors rounded-l-[30px]">
                    {/* Search Bar */}
                    <div className="p-6 border-b border-neu-border">
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                <Search className="w-4 h-4 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search teams..."
                                className="w-full bg-neu-bg border-0 rounded-2xl pl-12 pr-4 py-3 text-sm font-bold text-neu-text-main placeholder:text-neu-text-muted outline-none shadow-neu-pressed-sm focus:shadow-neu-pressed transition-all"
                            />
                        </div>
                    </div>

                    {/* Teams List */}
                    <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden p-4 space-y-2">
                        {loadingTeams ? (
                            <div className="flex items-center justify-center h-32">
                                <div className="text-slate-400 font-bold text-sm">Loading teams...</div>
                            </div>
                        ) : filteredTeams.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
                                <Users className="w-12 h-12 text-slate-300 mb-2" />
                                <p className="text-slate-400 font-bold text-sm">No teams found</p>
                            </div>
                        ) : (
                            filteredTeams.map((team) => (
                                <div
                                    key={team.id}
                                    onClick={() => handleSelectTeam(team)}
                                    className={`px-4 py-3 cursor-pointer transition-all rounded-2xl border border-transparent ${selectedTeam?.id === team.id
                                        ? 'bg-neu-bg border-neu-border shadow-neu-pressed-sm'
                                        : 'hover:bg-neu-surface hover:shadow-neu-flat-sm'
                                        }`}
                                >
                                    <div className="flex items-start gap-4">
                                        {/* Team Avatar */}
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 font-bold text-white text-sm shadow-md transition-all ${selectedTeam?.id === team.id
                                            ? 'bg-cyan-500 shadow-inner'
                                            : 'bg-neu-bg shadow-neu-flat-sm text-neu-text-muted'
                                            }`}>
                                            {getInitials(team.name)}
                                        </div>

                                        {/* Team Info */}
                                        <div className="flex-1 min-w-0 py-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <h3 className={`font-black text-sm truncate ${selectedTeam?.id === team.id ? 'text-cyan-600 dark:text-cyan-300' : 'text-neu-text-main'}`}>
                                                    {team.name}
                                                </h3>
                                                <span className="text-[10px] text-slate-400 font-bold">
                                                    {formatTime(team.updatedAt)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-slate-500 font-bold truncate">
                                                    {team.project.name}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Side - Chat Area */}
                <div className="flex-1 flex flex-col min-w-0 bg-neu-bg transition-colors rounded-r-[30px]">
                    {selectedTeam ? (
                        <>
                            {/* Chat Header */}
                            <div className="px-8 py-5 border-b border-neu-border flex items-center justify-between bg-neu-bg z-10">
                                <div className="flex items-center gap-4">
                                    {/* Team Avatar */}
                                    <div className="w-12 h-12 rounded-2xl bg-neu-bg flex items-center justify-center text-cyan-600 font-black text-sm shadow-neu-flat-sm">
                                        {getInitials(selectedTeam.name)}
                                    </div>

                                    {/* Team Details */}
                                    <div>
                                        <h2 className="font-black text-neu-text-main text-lg leading-tight">
                                            {selectedTeam.name}
                                        </h2>
                                        <div className="flex items-center gap-2 text-xs mt-1">
                                            <span className="text-slate-500 font-bold bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
                                                {selectedTeam.project.name}
                                            </span>
                                            <span className="text-orange-500 dark:text-orange-400 font-bold flex items-center gap-1">
                                                <Users className="w-3 h-3" />
                                                {selectedTeam.members.length} members
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Call Button */}
                                <button
                                    className="w-12 h-12 bg-neu-bg rounded-full flex items-center justify-center shadow-neu-flat-sm hover:shadow-neu-pressed-sm active:scale-95 transition-all text-cyan-500 hover:text-cyan-600"
                                    title="Start Team Call"
                                >
                                    <Phone className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
                                {messages.map((msg, idx) => {
                                    const isMe = msg.senderUserId === user.id;
                                    const showAvatar = idx === 0 || messages[idx - 1].senderUserId !== msg.senderUserId;
                                    const senderName = msg.sender?.employee
                                        ? `${msg.sender.employee.firstName} ${msg.sender.employee.lastName}`
                                        : msg.sender?.email || 'Unknown';

                                    const messageBubbleClass = isMe
                                        ? 'bg-neu-bg text-neu-text-main shadow-neu-flat-sm rounded-tr-sm border border-neu-border'
                                        : 'bg-neu-bg text-neu-text-main shadow-neu-pressed-sm rounded-tl-sm border border-neu-border';

                                    return (
                                        <div key={msg.id} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                                            {/* Avatar */}
                                            <div className={`w-10 h-10 flex-shrink-0 ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                                                {!isMe && (
                                                    <div className="w-10 h-10 rounded-2xl bg-neu-bg flex items-center justify-center text-neu-text-muted text-xs font-black shadow-neu-flat-sm">
                                                        {getInitials(senderName)}
                                                    </div>
                                                )}
                                            </div>

                                            <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                                                {showAvatar && !isMe && (
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-bold ml-1 mb-1">
                                                        {senderName}
                                                    </span>
                                                )}

                                                <div
                                                    className={`p-4 rounded-2xl ${messageBubbleClass}`}
                                                >
                                                    <p className="leading-relaxed whitespace-pre-wrap break-words">
                                                        {msg.body}
                                                    </p>

                                                    {/* Time */}
                                                    <div className={`flex items-center gap-1 justify-end mt-2 ${isMe ? 'text-slate-400' : 'text-slate-400'
                                                        }`}>
                                                        <span className="text-[10px] font-bold opacity-70">
                                                            {new Date(msg.createdAt).toLocaleTimeString([], {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </span>
                                                        {isMe && (
                                                            <CheckCheck className="w-3 h-3 text-cyan-500" />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <div className="p-6 border-t border-neu-border bg-neu-bg rounded-br-[30px]">
                                <form onSubmit={handleSendMessage} className="flex items-end gap-4">
                                    {/* Attachment Button */}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-12 h-12 flex items-center justify-center bg-neu-bg rounded-2xl shadow-neu-flat-sm hover:shadow-neu-pressed-sm transition-all text-neu-text-muted hover:text-cyan-500 active:scale-95"
                                    >
                                        <Paperclip className="w-5 h-5" />
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            className="hidden"
                                        />
                                    </button>

                                    {/* Message Input */}
                                    <div className="flex-1 relative">
                                        <textarea
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage(e);
                                                }
                                            }}
                                            placeholder="Type a message..."
                                            className="w-full bg-neu-bg border-0 rounded-2xl px-5 py-4 pr-12 text-sm font-bold text-neu-text-main placeholder:text-neu-text-muted outline-none shadow-neu-pressed-sm focus:shadow-neu-pressed transition-all resize-none min-h-[50px] max-h-32"
                                            rows={1}
                                        />

                                        {/* Emoji Button */}
                                        <button
                                            type="button"
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-500 transition-colors"
                                        >
                                            <Smile className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Send Button */}
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="w-12 h-12 flex items-center justify-center bg-neu-bg rounded-2xl shadow-neu-flat-sm hover:shadow-neu-flat hover:text-cyan-500 active:shadow-neu-pressed-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-neu-text-muted"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                            <div className="w-24 h-24 bg-neu-bg rounded-3xl flex items-center justify-center mb-6 shadow-neu-pressed-sm">
                                <Hash className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                            </div>
                            <h3 className="font-black text-slate-600 dark:text-slate-300 text-xl mb-2">Select a Team</h3>
                            <p className="text-sm text-slate-400 font-bold">Choose a team to start messaging</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Team Modal */}
            <CreateTeamModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={fetchTeams}
                user={user}
            />
        </div >
    );
};

export default SuperAdminTeamsPage;
