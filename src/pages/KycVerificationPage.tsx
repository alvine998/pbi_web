import { useState, useEffect, useCallback } from 'react';
import {
    Search,
    ShieldCheck,
    Eye,
    Clock,
    CheckCircle,
    XCircle,
    X,
    Loader2,
    AlertCircle,
    UserCheck,
    MapPin,
    CreditCard,
    ZoomIn,
    RefreshCw,
} from 'lucide-react';
import { showToast } from '../utils/toast';
import DashboardLayout from '../components/DashboardLayout';
import Pagination from '../components/Pagination';
import api from '../utils/api';

type KycStatus = 'unverified' | 'waiting' | 'approved' | 'rejected';

interface KycUser {
    id?: number | string;
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
}

interface KycSubmission {
    id: number | string;
    userId?: number | string;
    user?: KycUser;
    nik: string;
    fullName: string;
    birthPlace: string;
    birthDate: string;
    gender: 'L' | 'P' | string;
    address: string;
    city: string;
    province: string;
    ktpImage?: string;
    selfieImage?: string;
    kycStatus: KycStatus;
    kycRejectionReason?: string | null;
    submittedAt?: string;
    createdAt?: string;
    updatedAt?: string;
}

const ITEMS_PER_PAGE = 10;

const REJECTION_PRESETS = [
    'Foto e-KTP buram atau tidak terbaca',
    'Foto selfie dengan KTP tidak jelas / wajah tidak terlihat',
    'Data NIK atau nama tidak sesuai dengan foto e-KTP',
    'Dokumen e-KTP terpotong atau terkena pantulan cahaya',
];

function normalizeKycStatus(raw: unknown): KycStatus {
    if (typeof raw === 'string') {
        const normalized = raw.trim().toLowerCase();
        if (['verified', 'approved', 'completed', 'success', 'done'].includes(normalized)) {
            return 'approved';
        }
        if (['waiting', 'pending', 'in_review', 'review'].includes(normalized)) {
            return 'waiting';
        }
        if (['rejected', 'declined', 'failed'].includes(normalized)) {
            return 'rejected';
        }
    }
    if (raw === true) {
        return 'approved';
    }
    return 'unverified';
}

function normalizeSubmission(item: Record<string, unknown>): KycSubmission {
    const userObj = (item.user && typeof item.user === 'object' ? item.user : undefined) as KycUser | undefined;
    return {
        id: (item.id ?? item._id ?? item.userId ?? '') as number | string,
        userId: (item.userId ?? userObj?.id) as number | string | undefined,
        user: userObj,
        nik: (item.nik as string) || '-',
        fullName: (item.fullName as string) || (item.name as string) || userObj?.name || '-',
        birthPlace: (item.birthPlace as string) || '-',
        birthDate: (item.birthDate as string) || '-',
        gender: (item.gender as string) || '-',
        address: (item.address as string) || '-',
        city: (item.city as string) || '-',
        province: (item.province as string) || '-',
        ktpImage: (item.ktpImage || item.ktpUrl || item.ktp_image || '') as string,
        selfieImage: (item.selfieImage || item.selfieUrl || item.selfie_image || '') as string,
        kycStatus: normalizeKycStatus(
            item.status ?? item.kycStatus ?? item.verificationStatus ?? item.isKycVerified
        ),
        kycRejectionReason: (item.rejectionReason ?? item.kycRejectionReason ?? null) as string | null,
        submittedAt: (item.submittedAt || item.createdAt) as string | undefined,
        createdAt: item.createdAt as string | undefined,
        updatedAt: item.updatedAt as string | undefined,
    };
}

function getStatusBadge(status: KycStatus) {
    switch (status) {
        case 'approved':
            return {
                label: 'Disetujui',
                classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                icon: CheckCircle,
            };
        case 'waiting':
            return {
                label: 'Menunggu Review',
                classes: 'bg-amber-50 text-amber-700 border-amber-200',
                icon: Clock,
            };
        case 'rejected':
            return {
                label: 'Ditolak',
                classes: 'bg-red-50 text-red-700 border-red-200',
                icon: XCircle,
            };
        default:
            return {
                label: 'Belum Verifikasi',
                classes: 'bg-gray-100 text-gray-600 border-gray-200',
                icon: AlertCircle,
            };
    }
}

