import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, CheckCircle2, Trash2, ChevronRight, Inbox, Send, X } from 'lucide-react';
import { showToast } from '../utils/toast';
import DashboardLayout from '../components/DashboardLayout';
import Pagination from '../components/Pagination';
import { useAuth } from '../contexts/AuthContext';
import {
    notificationService,
    formatRelativeTime,
    formatDateIndonesian,
    type NotificationItem,
} from '../services/notificationService';

export default function NotificationsPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role?.toLowerCase() === 'admin';

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);

    // Send notification modal state (admin)
    const [isSendModalOpen, setIsSendModalOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const [sendForm, setSendForm] = useState({
        title: '',
        message: '',
        category: 'Sistem',
        type: 'info' as 'info' | 'success' | 'warning' | 'error',
        broadcast: true,
        userId: '',
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            setCurrentPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const statusParam =
                filter === 'unread' ? 'Unread' : filter === 'read' ? 'Read' : '';
            const res = await notificationService.list({
                page: currentPage,
                limit: itemsPerPage,
                status: statusParam,
                search: debouncedSearch,
            });
            setNotifications(res.items || []);
            setTotalItems(res.totalItems ?? 0);
            setTotalPages(Math.max(1, res.totalPages ?? 1));
        } catch {
            showToast.error('Gagal memuat daftar notifikasi');
        } finally {
            setLoading(false);
        }
    }, [currentPage, filter, debouncedSearch]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, status: 'Read' })));
            showToast.success('Semua notifikasi ditandai sebagai dibaca');
        } catch {
            showToast.error('Gagal menandai semua notifikasi sebagai dibaca');
        }
    };

    const deleteNotification = async (id: number) => {
        try {
            await notificationService.remove(id);
            showToast.success('Notifikasi dihapus');
            fetchNotifications();
        } catch {
            showToast.error('Gagal menghapus notifikasi');
        }
    };

    const handleSendNotification = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!sendForm.title.trim() || !sendForm.message.trim()) {
            showToast.error('Judul dan pesan wajib diisi');
            return;
        }
        if (!sendForm.broadcast && !sendForm.userId.trim()) {
            showToast.error('Masukkan ID pengguna tujuan atau pilih Broadcast');
            return;
        }

        setSending(true);
        try {
            await notificationService.create({
                title: sendForm.title.trim(),
                message: sendForm.message.trim(),
                category: sendForm.category,
                type: sendForm.type,
                broadcast: sendForm.broadcast,
                userId: sendForm.broadcast ? undefined : Number(sendForm.userId),
            });
            showToast.success('Notifikasi berhasil dikirim');
            setIsSendModalOpen(false);
            setSendForm({
                title: '',
                message: '',
                category: 'Sistem',
                type: 'info',
                broadcast: true,
                userId: '',
            });
            fetchNotifications();
        } catch {
            showToast.error('Gagal mengirim notifikasi');
        } finally {
            setSending(false);
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'Sistem': return 'bg-blue-100 text-blue-600';
            case 'Proyek': return 'bg-purple-100 text-purple-600';
            case 'Keuangan': return 'bg-green-100 text-green-600';
            case 'Sosial': return 'bg-cyan-100 text-cyan-600';
            case 'Keamanan': return 'bg-red-100 text-red-600';
            case 'Event': return 'bg-orange-100 text-orange-600';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    return (
        <DashboardLayout>
            <div className="p-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center space-x-3" style={{ color: 'var(--color-primary)' }}>
                            <Bell className="w-8 h-8 text-blue-500" />
                            <span>Pusat Notifikasi</span>
                        </h1>
                        <p className="mt-1 text-gray-500">Kelola semua pemberitahuan dan aktivitas akun Anda.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        {isAdmin && (
                            <button
                                onClick={() => setIsSendModalOpen(true)}
                                className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-sm"
                            >
                                <Send className="w-5 h-5" />
                                <span>Kirim Notifikasi</span>
                            </button>
                        )}
                        <button
                            onClick={markAllAsRead}
                            className="flex items-center justify-center space-x-2 px-6 py-3 bg-white border border-blue-500 text-blue-500 rounded-2xl font-bold hover:bg-blue-50 transition-all shadow-sm"
                        >
                            <CheckCircle2 className="w-5 h-5" />
                            <span>Tandai Semua Dibaca</span>
                        </button>
                    </div>
                </div>

                {/* Filters and Search */}
                <div className="bg-white rounded-3xl shadow-lg p-6 mb-8">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Cari notifikasi..."
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex bg-gray-50 p-1 rounded-2xl">
                            {(['all', 'unread', 'read'] as const).map((f) => (
                                <button
                                    key={f}
                                    onClick={() => {
                                        setFilter(f);
                                        setCurrentPage(1);
                                    }}
                                    className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === f
                                        ? 'bg-white text-blue-500 shadow-md'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {f === 'all' ? 'Semua' : f === 'unread' ? 'Belum Dibaca' : 'Sudah Dibaca'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Notifications List */}
                <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
                    {loading ? (
                        <div className="p-16 text-center text-gray-400 font-medium">
                            Memuat notifikasi...
                        </div>
                    ) : notifications.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                            {notifications.map((notification) => {
                                const isUnread = notification.status === 'Unread';
                                const category = notification.category || 'Sistem';
                                return (
                                    <div
                                        key={notification.id}
                                        onClick={() => navigate(`/notifications/${notification.id}`)}
                                        className={`group cursor-pointer hover:bg-gray-50/80 transition-all p-6 relative ${isUnread ? 'bg-blue-50/20' : ''}`}
                                    >
                                        {isUnread && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
                                        )}
                                        <div className="flex items-start gap-4">
                                            <div className={`p-3 rounded-2xl shrink-0 ${getCategoryColor(category)}`}>
                                                <Bell className="w-6 h-6" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <div className="flex items-center space-x-3">
                                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getCategoryColor(category)}`}>
                                                            {category}
                                                        </span>
                                                        <span className="text-xs text-gray-400 font-medium">
                                                            {formatDateIndonesian(notification.createdAt)} • {formatRelativeTime(notification.createdAt)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                deleteNotification(notification.id);
                                                            }}
                                                            className="p-2 hover:bg-red-50 text-red-400 hover:text-red-500 rounded-xl transition-colors"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                                <h3 className={`text-lg font-bold truncate ${isUnread ? 'text-gray-900' : 'text-gray-600'}`}>
                                                    {notification.title}
                                                </h3>
                                                <p className="text-gray-500 text-sm mt-1 line-clamp-1">{notification.message}</p>
                                            </div>
                                            <div className="shrink-0 self-center">
                                                <ChevronRight className="w-6 h-6 text-gray-300 group-hover:text-blue-500 transition-colors" />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-20 text-center">
                            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Inbox className="w-12 h-12 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Tidak ada notifikasi</h3>
                            <p className="text-gray-500">Kami akan memberitahu Anda ketika ada aktivitas baru.</p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-8">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            totalItems={totalItems}
                            itemsPerPage={itemsPerPage}
                        />
                    </div>
                )}
            </div>

            {/* Send Notification Modal */}
            {isSendModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Kirim Notifikasi</h2>
                            <button
                                onClick={() => setIsSendModalOpen(false)}
                                className="p-2 rounded-xl hover:bg-gray-100 text-gray-500"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSendNotification} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Judul</label>
                                <input
                                    type="text"
                                    value={sendForm.title}
                                    onChange={(e) => setSendForm({ ...sendForm, title: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="Judul notifikasi"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Pesan</label>
                                <textarea
                                    rows={4}
                                    value={sendForm.message}
                                    onChange={(e) => setSendForm({ ...sendForm, message: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="Isi pesan notifikasi"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Kategori</label>
                                    <select
                                        value={sendForm.category}
                                        onChange={(e) => setSendForm({ ...sendForm, category: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="Sistem">Sistem</option>
                                        <option value="Kampanye">Kampanye</option>
                                        <option value="Event">Event</option>
                                        <option value="Sosial">Sosial</option>
                                        <option value="Keamanan">Keamanan</option>
                                        <option value="Keuangan">Keuangan</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tipe</label>
                                    <select
                                        value={sendForm.type}
                                        onChange={(e) => setSendForm({ ...sendForm, type: e.target.value as 'info' | 'success' | 'warning' | 'error' })}
                                        className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="info">Info</option>
                                        <option value="success">Sukses</option>
                                        <option value="warning">Peringatan</option>
                                        <option value="error">Penting / Error</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2 pt-1">
                                <input
                                    id="broadcastToggle"
                                    type="checkbox"
                                    checked={sendForm.broadcast}
                                    onChange={(e) => setSendForm({ ...sendForm, broadcast: e.target.checked })}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="broadcastToggle" className="text-sm font-medium text-gray-700">
                                    Kirim ke semua pengguna aktif (Broadcast)
                                </label>
                            </div>
                            {!sendForm.broadcast && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">ID Pengguna Tujuan</label>
                                    <input
                                        type="number"
                                        value={sendForm.userId}
                                        onChange={(e) => setSendForm({ ...sendForm, userId: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        placeholder="Contoh: 1"
                                        required
                                    />
                                </div>
                            )}
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsSendModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-semibold hover:bg-gray-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {sending ? 'Mengirim...' : 'Kirim'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
