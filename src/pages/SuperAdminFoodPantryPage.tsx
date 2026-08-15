import React, { useState, useEffect } from 'react';
import { Utensils, TrendingUp, Package, Clock, CheckCircle, X, Plus, Edit, Trash2, Eye, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// Neumorphism Card Style from SuperAdminDashboard - Standardized
// const BACKGROUND_STYLE removed
// Modified Shadow: Top-to-bottom dark shadow
const CARD_STYLE = "super-admin-card rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative overflow-visible group transition-all duration-300 hover:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark hover:translate-y-[-2px]";
const ICON_BOX = "w-12 h-12 rounded-2xl flex items-center justify-center transition-all bg-[#E5E5E5] dark:bg-[#252525] shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark text-cyan-500 dark:text-cyan-400 border border-white/50 dark:border-white/5 group-hover:scale-95 duration-200";

// Toggle Button Styles
const TOGGLE_CONTAINER_STYLE = "flex bg-[#E5E5E5] dark:bg-[#151515] shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark rounded-xl p-1 gap-1 h-fit border border-white/20 dark:border-white/5";
const TOGGLE_BUTTON_ACTIVE = "px-6 py-2 rounded-lg font-bold text-sm bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark transition-all uppercase tracking-wider";
const TOGGLE_BUTTON_INACTIVE = "px-6 py-2 rounded-lg font-bold text-sm text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all uppercase tracking-wider border border-transparent";

// Standard Action Button (with effects)
const BUTTON_STYLE = "px-6 py-3 bg-[#E5E5E5] dark:bg-[#252525] text-cyan-600 dark:text-cyan-400 rounded-2xl font-black text-xs shadow-[3px_3px_6px_#bebebe,3px_3px_6px_#ffffff] dark:shadow-neu-dark hover:shadow-[5px_5px_10px_#bebebe,5px_5px_10px_#ffffff] dark:hover:shadow-neu-pressed-dark active:shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:active:shadow-neu-pressed-dark active:scale-95 transition-all uppercase tracking-widest flex items-center gap-2 justify-center";

const INPUT_STYLE = "w-full bg-[#E5E5E5] dark:bg-[#0F0F0F] py-3 px-5 rounded-2xl shadow-[inset_3px_3px_6px_#bebebe,inset_3px_3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border-none text-slate-600 dark:text-slate-200 font-bold text-sm placeholder:text-slate-400 transition-all focus:shadow-[inset_5px_5px_10px_#bebebe,inset_5px_5px_10px_#ffffff] dark:focus:shadow-neu-pressed-dark custom-input-shadow";

interface Stats {
    totalMealsToday: number;
    totalMenuItems: number;
    pendingOrders: number;
    deliveredOrders: number;
}

interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    isAvailable: boolean;
    createdAt: string;
}

interface FoodOrder {
    id: string;
    totalAmount: number;
    status: string;
    floor: string;
    seatNumber: string;
    createdAt: string;
    employee: {
        firstName: string;
        lastName: string;
        user: {
            email: string;
        };
    };
    items: Array<{
        id: string;
        quantity: number;
        price: number;
        foodItem: {
            name: string;
            description: string;
        };
    }>;
}

