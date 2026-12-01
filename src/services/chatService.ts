import api from '../utils/api';

export interface ChatMessage {
    id: number;
    sessionId: string;
    text: string;
    type: string;
    senderId: number | null;
    senderRole: 'user' | 'admin';
    readAt: string | null;
    createdAt: string;
}

export interface ChatSessionSummary {
    sessionId: string;
    userId: number;
    userName: string;
    userAvatar: string | null;
    lastMessage: string;
    lastMessageAt: string;
    unreadCount: number;
    online: boolean;
}

export type ChatEvent =
    | { event: 'ready'; isAdmin: boolean }
    | { event: 'message'; sessionId: string; message: ChatMessage }
    | { event: 'read'; sessionId: string; by: 'user' | 'admin' }
    | { event: 'deleted'; sessionId: string; messageId: number }
    | { event: 'presence'; sessionId: string; online: boolean };

export const chatService = {
    sessions: async (): Promise<ChatSessionSummary[]> => (await api.get('/chat/sessions')).data,
    messages: async (sessionId: string): Promise<ChatMessage[]> =>
        (await api.get(`/chat/${sessionId}/messages`, { params: { limit: 100 } })).data.items,
    send: async (sessionId: string, text: string): Promise<ChatMessage> =>
        (await api.post(`/chat/${sessionId}/messages`, { text })).data,
    markRead: async (sessionId: string) => api.post(`/chat/${sessionId}/read`),
};

function wsUrl(token: string) {
    const base = (api.defaults.baseURL as string) || '';
    return base.replace(/^http/, 'ws') + `/chat/ws?token=${encodeURIComponent(token)}`;
}

/** Auto-reconnecting socket. Returns a disposer. */
export function connectChat(onEvent: (e: ChatEvent) => void, onStatus?: (open: boolean) => void) {
    let ws: WebSocket | null = null;
    let stopped = false;
    let retry = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const open = () => {
        const token = localStorage.getItem('token');
        if (!token || stopped) return;
        ws = new WebSocket(wsUrl(token));
        ws.onopen = () => {
            retry = 0;
            onStatus?.(true);
        };
        ws.onmessage = (ev) => {
            try {
                onEvent(JSON.parse(ev.data));
            } catch {
                /* ignore malformed frames */
            }
        };
        ws.onclose = (ev) => {
            onStatus?.(false);
            if (stopped || ev.code === 4401) return;
            timer = setTimeout(open, Math.min(1000 * 2 ** retry++, 15000));
        };
    };
    open();

    return () => {
        stopped = true;
        if (timer) clearTimeout(timer);
        ws?.close();
    };
}
