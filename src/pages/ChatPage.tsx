import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Send, User, Check, CheckCheck, MessageCircle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import {
    chatService,
    connectChat,
    type ChatEvent,
    type ChatMessage,
    type ChatSessionSummary,
} from '../services/chatService';

const fmtTime = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    return d.toDateString() === today.toDateString()
        ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : d.toLocaleDateString([], { day: '2-digit', month: 'short' });
};

const initials = (name: string) =>
    name.split(' ').slice(0, 2).map((s) => s[0]?.toUpperCase()).join('') || '?';

export default function ChatPage() {
    const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [newMessage, setNewMessage] = useState('');
    const [connected, setConnected] = useState(false);
    const [sending, setSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const selectedRef = useRef<string | null>(null);
    selectedRef.current = selectedId;

    const loadSessions = useCallback(async () => {
        try {
            setSessions(await chatService.sessions());
        } catch {
            /* surfaced via empty list */
        }
    }, []);

    const openSession = useCallback(async (sessionId: string) => {
        setSelectedId(sessionId);
        try {
            setMessages(await chatService.messages(sessionId));
            await chatService.markRead(sessionId);
            setSessions((prev) => prev.map((s) => (s.sessionId === sessionId ? { ...s, unreadCount: 0 } : s)));
        } catch {
            setMessages([]);
        }
    }, []);

    // Realtime events
    useEffect(() => {
        loadSessions();
        const dispose = connectChat((e: ChatEvent) => {
            if (e.event === 'message') {
                const m = e.message;
                const isOpen = selectedRef.current === e.sessionId;
                if (isOpen) {
                    setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
                    if (m.senderRole === 'user') chatService.markRead(e.sessionId);
                }
                setSessions((prev) => {
                    const exists = prev.find((s) => s.sessionId === e.sessionId);
                    if (!exists) {
                        loadSessions(); // new conversation: fetch user info
                        return prev;
                    }
                    const updated = {
                        ...exists,
                        lastMessage: m.text,
                        lastMessageAt: m.createdAt,
                        unreadCount:
                            m.senderRole === 'user' && !isOpen ? exists.unreadCount + 1 : exists.unreadCount,
                    };
                    return [updated, ...prev.filter((s) => s.sessionId !== e.sessionId)];
                });
            } else if (e.event === 'read') {
                if (selectedRef.current === e.sessionId && e.by === 'user') {
                    setMessages((prev) =>
                        prev.map((m) => (m.senderRole === 'admin' && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m))
                    );
                }
            } else if (e.event === 'deleted') {
                setMessages((prev) => prev.filter((m) => m.id !== e.messageId));
            } else if (e.event === 'presence') {
                setSessions((prev) => prev.map((s) => (s.sessionId === e.sessionId ? { ...s, online: e.online } : s)));
            }
        }, (open) => {
            setConnected(open);
            if (open) loadSessions(); // resync after reconnect
        });
        return dispose;
    }, [loadSessions]);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [selectedId, messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = newMessage.trim();
        if (!text || !selectedId || sending) return;
        setSending(true);
        try {
            const m = await chatService.send(selectedId, text);
            setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
            setNewMessage('');
        } finally {
            setSending(false);
        }
    };

    const active = sessions.find((s) => s.sessionId === selectedId);
    const filtered = sessions.filter((s) => s.userName.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <DashboardLayout>
            <div className="h-[calc(100vh-64px)] p-6 bg-gray-50 flex flex-col">
                <div className="bg-white rounded-2xl shadow-lg flex-1 flex overflow-hidden border border-gray-100">
                    {/* Conversation list */}
                    <div className="w-96 border-r flex flex-col bg-white">
                        <div className="p-6 border-b">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold" style={{ color: 'var(--color-dark-gray)' }}>Live Chat</h2>
                                <span className={`text-[11px] font-semibold ${connected ? 'text-green-600' : 'text-gray-400'}`}>
                                    {connected ? '● Live' : '○ Menghubungkan...'}
                                </span>
                            </div>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari percakapan..."
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {filtered.length === 0 && (
                                <p className="p-6 text-sm text-gray-400 text-center">Belum ada percakapan</p>
                            )}
                            {filtered.map((s) => (
                                <div
                                    key={s.sessionId}
                                    onClick={() => openSession(s.sessionId)}
                                    className={`p-4 flex items-center space-x-3 cursor-pointer border-b border-gray-50 hover:bg-gray-50 ${selectedId === s.sessionId ? 'bg-gray-100' : ''}`}
                                >
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: 'var(--color-primary)' }}>
                                            {initials(s.userName)}
                                        </div>
                                        {s.online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <h3 className="font-bold truncate text-sm" style={{ color: 'var(--color-dark-gray)' }}>{s.userName}</h3>
                                            <span className="text-[10px] text-gray-400 whitespace-nowrap">{fmtTime(s.lastMessageAt)}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs text-gray-500 truncate">{s.lastMessage}</p>
                                            {s.unreadCount > 0 && (
                                                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                                    {s.unreadCount}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Chat window */}
                    <div className="flex-1 flex flex-col bg-[#F8F9FD]">
                        {active ? (
                            <>
                                <div className="px-6 py-4 bg-white border-b flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: 'var(--color-primary)' }}>
                                        {initials(active.userName)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm" style={{ color: 'var(--color-dark-gray)' }}>{active.userName}</h3>
                                        <p className="text-xs text-gray-400">{active.online ? 'Online' : 'Offline'}</p>
                                    </div>
                                </div>

                                <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
                                    {messages.map((msg) => {
                                        const isMe = msg.senderRole === 'admin';
                                        return (
                                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className="max-w-[70%]">
                                                    <div
                                                        className={`px-4 py-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap break-words ${isMe ? 'text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}
                                                        style={isMe ? { backgroundColor: 'var(--color-primary)' } : {}}
                                                    >
                                                        {msg.text}
                                                    </div>
                                                    <div className={`mt-1 flex items-center space-x-1 text-[10px] text-gray-400 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                        <span>{fmtTime(msg.createdAt)}</span>
                                                        {isMe && (msg.readAt ? <CheckCheck className="w-3 h-3 text-blue-500" /> : <Check className="w-3 h-3" />)}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="p-6 bg-white border-t">
                                    <form onSubmit={handleSendMessage} className="flex items-center space-x-4">
                                        <div className="flex-1 relative">
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                placeholder="Tulis pesan..."
                                                className="w-full px-6 py-3 bg-gray-50 border-none rounded-2xl font-medium text-sm pr-12"
                                            />
                                            <button
                                                type="submit"
                                                disabled={!newMessage.trim() || sending}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white rounded-xl shadow-md disabled:bg-gray-300 disabled:shadow-none transition-all"
                                                style={{ backgroundColor: newMessage.trim() ? 'var(--color-primary)' : '' }}
                                            >
                                                <Send className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 space-y-4">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                                    {sessions.length ? <User className="w-10 h-10" /> : <MessageCircle className="w-10 h-10" />}
                                </div>
                                <p className="font-medium">Pilih pesan untuk mulai mengobrol</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