const SuperAdminFoodPantryPage = () => {
    const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'reports'>('orders');
    const [stats, setStats] = useState<Stats>({
        totalMealsToday: 0,
        totalMenuItems: 0,
        pendingOrders: 0,
        deliveredOrders: 0
    });
    const [orders, setOrders] = useState<FoodOrder[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [reports, setReports] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // Modal States
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<FoodOrder | null>(null);
    const [showMenuModal, setShowMenuModal] = useState(false);
    const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
    const [menuFormData, setMenuFormData] = useState({
        name: '',
        description: '',
        price: 0,
        category: 'MEAL',
        isAvailable: true
    });

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [statsRes, ordersRes, menuRes, reportsRes] = await Promise.all([
                api.get('/food/admin/stats'),
                api.get('/food/admin/orders/today'),
                api.get('/food/admin/menu'),
                api.get('/food/admin/reports')
            ]);
            setStats(statsRes.data);
            setOrders(ordersRes.data);
            setMenuItems(menuRes.data);
            setReports(reportsRes.data);
        } catch (error) {
            console.error('Failed to fetch food data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
        try {
            await api.put(`/food/admin/orders/${orderId}/status`, { status: newStatus });
            toast.success('Order status updated');
            fetchAllData();
        } catch (error) {
            toast.error('Failed to update order status');
        }
    };

    const handleSaveMenuItem = async () => {
        try {
            if (editingMenuItem) {
                await api.put(`/food/admin/menu/${editingMenuItem.id}`, menuFormData);
                toast.success('Menu item updated successfully');
            } else {
                await api.post('/food/admin/menu', menuFormData);
                toast.success('Menu item created successfully');
            }
            setShowMenuModal(false);
            setEditingMenuItem(null);
            resetMenuForm();
            fetchAllData();
        } catch (error) {
            toast.error('Failed to save menu item');
        }
    };

    const handleDeleteMenuItem = async (id: string) => {
        if (!confirm('Are you sure you want to delete this menu item?')) return;
        try {
            await api.delete(`/food/admin/menu/${id}`);
            toast.success('Menu item deleted successfully');
            fetchAllData();
        } catch (error) {
            toast.error('Failed to delete menu item');
        }
    };

    const resetMenuForm = () => {
        setMenuFormData({
            name: '',
            description: '',
            price: 0,
            category: 'MEAL',
            isAvailable: true
        });
    };

    const openEditModal = (item: MenuItem) => {
        setEditingMenuItem(item);
        setMenuFormData({
            name: item.name,
            description: item.description,
            price: item.price,
            category: item.category,
            isAvailable: item.isAvailable
        });
        setShowMenuModal(true);
    };

    const openAddModal = () => {
        setEditingMenuItem(null);
        resetMenuForm();
        setShowMenuModal(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/20';
            case 'APPROVED': return 'bg-blue-500/10 text-blue-600 border border-blue-500/20';
            case 'PREPARING': return 'bg-purple-500/10 text-purple-600 border border-purple-500/20';
            case 'READY': return 'bg-green-500/10 text-green-600 border border-green-500/20';
            case 'DELIVERED': return 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
            case 'CANCELLED': return 'bg-red-500/10 text-red-600 border border-red-500/20';
            case 'REJECTED': return 'bg-rose-500/10 text-rose-600 border border-rose-500/20';
            default: return 'bg-gray-500/10 text-gray-600 border border-gray-500/20';
        }
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-700 dark:text-white tracking-tight">
                        FOOD & PANTRY
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-200 font-bold mt-1">Manage meals, menu items, and food service operations</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Meals Today */}
                <div className={CARD_STYLE}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Meals Today</p>
                            <h3 className="text-3xl font-black text-slate-700 dark:text-white">{stats.totalMealsToday}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-300 font-bold mt-1">Orders placed today</p>
                        </div>
                        <div className={ICON_BOX}>
                            <Utensils className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Menu Items */}
                <div className={CARD_STYLE}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Menu Items</p>
                            <h3 className="text-3xl font-black text-slate-700 dark:text-white">{stats.totalMenuItems}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-300 font-bold mt-1">Available items</p>
                        </div>
                        <div className={ICON_BOX}>
                            <Package className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Pending Orders */}
                <div className={CARD_STYLE}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pending Orders</p>
                            <h3 className="text-3xl font-black text-slate-700 dark:text-white">{stats.pendingOrders}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-300 font-bold mt-1">Awaiting approval</p>
                        </div>
                        <div className={ICON_BOX}>
                            <Clock className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Delivered Orders */}
                <div className={CARD_STYLE}>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Delivered Meals</p>
                            <h3 className="text-3xl font-black text-slate-700 dark:text-white">{stats.deliveredOrders}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-300 font-bold mt-1">Completed today</p>
                        </div>
                        <div className={ICON_BOX}>
                            <CheckCircle className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 overflow-x-auto pb-4 custom-scrollbar">
                <div className={TOGGLE_CONTAINER_STYLE}>
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={activeTab === 'orders' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}
                    >
                        <Clock className="w-4 h-4 inline mr-2" />
                        Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('menu')}
                        className={activeTab === 'menu' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}
                    >
                        <Utensils className="w-4 h-4 inline mr-2" />
                        Menu Management
                    </button>
                    <button
                        onClick={() => setActiveTab('reports')}
                        className={activeTab === 'reports' ? TOGGLE_BUTTON_ACTIVE : TOGGLE_BUTTON_INACTIVE}
                    >
                        <TrendingUp className="w-4 h-4 inline mr-2" />
                        Reports
                    </button>
                </div>
            </div>
            {/* Tab Content */}
            <div className="space-y-6">
                {/* Orders Tab */}
                {activeTab === 'orders' && (
                    <div className={CARD_STYLE}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-600 dark:text-white tracking-tight">TODAY'S MEAL ORDERS</h2>
                        </div>
                        <div className="space-y-4">
                            {loading ? (
                                <p className="text-center text-slate-400 py-8">Loading...</p>
                            ) : orders.length === 0 ? (
                                <p className="text-center text-slate-400 py-8">No orders today</p>
                            ) : (
                                orders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5 transition-all"
                                    >
                                        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                            <div className="flex-1">
                                                <h3 className="font-black text-slate-700 dark:text-white text-sm mb-1">
                                                    {order.employee.firstName} {order.employee.lastName}
                                                </h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-3">{order.employee.user.email}</p>
                                                <div className="flex gap-2 items-center flex-wrap">
                                                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black ${getStatusColor(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                    {order.floor && (
                                                        <span className="px-3 py-1 bg-slate-200 dark:bg-[#252525] rounded-lg text-xs text-slate-500 dark:text-slate-400 font-bold">
                                                            Floor: {order.floor}
                                                        </span>
                                                    )}
                                                    {order.seatNumber && (
                                                        <span className="px-3 py-1 bg-slate-200 dark:bg-[#252525] rounded-lg text-xs text-slate-500 dark:text-slate-400 font-bold">
                                                            Seat: {order.seatNumber}
                                                        </span>
                                                    )}
                                                    <span className="px-3 py-1 bg-cyan-100 dark:bg-cyan-900/20 text-cyan-600 font-bold rounded-lg text-xs">
                                                        ₹{order.totalAmount}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => {
                                                        setSelectedOrder(order);
                                                        setShowOrderModal(true);
                                                    }}
                                                    className="w-10 h-10 bg-[#E5E5E5] dark:bg-[#252525] rounded-xl flex items-center justify-center shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 transition-all border border-white/40 dark:border-white/5"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                                {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                                                    <div className="relative">
                                                        <select
                                                            value={order.status}
                                                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                                            className="h-10 px-4 pr-8 bg-[#E5E5E5] dark:bg-[#252525] rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark outline-none border border-white/30 dark:border-white/5 appearance-none cursor-pointer"
                                                        >
                                                            <option value="PENDING">Pending</option>
                                                            <option value="APPROVED">Approved</option>
                                                            <option value="PREPARING">Preparing</option>
                                                            <option value="READY">Ready</option>
                                                            <option value="DELIVERED">Delivered</option>
                                                            <option value="CANCELLED">Cancelled</option>
                                                        </select>
                                                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Menu Tab */}
                {activeTab === 'menu' && (
                    <div className={CARD_STYLE}>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-600 dark:text-white tracking-tight">MENU ITEMS MANAGEMENT</h2>
                            <button
                                onClick={openAddModal}
                                className={BUTTON_STYLE}
                            >
                                <Plus className="w-4 h-4" />
                                ADD ITEM
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {loading ? (
                                <p className="text-center text-slate-400 py-8 col-span-full">Loading...</p>
                            ) : menuItems.length === 0 ? (
                                <p className="text-center text-slate-400 py-8 col-span-full">No menu items found</p>
                            ) : (
                                menuItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5 transition-all"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h3 className="font-black text-slate-700 dark:text-white text-sm">{item.name}</h3>
                                                    {!item.isAvailable && (
                                                        <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-lg text-[9px] font-black tracking-wider uppercase">
                                                            UNAVAILABLE
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-3 line-clamp-2">{item.description}</p>
                                                <div className="flex gap-3 items-center">
                                                    <span className="text-sm font-black text-cyan-600">₹{item.price}</span>
                                                    <span className="px-2 py-0.5 bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                                        {item.category}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => openEditModal(item)}
                                                    className="w-9 h-9 bg-[#E5E5E5] dark:bg-[#252525] rounded-xl flex items-center justify-center shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark text-cyan-600 hover:text-cyan-500 transition-all border border-white/40 dark:border-white/5"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteMenuItem(item.id)}
                                                    className="w-9 h-9 bg-[#E5E5E5] dark:bg-[#252525] rounded-xl flex items-center justify-center shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark text-red-500 hover:text-red-600 transition-all border border-white/40 dark:border-white/5"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Reports Tab */}
                {activeTab === 'reports' && (
                    <div className={CARD_STYLE}>
                        <h2 className="text-xl font-black text-slate-600 dark:text-white tracking-tight mb-6">FOOD & PANTRY REPORTS</h2>
                        {loading ? (
                            <p className="text-center text-slate-400 py-8">Loading...</p>
                        ) : reports ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Total Orders */}
                                <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Orders</p>
                                    <h3 className="text-3xl font-black text-slate-700 dark:text-white">{reports.totalOrders}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">All time orders</p>
                                </div>

                                {/* Total Revenue */}
                                <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Revenue</p>
                                    <h3 className="text-3xl font-black text-slate-700 dark:text-white">₹{reports.totalRevenue.toFixed(2)}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">Total earnings</p>
                                </div>

                                {/* Orders by Status */}
                                <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5 md:col-span-2">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Orders by Status</p>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                        {reports.ordersByStatus.map((item: any) => (
                                            <div key={item.status} className="text-center">
                                                <p className="text-2xl font-black text-slate-700 dark:text-slate-200">{item._count}</p>
                                                <p className={`text-[10px] font-black mt-2 px-3 py-1 rounded-lg inline-block uppercase tracking-wider ${getStatusColor(item.status)}`}>
                                                    {item.status}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Popular Items */}
                                <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-6 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark border border-white/30 dark:border-white/5 md:col-span-2">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Top 5 Popular Items</p>
                                    <div className="space-y-4">
                                        {reports.popularItems.map((item: any, index: number) => (
                                            <div key={index} className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/5 last:border-0 last:pb-0">
                                                <div>
                                                    <p className="text-sm font-black text-slate-700 dark:text-slate-200">{item.foodItem.name}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{item.foodItem.description}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-lg font-black text-cyan-600">{item.totalQuantity}</span>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ordered</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-center text-slate-400 py-8">No report data available</p>
                        )}
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            {showOrderModal && selectedOrder && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowOrderModal(false)}
                >
                    <div
                        className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-2xl rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-slate-600 dark:text-white tracking-tight">ORDER DETAILS</h2>
                            <button
                                onClick={() => setShowOrderModal(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Customer Info */}
                            <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Customer</p>
                                <p className="text-sm font-black text-slate-700 dark:text-white">
                                    {selectedOrder.employee.firstName} {selectedOrder.employee.lastName}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">{selectedOrder.employee.user.email}</p>
                            </div>

                            {/* Order Items */}
                            <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Ordered Items</p>
                                <div className="space-y-3">
                                    {selectedOrder.items.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center py-2 border-b border-black/5 dark:border-white/5 last:border-0 last:pb-0">
                                            <div>
                                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{item.foodItem.name}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{item.foodItem.description}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-black text-cyan-600">₹{item.price}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Qty: {item.quantity}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-between items-center mt-4 pt-4 border-t border-black/10 dark:border-white/10">
                                    <p className="text-sm font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">Total Amount</p>
                                    <p className="text-xl font-black text-cyan-600">₹{selectedOrder.totalAmount}</p>
                                </div>
                            </div>

                            {/* Delivery Info */}
                            <div className="bg-[#E5E5E5] dark:bg-[#1f1f1f] p-5 rounded-[20px] shadow-[inset_3px_3px_6px_#bebebe,inset_-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Delivery Details</p>
                                <div className="flex gap-8">
                                    {selectedOrder.floor && (
                                        <div>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-1">Floor</p>
                                            <p className="text-sm font-black text-slate-700 dark:text-slate-200">{selectedOrder.floor}</p>
                                        </div>
                                    )}
                                    {selectedOrder.seatNumber && (
                                        <div>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-1">Seat Number</p>
                                            <p className="text-sm font-black text-slate-700 dark:text-slate-200">{selectedOrder.seatNumber}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Menu Item Modal */}
            {showMenuModal && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
                    onClick={() => setShowMenuModal(false)}
                >
                    <div
                        className="bg-[#E5E5E5] dark:bg-[#151515] w-full max-w-lg rounded-[30px] shadow-[20px_20px_40px_#bebebe,-20px_-20px_40px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5 p-8 relative animate-in fade-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-slate-600 dark:text-white tracking-tight">
                                {editingMenuItem ? 'EDIT MENU ITEM' : 'ADD MENU ITEM'}
                            </h2>
                            <button
                                onClick={() => setShowMenuModal(false)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E5E5E5] dark:bg-[#252525] shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark text-slate-400 hover:text-red-500 hover:shadow-[inset_2px_2px_4px_#bebebe,inset_-2px_-2px_4px_#ffffff] dark:hover:shadow-neu-pressed-dark transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">
                                    Item Name
                                </label>
                                <input
                                    type="text"
                                    value={menuFormData.name}
                                    onChange={(e) => setMenuFormData({ ...menuFormData, name: e.target.value })}
                                    className={INPUT_STYLE}
                                    placeholder="Enter item name"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">
                                    Description
                                </label>
                                <textarea
                                    value={menuFormData.description}
                                    onChange={(e) => setMenuFormData({ ...menuFormData, description: e.target.value })}
                                    className={`${INPUT_STYLE} resize-none`}
                                    placeholder="Enter description"
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">
                                        Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        value={menuFormData.price}
                                        onChange={(e) => setMenuFormData({ ...menuFormData, price: parseFloat(e.target.value) })}
                                        className={INPUT_STYLE}
                                        placeholder="0.00"
                                        step="0.01"
                                    />
                                </div>

                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 mb-1 block">
                                        Category
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={menuFormData.category}
                                            onChange={(e) => setMenuFormData({ ...menuFormData, category: e.target.value })}
                                            className={`${INPUT_STYLE} appearance-none cursor-pointer`}
                                        >
                                            <option value="MEAL">Meal</option>
                                            <option value="SNACK">Snack</option>
                                            <option value="DRINK">Drink</option>
                                            <option value="DESSERT">Dessert</option>
                                        </select>
                                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 ml-2">
                                <input
                                    type="checkbox"
                                    id="isAvailable"
                                    checked={menuFormData.isAvailable}
                                    onChange={(e) => setMenuFormData({ ...menuFormData, isAvailable: e.target.checked })}
                                    className="w-5 h-5 rounded-lg border-2 border-slate-400 checked:bg-cyan-600 checked:border-cyan-600 cursor-pointer"
                                />
                                <label htmlFor="isAvailable" className="text-sm font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                                    Available for ordering
                                </label>
                            </div>

                            <button
                                onClick={handleSaveMenuItem}
                                className={`${BUTTON_STYLE} w-full`}
                            >
                                {editingMenuItem ? 'UPDATE ITEM' : 'CREATE ITEM'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminFoodPantryPage;
