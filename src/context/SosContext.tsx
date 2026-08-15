import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '../api/axios';
import { useAuth } from './AuthContext'; // Assuming AuthContext exists

interface SosIncident {
    id: string;
    status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'FALSE_ALARM';
    employeeId: string;
    latitude?: number;
    longitude?: number;
    createdAt: string;
    [key: string]: any;
}

interface SosContextType {
    triggerSos: (message?: string) => Promise<void>;
    incidents: SosIncident[];
    activeIncident: SosIncident | null;
    updateLocation: (latitude: number, longitude: number) => Promise<void>;
    updateStatus: (id: string, status: string, notes?: string) => Promise<void>;
    latestEmergency: SosIncident | null;
    clearLatestEmergency: () => void;
}

const SosContext = createContext<SosContextType | undefined>(undefined);

export const SosProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user, token } = useAuth(); // Assuming generic auth hook
    const [socket, setSocket] = useState<Socket | null>(null);
    const [incidents, setIncidents] = useState<SosIncident[]>([]);
    const [activeIncident, setActiveIncident] = useState<SosIncident | null>(null);
    const [latestEmergency, setLatestEmergency] = useState<SosIncident | null>(null);

    useEffect(() => {
        if (user && token) {
            const newSocket = io('https://erpforcompany-backend-rfhy.onrender.com/sos', {
                query: { userId: user.id, role: user.role, departmentId: user.departmentId },
                transports: ['websocket'],
            });

            newSocket.on('connect', () => {
                console.log('Connected to SOS Gateway');
            });

            newSocket.on('sos:triggered', (incident: SosIncident) => {
                console.log('SOS Triggered Event:', incident);
                setIncidents((prev) => [incident, ...prev]);

                // Alert Super Admins/Admins immediately via state
                setLatestEmergency(incident);

                // Optional: Play sound
                try {
                    const audio = new Audio('/sounds/emergency-alert.mp3'); // We might not have this file, but logic is sound
                    audio.play().catch(e => console.log('Audio play blocked', e));
                } catch (e) { console.error(e); }
            });

            newSocket.on('sos:update', (updatedIncident: SosIncident) => {
                console.log('SOS Update Event:', updatedIncident);
                setIncidents((prev) => prev.map(inc => inc.id === updatedIncident.id ? updatedIncident : inc));
                if (activeIncident?.id === updatedIncident.id) {
                    setActiveIncident(updatedIncident);
                }
            });

            setSocket(newSocket);

            return () => {
                newSocket.close();
            };
        }
    }, [user, token]);

    const triggerSos = async (message?: string) => {
        try {
            let lat = 0, long = 0;
            // Safe GPS handling
            if (navigator.geolocation) {
                try {
                    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
                    });
                    lat = position.coords.latitude;
                    long = position.coords.longitude;
                } catch (e) {
                    console.warn('GPS failed or permission denied - proceeding without location', e);
                }
            }

            const response = await api.post('/sos', {
                source: 'WEB',
                message,
                latitude: lat,
                longitude: long
            });
            setActiveIncident(response.data);
        } catch (error) {
            console.error('Failed to trigger SOS', error);
            throw error;
        }
    };

    const updateLocation = async (latitude: number, longitude: number) => {
        if (activeIncident) {
            try {
                await api.post(`/sos/${activeIncident.id}/location`, {
                    latitude, longitude
                });
            } catch (err) {
                console.error(err);
            }
        }
    };

    const updateStatus = async (id: string, status: string, notes?: string) => {
        await api.patch(`/sos/${id}/status`, {
            status, resolutionNotes: notes
        });
    };

    const clearLatestEmergency = () => setLatestEmergency(null);

    return (
        <SosContext.Provider value={{ triggerSos, incidents, activeIncident, updateLocation, updateStatus, latestEmergency, clearLatestEmergency }}>
            {children}
        </SosContext.Provider>
    );
};

export const useSos = () => {
    const context = useContext(SosContext);
    if (!context) {
        throw new Error('useSos must be used within a SosProvider');
    }
    return context;
};
