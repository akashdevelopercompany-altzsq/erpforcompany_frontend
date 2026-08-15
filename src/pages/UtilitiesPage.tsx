
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Coffee, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { Role } from '../types';

interface FoodBalance {
    totalTokens: number;
    usedTokens: number;
}

interface FoodTransaction {
    id: string;
    createdAt: string;
    description: string | null;
    type: 'TOKEN' | 'CASH';
    amountCharged: number;
}

import BookMealModal from '../components/BookMealModal';

const UtilitiesPage = () => {
    const [foodBalance, setFoodBalance] = useState<FoodBalance | null>(null);
    const [foodHistory, setFoodHistory] = useState<FoodTransaction[]>([]);
    const [loadingFood, setLoadingFood] = useState(false);
    const [isBookMealModalOpen, setIsBookMealModalOpen] = useState(false);

    useEffect(() => {
        fetchFoodData();
    }, []);

    const fetchFoodData = async () => {
        setLoadingFood(true);
        try {
            const [balanceRes, historyRes] = await Promise.all([
                api.get('/food/balance'),
                api.get('/food/transactions')
            ]);
            setFoodBalance(balanceRes.data);
            setFoodHistory(historyRes.data);
        } catch (error) {
            console.error('Failed to fetch food data');
        } finally {
            setLoadingFood(false);
        }
    };

    const handleConsumeFood = async () => {
        // eslint-disable-next-line no-restricted-globals
        if (!confirm('Consume 1 Token (or pay extra)?')) return;
        try {
            await api.post('/food/consume', { tokens: 1 });
            toast.success('Bon Appétit!');
            fetchFoodData();
        } catch (error) {
            toast.error('Transaction failed');
        }
    };

    return (
        <div className="space-y-8 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight mb-2">Food & Pantry</h1>
                    <p className="text-gray-500">Manage your daily meals and cafeteria tokens.</p>
                </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center bg-white/30 backdrop-blur-md p-4 rounded-3xl border border-white/40 mb-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">

                    My Pantry
                </h2>
                <button
                    onClick={() => setIsBookMealModalOpen(true)}
                    className="flex items-center px-6 py-2.5 rounded-xl text-sm font-bold text-slate-900 bg-[#C1E8FF] shadow-[0_4px_0_#90cbf5] hover:shadow-[0_6px_0_#90cbf5] hover:-translate-y-1 active:translate-y-0.5 active:shadow-none transition-all duration-300"
                >
                    Book Meal
                </button>
            </div>

            {/* FOOD CONTENT */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid md:grid-cols-3 gap-6">
                    {/* Balance Card */}
                    <div className="md:col-span-1 bg-white/60 backdrop-blur-xl border border-white/40 text-gray-800 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.12)] transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-[300px]">
                        <div className="relative z-10">
                            <h2 className="text-lg font-bold opacity-90 flex items-center gap-2 text-gray-700">
                                <Coffee size={20} /> Token Balance
                            </h2>
                            <div className="mt-8">
                                <span className="text-6xl font-black tracking-tighter text-slate-900">{foodBalance ? (foodBalance.totalTokens - foodBalance.usedTokens) : '--'}</span>
                                <div className="text-sm text-gray-500 mt-1 font-bold">tokens remaining</div>
                            </div>
                        </div>

                        <div className="relative z-10">
                            <div className="mb-6 pt-4 border-t border-gray-200 flex justify-between text-sm opacity-90 font-medium">
                                <span>Total: <span className="font-bold text-slate-900">{foodBalance?.totalTokens || 0}</span></span>
                                <span>Used: <span className="font-bold text-slate-900">{foodBalance?.usedTokens || 0}</span></span>
                            </div>
                            <button
                                onClick={handleConsumeFood}
                                className="w-full py-3 rounded-xl text-sm font-bold text-slate-900 bg-[#C1E8FF] shadow-[0_4px_0_#90cbf5] hover:shadow-[0_6px_0_#90cbf5] active:shadow-none active:translate-y-1 hover:-translate-y-1 border border-white/40 focus:outline-none transition-all duration-200 ease-out"
                            >
                                Redeem Meal
                            </button>
                        </div>

                        {/* Decorative */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-sky-500/10 rounded-full blur-xl translate-y-1/2 -translate-x-1/2"></div>
                    </div>

                    {/* Transactions List */}
                    <div className="md:col-span-2 bg-white/60 backdrop-blur-xl p-0 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white/40 hover:shadow-[0_20px_40px_rgb(0,0,0,0.12)] transition-all duration-300 overflow-hidden flex flex-col">
                        <div className="p-6 border-b border-gray-100/50">
                            <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
                                <History size={20} className="text-gray-400" /> Transaction History
                            </h2>
                        </div>
                        <div className="overflow-x-auto flex-1 p-2">
                            <table className="w-full text-left text-sm border-separate border-spacing-y-1">
                                <thead className="text-gray-400 uppercase text-xs font-bold tracking-wider">
                                    <tr>
                                        <th className="px-4 py-3">Date</th>
                                        <th className="px-4 py-3">Description</th>
                                        <th className="px-4 py-3">Type</th>
                                        <th className="px-4 py-3 text-right">Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="">
                                    {loadingFood ? (
                                        <tr><td colSpan={4} className="p-8 text-center text-gray-400">Loading history...</td></tr>
                                    ) : foodHistory.length === 0 ? (
                                        <tr><td colSpan={4} className="p-12 text-center text-gray-400 italic">No transactions found.</td></tr>
                                    ) : (
                                        foodHistory.map((t: FoodTransaction) => (
                                            <tr key={t.id} className="hover:bg-white/50 transition-colors group">
                                                <td className="px-4 py-3 text-gray-600 rounded-l-xl group-hover:bg-white">{new Date(t.createdAt).toLocaleDateString()}</td>
                                                <td className="px-4 py-3 font-medium text-gray-800 group-hover:bg-white">{t.description || 'Meal consumption'}</td>
                                                <td className="px-4 py-3 group-hover:bg-white">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${t.type === 'TOKEN' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
                                                        }`}>
                                                        {t.type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono font-bold text-gray-700 rounded-r-xl group-hover:bg-white">
                                                    {t.amountCharged > 0 ? `-₹${t.amountCharged}` : '0'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            {/* Book Meal Modal */}
            <BookMealModal
                isOpen={isBookMealModalOpen}
                onClose={() => setIsBookMealModalOpen(false)}
                onSuccess={() => {
                    fetchFoodData();
                    // Optionally fetch orders if we add that later
                }}
            />
        </div>
    );
};

export default UtilitiesPage;
