import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Search,
  MapPin,
  Clock,
  Users,
  Loader2,
  CheckCircle2,
  XCircle,
  HeartHandshake,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import Pagination from '../components/Pagination';
import api from '../utils/api';
import { showToast } from '../utils/toast';

const ITEMS_PER_PAGE = 10;

type ProgramStatus = 'active' | 'inactive' | 'completed';
type ApplicationStatus = 'pending' | 'approved' | 'rejected';

interface VolunteerProgram {
  id: number;
  title: string;
  description: string | null;
  quota: number;
  location: string;
  schedule: string;
  status: ProgramStatus;
  applicantsCount?: number;
  approvedCount?: number;
  pendingCount?: number;
  createdAt?: string;
}

interface VolunteerApplication {
  id: number;
  programId: number;
  userId: number;
  notes: string | null;
  status: ApplicationStatus;
  rejectionReason: string | null;
  createdAt: string;
  program?: {
    id: number;
    title: string;
    location: string;
    schedule: string;
    quota: number;
    status: ProgramStatus;
  };
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
  };
}

const DEFAULT_FORM = {
  title: '',
  description: '',
  quota: 20,
  location: '',
  schedule: '',
  status: 'active' as ProgramStatus,
};

const PROGRAM_STATUS_LABEL: Record<ProgramStatus, { label: string; className: string }> = {
  active: { label: 'Aktif', className: 'bg-green-100 text-green-700' },
  inactive: { label: 'Nonaktif', className: 'bg-gray-100 text-gray-600' },
  completed: { label: 'Selesai', className: 'bg-blue-100 text-blue-700' },
};

const APP_STATUS_LABEL: Record<ApplicationStatus, { label: string; className: string }> = {
  pending: { label: 'Menunggu', className: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Disetujui', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Ditolak', className: 'bg-red-100 text-red-700' },
};

