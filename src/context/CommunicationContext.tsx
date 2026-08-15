
import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '../api/axios';
import { useSystemNotification } from '../hooks/useSystemNotification';

interface CommunicationContextType {
    socket: Socket | null;
    incomingCall: any;
    activeCall: any;
    answerCall: () => Promise<boolean>;
    rejectCall: () => void;
    endCall: () => void;
    startCall: (userToCallId: string, conversationId: string, reason: string, userDisplayInfo: any) => Promise<string>;
    onlineUsers: Set<string>;
}

const CommunicationContext = createContext<CommunicationContextType>({
    socket: null,
    incomingCall: null,
    activeCall: null,
    answerCall: () => Promise.resolve(false),
    rejectCall: () => { },
    endCall: () => { },
    startCall: () => Promise.resolve(''),
    onlineUsers: new Set(),
});

export const useCommunication = () => useContext(CommunicationContext);

export const CommunicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [incomingCall, setIncomingCall] = useState<any>(null); // { callerId, sessionId, ... }
    const [activeCall, setActiveCall] = useState<any>(null); // { id, name, role, dept, status: 'dialing' | 'connected', ... }
    const { triggerNotification } = useSystemNotification();
    const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        const newSocket = io('https://erpforcompany-backend-rfhy.onrender.com/communication', {
            query: { token },
            extraHeaders: {
                Authorization: `Bearer ${token}`
            },
            reconnection: true,
            reconnectionAttempts: 5,
            timeout: 10000,
        });

        newSocket.on('connect', () => {
            console.log('Connected to Communication Gateway', newSocket.id);
            // Request initial online status
            newSocket.emit('directory:get-status', {}, (response: any) => {
                if (response && response.onlineUsers) {
                    setOnlineUsers(new Set(response.onlineUsers));
                }
            });
        });

        newSocket.on('connect_error', (err) => {
            console.error('Socket Connection Error:', err.message);
        });

        newSocket.on('user:status', (data: { userId: string, status: 'online' | 'offline' }) => {
            setOnlineUsers((prev) => {
                const newSet = new Set(prev);
                if (data.status === 'online') {
                    newSet.add(data.userId);
                } else {
                    newSet.delete(data.userId);
                }
                return newSet;
            });
        });

        newSocket.on('message:new', (data) => {
            // Global toast or just let specific components listen?
            // For now, let components handle specific conversation updates
            // But we could show a global notification here
            triggerNotification(`New Message from ${data.sender?.firstName || 'User'}`, {
                body: data.body || 'You have a new message'
            });
        });

        newSocket.on('call:incoming', (data) => {
            setIncomingCall(data);
            triggerNotification('Incoming Call', {
                body: `Incoming call from ${data.callerName || 'Unknown'}`,
                tag: 'incoming-call'
            });
        });

        newSocket.on('call:accepted', (data) => {
            console.log('Call accepted:', data);
            setActiveCall((prev: any) => ({
                ...prev,
                status: 'connected',
                sessionId: data.sessionId // Ensure session ID is synced
            }));
        });

        newSocket.on('call:handled_elsewhere', (data) => {
            console.log('Call handled elsewhere:', data);

            // If we are currently CONNECTED to this session (i.e. we just answered it), ignore this.
            // But we need access to the LATEST state. 
            // setIncomingCall uses functional update, safe.
            // But we need to know if we are 'active'.

            // Strategy: logic is clearing 'incomingCall'.
            // If we answered, we ALREADY cleared 'incomingCall' in onSuccess.
            // So calling setIncomingCall(null) again is harmless logic-wise.
            // The only risk is if it triggers a "Missed Call" toast or something?

            // Wait, if we answered, we transitioned to 'activeCall'.
            // incomingCall is null.
            // So setIncomingCall(null) does nothing.

            // BUT, if we are the OTHER device:
            // incomingCall is SET. activeCall is NULL.
            // We set incomingCall(null).

            // So this logic is actually safe for both sender (echo) and receiver.
            // Just add a toast for the receiver.

            setIncomingCall((current: any) => {
                if (!current) return null;
                if (current.sessionId === data.sessionId) {
                    triggerNotification('Call Answered', { body: 'Call answered on another device.' });
                    return null;
                }
                return current;
            });
        });

        newSocket.on('call:rejected', () => {
            console.log('Call rejected');
            setActiveCall(null);
            alert('Call was rejected or busy.');
        });

        newSocket.on('call:ended', () => {
            console.log('Call ended');
            setIncomingCall(null);
            setActiveCall(null);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    const startCall = (userToCallId: string, conversationId: string, reason: string, userDisplayInfo: any) => {
        return new Promise<string>((resolve) => {
            if (socket) {
                socket.emit('call:start', {
                    targetUserId: userToCallId,
                    conversationId,
                    reason,
                    priority: userDisplayInfo.priority
                }, (response: any) => {
                    // Callback from server with sessionId
                    if (response && response.sessionId) {
                        setActiveCall((prev: any) => ({ ...prev, sessionId: response.sessionId }));
                        resolve(response.sessionId);
                    } else {
                        resolve(''); // Resolve empty if fail
                    }
                });
                setActiveCall({
                    ...userDisplayInfo, // { name, role, department, avatar, priority }
                    remoteUserId: userToCallId,
                    status: 'dialing',
                    reason,
                    isInitiator: true
                });
            } else {
                resolve('');
            }
        });
    };

    const answerCall = () => {
        return new Promise<boolean>((resolve) => {
            if (socket && incomingCall) {
                // Setup one-time listeners for success/failure
                const onSuccess = (data: any) => {
                    if (data.sessionId === incomingCall.sessionId) {
                        cleanup();
                        // Set active call with caller info
                        setActiveCall({
                            name: incomingCall.callerName || 'Unknown',
                            status: 'connected',
                            reason: incomingCall.reason,
                            remoteUserId: incomingCall.callerId,
                            sessionId: incomingCall.sessionId,
                            callerAvatar: incomingCall.callerAvatar,
                            callerRole: incomingCall.callerRole,
                            isInitiator: false
                        });
                        setIncomingCall(null);
                        resolve(true);
                    }
                };

                const onFailure = (data: any) => {
                    cleanup();
                    triggerNotification('Call Failed', { body: data.message || 'Could not answer call' });
                    setIncomingCall(null); // Clear it as it's invalid
                    resolve(false);
                };

                const cleanup = () => {
                    socket.off('call:accepted_by_you', onSuccess);
                    socket.off('call:start_error', onFailure);
                    socket.off('call:handled_elsewhere', onFailure); // If caught here
                };

                socket.on('call:accepted_by_you', onSuccess);
                socket.on('call:start_error', onFailure);
                // Also handle case where we get "handled_elsewhere" while waiting (race condition lost)
                socket.on('call:handled_elsewhere', onFailure);

                socket.emit('call:attempt_answer', {
                    callerId: incomingCall.callerId,
                    sessionId: incomingCall.sessionId,
                    signalData: {}
                });

                // Safety timeout
                setTimeout(() => {
                    cleanup();
                    resolve(false);
                }, 5000);
            } else {
                resolve(false);
            }
        });
    };

    const rejectCall = () => {
        if (socket && incomingCall) {
            socket.emit('call:reject', {
                callerId: incomingCall.callerId,
                sessionId: incomingCall.sessionId
            });
            setIncomingCall(null);
        }
    };

    const endCall = () => {
        if (socket && activeCall) {
            socket.emit('call:end', {
                targetUserId: activeCall.remoteUserId,
                sessionId: activeCall.sessionId
            });
        }
        setActiveCall(null);
        setIncomingCall(null);
    };

    return (
        <CommunicationContext.Provider value={{ socket, incomingCall, activeCall, answerCall, rejectCall, startCall, endCall, onlineUsers }}>
            {children}
        </CommunicationContext.Provider>
    );
};
