import React, { useEffect } from 'react';
import { useSos } from '../context/SosContext';
import { MapPin, CheckCircle, AlertOctagon } from 'lucide-react';

const AdminSosPage: React.FC = () => {
    const { incidents, updateStatus } = useSos();

    const activeIncidents = incidents.filter(i => i.status === 'ACTIVE' || i.status === 'ACKNOWLEDGED');
    const resolvedIncidents = incidents.filter(i => i.status === 'RESOLVED' || i.status === 'FALSE_ALARM');

    const handleAcknowledge = (id: string) => {
        updateStatus(id, 'ACKNOWLEDGED');
    };

    const handleResolve = (id: string) => {
        const notes = prompt('Enter resolution notes:');
        if (notes) {
            updateStatus(id, 'RESOLVED', notes);
        }
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-3xl font-bold mb-6 text-gray-800 flex items-center">
                <AlertOctagon className="mr-3 text-red-600" /> SOS Incidents Console
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Incidents List */}
                <div className="bg-white rounded-xl shadow p-6">
                    <h2 className="text-xl font-bold mb-4 text-red-600 border-b pb-2">Active Emergencies</h2>
                    {activeIncidents.length === 0 ? (
                        <p className="text-gray-500 italic">No active SOS incidents.</p>
                    ) : (
                        <div className="space-y-4">
                            {activeIncidents.map((incident) => (
                                <div key={incident.id} className="border border-red-200 bg-red-50 p-4 rounded-lg shadow-sm animate-pulse">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900">
                                                {incident.employee?.firstName} {incident.employee?.lastName}
                                            </h3>
                                            <p className="text-sm text-gray-600">ID: {incident.employee?.userId}</p>
                                            <p className="text-sm text-red-700 mt-1 font-semibold">Message: {incident.message || 'No details'}</p>
                                            <div className="flex items-center text-xs text-gray-500 mt-2">
                                                <MapPin className="w-4 h-4 mr-1" />
                                                Lat: {incident.lastLat || incident.initialLat?.toFixed(4)}, Long: {incident.lastLong || incident.initialLong?.toFixed(4)}
                                            </div>
                                            <p className="text-xs text-gray-400 mt-1">Time: {new Date(incident.createdAt).toLocaleTimeString()}</p>
                                        </div>
                                        <div className="flex flex-col space-y-2">
                                            {incident.status === 'ACTIVE' && (
                                                <button
                                                    onClick={() => handleAcknowledge(incident.id)}
                                                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm font-medium"
                                                >
                                                    Acknowledge
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleResolve(incident.id)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm font-medium"
                                            >
                                                Resolve
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Map Placeholder */}
                <div className="bg-white rounded-xl shadow p-6 h-[500px] flex flex-col">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Live Tracking</h2>
                    <div className="flex-1 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                        {/* Integrate Google Maps / Leaflet here */}
                        <p>Map View Placeholder (Select an incident to track)</p>
                    </div>
                </div>
            </div>

            {/* History Section */}
            <div className="mt-8 bg-white rounded-xl shadow p-6">
                <h2 className="text-xl font-bold mb-4 text-gray-700">Recent History</h2>
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="pb-2">Time</th>
                            <th className="pb-2">Employee</th>
                            <th className="pb-2">Status</th>
                            <th className="pb-2">Resolution</th>
                        </tr>
                    </thead>
                    <tbody>
                        {resolvedIncidents.slice(0, 5).map(inc => (
                            <tr key={inc.id} className="border-b last:border-0 hover:bg-gray-50">
                                <td className="py-2 text-sm">{new Date(inc.createdAt).toLocaleString()}</td>
                                <td className="py-2 text-sm">{inc.employee?.firstName}</td>
                                <td className="py-2 text-sm"><span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">{inc.status}</span></td>
                                <td className="py-2 text-sm text-gray-500">{inc.message}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminSosPage;
