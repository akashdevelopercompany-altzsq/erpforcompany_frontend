import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { useCommunication } from './CommunicationContext';

interface WebRTCContextType {
    leaveRoom: () => void;
    produceAudio: () => Promise<void>;
    localStream: MediaStream | null;
    remoteStreams: Map<string, MediaStream>; // Kept for compatibility with ActiveCallModal
    isMicMuted: boolean;
    toggleMic: () => void;
    isSpeakerOn: boolean;
    toggleSpeaker: () => void;
}

const WebRTCContext = createContext<WebRTCContextType | undefined>(undefined);

export const WebRTCProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { socket, activeCall } = useCommunication();
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
    const [isMicMuted, setIsMicMuted] = useState(false);
    const [isSpeakerOn, setIsSpeakerOn] = useState(true);

    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

    // ICE Servers
    const rtcConfig: RTCConfiguration = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
        ]
    };

    const cleanup = () => {
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
        }
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            setLocalStream(null);
        }
        setRemoteStreams(new Map());
        setIsMicMuted(false);
    };

    // Initialize peer connection when activeCall changes to connected
    useEffect(() => {
        if (!socket || !activeCall || activeCall.status !== 'connected') {
            if (!activeCall) {
                cleanup();
            }
            return;
        }

        if (peerConnectionRef.current) return; // Already initialized

        console.log("Initializing WebRTC PeerConnection...");
        const pc = new RTCPeerConnection(rtcConfig);
        peerConnectionRef.current = pc;

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit('webrtc:ice-candidate', {
                    targetUserId: activeCall.remoteUserId,
                    sessionId: activeCall.sessionId,
                    candidate: event.candidate
                });
            }
        };

        pc.ontrack = (event) => {
            console.log("Received remote track:", event.track.kind);
            const stream = new MediaStream();
            stream.addTrack(event.track);
            setRemoteStreams(new Map([['remote', stream]]));
        };

        pc.onnegotiationneeded = async () => {
            try {
                // To avoid glare (both sides creating offers simultaneously), we could check signalingState,
                // but standard createOffer is usually fine.
                if (pc.signalingState !== 'stable') return;
                
                const offer = await pc.createOffer({ offerToReceiveAudio: true });
                await pc.setLocalDescription(offer);
                socket.emit('webrtc:offer', {
                    targetUserId: activeCall.remoteUserId,
                    sessionId: activeCall.sessionId,
                    offer: offer
                });
            } catch (e) {
                console.error("Error creating offer on renegotiation", e);
            }
        };

        const setupCall = async () => {
            if (activeCall.isInitiator) {
                try {
                    const offer = await pc.createOffer({ offerToReceiveAudio: true });
                    await pc.setLocalDescription(offer);
                    socket.emit('webrtc:offer', {
                        targetUserId: activeCall.remoteUserId,
                        sessionId: activeCall.sessionId,
                        offer: offer
                    });
                } catch (e) {
                    console.error("Error creating offer", e);
                }
            }
        };

        setupCall();

        return () => {
            // Cleanup is handled when activeCall becomes null.
        };
    }, [activeCall, socket]);

    useEffect(() => {
        if (!socket) return;

        const handleOffer = async (data: any) => {
            if (!peerConnectionRef.current) return;
            try {
                await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.offer));
                const answer = await peerConnectionRef.current.createAnswer();
                await peerConnectionRef.current.setLocalDescription(answer);
                socket.emit('webrtc:answer', {
                    targetUserId: data.callerId,
                    sessionId: data.sessionId,
                    answer: answer
                });
            } catch (e) {
                console.error("Error handling offer", e);
            }
        };

        const handleAnswer = async (data: any) => {
            if (!peerConnectionRef.current) return;
            try {
                await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.answer));
            } catch (e) {
                console.error("Error handling answer", e);
            }
        };

        const handleIceCandidate = async (data: any) => {
            if (!peerConnectionRef.current) return;
            try {
                await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
            } catch (e) {
                console.error("Error adding ice candidate", e);
            }
        };

        socket.on('webrtc:offer', handleOffer);
        socket.on('webrtc:answer', handleAnswer);
        socket.on('webrtc:ice-candidate', handleIceCandidate);

        return () => {
            socket.off('webrtc:offer', handleOffer);
            socket.off('webrtc:answer', handleAnswer);
            socket.off('webrtc:ice-candidate', handleIceCandidate);
        };
    }, [socket]);

    const produceAudio = async () => {
        if (!peerConnectionRef.current) {
            toast.error("Call not fully connected yet.");
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Stop old local stream tracks if any
            if (localStream) {
                localStream.getTracks().forEach(t => t.stop());
            }
            setLocalStream(stream);

            const track = stream.getAudioTracks()[0];
            peerConnectionRef.current.addTrack(track, stream);

            setIsMicMuted(false);
        } catch (err: any) {
            console.error("Produce error", err);
            toast.error("Failed to access microphone. Please allow permissions.");
        }
    };

    const toggleMic = () => {
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMicMuted(!audioTrack.enabled);
            }
        }
    };

    const leaveRoom = () => {
        cleanup();
    };

    const toggleSpeaker = () => {
        setIsSpeakerOn(prev => !prev);
    };

    return (
        <WebRTCContext.Provider value={{
            leaveRoom,
            produceAudio,
            localStream,
            remoteStreams,
            isMicMuted,
            toggleMic,
            isSpeakerOn,
            toggleSpeaker
        }}>
            {children}
            {Array.from(remoteStreams.entries()).map(([id, stream]) => (
                <AudioPlayer key={id} stream={stream} isSpeakerOn={isSpeakerOn} />
            ))}
        </WebRTCContext.Provider>
    );
};

const AudioPlayer: React.FC<{ stream: MediaStream; isSpeakerOn: boolean }> = ({ stream, isSpeakerOn }) => {
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const audioEl = audioRef.current;
        if (!audioEl || !stream) return;

        if (audioEl.srcObject !== stream) {
            audioEl.srcObject = stream;
        }

        const playAudio = async () => {
            try {
                if (audioEl.paused) {
                    await audioEl.play();
                }
            } catch (error: any) {
                console.error("Audio auto-play failed", error);
            }
        };

        playAudio();
    }, [stream]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = !isSpeakerOn;
        }
    }, [isSpeakerOn]);

    return <audio ref={audioRef} autoPlay playsInline controls={false} style={{ display: 'none' }} />;
};

export const useWebRTC = () => {
    const context = useContext(WebRTCContext);
    if (!context) {
        throw new Error('useWebRTC must be used within a WebRTCProvider');
    }
    return context;
};
