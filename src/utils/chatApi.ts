import {
  ChatReplyMember,
  PrivateChatThread,
  RemoteSiteState,
  SiteSectionKey,
  StaffSession,
} from '../types/travel';

const VISITOR_TOKEN_KEY = 'tctt_private_chat_visitor_token_v1';
const VISITOR_PROFILE_KEY = 'tctt_private_chat_visitor_profile_v1';
const STAFF_SESSION_KEY = 'tctt_private_chat_staff_session_v1';

const createRandomToken = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `tctt-v-${crypto.randomUUID()}`;
  }
  return `tctt-v-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random()
    .toString(36)
    .slice(2)}`;
};

export const getOrCreateVisitorToken = (): string => {
  try {
    const existing = localStorage.getItem(VISITOR_TOKEN_KEY);
    if (existing && existing.length >= 16) return existing;
    const fresh = createRandomToken();
    localStorage.setItem(VISITOR_TOKEN_KEY, fresh);
    return fresh;
  } catch {
    return createRandomToken();
  }
};

export const rotateVisitorToken = (): string => {
  const fresh = createRandomToken();
  try {
    localStorage.setItem(VISITOR_TOKEN_KEY, fresh);
  } catch {
    // ignore
  }
  return fresh;
};

export const getSavedVisitorProfile = (): { name: string; phone: string } => {
  try {
    const raw = localStorage.getItem(VISITOR_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { name?: string; phone?: string };
      return {
        name: parsed.name || '',
        phone: parsed.phone || '',
      };
    }
  } catch {
    // ignore
  }
  return { name: '', phone: '' };
};

export const saveVisitorProfile = (name: string, phone: string): void => {
  try {
    localStorage.setItem(VISITOR_PROFILE_KEY, JSON.stringify({ name, phone }));
  } catch {
    // ignore
  }
};

export const clearVisitorProfile = (): void => {
  try {
    localStorage.removeItem(VISITOR_PROFILE_KEY);
  } catch {
    // ignore
  }
};

