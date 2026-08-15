import React from 'react';
import { User, FileText, Briefcase, UserCircle } from 'lucide-react';

interface ProfileTabsProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const ProfileTabs: React.FC<ProfileTabsProps> = ({ activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'overview', label: 'Overview', icon: UserCircle },
        { id: 'personal', label: 'Personal', icon: User },
        { id: 'job', label: 'Job Details', icon: Briefcase },
        { id: 'documents', label: 'Documents', icon: FileText },
    ];

    return (
        <div className="flex p-1.5 bg-white/[0.18] backdrop-blur-[40px] rounded-[20px] border border-white/45 w-fit mb-8 shadow-[inset_0_2px_8px_rgba(255,255,255,0.6)] relative z-10">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center px-6 py-2.5 rounded-2xl font-bold text-sm transition-all duration-300 border ${isActive
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white border-white/20 shadow-[0_8px_20px_rgba(59,130,246,0.3)] -translate-y-0.5 scale-105'
                            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/30 dark:hover:bg-white/10'
                            }`}
                    >
                        <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};

export default ProfileTabs;
