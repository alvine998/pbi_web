import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Smartphone,
  Loader2,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../utils/api';
import { showToast } from '../utils/toast';

type PlatformType = 'android' | 'ios' | 'all';

interface AppVersionItem {
  id: number;
  platform: PlatformType;
  latestVersion: string;
  minSupportedVersion: string;
  forceUpdate: boolean;
  updateTitle: string | null;
  updateMessage: string | null;
  storeUrl: string | null;
  isActive: boolean;
  updatedAt?: string;
}

const DEFAULT_FORM = {
  platform: 'android' as PlatformType,
  latestVersion: '1.4.0',
  minSupportedVersion: '1.0.0',
  forceUpdate: false,
  updateTitle: 'Pembaruan Tersedia',
  updateMessage:
    'Versi terbaru aplikasi Baramuda 08 telah tersedia. Silakan perbarui aplikasi untuk mendapatkan fitur dan perbaikan terbaru.',
  storeUrl: 'https://play.google.com/store/apps/details?id=com.pbi.app',
  isActive: true,
};

export default function AppVersionPage() {
  const [versions, setVersions] = useState<AppVersionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AppVersionItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const fetchVersions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get<AppVersionItem[]>('/app-version');
      setVersions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching app versions:', error);
      showToast.error('Gagal mengambil data versi aplikasi');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormData(DEFAULT_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: AppVersionItem) => {
    setEditingItem(item);
    setFormData({
      platform: item.platform,
      latestVersion: item.latestVersion,
      minSupportedVersion: item.minSupportedVersion,
      forceUpdate: Boolean(item.forceUpdate),
      updateTitle: item.updateTitle || '',
      updateMessage: item.updateMessage || '',
      storeUrl: item.storeUrl || '',
      isActive: Boolean(item.isActive),
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData(DEFAULT_FORM);
  };

  const handleDelete = async (item: AppVersionItem) => {
    if (
      !window.confirm(
        `Apakah Anda yakin ingin menghapus konfigurasi versi untuk platform "${item.platform}"?`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/app-version/${item.id}`);
      showToast.success(`Konfigurasi versi ${item.platform} berhasil dihapus`);
      fetchVersions();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Gagal menghapus konfigurasi versi';
      showToast.error(msg);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await api.put(`/app-version/${editingItem.id}`, formData);
        showToast.success('Konfigurasi versi aplikasi berhasil diperbarui');
      } else {
        await api.post('/app-version', formData);
        showToast.success('Konfigurasi versi aplikasi berhasil ditambahkan');
      }
      handleCloseModal();
      fetchVersions();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Gagal menyimpan konfigurasi versi';
      showToast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPlatformLabel = (platform: PlatformType) => {
    if (platform === 'android') return 'Android';
    if (platform === 'ios') return 'iOS';
    return 'All Platforms';
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Smartphone className="w-7 h-7 text-[#002955]" />
              Versi Aplikasi
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Kelola versi minimum & terbaru untuk memicu Force Update atau
              Optional Update di aplikasi mobile.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium shadow-sm hover:opacity-90 transition cursor-pointer"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Plus className="w-4 h-4" />
            Tambah Konfigurasi
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-900">
          <p className="font-semibold mb-1">Aturan Trigger Update:</p>
          <ul className="list-disc list-inside space-y-0.5 text-blue-800">
            <li>
              <strong>Force Update</strong> aktif jika versi aplikasi &lt;{' '}
              <code>minSupportedVersion</code>, atau jika opsi{' '}
              <strong>Force Update</strong> dicentang dan versi aplikasi &lt;{' '}
              <code>latestVersion</code>.
            </li>
            <li>
              <strong>Optional Update</strong> aktif jika versi aplikasi &ge;{' '}
              <code>minSupportedVersion</code> namun &lt;{' '}
              <code>latestVersion</code> (dan Force Update tidak dicentang).
            </li>
          </ul>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Memuat data versi aplikasi...
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Smartphone className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="font-medium">Belum ada konfigurasi versi aplikasi</p>
              <p className="text-sm mt-1">
                Klik &quot;Tambah Konfigurasi&quot; untuk menambahkan versi
                Android atau iOS.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                    <th className="px-6 py-3.5">Platform</th>
                    <th className="px-6 py-3.5">Latest Version</th>
                    <th className="px-6 py-3.5">Min Supported</th>
                    <th className="px-6 py-3.5">Force Update</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Store URL</th>
                    <th className="px-6 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-sm">
                  {versions.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {getPlatformLabel(item.platform)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-mono font-semibold text-xs">
                          v{item.latestVersion}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 font-mono text-xs">
                          v{item.minSupportedVersion}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {item.forceUpdate ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Ya (Paksa)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            Opsional
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {item.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                            Nonaktif
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate">
                        {item.storeUrl ? (
                          <a
                            href={item.storeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline truncate"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.storeUrl}</span>
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 mr-2 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">
                {editingItem
                  ? `Edit Versi (${getPlatformLabel(editingItem.platform)})`
                  : 'Tambah Konfigurasi Versi'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Platform
                </label>
                <select
                  value={formData.platform}
                  disabled={Boolean(editingItem)}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      platform: e.target.value as PlatformType,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                >
                  <option value="android">Android</option>
                  <option value="ios">iOS</option>
                  <option value="all">All Platforms</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Latest Version *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="1.5.0"
                    value={formData.latestVersion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        latestVersion: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Supported Version *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="1.0.0"
                    value={formData.minSupportedVersion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minSupportedVersion: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul Dialog Update
                </label>
                <input
                  type="text"
                  placeholder="Pembaruan Tersedia"
                  value={formData.updateTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, updateTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pesan Update
                </label>
                <textarea
                  rows={3}
                  placeholder="Deskripsi pembaruan..."
                  value={formData.updateMessage}
                  onChange={(e) =>
                    setFormData({ ...formData, updateMessage: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Store URL
                </label>
                <input
                  type="url"
                  placeholder="https://play.google.com/store/apps/details?id=com.pbi.app"
                  value={formData.storeUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, storeUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.forceUpdate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        forceUpdate: e.target.checked,
                      })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    Paksa Update (Force Update) untuk semua versi di bawah Latest
                    Version
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Aktifkan pengecekan versi untuk platform ini</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingItem ? 'Simpan Perubahan' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
