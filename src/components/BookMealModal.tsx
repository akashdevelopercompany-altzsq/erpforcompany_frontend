import React, { useState, useEffect } from 'react';
import { X, Utensils, Check, CreditCard, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

interface FoodItem {
    id: string;
    name: string;
    description?: string;
    price: number;
    category: string;
    isAvailable: boolean;
}

interface CartItem {
    foodItem: FoodItem;
    quantity: number;
}

interface BookMealModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

// Mock Menu Items (fallback if API fails or backend not ready)
const MOCK_MENU: FoodItem[] = [
    { id: '1', name: 'Veg Thali', description: 'Rice, Dal, 2 Rotis, Paneer, Salad', price: 120, category: 'MEAL', isAvailable: true },
    { id: '2', name: 'Non-Veg Thali', description: 'Rice, Chicken Curry, 2 Rotis, Salad', price: 150, category: 'MEAL', isAvailable: true },
    { id: '3', name: 'Mini Meal', description: 'Rice, Dal, Salad', price: 80, category: 'MEAL', isAvailable: true },
    { id: '4', name: 'Fruit Bowl', description: 'Seasonal mixed fruits', price: 60, category: 'SNACK', isAvailable: true },
];

const BookMealModal: React.FC<BookMealModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [menu, setMenu] = useState<FoodItem[]>(MOCK_MENU);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [location, setLocation] = useState({ floor: '', seat: '' });
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            // Check if we can fetch from API, else use mock
            // fetchMenu();
            setCart([]);
            setLocation({ floor: '', seat: '' });
        }
    }, [isOpen]);

    const addToCart = (item: FoodItem) => {
        setCart(prev => {
            const existing = prev.find(i => i.foodItem.id === item.id);
            if (existing) {
                return prev.map(i => i.foodItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { foodItem: item, quantity: 1 }];
        });
    };

    const removeFromCart = (itemId: string) => {
        setCart(prev => {
            const existing = prev.find(i => i.foodItem.id === itemId);
            if (existing && existing.quantity > 1) {
                return prev.map(i => i.foodItem.id === itemId ? { ...i, quantity: i.quantity - 1 } : i);
            }
            return prev.filter(i => i.foodItem.id !== itemId);
        });
    };

    const getQuantity = (itemId: string) => cart.find(i => i.foodItem.id === itemId)?.quantity || 0;

    const totalAmount = cart.reduce((sum, item) => sum + (item.foodItem.price * item.quantity), 0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (cart.length === 0) {
            toast.error('Please select at least one item');
            return;
        }
        if (!location.floor || !location.seat) {
            toast.error('Please provide delivery location');
            return;
        }

        setSubmitting(true);
        try {
            // Simulate API call for now or try real one
            // await api.post('/food/orders', { items: cart.map(c => ({ id: c.foodItem.id, quantity: c.quantity })), location });

            // Mock success for immediate feedback
            await new Promise(r => setTimeout(r, 1000));

            toast.success('Meal booked successfully! Pending Pantry approval.');
            onSuccess();
            onClose();
        } catch (error) {
            toast.error('Failed to book meal');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => onClose()}>
            <div className="bg-[#E5E5E5] dark:bg-[#151515] rounded-[32px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative animate-in fade-in zoom-in-95 duration-200 border border-white/40 dark:border-white/5" onClick={e => e.stopPropagation()}>

                {/* Left: Menu */}
                <div className="flex-1 p-8 overflow-y-auto border-r border-white/40 dark:border-white/5 bg-[#E5E5E5] dark:bg-[#151515]">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-black text-slate-700 dark:text-slate-100 tracking-tight flex items-center gap-2">
                                <span className="p-2 rounded-lg bg-[#E5E5E5] dark:bg-[#202020] text-[#FA7070] shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                    <Utensils className="w-5 h-5" />
                                </span>
                                Today's Menu
                            </h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold mt-2 ml-1">Select your meal for today</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {menu.map(item => (
                            <div key={item.id} className="bg-[#E5E5E5] dark:bg-[#202020] p-4 rounded-2xl shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 hover:translate-y-[-2px] transition-all flex justify-between items-center group">
                                <div>
                                    <h3 className="font-bold text-slate-700 dark:text-slate-200">{item.name}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-2">{item.description}</p>
                                    <span className="inline-flex py-1 px-3 rounded-lg bg-[#E5E5E5] dark:bg-[#151515] text-green-600 dark:text-green-400 text-xs font-bold shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark">
                                        ₹{item.price}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 bg-[#E5E5E5] dark:bg-[#151515] rounded-xl p-1.5 shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark">
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        disabled={getQuantity(item.id) === 0}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#E5E5E5] dark:bg-[#202020] text-slate-600 dark:text-slate-300 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark disabled:opacity-50 disabled:shadow-none hover:text-[#FA7070] font-bold transition-all"
                                    >-</button>
                                    <span className="font-bold text-slate-700 dark:text-slate-200 w-4 text-center">{getQuantity(item.id)}</span>
                                    <button
                                        onClick={() => addToCart(item)}
                                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#E5E5E5] dark:bg-[#202020] text-slate-600 dark:text-slate-300 shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-dark hover:text-green-500 font-bold transition-all active:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:active:shadow-neu-pressed-dark"
                                    >+</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Order Summary & Checkout */}
                <div className="w-full md:w-[350px] bg-[#E5E5E5] dark:bg-[#151515] p-8 flex flex-col border-l border-white/40 dark:border-white/5 relative">
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full text-slate-500 hover:text-red-500 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all">
                        <X size={20} />
                    </button>

                    <h3 className="font-bold text-slate-700 dark:text-slate-200 text-lg mb-6 flex items-center gap-2 mt-4">
                        <CreditCard className="w-5 h-5 text-slate-400" /> Order Summary
                    </h3>

                    <div className="flex-1 overflow-y-auto space-y-3 mb-6 pr-2 custom-scrollbar">
                        {cart.length === 0 ? (
                            <div className="text-center py-10 text-slate-400 dark:text-slate-500 text-sm italic border-2 border-dashed border-slate-300 dark:border-white/10 rounded-2xl">
                                Your cart is empty
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.foodItem.id} className="flex justify-between text-sm p-3 rounded-xl bg-[#E5E5E5] dark:bg-[#202020] shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark">
                                    <span className="text-slate-600 dark:text-slate-400 font-medium">{item.quantity} x {item.foodItem.name}</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">₹{item.foodItem.price * item.quantity}</span>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="pt-4 mb-6 space-y-4 border-t border-white/40 dark:border-white/5">
                        <div className="bg-[#E5E5E5] dark:bg-[#151515] p-4 rounded-xl space-y-3 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark">
                            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                <MapPin className="w-3 h-3" /> Delivery Location
                            </h4>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase icon-label">Floor</label>
                                    <select
                                        className="w-full mt-1 p-2 text-sm font-bold bg-[#EAEFEF] dark:bg-[#0F0F0F] text-slate-700 dark:text-slate-200 rounded-lg border-none shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark outline-none focus:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:focus:shadow-neu-pressed-dark"
                                        value={location.floor}
                                        onChange={e => setLocation({ ...location, floor: e.target.value })}
                                    >
                                        <option value="">Select</option>
                                        <option value="1">1st Floor</option>
                                        <option value="2">2nd Floor</option>
                                        <option value="3">3rd Floor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase icon-label">Seat No.</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. A-12"
                                        className="w-full mt-1 p-2 text-sm font-bold bg-[#EAEFEF] dark:bg-[#0F0F0F] text-slate-700 dark:text-slate-200 rounded-lg border-none shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark outline-none focus:shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:focus:shadow-neu-pressed-dark placeholder:text-slate-400 dark:placeholder:text-slate-600"
                                        value={location.seat}
                                        onChange={e => setLocation({ ...location, seat: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-lg font-black text-slate-800 dark:text-slate-100 px-2">
                            <span>Total</span>
                            <span>₹{totalAmount}</span>
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={submitting || cart.length === 0}
                        className="w-full py-4 bg-[#E5E5E5] dark:bg-[#202020] text-[#FA7070] rounded-xl font-bold shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wider text-sm flex justify-center items-center gap-2 border border-white/40 dark:border-white/5"
                    >
                        {submitting ? 'Processing...' : (
                            <>
                                Pay & Book Meal <Check className="w-4 h-4" />
                            </>
                        )}
                    </button>
                    <p className="text-center text-[10px] text-slate-400 dark:text-slate-500 mt-3 font-medium">Payment will be deducted from salary / tokens.</p>
                </div>
            </div>
        </div>
    );
};

export default BookMealModal;
