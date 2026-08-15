import React, { useState, useEffect } from 'react';
import { CheckSquare, Calendar, Clock, FileText } from 'lucide-react';

interface ProfileStatsProps {
    dashboardData: any;
}

const ProfileStatsSlideshow: React.FC<ProfileStatsProps> = ({ dashboardData }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const slides = [
        {
            id: 'pending-tasks',
            content: (
                <div className="flex items-center gap-5">
                    <div className="p-3 bg-blue-500/10 rounded-xl">
                        <CheckSquare className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-0.5">
                            {dashboardData?.pendingTasks || 0} Pending
                        </h2>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">
                            Tasks to complete
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: 'todays-tasks',
            content: (
                <div className="flex items-center gap-5">
                    <div className="p-3 bg-purple-500/10 rounded-xl">
                        <Calendar className="w-8 h-8 text-purple-600" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-0.5">
                            {dashboardData?.todaysTasks || 0} Due Today
                        </h2>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">
                            Focus on these
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: 'pending-leaves',
            content: (
                <div className="flex items-center gap-5">
                    <div className="p-3 bg-orange-500/10 rounded-xl">
                        <Clock className="w-8 h-8 text-orange-600" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-0.5">
                            {dashboardData?.pendingLeaves || 0} Requests
                        </h2>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">
                            Pending Approval
                        </p>
                    </div>
                </div>
            )
        }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 4000);

        return () => clearInterval(interval);
    }, [slides.length]);

    return (
        <div className="relative h-full flex items-center">
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-700 ease-in-out flex items-center ${index === currentIndex ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                >
                    {slide.content}
                </div>
            ))}

            {/* Indicators */}
            <div className="absolute bottom-0 left-0 flex gap-1.5">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${index === currentIndex ? 'w-6 bg-slate-800' : 'w-1.5 bg-slate-300 hover:bg-slate-400'}`}
                    />
                ))}
            </div>
        </div>
    );
};

export default ProfileStatsSlideshow;
