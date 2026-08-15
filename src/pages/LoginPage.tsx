import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, CheckCircle2, AlertCircle, ArrowRight, BarChart2, Shield, Users, Zap } from 'lucide-react';
import api from '../api/axios';
import type { AuthResponse } from '../types';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [currSlide, setCurrSlide] = useState(0);

    const slides = [
        {
            title: "Performance Tracking",
            desc: "Real-time analytics to boost productivity and efficiency.",
            icon: BarChart2
        },
        {
            title: "Smart Attendance",
            desc: "Seamless biometric integration and automated systems.",
            icon: Shield
        },
        {
            title: "Team Collaboration",
            desc: "Connect and collaborate in one unified platform.",
            icon: Users
        },
        {
            title: "Artibots AI",
            desc: "Leverage AI to automate workflows and insights.",
            icon: Zap
        }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrSlide((prev) => (prev + 1) % slides.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await api.post<AuthResponse>('/auth/login', { email, password });
            localStorage.setItem('token', response.data.access_token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            setTimeout(() => navigate('/'), 600);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid email or password');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-app p-4 font-sans relative overflow-hidden">
            {/* Dashboard Background Elements */}
            <div className="absolute inset-0 z-0 bg-app pointer-events-none"></div>
            <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] blur-orb animate-blob mix-blend-multiply filter blur-[100px] opacity-40"></div>
            <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] blur-orb animate-blob animation-delay-2000 mix-blend-multiply filter blur-[80px] opacity-50"></div>
            <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] blur-orb animate-blob animation-delay-4000 mix-blend-multiply filter blur-[120px] opacity-30"></div>

            <div className="w-full max-w-5xl h-[800px] max-h-[90vh] bg-white rounded-[40px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)] overflow-hidden flex relative z-10 animate-in fade-in zoom-in-95 duration-700">

                {/* Left Side - Modern Abstract Art & Slideshow */}
                <div className="hidden md:flex w-[45%] relative bg-slate-50 overflow-hidden flex-col items-center justify-center text-center p-12">
                    {/* Abstract Shapes */}
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-[conic-gradient(at_center,_var(--tw-gradient-stops))] from-neon-blue/5 via-slate-50 to-electric-blue/5 opacity-60"></div>
                        <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150"></div>

                        {/* Floating 3D-ish Elements */}
                        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-br from-neon-blue to-electric-blue rounded-3xl opacity-20 rotate-12 blur-2xl animate-pulse delay-1000"></div>
                        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-gradient-to-tr from-electric-blue to-neon-blue rounded-full opacity-20 blur-3xl animate-pulse"></div>
                    </div>

                    {/* Top Left Branding - Bigger Logo */}
                    <div className="absolute top-8 left-8 z-20 flex items-center gap-3 animate-fade-in">
                        <img
                            src="/logo.svg"
                            alt="Artibots"
                            className="w-16 h-16 object-contain drop-shadow-md"
                        />
                        <span className="text-2xl font-bold text-slate-800 tracking-wider uppercase">ARTIBOTS</span>
                    </div>

                    {/* Interactive Slideshow Content */}
                    <div className="relative z-10 w-full max-w-sm mt-12 flex-1 flex flex-col justify-center">
                        <div className="relative h-[350px] flex items-center justify-center">
                            {slides.map((slide, index) => (
                                <div
                                    key={index}
                                    className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-700 ease-out transform ${index === currSlide
                                        ? 'opacity-100 translate-y-0 scale-100'
                                        : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
                                        }`}
                                >
                                    {/* Icon Card - Interactive */}
                                    <div className="w-40 h-40 mb-10 bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] flex items-center justify-center transform group hover:scale-110 transition-transform duration-500 border border-white">
                                        <div className="absolute inset-0 bg-gradient-to-tr from-neon-blue/10 to-transparent rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                        <slide.icon className="w-16 h-16 text-neon-blue drop-shadow-sm" />
                                    </div>

                                    <h2 className="text-3xl font-bold text-slate-800 mb-4 tracking-tight">{slide.title}</h2>
                                    <p className="text-slate-500 text-base leading-relaxed max-w-xs font-medium">{slide.desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* Slide Indicators */}
                        <div className="flex gap-2 justify-center mt-6">
                            {slides.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrSlide(idx)}
                                    className={`h-1.5 rounded-full transition-all duration-500 ${idx === currSlide ? 'w-8 bg-neon-blue' : 'w-2 bg-slate-300 hover:bg-slate-400'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Side - Clean Login Form */}
                <div className="w-full md:w-[55%] p-10 md:p-20 flex flex-col justify-center bg-white relative">
                    <div className="max-w-[400px] mx-auto w-full space-y-10">
                        <div className="text-center md:text-left space-y-2">
                            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Welcome back</h1>
                            <p className="text-slate-500 text-lg">Please enter your details.</p>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-50/50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium flex items-center gap-3 animate-slide-up-fade">
                                <AlertCircle className="w-5 h-5" />
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Form fields same as before... */}
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Email</label>
                                    <div className="relative group transition-all duration-300">
                                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-neon-blue transition-colors" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-14 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-neon-blue/20 hover:bg-slate-100 focus:bg-white rounded-2xl outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 focus:shadow-[0_4px_20px_-4px_rgba(8,112,184,0.1)]"
                                            placeholder="Enter your email"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                                    <div className="relative group transition-all duration-300">
                                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-neon-blue transition-colors" />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-14 pr-5 py-4 bg-slate-50 border-2 border-transparent focus:border-neon-blue/20 hover:bg-slate-100 focus:bg-white rounded-2xl outline-none transition-all placeholder:text-slate-400 font-medium text-slate-800 focus:shadow-[0_4px_20px_-4px_rgba(8,112,184,0.1)]"
                                            placeholder="••••••••"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${rememberMe ? 'bg-neon-blue border-neon-blue' : 'border-slate-200 bg-white group-hover:border-slate-300'}`}>
                                        <CheckCircle2 className={`w-4 h-4 text-white transform transition-transform ${rememberMe ? 'scale-100' : 'scale-0'}`} />
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="hidden"
                                    />
                                    <span className="text-sm font-medium text-slate-600">Remember for 30 days</span>
                                </label>
                                <button type="button" className="text-sm font-semibold text-neon-blue hover:text-electric-blue transition-colors">
                                    Forgot password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-[#C1E8FF] hover:bg-[#A5D8FF] text-slate-900 font-bold rounded-2xl shadow-sm hover:shadow-md transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-3 border-slate-400 border-t-slate-800 rounded-full animate-spin" />
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight className="w-5 h-5 opacity-80" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <p className="absolute bottom-6 right-10 text-right text-xs font-medium text-slate-400">
                        © 2025 Artibots. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
