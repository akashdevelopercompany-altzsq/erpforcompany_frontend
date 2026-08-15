
import React, { useState, useEffect, useRef } from 'react';
import { useCommunication } from '../context/CommunicationContext';
import api from '../api/axios';
import { Send, Paperclip, Users, Hash, Plus, MoreVertical, Trash2, MessageSquare } from 'lucide-react';
import CreateTeamModal from '../components/Teams/CreateTeamModal';

const TeamDiscussionPage: React.FC = () => {
    const { socket } = useCommunication();
    const [teams, setTeams] = useState<any[]>([]);
    const [selectedTeam, setSelectedTeam] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loadingTeams, setLoadingTeams] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));

    // Fetch Teams
    const fetchTeams = async () => {
        try {
            const res = await api.get('/teams/my');
            setTeams(res.data);
            // Only auto-select if nothing selected
            if (res.data.length > 0 && !selectedTeam) {
                setSelectedTeam(res.data[0]);
            }
        } catch (error) {
            console.error('Failed to fetch teams', error);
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
            }
        };
        fetchMessages();

    }, [selectedTeam]);

    // Socket Listener for new messages
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (msg: any) => {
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
        }
    };

    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';

    return (
        <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-80px)] space-y-4">
            {/* Header - Styled like others */}
            <div className="flex justify-between items-center mb-4">
                <header>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Team Chat</h1>
                    <p className="text-gray-500 text-sm mt-1">Collaborate with your projects in real-time.</p>
                </header>
                {isAdmin && (
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-neon-blue text-white px-4 py-2 rounded-xl shadow-lg shadow-neon-blue/20 flex items-center gap-2 text-sm font-bold hover:-translate-y-0.5 transition-all"
                    >
                        <Plus size={18} /> New Team
                    </button>
                )}
            </div>

            {/* Main Window - Glassmorphism */}
            <div className="flex h-[calc(100%-100px)] bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-white/40 overflow-hidden">
                {/* Sidebar - Team List */}
                <div className="w-80 border-r border-white/20 flex flex-col bg-white/40 backdrop-blur-md">
                    <div className="p-4 border-b border-white/20">
                        <h2 className="font-bold text-sm text-gray-500 uppercase tracking-wider">Your Teams</h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {loadingTeams ? (
                            <div className="text-center py-8 text-gray-400">Loading teams...</div>
                        ) : teams.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 text-sm">No teams assigned.</div>
                        ) : (
                            teams.map((team) => (
                                <div
                                    key={team.id}
                                    onClick={() => setSelectedTeam(team)}
                                    className={`p-3 rounded-2xl cursor-pointer transition-all ${selectedTeam?.id === team.id
                                        ? 'bg-white shadow-md border border-white/50'
                                        : 'hover:bg-white/50 hover:shadow-sm'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedTeam?.id === team.id ? 'bg-gradient-to-br from-neon-blue to-blue-500 text-white shadow-lg shadow-neon-blue/20' : 'bg-gray-100 text-gray-400'
                                            }`}>
                                            <Hash size={20} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className={`font-bold text-sm truncate ${selectedTeam?.id === team.id ? 'text-gray-900' : 'text-gray-700'}`}>
                                                {team.name}
                                            </h3>
                                            <p className="text-xs text-gray-500 truncate font-medium">{team.project?.name || 'Project'}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className="flex-1 flex flex-col min-w-0 bg-white/30">
                    {selectedTeam ? (
                        <>
                            {/* Chat Header */}
                            <div className="h-16 px-6 border-b border-white/20 flex items-center justify-between flex-shrink-0 bg-white/40 backdrop-blur-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-blue to-purple-600 flex items-center justify-center text-white shadow-md">
                                        <Users size={18} />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-gray-900 leading-tight">{selectedTeam.name}</h2>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] uppercase font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{selectedTeam.project?.name}</span>
                                            <span className="text-xs text-gray-400">• {selectedTeam.department?.name}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-xl transition-colors">
                                        <MoreVertical size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Messages List */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {messages.map((msg, idx) => {
                                    const isMe = msg.senderUserId === user.id;
                                    const showAvatar = idx === 0 || messages[idx - 1].senderUserId !== msg.senderUserId;

                                    return (
                                        <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                                            {/* Avatar */}
                                            <div className={`w-8 h-8 flex-shrink-0 ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                                                <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-xs font-bold text-gray-600 border border-gray-100">
                                                    {msg.sender?.employee?.firstName?.[0] || msg.sender?.email?.[0] || '?'}
                                                </div>
                                            </div>

                                            <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                                                {showAvatar && !isMe && (
                                                    <span className="text-xs text-gray-500 ml-1 mb-1 font-bold">
                                                        {msg.sender?.employee?.firstName} {msg.sender?.employee?.lastName}
                                                    </span>
                                                )}

                                                <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm backdrop-blur-sm ${isMe
                                                    ? 'bg-neon-blue text-white rounded-tr-none shadow-neon-blue/20'
                                                    : 'bg-white/80 border border-white/50 text-gray-700 rounded-tl-none'
                                                    }`}>
                                                    {msg.body}
                                                </div>
                                                <span className="text-[10px] text-gray-400 mt-1 px-1 font-medium bg-white/30 rounded px-1.5">
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Composer */}
                            <div className="p-4 border-t border-white/20 bg-white/40 backdrop-blur-md">
                                <form onSubmit={handleSendMessage} className="flex gap-3 items-end">
                                    <button type="button" className="p-3 text-gray-400 hover:text-gray-600 hover:bg-white/60 rounded-xl transition-colors">
                                        <Paperclip size={20} />
                                    </button>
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
                                            className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-neon-blue/20 focus:border-neon-blue/50 transition-all resize-none min-h-[46px] max-h-32 text-sm shadow-inner placeholder:text-gray-400"
                                            rows={1}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="p-3 bg-neon-blue text-white rounded-xl hover:bg-electric-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-neon-blue/20 hover:-translate-y-0.5"
                                    >
                                        <Send size={20} />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                            <div className="w-20 h-20 bg-white/50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-white/50">
                                <MessageSquare size={32} className="opacity-40 text-gray-500" />
                            </div>
                            <p className="font-bold text-gray-500 text-lg">Select a team</p>
                            <p className="text-sm text-gray-400">Start collaborating with your project members</p>
                        </div>
                    )}
                </div>
            </div>

            <CreateTeamModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={fetchTeams}
                user={user}
            />
        </div>
    );
};

export default TeamDiscussionPage;