export default function VolunteersPage() {
  const [activeTab, setActiveTab] = useState<'programs' | 'applications'>('programs');

  // Programs state
  const [programs, setPrograms] = useState<VolunteerProgram[]>([]);
  const [progLoading, setProgLoading] = useState(false);
  const [progSearch, setProgSearch] = useState('');
  const [progStatusFilter, setProgStatusFilter] = useState('');
  const [progPage, setProgPage] = useState(1);
  const [progTotalItems, setProgTotalItems] = useState(0);
  const [progTotalPages, setProgTotalPages] = useState(0);

  // Program modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<VolunteerProgram | null>(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Applications state
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [appLoading, setAppLoading] = useState(false);
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('');
  const [appProgramFilter, setAppProgramFilter] = useState('');
  const [appPage, setAppPage] = useState(1);
  const [appTotalItems, setAppTotalItems] = useState(0);
  const [appTotalPages, setAppTotalPages] = useState(0);
  const [allProgramsForFilter, setAllProgramsForFilter] = useState<VolunteerProgram[]>([]);

  // Reject modal state
  const [rejectingApp, setRejectingApp] = useState<VolunteerApplication | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isUpdatingApp, setIsUpdatingApp] = useState(false);

  const fetchPrograms = useCallback(async () => {
    setProgLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', progPage.toString());
      params.append('limit', ITEMS_PER_PAGE.toString());
      if (progSearch.trim()) params.append('search', progSearch.trim());
      if (progStatusFilter) params.append('status', progStatusFilter);

      const res = await api.get(`/volunteers?${params.toString()}`);
      const data = res.data;
      setPrograms(data.items || []);
      setProgTotalItems(data.totalItems || 0);
      setProgTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error('Error fetching volunteer programs:', error);
      showToast.error('Gagal mengambil data program volunteer');
    } finally {
      setProgLoading(false);
    }
  }, [progPage, progSearch, progStatusFilter]);

  const fetchAllProgramsForFilter = useCallback(async () => {
    try {
      const res = await api.get('/volunteers?page=1&limit=100');
      setAllProgramsForFilter(res.data?.items || []);
    } catch {
      // ignore
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    setAppLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', appPage.toString());
      params.append('limit', ITEMS_PER_PAGE.toString());
      if (appSearch.trim()) params.append('search', appSearch.trim());
      if (appStatusFilter) params.append('status', appStatusFilter);
      if (appProgramFilter) params.append('programId', appProgramFilter);

      const res = await api.get(`/volunteers/applications?${params.toString()}`);
      const data = res.data;
      setApplications(data.items || []);
      setAppTotalItems(data.totalItems || 0);
      setAppTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error('Error fetching volunteer applications:', error);
      showToast.error('Gagal mengambil data pendaftar volunteer');
    } finally {
      setAppLoading(false);
    }
  }, [appPage, appSearch, appStatusFilter, appProgramFilter]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  useEffect(() => {
    if (activeTab === 'applications') {
      fetchAllProgramsForFilter();
      fetchApplications();
    }
  }, [activeTab, fetchAllProgramsForFilter, fetchApplications]);

  const handleOpenCreate = () => {
    setEditingProgram(null);
    setFormData(DEFAULT_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (program: VolunteerProgram) => {
    setEditingProgram(program);
    setFormData({
      title: program.title,
      description: program.description || '',
      quota: program.quota,
      location: program.location,
      schedule: program.schedule,
      status: program.status,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProgram(null);
    setFormData(DEFAULT_FORM);
  };

  const handleSubmitProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        quota: Number(formData.quota) || 0,
      };
      if (editingProgram) {
        await api.put(`/volunteers/${editingProgram.id}`, payload);
        showToast.success('Program volunteer berhasil diperbarui');
      } else {
        await api.post('/volunteers', payload);
        showToast.success('Program volunteer berhasil ditambahkan');
      }
      handleCloseModal();
      fetchPrograms();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menyimpan program volunteer';
      showToast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProgram = async (program: VolunteerProgram) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin menghapus program "${program.title}"? Semua data pendaftar pada program ini juga akan terhapus.`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/volunteers/${program.id}`);
      showToast.success('Program volunteer berhasil dihapus');
      fetchPrograms();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menghapus program volunteer';
      showToast.error(msg);
    }
  };

  const handleViewApplicants = (programId: number) => {
    setAppProgramFilter(String(programId));
    setAppPage(1);
    setActiveTab('applications');
  };

  const handleApproveApplication = async (app: VolunteerApplication) => {
    try {
      await api.put(`/volunteers/applications/${app.id}/status`, {
        status: 'approved',
      });
      showToast.success(`Pendaftaran ${app.user?.name || 'relawan'} disetujui`);
      fetchApplications();
      fetchPrograms();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menyetujui pendaftaran';
      showToast.error(msg);
    }
  };

  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingApp) return;
    setIsUpdatingApp(true);
    try {
      await api.put(`/volunteers/applications/${rejectingApp.id}/status`, {
        status: 'rejected',
        rejectionReason: rejectionReason.trim() || null,
      });
      showToast.success(`Pendaftaran ${rejectingApp.user?.name || 'relawan'} ditolak`);
      setRejectingApp(null);
      setRejectionReason('');
      fetchApplications();
      fetchPrograms();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menolak pendaftaran';
      showToast.error(msg);
    } finally {
      setIsUpdatingApp(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <HeartHandshake className="w-8 h-8" style={{ color: 'var(--color-primary)' }} />
              Volunteer PBI
            </h1>
            <p className="text-gray-500 mt-1">
              Kelola program relawan aktif dan tinjau pendaftaran relawan dari aplikasi.
            </p>
          </div>
          {activeTab === 'programs' && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-5 py-3 text-white font-semibold rounded-xl shadow-md hover:opacity-90 transition-opacity"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Plus className="w-5 h-5" />
              Tambah Program
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('programs')}
            className={`px-5 py-3 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'programs'
                ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            Program Volunteer
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-5 py-3 font-semibold text-sm border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'applications'
                ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Pendaftar Relawan
          </button>
        </div>

        {activeTab === 'programs' ? (
          <>
            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={progSearch}
                  onChange={(e) => {
                    setProgSearch(e.target.value);
                    setProgPage(1);
                  }}
                  placeholder="Cari judul, lokasi, atau deskripsi program..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>
              <select
                value={progStatusFilter}
                onChange={(e) => {
                  setProgStatusFilter(e.target.value);
                  setProgPage(1);
                }}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] bg-white"
              >
                <option value="">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
                <option value="completed">Selesai</option>
              </select>
            </div>

            {/* Programs List */}
            {progLoading ? (
              <div className="bg-white rounded-2xl p-12 flex justify-center items-center shadow-sm">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--color-primary)' }} />
              </div>
            ) : programs.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                <HeartHandshake className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 font-medium">Belum ada program volunteer.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {programs.map((program) => {
                  const statusBadge = PROGRAM_STATUS_LABEL[program.status] || PROGRAM_STATUS_LABEL.active;
                  return (
                    <div
                      key={program.id}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <h3 className="text-lg font-bold text-gray-800">{program.title}</h3>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusBadge.className}`}>
                            {statusBadge.label}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                          {program.description || 'Tidak ada deskripsi'}
                        </p>

                        <div className="space-y-2 text-sm text-gray-600 mb-5">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} />
                            <span>
                              Kuota: <strong>{program.quota} relawan</strong> ({program.approvedCount || 0} disetujui / {program.applicantsCount || 0} pendaftar)
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} />
                            <span>{program.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--color-primary)' }} />
                            <span>{program.schedule}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => handleViewApplicants(program.id)}
                          className="text-xs font-semibold px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                          Lihat Pendaftar ({program.applicantsCount || 0})
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(program)}
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Edit Program"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProgram(program)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            title="Hapus Program"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Pagination
              currentPage={progPage}
              totalPages={progTotalPages}
              onPageChange={setProgPage}
              totalItems={progTotalItems}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          </>
        ) : (
          <>
            {/* Applications Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => {
                    setAppSearch(e.target.value);
                    setAppPage(1);
                  }}
                  placeholder="Cari nama atau email pendaftar..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>
              <select
                value={appProgramFilter}
                onChange={(e) => {
                  setAppProgramFilter(e.target.value);
                  setAppPage(1);
                }}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] bg-white"
              >
                <option value="">Semua Program</option>
                {allProgramsForFilter.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <select
                value={appStatusFilter}
                onChange={(e) => {
                  setAppStatusFilter(e.target.value);
                  setAppPage(1);
                }}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] bg-white"
              >
                <option value="">Semua Status</option>
                <option value="pending">Menunggu</option>
                <option value="approved">Disetujui</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>

            {/* Applications Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {appLoading ? (
                <div className="p-12 flex justify-center items-center">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--color-primary)' }} />
                </div>
              ) : applications.length === 0 ? (
                <div className="p-12 text-center">
                  <UserCheck className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500 font-medium">Belum ada pendaftar relawan.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                        <th className="py-4 px-6">Pendaftar</th>
                        <th className="py-4 px-6">Program</th>
                        <th className="py-4 px-6">Catatan</th>
                        <th className="py-4 px-6">Tanggal Daftar</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                      {applications.map((app) => {
                        const statusInfo = APP_STATUS_LABEL[app.status] || APP_STATUS_LABEL.pending;
                        return (
                          <tr key={app.id} className="hover:bg-gray-50/70">
                            <td className="py-4 px-6">
                              <div className="font-semibold text-gray-800">{app.user?.name || `User #${app.userId}`}</div>
                              <div className="text-xs text-gray-500">{app.user?.email || '-'}</div>
                              {app.user?.phone && (
                                <div className="text-xs text-gray-400">{app.user.phone}</div>
                              )}
                            </td>
                            <td className="py-4 px-6">
                              <div className="font-medium text-gray-800">{app.program?.title || '-'}</div>
                              <div className="text-xs text-gray-500">{app.program?.location}</div>
                            </td>
                            <td className="py-4 px-6 max-w-xs">
                              <p className="text-gray-600 truncate" title={app.notes || ''}>
                                {app.notes || '-'}
                              </p>
                              {app.rejectionReason && (
                                <p className="text-xs text-red-600 mt-1">Alasan tolak: {app.rejectionReason}</p>
                              )}
                            </td>
                            <td className="py-4 px-6 text-gray-500">
                              {new Date(app.createdAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </td>
                            <td className="py-4 px-6">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusInfo.className}`}>
                                {statusInfo.label}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {app.status !== 'approved' && (
                                  <button
                                    onClick={() => handleApproveApplication(app)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-xs font-semibold transition-colors"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Setujui
                                  </button>
                                )}
                                {app.status !== 'rejected' && (
                                  <button
                                    onClick={() => {
                                      setRejectingApp(app);
                                      setRejectionReason(app.rejectionReason || '');
                                    }}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    Tolak
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <Pagination
              currentPage={appPage}
              totalPages={appTotalPages}
              onPageChange={setAppPage}
              totalItems={appTotalItems}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          </>
        )}
      </div>

      {/* Add/Edit Program Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">
                {editingProgram ? 'Edit Program Volunteer' : 'Tambah Program Volunteer'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProgram} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Nama Program <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Contoh: Relawan Tanggap Cepat"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan tugas dan peran relawan..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Kuota Relawan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formData.quota}
                    onChange={(e) => setFormData({ ...formData, quota: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ProgramStatus })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] bg-white"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                    <option value="completed">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Lokasi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Contoh: Jakarta Timur / Hybrid (Online & Onsite)"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Jadwal <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.schedule}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  placeholder="Contoh: Setiap Sabtu, 08.00 - 15.00 WIB"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl text-white font-semibold hover:opacity-90 disabled:opacity-60 flex items-center gap-2"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingProgram ? 'Simpan Perubahan' : 'Tambah Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Application Modal */}
      {rejectingApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Tolak Pendaftaran</h2>
              <button
                onClick={() => setRejectingApp(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitReject} className="p-6 space-y-4">
              <p className="text-sm text-gray-600">
                Tolak pendaftaran <strong>{rejectingApp.user?.name}</strong> untuk program{' '}
                <strong>{rejectingApp.program?.title}</strong>?
              </p>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Alasan Penolakan (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Contoh: Kuota wilayah sudah terpenuhi..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingApp(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingApp}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-60 flex items-center gap-2"
                >
                  {isUpdatingApp && <Loader2 className="w-4 h-4 animate-spin" />}
                  Tolak Pendaftaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
