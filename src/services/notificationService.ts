import api from "../utils/api";

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  status: "Unread" | "Read";
  type: "info" | "success" | "warning" | "error";
  category: string;
  referenceType?: string | null;
  referenceId?: number | null;
  sender?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListResponse {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  unreadCount: number;
  items: NotificationItem[];
}

export interface CreateNotificationPayload {
  userId?: number;
  userIds?: number[];
  broadcast?: boolean;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
  category?: string;
  referenceType?: string;
  referenceId?: number;
}

export const formatRelativeTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "-";

  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "Baru saja";

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit yang lalu`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam yang lalu`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari yang lalu`;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatDateIndonesian = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const notificationService = {
  async list(params?: {
    page?: number;
    limit?: number;
    status?: "Unread" | "Read" | "";
    category?: string;
    search?: string;
  }): Promise<NotificationListResponse> {
    const cleanParams: Record<string, string | number> = {};
    if (params?.page) cleanParams.page = params.page;
    if (params?.limit) cleanParams.limit = params.limit;
    if (params?.status) cleanParams.status = params.status;
    if (params?.category) cleanParams.category = params.category;
    if (params?.search) cleanParams.search = params.search;

    const { data } = await api.get<NotificationListResponse>("/notifications", {
      params: cleanParams,
    });
    return data;
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await api.get<{ unreadCount: number }>(
      "/notifications/unread-count"
    );
    return data.unreadCount ?? 0;
  },

  async getById(id: number | string): Promise<NotificationItem> {
    const { data } = await api.get<NotificationItem>(`/notifications/${id}`);
    return data;
  },

  async create(payload: CreateNotificationPayload): Promise<unknown> {
    const { data } = await api.post("/notifications", payload);
    return data;
  },

  async markAsRead(id: number | string): Promise<NotificationItem> {
    const { data } = await api.patch<{ notification: NotificationItem }>(
      `/notifications/${id}/read`
    );
    return data.notification;
  },

  async markAllAsRead(): Promise<number> {
    const { data } = await api.patch<{ updatedCount: number }>(
      "/notifications/read-all"
    );
    return data.updatedCount ?? 0;
  },

  async remove(id: number | string): Promise<void> {
    await api.delete(`/notifications/${id}`);
  },
};
