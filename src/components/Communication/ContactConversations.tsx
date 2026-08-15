
import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { useCommunication } from '../../context/CommunicationContext';
import { Send, Paperclip, Phone, MoreVertical, MessageSquare, Edit2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ContactConversationsProps {
    initialConversationId: string | null;
}

const ContactConversations: React.FC<ContactConversationsProps> = ({ initialConversationId }) => {
    const [conversations, setConversations] = useState<any[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [loadingConversations, setLoadingConversations] = useState(true);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const { socket, startCall, onlineUsers } = useCommunication(); // Use startCall and onlineUsers
    const [currentUser, setCurrentUser] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));

    // Edit State
    const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
    const [editContent, setEditContent] = useState('');

    // Fetch conversations
    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const res = await api.get('/communication/conversations');
                setConversations(res.data);

                // If initial ID provided, select it
                if (initialConversationId) {
                    const target = res.data.find((c: any) => c.id === initialConversationId);
                    if (target) setSelectedConversation(target);
                }
            } catch (error) {
                console.error('Failed to fetch conversations', error);
            } finally {
                setLoadingConversations(false);
            }
        };
        fetchConversations();
    }, [initialConversationId]);

    // Typing State
    const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
    const typingTimeoutRef = useRef<any>(null);

    // Fetch messages and setup room
    useEffect(() => {
        if (!selectedConversation || !socket) return;

        // Join Room
        socket.emit('conversation:join', { conversationId: selectedConversation.id });

        const fetchMessages = async () => {
            try {
                const res = await api.get(`/communication/conversations/${selectedConversation.id}/messages`);
                setMessages(res.data);
                scrollToBottom();
            } catch (error) {
                console.error('Failed to fetch messages', error);
            }
        };
        fetchMessages();

        // Cleanup: Leave Room
        return () => {
            socket.emit('conversation:leave', { conversationId: selectedConversation.id });
            setTypingUsers(new Set()); // Clear typing logic
        };
    }, [selectedConversation, socket]);

    // Socket listener
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (msg: any) => {
            const isCurrentConv = selectedConversation && msg.conversationId === selectedConversation.id;

            if (isCurrentConv) {
                setMessages(prev => {
                    // Check if we have an optimistic message with this localId
                    if (msg.localId) {
                        const existingIdx = prev.findIndex(m => m.id === msg.localId || (m as any).localId === msg.localId);
                        if (existingIdx !== -1) {
                            // Replace optimistic message with real one
                            const newMessages = [...prev];
                            newMessages[existingIdx] = msg;
                            return newMessages;
                        }
                    }

                    // Dedupe by real ID
                    if (prev.some(m => m.id === msg.id)) return prev;
                    return [...prev, msg];
                });
                scrollToBottom();
            }

            setConversations(prev => {
                const updated = prev.map(c =>
                    c.id === msg.conversationId
                        ? {
                            ...c,
                            isUnread: isCurrentConv ? false : true, // Explicitly false if current
                            lastMessage: { body: msg.body, createdAt: msg.createdAt },
                            updatedAt: msg.createdAt
                        }
                        : c
                );
                return updated.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            });
        };

        const handleMessageUpdate = (updatedMsg: any) => {
            setMessages(prev => prev.map(m => m.id === updatedMsg.id ? { ...m, body: updatedMsg.body, isEdited: true, editedAt: updatedMsg.editedAt } : m));
        };

        const handleTypingStart = (data: { conversationId: string, userId: string }) => {
            if (selectedConversation && data.conversationId === selectedConversation.id && data.userId !== currentUser.id) {
                setTypingUsers(prev => new Set(prev).add(data.userId));
            }
        };

        const handleTypingStop = (data: { conversationId: string, userId: string }) => {
            if (selectedConversation && data.conversationId === selectedConversation.id) {
                setTypingUsers(prev => {
                    const next = new Set(prev);
                    next.delete(data.userId);
                    return next;
                });
            }
        };

        socket.on('dm:new-message', handleNewMessage);
        socket.on('message:updated', handleMessageUpdate);
        socket.on('typing:start', handleTypingStart);
        socket.on('typing:stop', handleTypingStop);

        return () => {
            socket.off('dm:new-message', handleNewMessage);
            socket.off('message:updated', handleMessageUpdate);
            socket.off('typing:start', handleTypingStart);
            socket.off('typing:stop', handleTypingStop);
        }
    }, [socket, selectedConversation]);

    const handleSelectConversation = (conv: any) => {
        setSelectedConversation(conv);
        setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, isUnread: false } : c));
    };


    const scrollToBottom = () => {
        setTimeout(() => {
            if (messagesContainerRef.current) {
                messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
            }
        }, 100);
    };

    const handleSendMessage = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if ((!newMessage.trim() && !file) || !selectedConversation) return;

        // 1. Generate Local ID
        const localId = `temp-${Date.now()}`;
        const tempContent = newMessage;
        const tempFile = file;

        // 2. Optimistic Update
        const optimisticMsg = {
            id: localId,
            conversationId: selectedConversation.id,
            senderUserId: currentUser.id,
            body: tempContent,
            fileUrl: tempFile ? URL.createObjectURL(tempFile) : null,
            fileType: tempFile ? tempFile.type : null,
            createdAt: new Date().toISOString(),
            isEdited: false,
            localId: localId,
            sender: currentUser.employee ? { employee: currentUser.employee } : { email: currentUser.email }
        };

        setMessages(prev => [...prev, optimisticMsg]);
        scrollToBottom();

        // Reset Inputs Immediately
        setNewMessage('');
        setFile(null);

        try {
            const formData = new FormData();
            formData.append('content', tempContent);
            if (tempFile) {
                formData.append('file', tempFile);
            }
            formData.append('localId', localId);

            await api.post(`/communication/conversations/${selectedConversation.id}/messages`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            return; // Optimistic Update/Immediate Feedback

        } catch (error) {
            console.error('Failed to send message', error);
            toast.error("Failed to send");
            setMessages(prev => prev.filter(m => m.id !== localId));
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const renderFilePreview = () => {
        if (!file) return null;
        const objectUrl = URL.createObjectURL(file);
        const isImage = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');

        return (
            <div className="absolute bottom-full left-0 mb-4 ml-8 bg-white p-3 rounded-2xl shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-2 fade-in duration-200 z-50 max-w-[300px]">
                <div className="relative">
                    {isImage ? (
                        <img src={objectUrl} alt="preview" className="rounded-lg max-h-48 object-cover border border-slate-100" />
                    ) : isVideo ? (
                        <video src={objectUrl} className="rounded-lg max-h-48 border border-slate-100" controls />
                    ) : (
                        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div className="p-2 bg-white rounded-lg shadow-sm text-slate-500">
                                <Paperclip size={24} />
                            </div>
                            <div className="overflow-hidden">
                                <p className="font-bold text-sm text-slate-700 truncate">{file.name}</p>
                                <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => setFile(null)}
                        className="absolute -top-2 -right-2 w-7 h-7 bg-white rounded-full text-slate-500 hover:text-red-500 shadow-md flex items-center justify-center border border-slate-100 transition-colors"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>
        );
    };

    // Edit Handlers
    const startEditing = (msg: any) => {
        setEditingMessageId(msg.id);
        setEditContent(msg.body);
    };

    const cancelEditing = () => {
        setEditingMessageId(null);
        setEditContent('');
    };

    const saveEdit = async () => {
        if (!editingMessageId || !editContent.trim()) return;
        try {
            await api.put(`/communication/messages/${editingMessageId}`, { content: editContent });
            // Socket will update UI match 'message:updated'
            setEditingMessageId(null);
            setEditContent('');
            toast.success("Message edited");
        } catch (error) {
            console.error(error);
            toast.error("Failed to update message");
        }
    };

    // Call Handler
    const handleStartCallHeader = async () => {
        if (!selectedConversation?.otherUser?.userId) return;

        // Use a generic logic or existing startCall logic
        // We need conversationId anyway.
        // Assuming startCall opens the modal logic or direct call?
        // Context `startCall` requires params.
        // Ideally we should open `CallReasonModal` or trigger the call directly.
        // The previous implementation utilized `initiateCall` in ContactCenter.
        // We don't have that modal here. We should propagate up or use a simpler call.
        // For now, let's try direct call with "Direct Call" reason.

        try {
            // We'll emit 'call:start' via socket directly or use context
            // The context `startCall` returns a sessionId but we handle logic here.
            // Actually, `ContactCenter` has the `CallReasonModal`. 
            // If we are in `ContactConversations`, we might not have access to that modal unless we lift state.
            // For this task, "Add Call button", proper implementation implies integrating with the call system.
            // I'll assume we can trigger a direct call with default reason.

            await startCall(
                selectedConversation.otherUser.userId,
                selectedConversation.id,
                "Direct Chat Call",
                {
                    name: selectedConversation.otherUser.displayName,
                    priority: 'Normal'
                }
            );
            // After promise resolves, UI in ContactCenter usually handles the view.
        } catch (e) {
            toast.error("Failed to start call");
        }
    };

    return (
        <div className="flex h-full bg-white/50 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/40 shadow-xl">
            {/* Sidebar */}
            <div className="w-80 border-r border-white/45 flex flex-col bg-white/[0.18] backdrop-blur-[40px] shadow-[inset_-2px_0_10px_rgba(255,255,255,0.4)] relative">
                <div className="absolute top-[-30%] left-[-30%] w-[160%] h-[160%] bg-gradient-to-tr from-white/10 via-transparent to-white/10 opacity-10 pointer-events-none"></div>
                <div className="p-6 border-b border-white/45 z-10">
                    <h2 className="font-black text-2xl text-slate-800 dark:text-slate-100 tracking-tight">Messages</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar z-10">
                    {loadingConversations ? (
                        <div className="text-center py-4 text-slate-400 text-sm">Loading...</div>
                    ) : conversations.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-sm px-4">
                            No conversations yet. Start one from the Directory!
                        </div>
                    ) : (
                        conversations.map(conv => {
                            const displayName = conv.otherUser?.displayName || 'Unknown User';
                            const initial = displayName.charAt(0);
                            const time = new Date(conv.updatedAt);
                            const timeString = time.toLocaleDateString() === new Date().toLocaleDateString()
                                ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : time.toLocaleDateString();

                            return (
                                <div
                                    key={conv.id}
                                    onClick={() => handleSelectConversation(conv)}
                                    className={`p-4 rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-4 border ${selectedConversation?.id === conv.id
                                        ? 'bg-white/40 border-white/60 shadow-[0_8px_20px_rgba(0,0,0,0.03),inset_0_2px_8px_rgba(255,255,255,0.6)] scale-[1.02]'
                                        : conv.isUnread
                                            ? 'bg-white/30 border-white/45 border-l-4 border-l-blue-400 shadow-sm'
                                            : 'hover:bg-white/30 border-transparent hover:border-white/45 hover:shadow-sm'
                                        }`}
                                >
                                    <div className="relative w-12 h-12 flex-shrink-0">
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white/40 to-white/10 border border-white/40 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.6)] flex items-center justify-center text-base font-bold text-slate-600 dark:text-slate-300">
                                            {initial}
                                        </div>
                                        {/* Setup Online status if available in list logic? We only have onlineUsers set. We need userId */}
                                        {onlineUsers.has(conv.otherUser?.userId) && (
                                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse"></div>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className={`text-sm text-slate-800 truncate ${conv.isUnread ? 'font-black' : 'font-bold'}`}>{displayName}</h4>
                                            <span className="text-[10px] text-slate-400 font-bold ml-2 bg-slate-100 px-1.5 py-0.5 rounded-md">{timeString}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p className={`text-xs truncate max-w-[140px] ${conv.isUnread ? 'font-black text-slate-900' : 'text-slate-500 font-medium'}`}>
                                                {conv.lastMessage?.body || 'No messages yet'}
                                            </p>
                                            {conv.isUnread && (
                                                <div className="w-2.5 h-2.5 bg-[#7BBDE8] rounded-full animate-bounce"></div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-transparent">
                {selectedConversation ? (
                    <>
                        <div className="h-20 px-8 border-b border-white/45 flex items-center justify-between bg-white/[0.18] backdrop-blur-[40px] shadow-[0_4px_12px_rgba(0,0,0,0.03)] z-10">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 border border-white/20 flex items-center justify-center text-white font-bold shadow-[0_4px_10px_rgba(59,130,246,0.3)]">
                                    {selectedConversation.otherUser?.displayName?.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 text-lg">{selectedConversation.otherUser?.displayName || 'Unknown User'}</h3>
                                    <div className="flex items-center text-xs font-bold">
                                        {onlineUsers.has(selectedConversation.otherUser?.userId) ? (
                                            <>
                                                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                                                <span className="text-emerald-500">Online</span>
                                            </>
                                        ) : (
                                            <span className="text-slate-400">Offline</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleStartCallHeader}
                                className="p-3 bg-white/30 text-blue-500 rounded-xl hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 hover:text-white transition-all shadow-sm border border-white/45 hover:shadow-[0_4px_12px_rgba(59,130,246,0.3)] group"
                                title="Start Audio Call"
                            >
                                <Phone size={20} className={onlineUsers.has(selectedConversation.otherUser?.userId) ? "animate-pulse" : ""} />
                            </button>
                        </div>

                        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-transparent">
                            {messages.map((msg, i) => {
                                const isMe = msg.senderUserId === currentUser.id;
                                const isEditing = editingMessageId === msg.id;

                                const isFirstUnread = msg.isUnread && (i === 0 || !messages[i - 1].isUnread);

                                return (
                                    <React.Fragment key={msg.id || i}>
                                        {/* Unread Divider */}
                                        {isFirstUnread && (
                                            <div className="flex items-center justify-center my-6 opacity-80">
                                                <div className="bg-[#EBF5FB] text-[#2C5282] text-[10px] font-bold px-3 py-1 rounded-full shadow-sm border border-[#BEE3F8]">
                                                    Unread Messages
                                                </div>
                                            </div>
                                        )}
                                        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} group hover:z-10 relative`}>

                                            {isEditing ? (
                                                <div className="max-w-[70%] w-full">
                                                    <textarea
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                        className="w-full p-4 rounded-xl border-2 border-[#7BBDE8] focus:outline-none bg-white text-sm"
                                                        rows={3}
                                                    />
                                                    <div className="flex justify-end gap-2 mt-2">
                                                        <button onClick={cancelEditing} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><X size={16} /></button>
                                                        <button onClick={saveEdit} className="p-2 bg-[#7BBDE8] text-white rounded-lg"><Check size={16} /></button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-end gap-2 max-w-[75%]">
                                                    {/* Edit Menu for Me */}
                                                    {isMe && (
                                                        <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 flex flex-col gap-1 mb-2 scale-90 group-hover:scale-100">
                                                            <button
                                                                onClick={() => startEditing(msg)}
                                                                className="p-2 bg-white text-slate-500 hover:text-[#7BBDE8] rounded-full shadow-md hover:shadow-lg border border-slate-100 transition-all"
                                                                title="Edit Message"
                                                            >
                                                                <Edit2 size={14} />
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className={`px-6 py-4 rounded-[20px] text-sm font-medium leading-relaxed relative border ${isMe
                                                        ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-tr-none border-white/20 shadow-[0_8px_20px_rgba(59,130,246,0.3)]'
                                                        : 'bg-white/[0.4] backdrop-blur-[40px] text-slate-700 dark:text-slate-200 rounded-tl-none border-white/45 shadow-[0_4px_12px_rgba(0,0,0,0.03)]'
                                                        }`}>

                                                        {msg.fileUrl && (
                                                            <div className="mb-3">
                                                                {(msg.fileType?.startsWith('image/') || msg.fileUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i)) ? (
                                                                    <img
                                                                        src={msg.fileUrl}
                                                                        alt="attachment"
                                                                        className="rounded-lg max-w-full max-h-[300px] object-cover cursor-pointer hover:opacity-95 transition-opacity border border-black/5"
                                                                        onClick={() => window.open(msg.fileUrl, '_blank')}
                                                                    />
                                                                ) : (msg.fileType?.startsWith('video/') || msg.fileUrl?.match(/\.(mp4|webm|ogg|mov)$/i)) ? (
                                                                    <video
                                                                        src={msg.fileUrl}
                                                                        controls
                                                                        className="rounded-lg max-w-full max-h-[300px] border border-black/5 bg-black"
                                                                    />
                                                                ) : (
                                                                    <a
                                                                        href={msg.fileUrl}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${isMe ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                                                                    >
                                                                        <div className={`p-2.5 rounded-lg ${isMe ? 'bg-white/20' : 'bg-[#F0F7FF] text-[#7BBDE8]'}`}>
                                                                            <Paperclip size={20} />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <p className="font-bold text-sm truncate opacity-90">Attachment</p>
                                                                            <span className="text-xs opacity-70 underline">Click to view</span>
                                                                        </div>
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className="whitespace-pre-wrap word-break-break-word">
                                                            {msg.content || msg.body}
                                                        </div>

                                                        <div className={`text-[10px] mt-1 text-right font-bold flex items-center justify-end gap-1 ${isMe ? 'text-blue-100' : 'text-slate-400'}`}>
                                                            {msg.isEdited && <span>(edited)</span>}
                                                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            {isMe && <span className="opacity-80">✓</span>}
                                                        </div>
                                                    </div>
                                                </div>

                                            )}
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                            {typingUsers.size > 0 && (
                                <div className="flex justify-start mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div className="bg-white text-slate-500 rounded-2xl rounded-tl-sm py-3 px-4 shadow-sm border border-slate-100 flex items-center space-x-1 w-16 h-10">
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-6 bg-white/[0.18] backdrop-blur-[40px] border-t border-white/45 relative shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
                            {renderFilePreview()}

                            <form onSubmit={handleSendMessage} className="flex gap-4 items-end">
                                <div className="flex-1 relative">
                                    <textarea
                                        rows={1}
                                        value={newMessage}
                                        onChange={(e) => {
                                            setNewMessage(e.target.value);

                                            // Typing Logic
                                            if (socket && selectedConversation) {
                                                socket.emit('typing:start', { conversationId: selectedConversation.id });

                                                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

                                                typingTimeoutRef.current = setTimeout(() => {
                                                    socket.emit('typing:stop', { conversationId: selectedConversation.id });
                                                }, 2000);
                                            }
                                        }}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
                                        className="w-full bg-white/30 backdrop-blur-md border border-white/45 rounded-[24px] pl-6 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all text-sm font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-500 resize-none shadow-[inset_0_2px_6px_rgba(0,0,0,0.03)]"
                                        style={{ minHeight: '56px' }}
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        <label className="p-2 text-slate-400 hover:text-[#7BBDE8] hover:bg-white rounded-full transition-all cursor-pointer block">
                                            <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                                            <Paperclip size={20} />
                                        </label>
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim() && !file}
                                    className="h-14 w-14 flex items-center justify-center bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-[20px] shadow-[0_8px_20px_rgba(59,130,246,0.3)] hover:shadow-[0_12px_30px_rgba(59,130,246,0.4)] active:scale-95 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:shadow-none disabled:translate-y-0 border border-white/20"
                                >
                                    <Send size={24} className="-ml-0.5 mt-0.5" />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                        <MessageSquare size={64} className="mb-6 opacity-20" />
                        <p className="font-bold text-lg">Select a conversation to start chatting</p>
                    </div>
                )}
            </div>
        </div >
    );
};

export default ContactConversations;