function formatGender(gender: string): string {
    if (gender === 'L') return 'Laki-laki';
    if (gender === 'P') return 'Perempuan';
    return gender || '-';
}

function formatDate(dateString?: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export default function KycVerificationPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'waiting' | 'approved' | 'rejected'>('all');
    const [currentPage, setCurrentPage] = useState(1);

    const [submissions, setSubmissions] = useState<KycSubmission[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedKyc, setSelectedKyc] = useState<KycSubmission | null>(null);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [previewImage, setPreviewImage] = useState<{ title: string; url: string } | null>(null);

    const fetchKycSubmissions = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            params.append('page', currentPage.toString());
            params.append('limit', ITEMS_PER_PAGE.toString());

            if (searchQuery.trim()) {
                params.append('search', searchQuery.trim());
            }
            if (statusFilter !== 'all') {
                params.append('status', statusFilter);
            }

            const response = await api.get(`/kyc?${params.toString()}`);
            const data = response.data;

            if (data.items && Array.isArray(data.items)) {
                setSubmissions(data.items.map(normalizeSubmission));
                const total = data.totalItems ?? data.items.length;
                setTotalItems(total);
                setTotalPages(data.totalPages || Math.ceil(total / ITEMS_PER_PAGE));
            } else if (Array.isArray(data)) {
                setSubmissions(data.map(normalizeSubmission));
                setTotalItems(data.length);
                setTotalPages(Math.ceil(data.length / ITEMS_PER_PAGE));
            } else if (data.data && Array.isArray(data.data)) {
                setSubmissions(data.data.map(normalizeSubmission));
                const total = data.total ?? data.data.length;
                setTotalItems(total);
                setTotalPages(data.totalPages || Math.ceil(total / ITEMS_PER_PAGE));
            } else {
                setSubmissions([]);
                setTotalItems(0);
                setTotalPages(0);
            }
        } catch (err: unknown) {
            console.error('Error fetching KYC submissions:', err);
            const message =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Gagal memuat data pengajuan KYC';
            setError(message);
            setSubmissions([]);
            setTotalItems(0);
            setTotalPages(0);
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, searchQuery, statusFilter]);

    useEffect(() => {
        fetchKycSubmissions();
    }, [fetchKycSubmissions]);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleOpenDetail = (item: KycSubmission) => {
        setSelectedKyc(item);
        setIsRejectModalOpen(false);
        setRejectionReason('');
    };

    const handleApprove = async (item: KycSubmission) => {
        if (!window.confirm(`Setujui verifikasi KYC untuk ${item.fullName} (NIK: ${item.nik})?`)) {
            return;
        }

        setIsSubmitting(true);
        const loadingToast = showToast.loading('Menyetujui pengajuan KYC...');

        try {
            const response = await api.put(`/kyc/${item.id}/approve`);
            const updated = response.data?.kyc;

            showToast.dismiss(loadingToast);
            showToast.success(`KYC ${item.fullName} berhasil disetujui`);

            const nextItem: KycSubmission = updated
                ? normalizeSubmission({
                      ...item,
                      ...updated,
                      kycStatus: updated.status || 'approved',
                      kycRejectionReason: updated.rejectionReason ?? null,
                      user: item.user,
                  })
                : {
                      ...item,
                      kycStatus: 'approved',
                      kycRejectionReason: null,
                  };

            setSubmissions((prev) => prev.map((s) => (s.id === item.id ? nextItem : s)));
            setSelectedKyc(null);
            await fetchKycSubmissions();
        } catch (err: unknown) {
            showToast.dismiss(loadingToast);
            const message =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Gagal menyetujui pengajuan KYC';
            showToast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRejectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedKyc) return;

        const trimmedReason = rejectionReason.trim();
        if (!trimmedReason) {
            showToast.error('Alasan penolakan wajib diisi');
            return;
        }

        setIsSubmitting(true);
        const loadingToast = showToast.loading('Menolak pengajuan KYC...');

        try {
            const response = await api.put(`/kyc/${selectedKyc.id}/reject`, {
                reason: trimmedReason,
                rejectionReason: trimmedReason,
            });
            const updated = response.data?.kyc;

            showToast.dismiss(loadingToast);
            showToast.success(`KYC ${selectedKyc.fullName} telah ditolak`);

            const nextItem: KycSubmission = updated
                ? normalizeSubmission({
                      ...selectedKyc,
                      ...updated,
                      kycStatus: updated.status || 'rejected',
                      kycRejectionReason: updated.rejectionReason ?? trimmedReason,
                      user: selectedKyc.user,
                  })
                : {
                      ...selectedKyc,
                      kycStatus: 'rejected',
                      kycRejectionReason: trimmedReason,
                  };

            setSubmissions((prev) => prev.map((s) => (s.id === selectedKyc.id ? nextItem : s)));
            setSelectedKyc(null);
            setIsRejectModalOpen(false);
            setRejectionReason('');
            await fetchKycSubmissions();
        } catch (err: unknown) {
            showToast.dismiss(loadingToast);
            const message =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Gagal menolak pengajuan KYC';
            showToast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const waitingCount = submissions.filter((s) => s.kycStatus === 'waiting').length;
    const approvedCount = submissions.filter((s) => s.kycStatus === 'approved').length;
    const rejectedCount = submissions.filter((s) => s.kycStatus === 'rejected').length;

    return (
        <DashboardLayout>
            <div className="p-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                    <div>
                        <h1
                            className="text-3xl font-bold flex items-center space-x-3"
                            style={{ color: 'var(--color-primary)' }}
                        >
                            <ShieldCheck className="w-8 h-8" style={{ color: 'var(--color-info)' }} />
                            <span>Verifikasi KYC</span>
                        </h1>
                        <p className="mt-1 text-gray-500">
                            Tinjau, setujui, atau tolak pengajuan identitas e-KTP anggota dari aplikasi PBI.
                        </p>
                    </div>
                    <button
                        onClick={fetchKycSubmissions}
                        disabled={isLoading}
                        className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl font-semibold text-white shadow-md hover:opacity-90 transition-all disabled:opacity-50"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                        <span>Muat Ulang</span>
                    </button>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                    <div className="bg-white rounded-3xl shadow-md p-6 border border-gray-100">
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Total Pengajuan</p>
                        <p className="text-3xl font-black mt-2" style={{ color: 'var(--color-primary)' }}>
                            {totalItems}
                        </p>
                    </div>
                    <div className="bg-white rounded-3xl shadow-md p-6 border border-gray-100">
                        <p className="text-xs font-black text-amber-500 uppercase tracking-widest">Menunggu Review</p>
                        <p className="text-3xl font-black mt-2 text-amber-600">{waitingCount}</p>
                    </div>
                    <div className="bg-white rounded-3xl shadow-md p-6 border border-gray-100">
                        <p className="text-xs font-black text-emerald-500 uppercase tracking-widest">Disetujui</p>
                        <p className="text-3xl font-black mt-2 text-emerald-600">{approvedCount}</p>
                    </div>
                    <div className="bg-white rounded-3xl shadow-md p-6 border border-gray-100">
                        <p className="text-xs font-black text-red-500 uppercase tracking-widest">Ditolak</p>
                        <p className="text-3xl font-black mt-2 text-red-600">{rejectedCount}</p>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="bg-white rounded-3xl shadow-lg p-6 mb-8 border border-gray-100">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Cari nama lengkap, NIK, atau kota..."
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                        <div className="flex bg-gray-50 p-1 rounded-2xl overflow-x-auto">
                            {(
                                [
                                    { key: 'all', label: 'Semua' },
                                    { key: 'waiting', label: 'Menunggu' },
                                    { key: 'approved', label: 'Disetujui' },
                                    { key: 'rejected', label: 'Ditolak' },
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => {
                                        setStatusFilter(tab.key);
                                        setCurrentPage(1);
                                    }}
                                    className={`px-6 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                                        statusFilter === tab.key
                                            ? 'bg-white text-blue-600 shadow-md'
                                            : 'text-gray-400 hover:text-gray-600'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content Table */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-lg">
                        <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                        <p className="text-gray-400">Memuat data pengajuan KYC...</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl shadow-lg border border-red-100 px-6 text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
                        <p className="text-gray-800 font-bold text-lg mb-1">Gagal Memuat Data</p>
                        <p className="text-gray-500 text-sm mb-5">{error}</p>
                        <button
                            onClick={fetchKycSubmissions}
                            className="px-6 py-2.5 rounded-xl font-semibold text-white"
                            style={{ backgroundColor: 'var(--color-primary)' }}
                        >
                            Coba Lagi
                        </button>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                                            Pemohon
                                        </th>
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                                            NIK
                                        </th>
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                                            TTL & Gender
                                        </th>
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                                            Domisili
                                        </th>
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                                            Tanggal Ajuan
                                        </th>
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {submissions.map((item) => {
                                        const badge = getStatusBadge(item.kycStatus);
                                        const StatusIcon = badge.icon;
                                        return (
                                            <tr
                                                key={item.id}
                                                className="group hover:bg-gray-50/50 transition-colors"
                                            >
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center space-x-3">
                                                        <div
                                                            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold uppercase shrink-0"
                                                            style={{ backgroundColor: 'var(--color-info)' }}
                                                        >
                                                            {item.fullName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 leading-none mb-1">
                                                                {item.fullName}
                                                            </p>
                                                            <p className="text-xs text-gray-400">
                                                                {item.user?.email || item.user?.phone || '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="font-mono text-sm font-semibold text-gray-700">
                                                        {item.nik}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <p className="text-sm font-medium text-gray-700">
                                                        {item.birthPlace}, {item.birthDate}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {formatGender(item.gender)}
                                                    </p>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <p className="text-sm font-medium text-gray-700">{item.city}</p>
                                                    <p className="text-xs text-gray-400">{item.province}</p>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center text-gray-500 text-xs">
                                                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                                                        <span className="font-bold">
                                                            {formatDate(item.submittedAt || item.createdAt)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span
                                                        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.classes}`}
                                                    >
                                                        <StatusIcon className="w-3.5 h-3.5" />
                                                        <span>{badge.label}</span>
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 text-right">
                                                    <button
                                                        onClick={() => handleOpenDetail(item)}
                                                        className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-all"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        <span>Tinjau</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {submissions.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-14 text-center text-gray-400 italic">
                                                Tidak ada pengajuan KYC ditemukan
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Pagination */}
                <div className="mt-8">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                        totalItems={totalItems}
                        itemsPerPage={ITEMS_PER_PAGE}
                    />
                </div>
            </div>

            {/* Detail & Verification Modal */}
            {selectedKyc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                        onClick={() => setSelectedKyc(null)}
                    ></div>
                    <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl">
                        {/* Modal Header */}
                        <div className="sticky top-0 z-10 px-8 py-6 border-b flex items-center justify-between bg-white/95 backdrop-blur-sm">
                            <div className="flex items-center space-x-4">
                                <div
                                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold"
                                    style={{ backgroundColor: 'var(--color-primary)' }}
                                >
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center space-x-2">
                                        <h2 className="text-xl font-bold text-gray-900">
                                            Detail Verifikasi KYC
                                        </h2>
                                        {(() => {
                                            const badge = getStatusBadge(selectedKyc.kycStatus);
                                            const StatusIcon = badge.icon;
                                            return (
                                                <span
                                                    className={`inline-flex items-center space-x-1 px-3 py-0.5 rounded-full text-xs font-bold border ${badge.classes}`}
                                                >
                                                    <StatusIcon className="w-3.5 h-3.5" />
                                                    <span>{badge.label}</span>
                                                </span>
                                            );
                                        })()}
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        Diajukan pada {formatDate(selectedKyc.submittedAt || selectedKyc.createdAt)}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedKyc(null)}
                                className="p-2.5 hover:bg-gray-100 rounded-2xl text-gray-400 hover:text-gray-600 transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-8 space-y-8">
                            {/* Rejection Reason Banner */}
                            {selectedKyc.kycStatus === 'rejected' && selectedKyc.kycRejectionReason && (
                                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start space-x-3">
                                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-bold text-red-800">Alasan Penolakan</p>
                                        <p className="text-sm text-red-700 mt-0.5">
                                            {selectedKyc.kycRejectionReason}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Section 1: Dokumen Foto */}
                            <div>
                                <div className="flex items-center space-x-2 mb-4">
                                    <CreditCard className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                                    <h3 className="text-base font-bold text-gray-900">1. Dokumen e-KTP & Selfie</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {[
                                        { title: 'Foto Depan e-KTP', url: selectedKyc.ktpImage },
                                        { title: 'Foto Selfie dengan KTP', url: selectedKyc.selfieImage },
                                    ].map((doc) => (
                                        <div
                                            key={doc.title}
                                            className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                                        >
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                                                {doc.title}
                                            </p>
                                            {doc.url ? (
                                                <div className="relative group rounded-xl overflow-hidden bg-white border border-gray-200">
                                                    <img
                                                        src={doc.url}
                                                        alt={doc.title}
                                                        className="w-full h-56 object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPreviewImage({ title: doc.title, url: doc.url! })
                                                        }
                                                        className="absolute bottom-3 right-3 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gray-900/75 text-white text-xs font-semibold hover:bg-gray-900 transition-all"
                                                    >
                                                        <ZoomIn className="w-4 h-4" />
                                                        <span>Perbesar</span>
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="h-56 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-sm text-gray-400">
                                                    Dokumen tidak tersedia
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Section 2: Data Identitas */}
                            <div>
                                <div className="flex items-center space-x-2 mb-4">
                                    <UserCheck className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                                    <h3 className="text-base font-bold text-gray-900">2. Data Identitas (KTP)</h3>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">NIK (16 Digit)</p>
                                        <p className="font-mono font-bold text-gray-900 mt-1">{selectedKyc.nik}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nama Lengkap</p>
                                        <p className="font-bold text-gray-900 mt-1">{selectedKyc.fullName}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tempat, Tanggal Lahir</p>
                                        <p className="font-semibold text-gray-800 mt-1">
                                            {selectedKyc.birthPlace}, {selectedKyc.birthDate}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Jenis Kelamin</p>
                                        <p className="font-semibold text-gray-800 mt-1">
                                            {formatGender(selectedKyc.gender)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Alamat Domisili */}
                            <div>
                                <div className="flex items-center space-x-2 mb-4">
                                    <MapPin className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
                                    <h3 className="text-base font-bold text-gray-900">3. Alamat Domisili</h3>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                                    <div className="sm:col-span-2">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Alamat Lengkap</p>
                                        <p className="font-semibold text-gray-800 mt-1">{selectedKyc.address}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kota / Kabupaten</p>
                                        <p className="font-semibold text-gray-800 mt-1">{selectedKyc.city}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Provinsi</p>
                                        <p className="font-semibold text-gray-800 mt-1">{selectedKyc.province}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Reject Reason Form (Inline) */}
                            {isRejectModalOpen && (
                                <form
                                    onSubmit={handleRejectSubmit}
                                    className="p-6 rounded-2xl bg-red-50/70 border border-red-200 space-y-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-bold text-red-900">Alasan Penolakan KYC</h4>
                                        <button
                                            type="button"
                                            onClick={() => setIsRejectModalOpen(false)}
                                            className="text-xs font-semibold text-red-600 hover:underline"
                                        >
                                            Batal
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {REJECTION_PRESETS.map((preset) => (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => setRejectionReason(preset)}
                                                className="text-xs px-3 py-1.5 rounded-full bg-white border border-red-200 text-red-700 hover:bg-red-100 transition-colors"
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>
                                    <textarea
                                        rows={3}
                                        required
                                        placeholder="Tuliskan alasan penolakan agar pemohon dapat memperbaiki data..."
                                        className="w-full p-3 rounded-xl border border-red-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="px-6 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-all"
                                        >
                                            {isSubmitting ? 'Menyimpan...' : 'Konfirmasi Tolak KYC'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsRejectModalOpen(true)}
                                    disabled={selectedKyc.kycStatus === 'rejected' || isSubmitting}
                                    className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold text-sm bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 disabled:opacity-50 transition-all"
                                >
                                    <XCircle className="w-4 h-4" />
                                    <span>Tolak KYC</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleApprove(selectedKyc)}
                                    disabled={selectedKyc.kycStatus === 'approved' || isSubmitting}
                                    className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold text-sm bg-emerald-600 text-white hover:bg-emerald-700 shadow-md disabled:opacity-50 transition-all"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    <span>Setujui KYC</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Image Zoom Lightbox */}
            {previewImage && (
                <div
                    className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    onClick={() => setPreviewImage(null)}
                >
                    <div
                        className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h3 className="font-bold text-gray-900">{previewImage.title}</h3>
                            <button
                                onClick={() => setPreviewImage(null)}
                                className="p-2 rounded-xl hover:bg-gray-100 text-gray-500"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4 bg-gray-900 flex items-center justify-center">
                            <img
                                src={previewImage.url}
                                alt={previewImage.title}
                                className="max-h-[75vh] w-auto object-contain rounded-lg"
                            />
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
