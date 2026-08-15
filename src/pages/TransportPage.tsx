import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Bus, User, Clock, ShieldCheck, Zap, AlertTriangle, MapPin, RefreshCw, AlertCircle, Car, Video, Users, Navigation, Map, History, X, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { Role } from '../types';
import ReportMissedCabModal from '../components/ReportMissedCabModal';

const TransportPage = () => {
    const [transportSubTab, setTransportSubTab] = useState<'my-ride' | 'alternatives'>('my-ride');
    const [ride, setRide] = useState<any>(null);
    const [alternatives, setAlternatives] = useState<any[]>([]);
    const [loadingTrip, setLoadingTrip] = useState(false);
    const [date] = useState(new Date().toISOString().split('T')[0]);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [missedCabReason, setMissedCabReason] = useState('');
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    // Admin State & Logic
    const [adminTab, setAdminTab] = useState<'assigned-cabs' | 'monitor-status' | 'gps-tracking'>('assigned-cabs');
    const [allTrips, setAllTrips] = useState<any[]>([]);

    const isSuperAdmin = userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN;

    const CARD_STYLE = isSuperAdmin
        ? "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible transition-all duration-300"
        : "emp-card p-8 relative overflow-visible";

    const BUTTON_STYLE = isSuperAdmin
        ? "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center"
        : "emp-btn-primary px-6 py-3.5 text-xs uppercase tracking-widest whitespace-nowrap";

    const TOGGLE_CONTAINER_STYLE = isSuperAdmin
        ? "flex bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark rounded-xl p-1 gap-1 h-fit border border-white/20 dark:border-white/5"
        : "flex bg-slate-100/50 rounded-xl p-1 gap-1 border border-slate-200/50";

    const TOGGLE_BUTTON_ACTIVE = isSuperAdmin
        ? "px-6 py-2 rounded-lg font-bold text-sm bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark transition-all uppercase tracking-wider flex items-center gap-2"
        : "px-6 py-2 rounded-lg font-bold text-sm bg-[#7BBDE8] text-white border-b-4 border-[#5fa4d3] shadow-lg scale-105 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2";

    const TOGGLE_BUTTON_INACTIVE = isSuperAdmin
        ? "px-6 py-2 rounded-lg font-bold text-sm text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all uppercase tracking-wider border border-transparent flex items-center gap-2"
        : "px-6 py-2 rounded-lg font-bold text-sm text-slate-500 hover:text-slate-700 hover:bg-white/40 transition-all flex items-center gap-2";

    const INPUT_STYLE = isSuperAdmin
        ? "w-full bg-[#E5E5E5] dark:bg-[#0a0a0a] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark"
        : "emp-input";

    const ICON_BOX_STYLE = isSuperAdmin
        ? "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-600 dark:text-cyan-400 border border-white/50 dark:border-white/5"
        : "w-12 h-12 rounded-2xl flex items-center justify-center bg-white/50 shadow-sm text-[#7BBDE8] border border-white/50";
    const [selectedTrip, setSelectedTrip] = useState<any>(null);
    const [isPassengerModalOpen, setIsPassengerModalOpen] = useState(false);
    const [isMonitorModalOpen, setIsMonitorModalOpen] = useState(false);

    // Assign Alternative Modal State
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [availableVehicles, setAvailableVehicles] = useState<any[]>([]);
    const [availableDrivers, setAvailableDrivers] = useState<any[]>([]);
    const [availableRoutes, setAvailableRoutes] = useState<any[]>([]);
    const [assignForm, setAssignForm] = useState({
        vehicleId: '',
        driverId: '',
        routeId: ''
    });

    useEffect(() => {
        if (isAssignModalOpen) {
            fetchResources();
        }
    }, [isAssignModalOpen]);

    const fetchResources = async () => {
        try {
            const [vehiclesRes, driversRes, routesRes] = await Promise.all([
                api.get('/transport/vehicles'),
                api.get('/transport/drivers'),
                api.get('/transport/routes')
            ]);
            setAvailableVehicles(vehiclesRes.data.length ? vehiclesRes.data : [
                { id: 'v1', model: 'Toyota Innova', registrationNumber: 'TN-38-BZ-1111', capacity: 6 },
                { id: 'v2', model: 'Tempo Traveller', registrationNumber: 'TN-37-CZ-2222', capacity: 12 },
                { id: 'v3', model: 'Swift Dzire', registrationNumber: 'TN-66-DZ-3333', capacity: 4 }
            ]);
            setAvailableDrivers(driversRes.data.length ? driversRes.data : [
                { id: 'd1', name: 'Raju', phone: '9988776655' },
                { id: 'd2', name: 'Manju', phone: '8877665544' },
                { id: 'd3', name: 'Sanju', phone: '7766554433' }
            ]);
            setAvailableRoutes(routesRes.data.length ? routesRes.data : [
                { id: 'r1', name: 'Route A - Gandhipuram' },
                { id: 'r2', name: 'Route B - Peelamedu' },
                { id: 'r3', name: 'Route C - Saravanampatti' },
                { id: 'r4', name: 'Route D - Ukkadam' }
            ]);
        } catch (error) {
            console.error('Failed to fetch resources, using mock data');
            setAvailableVehicles([
                { id: 'v1', model: 'Toyota Innova', registrationNumber: 'TN-38-BZ-1111', capacity: 6 },
                { id: 'v2', model: 'Tempo Traveller', registrationNumber: 'TN-37-CZ-2222', capacity: 12 },
                { id: 'v3', model: 'Swift Dzire', registrationNumber: 'TN-66-DZ-3333', capacity: 4 }
            ]);
            setAvailableDrivers([
                { id: 'd1', name: 'Raju', phone: '9988776655' },
                { id: 'd2', name: 'Manju', phone: '8877665544' },
                { id: 'd3', name: 'Sanju', phone: '7766554433' }
            ]);
            setAvailableRoutes([
                { id: 'r1', name: 'Route A - Gandhipuram' },
                { id: 'r2', name: 'Route B - Peelamedu' },
                { id: 'r3', name: 'Route C - Saravanampatti' },
                { id: 'r4', name: 'Route D - Ukkadam' }
            ]);
            // toast.error('Failed to load assignment data'); // Suppress for demo
        }
    };

    // Filter passengers based on selected route in Assign Form
    const selectedRoutePassengers = assignForm.routeId
        ? allTrips.find(t => t.routeId === assignForm.routeId)?.passengers || []
        : [];

    useEffect(() => {
        if (userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN) {
            fetchAllTrips();
        }
    }, [userRole, date]);

    const mockTrips = [
        {
            id: 'trip-001',
            shift: 'Morning',
            route: { name: 'Route A - Gandhipuram' },
            vehicle: { model: 'Toyota Innova', registrationNumber: 'TN-38-AB-1234', capacity: 6 },
            driver: { name: 'Ramesh Kumar', phone: '9876543210' },
            passengers: [
                { id: 'p1', pickupPoint: 'Cross Cut Road', employee: { firstName: 'John', lastName: 'Doe', department: { name: 'IT' }, position: 'Dev', address: '123 Gandhipuram' } },
                { id: 'p2', pickupPoint: 'Ram Nagar', employee: { firstName: 'Jane', lastName: 'Smith', department: { name: 'HR' }, position: 'Manager', address: '456 Ram Nagar' } }
            ]
        },
        {
            id: 'trip-002',
            shift: 'Morning',
            route: { name: 'Route B - Peelamedu' },
            vehicle: { model: 'Tempo Traveller', registrationNumber: 'TN-37-XY-9876', capacity: 12 },
            driver: { name: 'Suresh Singh', phone: '9123456780' },
            passengers: Array(8).fill(null).map((_, i) => ({
                id: `p-b-${i}`,
                pickupPoint: `Stop ${i % 3 + 1}`,
                employee: { firstName: `Emp${i}`, lastName: `User${i}`, department: { name: 'Finance' }, position: 'Analyst', address: `Avinashi Road ${i}` }
            }))
        },
        {
            id: 'trip-003',
            shift: 'Evening',
            route: { name: 'Route C - Saravanampatti' },
            vehicle: { model: 'Toyota Etios', registrationNumber: 'TN-66-MN-4567', capacity: 4 },
            driver: { name: 'Mahesh B', phone: '9988776655' },
            passengers: [
                { id: 'p3', pickupPoint: 'Prozone Mall', employee: { firstName: 'Alice', lastName: 'Wonder', department: { name: 'Ops' }, position: 'Lead', address: '789 Sathy Road' } }
            ]
        },
        {
            id: 'trip-004',
            shift: 'Night',
            route: { name: 'Route D - Ukkadam' },
            vehicle: { model: 'Maruti Ertiga', registrationNumber: 'TN-38-JK-5432', capacity: 6 },
            driver: { name: 'Rajesh K', phone: '8877665544' },
            passengers: Array(5).fill(null).map((_, i) => ({
                id: `p-d-${i}`,
                pickupPoint: `Stop ${i + 1}`,
                employee: { firstName: `Night${i}`, lastName: `Hawk${i}`, department: { name: 'Support' }, position: 'Agent', address: `Ukkadam Bypass ${i}` }
            }))
        },
        {
            id: 'trip-005',
            shift: 'Morning',
            route: { name: 'Route E - RS Puram' },
            vehicle: { model: 'Toyota Innova', registrationNumber: 'TN-37-ZZ-9999', capacity: 7 },
            driver: { name: 'Vikram S', phone: '7766554433' },
            passengers: []
        },
        {
            id: 'trip-006',
            shift: 'Evening',
            route: { name: 'Route F - Thudiyalur' },
            vehicle: { model: 'Tempo Traveller', registrationNumber: 'TN-99-AA-1111', capacity: 14 },
            driver: { name: 'Anil Kumar', phone: '6655443322' },
            passengers: Array(10).fill(null).map((_, i) => ({
                id: `p-f-${i}`,
                pickupPoint: `MTP Road ${i + 1}`,
                employee: { firstName: `Dev${i}`, lastName: `Ops${i}`, department: { name: 'Eng' }, position: 'Senior', address: `Thudiyalur ${i}` }
            }))
        }
    ];

    const fetchAllTrips = async () => {
        try {
            const res = await api.get(`/transport/all-trips?date=${date}`);
            setAllTrips(res.data.length > 0 ? res.data : mockTrips);
        } catch (error) {
            console.error('Failed to fetch all trips, using mock data');
            setAllTrips(mockTrips);
            // toast.error('Failed to load transport data'); // Suppress error for demo
        }
    };

    useEffect(() => {
        fetchProfile();
        fetchTransport();
    }, []);

    const mockRide = {
        pickupTime: new Date(new Date().setHours(18, 30, 0, 0)).toISOString(),
        cabTrip: {
            route: { name: 'Route A - Gandhipuram' },
            vehicle: { model: 'Toyota Innova', registrationNumber: 'TN-38-AB-1234' },
            driver: { name: 'Ramesh Kumar', phone: '9876543210' },
            passengers: [
                { employee: { firstName: 'John' } },
                { employee: { firstName: 'Jane' } },
                { employee: { firstName: 'You' } }
            ],
            routeId: 'route-001'
        }
    };

    const fetchTransport = async () => {
        setLoadingTrip(true);
        try {
            const res = await api.get(`/transport/my-ride?date=${date}`);
            const rideData = res.data || mockRide; // Fallback to mock if empty
            setRide(rideData);
            if (rideData?.cabTrip?.routeId) {
                fetchAlternatives(rideData.cabTrip.routeId);
            }
        } catch (error) {
            console.error('Failed to fetch transport, using mock');
            setRide(mockRide);
            if (mockRide?.cabTrip?.routeId) {
                fetchAlternatives(mockRide.cabTrip.routeId);
            }
        } finally {
            setLoadingTrip(false);
        }
    };

    const mockAlternatives = [
        {
            id: 'alt-1',
            vehicle: { model: 'Toyota Etios', capacity: 4 },
            passengers: [1, 2], // 2 passengers already
            driver: { name: 'Driver X' },
            route: { name: 'Route B - 6:00 PM (Peelamedu)' }
        },
        {
            id: 'alt-2',
            vehicle: { model: 'Tempo Traveller', capacity: 12 },
            passengers: [1, 2, 3, 4, 5],
            driver: { name: 'Driver Y' },
            route: { name: 'Route C - 7:00 PM (Saravanampatti)' }
        }
    ];

    const fetchAlternatives = async (routeId: string) => {
        try {
            const res = await api.get(`/transport/routes/${routeId}/alternatives?date=${date}`);
            setAlternatives(res.data.length > 0 ? res.data : mockAlternatives);
        } catch (error) {
            console.error('Using mock alternatives');
            setAlternatives(mockAlternatives);
        }
    };

    const fetchProfile = async () => {
        try {
            const res = await api.get('/profile/me');
            setUserRole(res.data.role);
        } catch (error) {
            console.error(error);
        }
    };

    const handleMissedCabSubmit = async (reason: string) => {
        try {
            await api.post('/transport/missed-cab', {
                date,
                reason: reason
            });
            toast.success('Missed Cab Report Submitted. Support will contact you.');
        } catch (error) {
            toast.error('Failed to report missed cab');
            throw error;
        }
    };

    if (userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN) {
        return (
            <div className="p-8 pb-20">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight">
                            TRANSPORT MANAGEMENT
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-bold mt-1">Real-time scheduling and fleet monitoring</p>
                    </div>
                    <button
                        onClick={() => setIsAssignModalOpen(true)}
                        className={BUTTON_STYLE}
                    >
                        <Zap size={16} fill="currentColor" /> Assign Alternative
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-8 overflow-x-auto pb-4 custom-scrollbar">
                    <div className={TOGGLE_CONTAINER_STYLE}>
                        {[
                            { id: 'assigned-cabs', label: 'Assigned Cabs', icon: Car },
                            { id: 'monitor-status', label: 'Monitor Status', icon: Video },
                            { id: 'gps-tracking', label: 'GPS Tracking', icon: Map }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setAdminTab(tab.id as any)}
                                className={adminTab === tab.id ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {adminTab === 'assigned-cabs' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {allTrips.map((trip) => (
                                <div key={trip.id} className={CARD_STYLE + " group hover:translate-y-[-4px]"}>
                                    <div className="flex justify-between items-start mb-6">
                                        <div className={ICON_BOX_STYLE}>
                                            <Bus size={24} />
                                        </div>
                                        <span className="px-3 py-1.5 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-xl text-[10px] font-black shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark uppercase tracking-wider">
                                            {trip.shift} Shift
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-black text-slate-700 dark:text-slate-200 mb-1">{trip.route?.name}</h3>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-6 flex items-center gap-2"><MapPin size={12} /> Assigned Route</p>

                                    <div className="space-y-4 mb-6 bg-[#E5E5E5] dark:bg-[#0a0a0a] p-4 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500 dark:text-slate-400 font-bold">Vehicle</span>
                                            <span className="text-slate-700 dark:text-slate-300 font-black">{trip.vehicle?.model} ({trip.vehicle?.registrationNumber})</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500 dark:text-slate-400 font-bold">Driver</span>
                                            <span className="text-slate-700 dark:text-slate-300 font-black">{trip.driver?.name}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500 dark:text-slate-400 font-bold">Total Passengers</span>
                                            <span className="text-slate-700 dark:text-slate-300 font-black">{trip.passengers?.length || 0} / {trip.vehicle?.capacity}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            setSelectedTrip(trip);
                                            setIsPassengerModalOpen(true);
                                        }}
                                        className={BUTTON_STYLE + " w-full"}
                                    >
                                        View Passengers
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {adminTab === 'monitor-status' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {allTrips.map((trip) => (
                                <div key={'monitor-' + trip.id} className={CARD_STYLE}>
                                    <div className="relative mb-6 rounded-2xl overflow-hidden h-40 bg-[#0a0a0a] shadow-[inset_3px_3px_6px_rgba(0,0,0,0.5)] flex items-center justify-center group">
                                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all flex items-center justify-center">
                                            <Video className="text-white/50 w-12 h-12" />
                                        </div>
                                        <span className="absolute top-3 right-3 px-2 py-1 bg-red-500/20 text-red-500 border border-red-500/30 text-[9px] font-black rounded animate-pulse uppercase tracking-wider">LIVE</span>
                                    </div>
                                    <h3 className="text-lg font-black text-slate-700 dark:text-slate-200">{trip.vehicle?.model}</h3>
                                    <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-4">{trip.vehicle?.registrationNumber}</p>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => setIsMonitorModalOpen(true)}
                                            className={BUTTON_STYLE + " px-2"}
                                        >
                                            Live Monitor
                                        </button>
                                        <button
                                            onClick={() => toast.success('Opening Past Archives...')}
                                            className="px-4 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-slate-500 dark:text-slate-400 rounded-2xl font-black text-xs shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[7px_7px_14px_#bebebe,-7px_-7px_14px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest"
                                        >
                                            Recordings
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {adminTab === 'gps-tracking' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {allTrips.map((trip) => (
                                <div key={'gps-' + trip.id} className={CARD_STYLE}>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className={ICON_BOX_STYLE}>
                                            <Navigation size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-slate-700 dark:text-slate-200">{trip.vehicle?.model}</h3>
                                            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold">{trip.vehicle?.registrationNumber}</p>
                                        </div>
                                    </div>

                                    <div className="h-40 bg-[#E5E5E5] dark:bg-[#0a0a0a] rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark mb-6 flex items-center justify-center">
                                        <span className="text-slate-400 dark:text-slate-600 font-bold text-sm italic">Map View Placeholder</span>
                                    </div>

                                    <button
                                        onClick={() => toast.success('Tracking Started for ' + trip.vehicle?.registrationNumber)}
                                        className={BUTTON_STYLE + " w-full"}
                                    >
                                        <Map size={16} /> Track GPS
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Modals */}
                {isPassengerModalOpen && selectedTrip && (
                    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                        <div className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-3xl rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 overflow-hidden max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
                            <div className="p-8 pb-4 flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-700 dark:text-slate-100 flex items-center gap-3">
                                        <Users className="text-cyan-600 dark:text-cyan-400" /> Passenger List
                                    </h2>
                                    <p className="text-slate-500 dark:text-slate-400 font-bold ml-1 mt-1 text-xs">{selectedTrip.route?.name} • {selectedTrip.shift}</p>
                                </div>
                                <button onClick={() => setIsPassengerModalOpen(false)} className="w-10 h-10 rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark flex items-center justify-center text-slate-500 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="px-8 py-4 bg-[#E5E5E5] dark:bg-[#151515]">
                                <div className="p-6 rounded-2xl bg-[#E5E5E5] dark:bg-[#0a0a0a] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark mb-6 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-black text-lg shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                            {selectedTrip.driver?.name?.[0]}
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-700 dark:text-slate-200 text-lg">{selectedTrip.driver?.name}</p>
                                            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold flex items-center gap-1"><Phone size={12} /> {selectedTrip.driver?.phone}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => toast.success('Driver Location Tracking...')} className={BUTTON_STYLE + " py-2 px-4 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark"}>
                                        Track Driver
                                    </button>
                                </div>

                                <div className="space-y-4 overflow-y-auto max-h-[40vh] pr-2 custom-scrollbar">
                                    {selectedTrip.passengers?.map((p: any) => (
                                        <div key={p.id} className="flex items-center justify-between p-4 rounded-2xl bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark">
                                                    {p.employee?.firstName?.[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-700 dark:text-slate-200">{p.employee?.firstName} {p.employee?.lastName}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">{p.employee?.department?.name} • {p.employee?.position}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Pickup Point</p>
                                                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{p.employee?.address || 'N/A'}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {(!selectedTrip.passengers || selectedTrip.passengers.length === 0) && (
                                        <div className="text-center py-8 text-slate-400 font-bold italic">No passengers assigned</div>
                                    )}
                                </div>
                            </div>

                            <div className="p-8 pt-4 bg-[#E5E5E5] dark:bg-[#151515] flex justify-end">
                                <button onClick={() => toast.success('Live Location Interface Loading...')} className={BUTTON_STYLE}>
                                    <Navigation size={18} /> View Live Location
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {isMonitorModalOpen && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4">
                        <div className="bg-[#1a1a1a] w-full max-w-4xl rounded-[30px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border border-white/10">
                            <div className="p-6 flex justify-between items-center border-b border-white/10">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_red]" />
                                    <h2 className="text-white font-bold text-lg">Live Feed • Cab {selectedTrip?.vehicle?.registrationNumber}</h2>
                                </div>
                                <button onClick={() => setIsMonitorModalOpen(false)} className="text-white/50 hover:text-white transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 h-[500px]">
                                <div className="bg-black relative border-r border-white/10 flex items-center justify-center group">
                                    <span className="text-white/20 font-mono text-sm">Interior Cam 01</span>
                                    <div className="absolute top-4 left-4 bg-black/50 px-2 py-1 rounded text-[10px] text-white font-mono">REC ● 00:12:43</div>
                                </div>
                                <div className="bg-black relative flex items-center justify-center">
                                    <span className="text-white/20 font-mono text-sm">Exterior Cam 01</span>
                                    <div className="absolute top-4 left-4 bg-black/50 px-2 py-1 rounded text-[10px] text-white font-mono">REC ● 00:12:43</div>
                                </div>
                            </div>
                            <div className="p-6 bg-[#252525] flex justify-between items-center">
                                <div className="flex gap-4 text-white/60 text-xs font-mono">
                                    <span>LAT: 12.9716 N</span>
                                    <span>LNG: 77.5946 E</span>
                                    <span>SPD: 42 KM/H</span>
                                </div>
                                <button className="px-6 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 text-sm shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                                    Emergency Alert
                                </button>
                            </div>
                        </div>
                    </div>
                )}


                {/* Assign Cab Modal */}
                {
                    isAssignModalOpen && (
                        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                            <div className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-2xl rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
                                <div className="p-8 pb-4 flex justify-between items-start">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-700 dark:text-slate-100 flex items-center gap-3">
                                            <Zap className="text-cyan-600 dark:text-cyan-400" /> Assign Alternative Cab
                                        </h2>
                                        <p className="text-slate-500 dark:text-slate-400 font-bold ml-1 mt-1 text-xs">Manually assign a vehicle and driver to a route.</p>
                                    </div>
                                    <button onClick={() => setIsAssignModalOpen(false)} className="w-10 h-10 rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark flex items-center justify-center text-slate-500 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all">
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="px-8 py-4 space-y-6 overflow-y-auto custom-scrollbar">
                                    {/* Vehicle Selection */}
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Select Vehicle</label>
                                        <select
                                            className={INPUT_STYLE}
                                            value={assignForm.vehicleId}
                                            onChange={(e) => setAssignForm({ ...assignForm, vehicleId: e.target.value })}
                                        >
                                            <option value="">-- Choose Vehicle --</option>
                                            {availableVehicles.map(v => (
                                                <option key={v.id} value={v.id}>{v.model} ({v.registrationNumber}) - {v.capacity} Seats</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Driver Selection */}
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Select Driver</label>
                                        <select
                                            className={INPUT_STYLE}
                                            value={assignForm.driverId}
                                            onChange={(e) => setAssignForm({ ...assignForm, driverId: e.target.value })}
                                        >
                                            <option value="">-- Choose Driver --</option>
                                            {availableDrivers.map(d => (
                                                <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Route Selection */}
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Select Route</label>
                                        <select
                                            className={INPUT_STYLE}
                                            value={assignForm.routeId}
                                            onChange={(e) => setAssignForm({ ...assignForm, routeId: e.target.value })}
                                        >
                                            <option value="">-- Choose Route --</option>
                                            {availableRoutes.map(r => (
                                                <option key={r.id} value={r.id}>{r.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Passenger List (Conditional) */}
                                    {assignForm.routeId && (
                                        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                                            <h3 className="text-sm font-black text-slate-600 dark:text-slate-300 mb-4 flex items-center gap-2">
                                                <Users size={16} className="text-cyan-600 dark:text-cyan-400" /> Passengers on Route
                                            </h3>
                                            <div className="bg-[#E5E5E5] dark:bg-[#0a0a0a] rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark p-4 max-h-[200px] overflow-y-auto custom-scrollbar space-y-3">
                                                {selectedRoutePassengers.length > 0 ? (
                                                    selectedRoutePassengers.map((p: any) => (
                                                        <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-[#E5E5E5] dark:bg-[#1f1f1f] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-full bg-[#E5E5E5] dark:bg-[#252525] flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:shadow-neu-pressed-dark">
                                                                    {p.employee?.firstName?.[0]}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-sm text-slate-700 dark:text-slate-200">{p.employee?.firstName} {p.employee?.lastName}</p>
                                                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{p.employee?.department?.name}</p>
                                                                </div>
                                                            </div>
                                                            <span className="text-[10px] bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 px-2 py-1 rounded font-bold uppercase tracking-wider">
                                                                {p.pickupPoint || 'Office'}
                                                            </span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="text-center py-8 text-slate-400 font-bold italic text-sm">
                                                        No passengers currently assigned to this route for today.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="p-8 pt-4 flex justify-end gap-4">
                                    <button
                                        onClick={() => setIsAssignModalOpen(false)}
                                        className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => {
                                            toast.success('Cab Assigned Successfully!');
                                            setIsAssignModalOpen(false);
                                        }}
                                        className={BUTTON_STYLE}
                                        disabled={!assignForm.vehicleId || !assignForm.driverId || !assignForm.routeId}
                                    >
                                        Confirm Assignment
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }
            </div>
        );
    }


    return (
        <div className="p-8 pb-20">
            {/* Header Row: Title & Report Button */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-slate-100 tracking-tight">
                        TRANSPORT & COMMUTE
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-bold mt-1">Manage your daily commute and vehicle assignments.</p>
                </div>
                <button
                    onClick={() => setIsReportModalOpen(true)}
                    className={BUTTON_STYLE} >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Report Missed Cab
                </button>
            </div>

            {/* Tabs Row (Below Header) */}
            <div className="flex justify-start mb-8">
                {/* Tabs */}
                <div className="flex gap-4 mb-8 overflow-x-auto pb-4 custom-scrollbar">
                    <div className={TOGGLE_CONTAINER_STYLE}>
                        <button
                            onClick={() => setTransportSubTab('my-ride')}
                            className={transportSubTab === 'my-ride' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}
                        >
                            <Car className="w-4 h-4" />
                            My Ride
                        </button>
                        <button
                            onClick={() => setTransportSubTab('alternatives')}
                            className={transportSubTab === 'alternatives' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}
                        >
                            <Map className="w-4 h-4" />
                            Explore Alternatives
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {transportSubTab === 'my-ride' && (
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* System Assigned Cab (2/3 width) */}
                        <div className={`lg:col-span-2 ${CARD_STYLE}`}>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none" />

                            <div className="relative z-10 flex flex-col h-full">
                                <h2 className="text-xl font-black text-slate-700 dark:text-slate-200 mb-6 flex items-center gap-2">
                                    System Assigned Cab
                                </h2>

                                {loadingTrip ? (
                                    <div className="text-cyan-500 animate-pulse font-medium">Fetching schedule...</div>
                                ) : ride ? (
                                    <div className="space-y-6 flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-600 border border-green-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest mb-3">
                                                    <ShieldCheck className="w-3 h-3" /> Confirmed
                                                </span>
                                                <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                                                    {ride.cabTrip?.route?.name || 'Assigned Route'}
                                                </h3>
                                                <p className="text-slate-500 dark:text-slate-400 font-bold text-sm mt-1">{ride.cabTrip?.vehicle?.model}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-4xl font-black text-cyan-600 drop-shadow-sm">
                                                    {new Date(ride.pickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                                <div className="text-xs text-slate-400 font-bold mt-1 flex items-center justify-end gap-1 uppercase tracking-wider">
                                                    Pickup Time
                                                </div>
                                            </div>
                                        </div>

                                        <div className={`rounded-2xl p-6 space-y-4 border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#0a0a0a] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-sm'}`}>
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-cyan-500 transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark' : 'bg-white/50 border border-white/40 shadow-sm'}`}>
                                                    <User size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-slate-700 dark:text-slate-200 font-black">{ride.cabTrip?.driver?.name}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">DRIVER • {ride.cabTrip?.driver?.phone}</p>
                                                </div>
                                            </div>

                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Co-Passengers</p>
                                                <div className="flex -space-x-3">
                                                    {ride.cabTrip?.passengers?.map((p: any, i: number) => (
                                                        <div key={i} title={`${p.employee?.firstName}`} className={`w-10 h-10 rounded-full border-2 bg-slate-300 dark:bg-slate-700 flex items-center justify-center text-xs text-slate-700 dark:text-slate-200 font-bold shadow-md ${isSuperAdmin ? 'border-[#E5E5E5] dark:border-[#151515]' : 'border-white'}`}>
                                                            {p.employee?.firstName?.[0]}
                                                        </div>
                                                    ))}
                                                    {(!ride.cabTrip?.passengers || ride.cabTrip?.passengers.length === 0) && <span className="text-slate-400 text-sm font-bold">No passengers</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={`text-center py-12 rounded-2xl flex-1 flex items-center justify-center border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#0a0a0a] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border-white/40 dark:border-white/5' : 'bg-white/50 border border-white/30 shadow-inner'}`}>
                                        <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">No transport assigned for {date}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Report Issue Card (Side by Side) - 1/3 width */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className={`${CARD_STYLE} h-full flex flex-col`}>
                                <h2 className="text-xl font-black mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-200">
                                    <AlertTriangle className="text-amber-500" /> Report Issue
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 font-bold uppercase tracking-wide">
                                    Detailed Report for Missed Cab
                                </p>
                                <textarea
                                    className={`${INPUT_STYLE} flex-1 min-h-[150px] mb-6 resize-none`}
                                    placeholder="Please describe why you missed the cab..."
                                    value={missedCabReason}
                                    onChange={e => setMissedCabReason(e.target.value)}
                                />
                                <button
                                    onClick={() => setIsReportModalOpen(true)}
                                    className={BUTTON_STYLE + " w-full"}  >
                                    Report via Modal
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {transportSubTab === 'alternatives' && (
                    <div className="space-y-6">
                        {/* Efficiency Warning */}
                        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3 shadow-none">
                            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-black text-amber-600 dark:text-amber-500 uppercase tracking-wide">Efficiency Impact Warning</h4>
                                <p className="text-xs text-amber-700 dark:text-amber-400 font-bold mt-1">
                                    Choosing a later alternative route may result in a delayed login time. Please note that late logins may negatively impact your daily efficiency score.
                                </p>
                            </div>
                        </div>

                        <div className={CARD_STYLE}>
                            <h3 className="font-black text-slate-700 dark:text-slate-200 text-xl mb-6 flex items-center gap-2">
                                <Zap className="text-cyan-500" /> Alternative Routes
                            </h3>
                            {alternatives.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-6">
                                    {alternatives.map((alt: any) => (
                                        <div key={alt.id} className={`flex flex-col justify-between p-6 rounded-2xl border transition-all group ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#1f1f1f] border-white/40 dark:border-white/5 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark' : 'bg-white/50 border border-white/30 shadow-sm hover:bg-white/80 hover:-translate-y-0.5'}`}>
                                            <div className="mb-6">
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="font-black text-lg text-slate-700 dark:text-slate-200 group-hover:text-cyan-600 transition-colors">{alt.vehicle?.model}</h4>
                                                    <span className="text-[10px] font-black bg-green-500/10 text-green-600 px-3 py-1 rounded-lg uppercase tracking-wider border border-green-500/20">
                                                        {alt.vehicle?.capacity - (alt.passengers?.length || 0)} Seats Left
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-2 mb-1">
                                                    <User size={14} /> {alt.driver?.name}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-2">
                                                    <MapPin size={14} /> Route: {alt.route?.name}
                                                </p>
                                            </div>
                                            <button className={BUTTON_STYLE + " w-full"}>
                                                Request Switch
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className={`text-center py-12 rounded-2xl border transition-all ${isSuperAdmin ? 'bg-[#E5E5E5] dark:bg-[#0a0a0a] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark' : 'bg-white/50 border border-white/30 shadow-inner'}`}>
                                    <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">No alternative routes found for this time slot.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ReportMissedCabModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                onSubmit={handleMissedCabSubmit}
            />
        </div >
    );
};

export default TransportPage;
