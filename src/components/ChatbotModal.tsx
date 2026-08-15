import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, Bot, User, Loader2 } from 'lucide-react';

interface ChatbotModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ChatbotModal: React.FC<ChatbotModalProps> = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState<{ type: 'user' | 'bot'; text: string }[]>([
        { type: 'bot', text: 'Hello! I am your AI assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    if (!isOpen) return null;

    const handleSend = () => {
        if (!input.trim()) return;

        setMessages(prev => [...prev, { type: 'user', text: input }]);
        setInput('');
        setIsProcessing(true);

        // Mock response for now
        setTimeout(() => {
            setMessages(prev => [...prev, { type: 'bot', text: 'I am processing your request. This feature is coming soon!' }]);
            setIsProcessing(false);
        }, 1000);
    };

    const toggleVoice = () => {
        setIsListening(!isListening);
        // Mock voice listening visual
        if (!isListening) {
            setTimeout(() => setIsListening(false), 3000);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end sm:p-6 pointer-events-none">
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm pointer-events-auto" onClick={onClose}></div>

            <div className="bg-[#E5E5E5] dark:bg-[#151515] w-full sm:w-[400px] h-[600px] sm:h-[600px] rounded-t-[30px] sm:rounded-[30px] shadow-[20px_20px_40px_#bebebe,20px_20px_40px_#ffffff] dark:shadow-neu-dark flex flex-col pointer-events-auto transform transition-all animate-in slide-in-from-bottom-10 sm:slide-in-from-right-10 border border-white/40 dark:border-white/5 overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-white/40 dark:border-white/5 flex items-center justify-between bg-[#E5E5E5] dark:bg-[#151515] z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#E5E5E5] dark:bg-[#202020] rounded-full shadow-[3px_3px_6px_#bebebe,-3px_-3px_6px_#ffffff] dark:shadow-neu-pressed-dark text-blue-500">
                            <Bot className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-slate-700 dark:text-slate-100">AI Assistant</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_5px_rgba(74,222,128,0.5)]"></span>
                                Online
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full transition-all text-slate-500 hover:text-red-500 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#E5E5E5] dark:bg-[#151515] custom-scrollbar">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-medium ${msg.type === 'user'
                                ? 'bg-[#E5E5E5] dark:bg-[#202020] text-blue-600 dark:text-blue-400 rounded-tr-none shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark'
                                : 'bg-[#E5E5E5] dark:bg-[#202020] text-slate-700 dark:text-slate-200 rounded-tl-none shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark border border-white/40 dark:border-white/5'
                                }`}>
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isProcessing && (
                        <div className="flex justify-start">
                            <div className="bg-[#E5E5E5] dark:bg-[#202020] p-3 rounded-2xl rounded-tl-none border border-white/40 dark:border-white/5 shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                                <span className="text-xs text-slate-500 dark:text-slate-400">Thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-[#E5E5E5] dark:bg-[#151515] border-t border-white/40 dark:border-white/5 z-10">
                    {isListening && (
                        <div className="mb-4 flex items-center justify-center gap-2 text-blue-500 animate-pulse">
                            <Mic className="w-5 h-5" />
                            <span className="text-sm font-bold">Listening...</span>
                        </div>
                    )}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleVoice}
                            className={`p-3 rounded-full transition-all shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark ${isListening
                                ? 'text-red-500 shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark'
                                : 'text-slate-500 dark:text-slate-400 hover:text-blue-500'
                                }`}
                        >
                            <Mic className="w-5 h-5" />
                        </button>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type a message..."
                            className="flex-1 bg-[#EAEFEF] dark:bg-[#0F0F0F] rounded-full px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-100 shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:shadow-neu-pressed-dark focus:shadow-[inset_4px_4px_8px_#bebebe,inset_-4px_-4px_8px_#ffffff] dark:focus:shadow-neu-pressed-dark outline-none transition-all placeholder:text-slate-400"
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="p-3 bg-[#E5E5E5] dark:bg-[#202020] text-blue-500 dark:text-blue-400 rounded-full hover:text-blue-600 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] dark:shadow-neu-dark hover:shadow-[inset_2px_2px_5px_#bebebe,inset_-2px_-2px_5px_#ffffff] dark:hover:shadow-neu-pressed-dark active:scale-95"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatbotModal;