export const getSavedStaffSession = (): StaffSession | null => {
  try {
    const raw = sessionStorage.getItem(STAFF_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StaffSession;
      if (parsed?.token && (parsed.role === 'admin' || parsed.role === 'member')) {
        return {
          ...parsed,
          permissions: Array.isArray(parsed.permissions) ? parsed.permissions : [],
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
};

export const saveStaffSession = (session: StaffSession | null): void => {
  try {
    if (session) {
      sessionStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(STAFF_SESSION_KEY);
    }
  } catch {
    // ignore
  }
};

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchMyThread(visitorToken: string): Promise<PrivateChatThread | null> {
  const res = await fetch('/api/chat/my-thread', {
    headers: { 'x-visitor-token': visitorToken },
  });
  const data = await parseJson<{ thread: PrivateChatThread | null }>(res);
  return data.thread;
}

export async function sendVisitorMessage(payload: {
  visitorToken: string;
  visitorName: string;
  visitorPhone?: string;
  text: string;
}): Promise<PrivateChatThread> {
  const res = await fetch('/api/chat/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ thread: PrivateChatThread }>(res);
  return data.thread;
}

export async function staffLogin(payload: {
  mode?: 'admin' | 'member';
  identifier?: string;
  pin: string;
}): Promise<StaffSession> {
  const res = await fetch('/api/chat/staff/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ session: StaffSession }>(res);
  return {
    ...data.session,
    permissions: Array.isArray(data.session.permissions) ? data.session.permissions : [],
  };
}

export async function fetchStaffMe(staffToken: string): Promise<StaffSession> {
  const res = await fetch('/api/chat/staff/me', {
    headers: { 'x-staff-token': staffToken },
  });
  const data = await parseJson<{ session: StaffSession }>(res);
  return {
    ...data.session,
    permissions: Array.isArray(data.session.permissions) ? data.session.permissions : [],
  };
}

export async function fetchStaffThreads(staffToken: string): Promise<PrivateChatThread[]> {
  const res = await fetch('/api/chat/staff/threads', {
    headers: { 'x-staff-token': staffToken },
  });
  const data = await parseJson<{ threads: PrivateChatThread[] }>(res);
  return data.threads;
}

export async function sendStaffReply(
  staffToken: string,
  payload: { threadId: string; text: string; markResolved?: boolean }
): Promise<PrivateChatThread> {
  const res = await fetch('/api/chat/staff/reply', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ thread: PrivateChatThread }>(res);
  return data.thread;
}

export async function updateThreadStatus(
  staffToken: string,
  threadId: string,
  payload: { status?: 'open' | 'replied' | 'resolved'; clearUnread?: boolean }
): Promise<PrivateChatThread> {
  const res = await fetch(`/api/chat/staff/threads/${encodeURIComponent(threadId)}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ thread: PrivateChatThread }>(res);
  return data.thread;
}

export async function deleteThreadByAdmin(staffToken: string, threadId: string): Promise<void> {
  const res = await fetch(`/api/chat/staff/threads/${encodeURIComponent(threadId)}`, {
    method: 'DELETE',
    headers: { 'x-staff-token': staffToken },
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchStaffMembers(
  staffToken: string
): Promise<{ members: ChatReplyMember[]; adminId?: string; adminPin?: string }> {
  const res = await fetch('/api/chat/staff/members', {
    headers: { 'x-staff-token': staffToken },
  });
  return parseJson<{ members: ChatReplyMember[]; adminId?: string; adminPin?: string }>(res);
}

export async function addStaffMember(
  staffToken: string,
  payload: {
    id?: string;
    name: string;
    designation: string;
    phone: string;
    pin: string;
    active?: boolean;
    permissions?: string[];
  }
): Promise<ChatReplyMember> {
  const res = await fetch('/api/chat/staff/members', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ member: ChatReplyMember }>(res);
  return data.member;
}

export async function updateStaffMember(
  staffToken: string,
  memberId: string,
  payload: Partial<ChatReplyMember> & { newId?: string }
): Promise<ChatReplyMember> {
  const res = await fetch(`/api/chat/staff/members/${encodeURIComponent(memberId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ member: ChatReplyMember }>(res);
  return data.member;
}

export async function deleteStaffMember(staffToken: string, memberId: string): Promise<void> {
  const res = await fetch(`/api/chat/staff/members/${encodeURIComponent(memberId)}`, {
    method: 'DELETE',
    headers: { 'x-staff-token': staffToken },
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function updateAdminCredentials(
  staffToken: string,
  payload: { adminId?: string; adminPin?: string }
): Promise<{ adminId: string; adminPin: string }> {
  const res = await fetch('/api/chat/staff/admin-pin', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ adminId: string; adminPin: string }>(res);
}

export async function updateAdminChatPin(staffToken: string, adminPin: string): Promise<string> {
  const data = await updateAdminCredentials(staffToken, { adminPin });
  return data.adminPin;
}

export interface PrivateChatSocketOptions {
  visitorToken?: string;
  staffToken?: string;
  onMyThread?: (thread: PrivateChatThread | null) => void;
  onStaffThreads?: (threads: PrivateChatThread[]) => void;
  onAuthError?: () => void;
  onSiteFullState?: (state: RemoteSiteState) => void;
  onSiteStatePatch?: (patch: {
    section: SiteSectionKey;
    data: unknown;
    version: number;
    updatedAt: string;
  }) => void;
}

export function connectPrivateChatSocket(options: PrivateChatSocketOptions): () => void {
  if (typeof window === 'undefined' || typeof WebSocket === 'undefined') {
    return () => {};
  }

  let closed = false;
  let ws: WebSocket | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let retryDelay = 1200;

  const connect = () => {
    if (closed) return;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws/chat`;

    try {
      ws = new WebSocket(url);
    } catch {
      scheduleRetry();
      return;
    }

    ws.onopen = () => {
      retryDelay = 1200;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      if (options.staffToken) {
        ws.send(JSON.stringify({ type: 'auth:staff', staffToken: options.staffToken }));
      } else if (options.visitorToken) {
        ws.send(JSON.stringify({ type: 'auth:visitor', visitorToken: options.visitorToken }));
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as {
          type?: string;
          thread?: PrivateChatThread | null;
          threads?: PrivateChatThread[];
          state?: RemoteSiteState;
          section?: SiteSectionKey;
          data?: unknown;
          version?: number;
          updatedAt?: string;
        };
        if (msg.type === 'chat:my_thread') {
          options.onMyThread?.(msg.thread ?? null);
        } else if (msg.type === 'chat:staff_threads' && Array.isArray(msg.threads)) {
          options.onStaffThreads?.(msg.threads);
        } else if (msg.type === 'chat:auth_error') {
          options.onAuthError?.();
        } else if (msg.type === 'site:full_state' && msg.state) {
          options.onSiteFullState?.(msg.state);
        } else if (msg.type === 'site:state_patch' && msg.section) {
          options.onSiteStatePatch?.({
            section: msg.section,
            data: msg.data,
            version: typeof msg.version === 'number' ? msg.version : 0,
            updatedAt: typeof msg.updatedAt === 'string' ? msg.updatedAt : '',
          });
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      if (!closed) {
        scheduleRetry();
      }
    };

    ws.onerror = () => {
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  };

  const scheduleRetry = () => {
    if (closed || retryTimer) return;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      retryDelay = Math.min(retryDelay * 1.5, 10000);
      connect();
    }, retryDelay);
  };

  connect();

  return () => {
    closed = true;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    try {
      ws?.close();
    } catch {
      // ignore
    }
  };
}
