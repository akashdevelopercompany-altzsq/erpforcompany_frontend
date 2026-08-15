import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, Bell, Shield, HelpCircle } from 'lucide-react';

const SettingsPage: React.FC = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const SettingSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
        <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-white/40 shadow-sm p-8 mb-8 hover:shadow-md transition-all duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-neon-blue rounded-full"></span>
                {title}
            </h2>
            <div className="space-y-3">
                {children}
            </div>
        </div>
    );

    const SettingItem = ({ icon: Icon, label, onClick, isDestructive = false }: any) => (
        <button
            onClick={onClick}
            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-200 border
                ${isDestructive
                    ? 'bg-red-50/50 hover:bg-red-50 text-red-600 border-red-100 hover:border-red-200 hover:shadow-sm'
                    : 'bg-white/40 hover:bg-white/60 text-gray-700 border-white/40 hover:border-white/60 hover:shadow-sm'
                }`}
        >
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${isDestructive ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <span className="font-bold text-base">{label}</span>
            </div>
            <div className="text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </div>
        </button>
    );

    return (
        <div className="max-w-3xl mx-auto pb-20 space-y-8">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-white/60 backdrop-blur-xl rounded-2xl shadow-sm border border-white/40">
                    <Shield className="w-8 h-8 text-neon-blue" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Settings</h1>
                    <p className="text-gray-500 font-medium">Manage your account preferences</p>
                </div>
            </div>

            <SettingSection title="Account">
                <SettingItem icon={User} label="Profile Information" onClick={() => navigate('/profile')} />
                <SettingItem icon={Bell} label="Notifications" onClick={() => { }} />
                <SettingItem icon={Shield} label="Security" onClick={() => { }} />
            </SettingSection>

            <SettingSection title="Support">
                <SettingItem icon={HelpCircle} label="Help & Support" onClick={() => navigate('/support')} />
            </SettingSection>

            <SettingSection title="Session">
                <SettingItem
                    icon={LogOut}
                    label="Log Out"
                    onClick={handleLogout}
                    isDestructive={true}
                />
            </SettingSection>
        </div>
    );
};

export default SettingsPage;
