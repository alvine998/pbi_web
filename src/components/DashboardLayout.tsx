import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BarChart3, Users, LogOut, Bell, User, Package, Image, Share2, Calendar, MessageSquare, ClipboardList, MessageCircle, Activity, Newspaper, Heart, Tag, ShieldCheck, Smartphone, HeartHandshake } from 'lucide-react';
import { showToast } from '../utils/toast';
import { useAuth } from '../contexts/AuthContext';
import {
    notificationService,
    formatRelativeTime,
    type NotificationItem,
} from '../services/notificationService';

interface DashboardLayoutProps {
    children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [isSidebarOpen] = useState(true);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);

    const handleLogout = () => {
        showToast.info('Keluar...');
        logout();
        setTimeout(() => {
            navigate('/login');
        }, 500);
    };

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await notificationService.list({ page: 1, limit: 5 });
            setNotifications(res.items || []);
            setUnreadCount(res.unreadCount ?? 0);
        } catch {
            // Silently ignore background polling errors
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    const handleToggleNotification = () => {
        const nextOpen = !isNotificationOpen;
        setIsNotificationOpen(nextOpen);
        if (nextOpen) {
            fetchNotifications();
        }
    };

    const handleNotificationClick = async (notification: NotificationItem) => {
        setIsNotificationOpen(false);
        if (notification.status === 'Unread') {
            try {
                await notificationService.markAsRead(notification.id);
                setNotifications((prev) =>
                    prev.map((n) => (n.id === notification.id ? { ...n, status: 'Read' } : n))
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            } catch {
                // Continue navigation even if markAsRead fails
            }
        }
        navigate(`/notifications/${notification.id}`);
    };

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, status: 'Read' })));
            setUnreadCount(0);
            setIsNotificationOpen(false);
            showToast.success('Semua notifikasi ditandai sebagai dibaca');
        } catch {
            showToast.error('Gagal menandai notifikasi sebagai dibaca');
        }
    };

    return (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--color-secondary)' }}>
            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-0 h-full text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} shadow-2xl z-10 flex flex-col`}
                style={{ backgroundColor: 'var(--color-primary)' }}
            >
                {/* Header */}
                <div className="p-6 pb-4">
                    <div className="flex items-center justify-between">
                        <h2 className={`text-2xl font-bold text-center ${!isSidebarOpen && 'hidden'}`}>Dashboard PBI</h2>
                    </div>
                </div>

                {/* Scrollable Navigation */}
                <div className="flex-1 overflow-y-auto px-6">
                    <nav aria-label="Navigasi utama" className="space-y-5 pb-4">
                        {[
                            {
                                label: 'Beranda',
                                items: [{ icon: BarChart3, label: 'Ringkasan', path: '/dashboard' }],
                            },
                            {
                                label: 'Manajemen',
                                items: [
                                    { icon: Users, label: 'Pengguna', path: '/users' },
                                    { icon: ShieldCheck, label: 'Verifikasi KYC', path: '/kyc' },
                                    { icon: Package, label: 'Produk', path: '/products' },
                                    { icon: Tag, label: 'Kategori Produk', path: '/product/categories' },
                                    { icon: HeartHandshake, label: 'Volunteer', path: '/volunteers' },
                                ],
                            },
                            {
                                label: 'Publikasi',
                                items: [
                                    { icon: Image, label: 'Media', path: '/media' },
                                    { icon: Share2, label: 'Social Media', path: '/social-media' },
                                    { icon: Calendar, label: 'Events', path: '/events' },
                                    { icon: Newspaper, label: 'Berita', path: '/news' },
                                ],
                            },
                            {
                                label: 'Komunitas',
                                items: [
                                    { icon: MessageSquare, label: 'Forum', path: '/forum' },
                                    { icon: ClipboardList, label: 'Polling', path: '/polls' },
                                    { icon: MessageCircle, label: 'Live Chat', path: '/chat' },
                                    { icon: Heart, label: 'Aspirasiku', path: '/aspirations' },
                                ],
                            },
                            {
                                label: 'Sistem',
                                items: [
                                    { icon: Activity, label: 'Activity Log', path: '/activity-log' },
                                    { icon: Smartphone, label: 'Versi Aplikasi', path: '/app-version' },
                                ],
                            },
                        ].map((group) => (
                            <section key={group.label} aria-label={group.label}>
                                {isSidebarOpen && (
                                    <h3 className="px-4 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/55">
                                        {group.label}
                                    </h3>
                                )}
                                <div className="space-y-1">
                                    {group.items.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <NavLink
                                                key={item.label}
                                                to={item.path}
                                                title={!isSidebarOpen ? item.label : undefined}
                                                className={({ isActive }) => `w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-white/15 text-white shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                                            >
                                                <Icon className="w-5 h-5 shrink-0" />
                                                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
                                            </NavLink>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </nav>
                </div>

                {/* Logout Button - Fixed at bottom */}
                <div className="p-6 pt-4 border-t border-white/10">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 bg-white/10 rounded-xl hover:bg-white/20 transition-all duration-300"
                    >
                        <LogOut className="w-5 h-5" />
                        {isSidebarOpen && <span className="font-medium">Keluar</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                {/* Header */}
                <header className="bg-white shadow-sm border-b" style={{ borderColor: 'rgba(169, 169, 169, 0.2)' }}>
                    <div className="px-8 py-6">
                        <div className="flex items-center justify-between">
                            <div></div>
                            <div className="flex items-center space-x-4">
                                {/* Notification Dropdown */}
                                <div className="relative">
                                    <button
                                        onClick={handleToggleNotification}
                                        className="p-2 rounded-lg transition-colors relative hover:opacity-90"
                                        style={{ backgroundColor: 'var(--color-secondary)' }}
                                    >
                                        <Bell className="w-6 h-6" style={{ color: 'var(--color-dark-gray)' }} />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--color-danger)' }}></span>
                                        )}
                                    </button>

                                    {/* Notification Dropdown Panel */}
                                    {isNotificationOpen && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setIsNotificationOpen(false)}></div>
                                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border z-20" style={{ borderColor: 'rgba(169, 169, 169, 0.2)' }}>
                                                <div className="p-4 border-b" style={{ borderColor: 'rgba(169, 169, 169, 0.2)' }}>
                                                    <div className="flex items-center justify-between">
                                                        <h3 className="font-bold text-lg" style={{ color: 'var(--color-primary)' }}>Notifikasi</h3>
                                                        <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--color-danger)', color: '#fff' }}>
                                                            {unreadCount} baru
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="max-h-96 overflow-y-auto">
                                                    {notifications.length === 0 ? (
                                                        <div className="p-6 text-center text-sm" style={{ color: 'var(--color-gray-custom)' }}>
                                                            Belum ada notifikasi
                                                        </div>
                                                    ) : (
                                                        notifications.map((notification) => {
                                                            const isUnread = notification.status === 'Unread';
                                                            return (
                                                                <div
                                                                    key={notification.id}
                                                                    className="p-4 border-b hover:opacity-90 cursor-pointer transition-all"
                                                                    style={{
                                                                        borderColor: 'rgba(169, 169, 169, 0.1)',
                                                                        backgroundColor: isUnread ? 'rgba(101, 174, 197, 0.05)' : 'transparent'
                                                                    }}
                                                                    onClick={() => handleNotificationClick(notification)}
                                                                >
                                                                    <div className="flex items-start space-x-3">
                                                                        <div className="w-2 h-2 rounded-full mt-2" style={{
                                                                            backgroundColor: isUnread ? 'var(--color-info)' : 'transparent'
                                                                        }}></div>
                                                                        <div className="flex-1">
                                                                            <p className="font-semibold text-sm" style={{ color: 'var(--color-dark-gray)' }}>
                                                                                {notification.title}
                                                                            </p>
                                                                            <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--color-gray-custom)' }}>
                                                                                {notification.message}
                                                                            </p>
                                                                            <p className="text-xs mt-1" style={{ color: 'var(--color-info)' }}>
                                                                                {formatRelativeTime(notification.createdAt)}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })
                                                    )}
                                                </div>
                                                <div className="p-3 text-center border-t" style={{ borderColor: 'rgba(169, 169, 169, 0.2)' }}>
                                                    <div className="flex flex-col">
                                                        <button
                                                            className="p-3 text-sm font-bold hover:bg-gray-50 transition-colors border-b"
                                                            style={{ color: 'var(--color-primary)', borderColor: 'rgba(169, 169, 169, 0.1)' }}
                                                            onClick={markAllAsRead}
                                                        >
                                                            Tandai semua sebagai dibaca
                                                        </button>
                                                        <button
                                                            className="p-3 text-sm font-bold text-blue-500 hover:bg-blue-50 transition-colors"
                                                            onClick={() => {
                                                                setIsNotificationOpen(false);
                                                                navigate('/notifications');
                                                            }}
                                                        >
                                                            Lihat semua notifikasi
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* User Avatar */}
                                <div
                                    onClick={() => navigate('/profile')}
                                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold cursor-pointer hover:scale-110 active:scale-95 transition-all"
                                    style={{ backgroundColor: 'var(--color-info)' }}
                                    title={user?.name || 'User'}
                                >
                                    {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                {children}
            </main>
        </div>
    );
}
