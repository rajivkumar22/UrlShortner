import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Copy, Check, ExternalLink, Loader2, Sparkles, LogOut, User } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [url, setUrl] = useState('');
    const [shortUrl, setShortUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token || !userData) {
            navigate('/login');
            return;
        }
        
        setUser(JSON.parse(userData));
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!url) return;

        setLoading(true);
        setError('');
        setShortUrl('');

        try {
            const token = localStorage.getItem('token');
            console.log('Shortening URL...');
            const response = await axios.post('http://localhost:5000/api/shorten', 
                { originalUrl: url.trim() },
                { 
                    headers: { 
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }
            );
            console.log('URL shortened successfully:', response.data);
            const fullShortUrl = `http://localhost:5000/${response.data.shortId}`;
            setShortUrl(fullShortUrl);
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#6366f1', '#a855f7', '#ffffff']
            });
        } catch (err) {
            console.error('Shorten URL error:', err);
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            } else if (err.code === 'ECONNREFUSED' || err.message.includes('Network Error')) {
                setError('Cannot connect to server. Please make sure the backend is running.');
            } else if (err.response) {
                setError(err.response.data?.error || 'Something went wrong. Please try again.');
            } else {
                setError('Network error. Please check your connection and try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(shortUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!user) return null;

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-900 overflow-hidden relative">
            <div className="gradient-bg"></div>

            {/* Decorative Blur Blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-700"></div>

            {/* User Info Bar */}
            <div className="fixed top-6 right-6 z-20 flex items-center gap-3">
                <div className="glass-card px-4 py-2 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                        <User size={16} className="text-white" />
                    </div>
                    <span className="text-white font-medium">{user.name}</span>
                    <button
                        onClick={handleLogout}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        title="Logout"
                    >
                        <LogOut size={18} className="text-slate-300" />
                    </button>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-xl glass-card p-10 relative z-10"
            >
                <div className="flex flex-col items-center mb-10">
                    <motion.div
                        whileHover={{ rotate: 15 }}
                        className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl mb-6"
                    >
                        <Link2 size={40} className="text-white" />
                    </motion.div>
                    <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-purple-200 mb-2">
                        Shorty
                    </h1>
                    <p className="text-slate-400 text-lg font-light tracking-wide">
                        Simplify your links with a touch of magic
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative group">
                        <input
                            type="url"
                            placeholder="Paste your long URL here..."
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            required
                            className="w-full p-5 pl-6 pr-6 rounded-2xl input-glass text-lg placeholder:text-slate-500 transition-all focus:ring-2 focus:ring-indigo-500/50"
                        />
                    </div>

                    {error && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-rose-400 text-sm pl-2"
                        >
                            {error}
                        </motion.p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-5 rounded-2xl btn-primary font-bold text-lg flex items-center justify-center gap-3 shadow-xl overflow-hidden group relative"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            <>
                                <Sparkles size={20} className="group-hover:animate-bounce" />
                                Shorten URL
                            </>
                        )}
                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12"></div>
                    </button>
                </form>

                <AnimatePresence>
                    {shortUrl && (
                        <motion.div
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 40 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                                <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest pl-1">Your shortened link</p>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 p-4 rounded-xl bg-black/20 text-indigo-100 font-medium truncate select-all border border-white/5">
                                        {shortUrl}
                                    </div>
                                    <button
                                        onClick={copyToClipboard}
                                        className="p-4 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors relative"
                                        title="Copy to clipboard"
                                    >
                                        {copied ? <Check className="text-emerald-400" /> : <Copy size={20} />}
                                    </button>
                                    <a
                                        href={shortUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-4 rounded-xl bg-white/10 hover:bg-indigo-500/30 text-white transition-colors"
                                    >
                                        <ExternalLink size={20} />
                                    </a>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            <div className="fixed bottom-8 text-slate-500 text-sm font-light tracking-widest uppercase">
                Built with React & Node • Premium Experience
            </div>
        </div>
    );
};

export default Dashboard;
