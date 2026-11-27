import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Inbox,
  ShieldCheck,
  Send,
  Users,
  Plus,
  Trash2,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Lock,
  MessageSquare,
  UserPlus,
  Radio,
  ArrowLeft,
  Search,
  Phone,
  MessageCircle,
} from 'lucide-react';
import {
  BreakingNewsItem,
  ChatReplyMember,
  Language,
  PrivateChatThread,
  StaffSession,
} from '../types/travel';
import {
  addStaffMember,
  deleteStaffMember,
  deleteThreadByAdmin,
  fetchStaffMembers,
  updateAdminChatPin,
  updateStaffMember,
  updateThreadStatus,
} from '../utils/chatApi';
import { BreakingNewsEditor } from './BreakingNewsManagerModal';
import { AnimatedLogoutButton } from './AnimatedLogoutButton';

interface StaffInboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  staffSession: StaffSession | null;
  staffThreads: PrivateChatThread[];
  onStaffLogin: (identifier: string, pin: string) => Promise<void>;
  onStaffLogout: () => void;
  onSendStaffReply: (threadId: string, text: string) => Promise<void>;
  onRefreshThreads: () => Promise<void>;
  breakingNews: BreakingNewsItem[];
  onSaveBreakingNews: (items: BreakingNewsItem[]) => Promise<void>;
  allowQuickAdminUnlock?: boolean;
  initialTab?: 'inbox' | 'breaking' | 'members';
}

const AVATAR_COLORS = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
  'bg-violet-600',
  'bg-cyan-600',
  'bg-fuchsia-600',
];

const getMessengerAvatarColor = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const getNameInitial = (name: string): string => {
  const clean = name.trim();
  return clean ? Array.from(clean)[0].toUpperCase() : 'U';
};

const formatTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export const StaffInboxModal: React.FC<StaffInboxModalProps> = ({
  isOpen,
  onClose,
  lang,
  staffSession,
  staffThreads,
  onStaffLogin,
  onStaffLogout,
  onSendStaffReply,
  onRefreshThreads,
  breakingNews,
  onSaveBreakingNews,
  allowQuickAdminUnlock = true,
  initialTab = 'breaking',
}) => {
  const isBn = lang === 'bn';

  const [tab, setTab] = useState<'inbox' | 'breaking' | 'members'>(initialTab);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [inboxSearch, setInboxSearch] = useState('');
  const [inboxFilter, setInboxFilter] = useState<'all' | 'unread' | 'replied'>('all');
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Login Form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Members Management (Admin only)
  const [members, setMembers] = useState<ChatReplyMember[]>([]);
  const [currentAdminPin, setCurrentAdminPin] = useState('');
  const [newAdminPin, setNewAdminPin] = useState('');
  const [newMemName, setNewMemName] = useState('');
  const [newMemDesig, setNewMemDesig] = useState('');
  const [newMemPhone, setNewMemPhone] = useState('');
  const [newMemPin, setNewMemPin] = useState('');

  const [confirmDeleteThreadId, setConfirmDeleteThreadId] = useState<string | null>(null);
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (staffSession && staffThreads.length > 0) {
      if (!selectedThreadId || !staffThreads.some((t) => t.id === selectedThreadId)) {
        setSelectedThreadId(staffThreads[0].id);
      }
    }
  }, [staffSession, staffThreads, selectedThreadId]);

  useEffect(() => {
    if (!isOpen || !staffSession) return;
    fetchStaffMembers(staffSession.token)
      .then((data) => {
        setMembers(data.members);
        if (data.adminPin) setCurrentAdminPin(data.adminPin);
      })
      .catch(() => {
        // ignore
      });
  }, [isOpen, staffSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedThreadId, staffThreads]);

  if (!isOpen) return null;

  const filteredThreads = staffThreads.filter((t) => {
    if (inboxFilter === 'unread' && t.unreadByStaff === 0 && t.status !== 'open') return false;
    if (inboxFilter === 'replied' && t.status === 'open') return false;
    const q = inboxSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.visitorName.toLowerCase().includes(q) ||
      (t.visitorPhone || '').toLowerCase().includes(q) ||
      t.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  });

  const activeThread =
    staffThreads.find((t) => t.id === selectedThreadId) ||
    filteredThreads[0] ||
    staffThreads[0] ||
    null;
  const totalUnread = staffThreads.reduce((s, t) => s + (t.unreadByStaff || 0), 0);

  const handleSelectThread = (t: PrivateChatThread) => {
    setSelectedThreadId(t.id);
    if (staffSession && t.unreadByStaff > 0) {
      updateThreadStatus(staffSession.token, t.id, { clearUnread: true })
        .then(() => onRefreshThreads())
        .catch(() => {
          // ignore
        });
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPin.trim()) {
      setStatusNotice({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে আইডি এবং পাসওয়ার্ড / পিন উভয়ই লিখুন।'
          : 'Please enter both ID and Password / PIN.',
      });
      return;
    }
    setStatusNotice(null);
    setIsLoggingIn(true);
    try {
      await onStaffLogin(loginIdentifier.trim(), loginPin.trim());
      setLoginPin('');
      setLoginIdentifier('');
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Login failed',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    setIsSending(true);
    setStatusNotice(null);
    try {
      await onSendStaffReply(activeThread.id, replyText.trim());
      setReplyText('');
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to reply',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleMarkResolved = async (threadId: string) => {
    if (!staffSession) return;
    try {
      await updateThreadStatus(staffSession.token, threadId, {
        status: 'resolved',
        clearUnread: true,
      });
      await onRefreshThreads();
    } catch {
      // ignore
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    if (!staffSession) return;
    try {
      await deleteThreadByAdmin(staffSession.token, threadId);
      setConfirmDeleteThreadId(null);
      await onRefreshThreads();
      setStatusNotice({
        type: 'success',
        text: isBn ? 'চ্যাট থ্রেড ডিলিট করা হয়েছে।' : 'Conversation deleted.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed',
      });
    }
  };

  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffSession || !newMemName.trim() || !newMemPin.trim()) return;
    try {
      const created = await addStaffMember(staffSession.token, {
        name: newMemName.trim(),
        designation: newMemDesig.trim() || 'টিম মেম্বার (Member)',
        phone: newMemPhone.trim() || '০১৭০০-০০০০০০',
        pin: newMemPin.trim(),
      });
      setMembers((prev) => [...prev, created]);
      setNewMemName('');
      setNewMemDesig('');
      setNewMemPhone('');
      setNewMemPin('');
      setStatusNotice({
        type: 'success',
        text: isBn
          ? `মেম্বার "${created.name}" যুক্ত হয়েছেন (PIN: ${created.pin})।`
          : `Added Member "${created.name}".`,
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to add member',
      });
    }
  };

  const handleToggleMemberActive = async (member: ChatReplyMember) => {
    if (!staffSession) return;
    try {
      const updated = await updateStaffMember(staffSession.token, member.id, {
        active: !member.active,
      });
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch {
      // ignore
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!staffSession) return;
    try {
      await deleteStaffMember(staffSession.token, id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteMemberId(null);
    } catch {
      // ignore
    }
  };

  const handleUpdateAdminPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffSession || !newAdminPin.trim()) return;
    try {
      const updatedPin = await updateAdminChatPin(staffSession.token, newAdminPin.trim());
      setCurrentAdminPin(updatedPin);
      setNewAdminPin('');
      setStatusNotice({
        type: 'success',
        text: isBn ? 'অ্যাডমিন পিন সফলভাবে পরিবর্তন হয়েছে।' : 'Admin PIN updated.',
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Update failed',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight truncate">
                {isBn
                  ? 'ইমপ্লয়ি ও এডমিন পোর্টাল (ইনবক্স ও ব্রেকিং নিউজ)'
                  : 'Employee & Admin Portal'}
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-200 truncate">
                {staffSession
                  ? `${staffSession.name} • ${
                      staffSession.role === 'admin' ? 'Admin' : 'Employee / Member'
                    }`
                  : isBn
                    ? 'গোপন মেসেজ দেখুন, উত্তর দিন ও ব্রেকিং নিউজ এডিট করুন'
                    : 'View & reply to visitor messages and edit breaking news'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {staffSession && (
              <>
                <button
                  type="button"
                  onClick={() => void onRefreshThreads()}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title={isBn ? 'রিফ্রেশ' : 'Refresh'}
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <AnimatedLogoutButton
                  onLogout={onStaffLogout}
                  size="header"
                  label="Log Out"
                  title={isBn ? 'লগআউট' : 'Log Out'}
                />
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isBn ? 'বন্ধ করুন' : 'Close modal'}
              title={isBn ? 'বন্ধ করুন' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Notice */}
        {statusNotice && (
          <div
            className={`px-4 py-2.5 border-b text-xs font-bold flex items-center justify-between gap-2 shrink-0 ${
              statusNotice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusNotice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{statusNotice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Authentication Gate when not logged in as Admin/Member */}
        {!staffSession ? (
          <div className="flex-1 p-6 bg-slate-50 flex items-center justify-center overflow-y-auto">
            <form
              onSubmit={handleLoginSubmit}
              className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 max-w-md w-full space-y-5"
            >
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {isBn
                    ? 'ইমপ্লয়ি ও এডমিন পোর্টাল আনলক'
                    : 'Employee & Admin Portal Unlock'}
                </h3>
                <p className="text-xs text-slate-600">
                  {isBn
                    ? 'ভ্রমণ সাইটের ব্রেকিং নিউজ এডিট করতে ও মেসেজ ইনবক্স খুলতে পিন দিয়ে প্রবেশ করুন।'
                    : 'Sign in with Employee/Member or Admin PIN to edit Breaking News & manage Inbox.'}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'আইডি (অ্যাডমিন বা মেম্বার আইডি) *' : 'Admin or Member ID *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder={isBn ? 'যেমন: MEM-01 বা admin' : 'e.g. MEM-01 or admin'}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'পাসওয়ার্ড / পিন *' : 'Password / PIN *'}
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPin}
                    onChange={(e) => setLoginPin(e.target.value)}
                    placeholder="••••"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isBn ? 'ব্যাক' : 'Back'}</span>
                </button>
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isLoggingIn
                    ? isBn
                      ? 'যাচাই হচ্ছে...'
                      : 'Verifying...'
                    : isBn
                      ? 'পোর্টাল খুলুন'
                      : 'Open Portal'}
                </button>
              </div>

              <p className="text-[11px] text-center text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                {isBn
                  ? 'ভুল আইডি অথবা পাসওয়ার্ড দিলে প্রবেশ করা যাবে না।'
                  : 'Invalid ID or password will be rejected.'}
              </p>
            </form>
          </div>
        ) : (
          /* Authenticated Staff View */
          <>
            {/* Navigation Tabs */}
            <div className="bg-slate-50 px-5 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                {(staffSession.role === 'admin' ||
                  staffSession.permissions?.includes('visitor_chat')) && (
                  <button
                    type="button"
                    onClick={() => setTab('inbox')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      tab === 'inbox'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{isBn ? 'ভিজিটর মেসেজ ইনবক্স' : 'Visitor Inbox'}</span>
                    {totalUnread > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono-numbers">
                        {totalUnread}
                      </span>
                    )}
                  </button>
                )}

                {(staffSession.role === 'admin' ||
                  staffSession.permissions?.includes('breaking_news')) && (
                  <button
                    type="button"
                    onClick={() => setTab('breaking')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      tab === 'breaking'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>
                      {isBn
                        ? `ব্রেকিং নিউজ এডিট (${breakingNews.length})`
                        : `Breaking News (${breakingNews.length})`}
                    </span>
                  </button>
                )}

                {staffSession.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => setTab('members')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      tab === 'members'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>
                      {isBn
                        ? `অনুমোদিত মেম্বার (${members.length})`
                        : `Members (${members.length})`}
                    </span>
                  </button>
                )}
              </div>

              <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
                {isBn
                  ? `মোট ${staffThreads.length}টি গোপন কনভারসেশন`
                  : `${staffThreads.length} private threads`}
              </span>
            </div>

            {tab === 'breaking' ? (
              (staffSession.role === 'admin' ||
                staffSession.permissions?.includes('breaking_news')) ? (
                <div className="flex-1 overflow-y-auto p-5 bg-slate-50">
                  <BreakingNewsEditor
                    items={breakingNews}
                    onSaveItems={onSaveBreakingNews}
                    editorName={staffSession.name}
                    lang={lang}
                  />
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-sm font-bold text-slate-500">
                  {isBn
                    ? 'আপনার আইডিতে ব্রেকিং নিউজ ইডিটের অনুমতি দেওয়া হয়নি।'
                    : 'Breaking news edit permission not granted.'}
                </div>
              )
            ) : tab === 'inbox' ? (
              <div className="flex-1 flex flex-col md:flex-row min-h-0 bg-[#F0F2F5]">
                {/* Left Messenger Contact Sidebar (Separate Named Chats) */}
                <div className="md:w-80 border-b md:border-b-0 md:border-r border-slate-200 bg-white flex flex-col max-h-64 md:max-h-none shrink-0">
                  <div className="p-3 border-b border-slate-100 space-y-2.5 shrink-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4 text-[#0084FF]" />
                        <span>{isBn ? 'মেসেঞ্জার চ্যাটসমূহ' : 'Chats'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <Lock className="w-2.5 h-2.5" />
                        <span>{isBn ? 'গোপন' : 'Private'}</span>
                      </span>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={inboxSearch}
                        onChange={(e) => setInboxSearch(e.target.value)}
                        placeholder={isBn ? 'নাম বা মোবাইল দিয়ে খুঁজুন...' : 'Search Messenger...'}
                        className="w-full pl-8 pr-3 py-1.5 bg-[#F0F2F5] border border-slate-200 rounded-full text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
                      />
                    </div>

                    <div className="flex items-center gap-1 text-[10px] font-bold">
                      {(['all', 'unread', 'replied'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setInboxFilter(mode)}
                          className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                            inboxFilter === mode
                              ? 'bg-[#0084FF] text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {mode === 'all'
                            ? isBn
                              ? `সব (${staffThreads.length})`
                              : `All (${staffThreads.length})`
                            : mode === 'unread'
                              ? isBn
                                ? `নতুন (${staffThreads.filter((x) => x.unreadByStaff > 0 || x.status === 'open').length})`
                                : 'Unread'
                              : isBn
                                ? 'উত্তরকৃত'
                                : 'Replied'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {filteredThreads.length > 0 ? (
                      filteredThreads.map((t) => {
                        const isSelected = activeThread?.id === t.id;
                        const lastMsg = t.messages[t.messages.length - 1];
                        const avatarBg = getMessengerAvatarColor(t.visitorName);
                        return (
                          <button
                            type="button"
                            key={t.id}
                            onClick={() => handleSelectThread(t)}
                            className={`w-full text-left px-3.5 py-3 border-b border-slate-100 flex items-center gap-3 transition-colors cursor-pointer ${
                              isSelected ? 'bg-blue-50/90 border-l-4 border-l-[#0084FF]' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="relative shrink-0">
                              <div
                                className={`w-11 h-11 rounded-full ${avatarBg} text-white font-black text-sm flex items-center justify-center shadow-xs`}
                              >
                                {getNameInitial(t.visitorName)}
                              </div>
                              <span
                                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                                  t.unreadByStaff > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                                }`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                  {t.visitorName}
                                </span>
                                {t.unreadByStaff > 0 ? (
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#0084FF] text-white text-[10px] font-mono-numbers font-bold shrink-0">
                                    {t.unreadByStaff}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-slate-400 shrink-0">
                                    {formatTime(t.updatedAt)}
                                  </span>
                                )}
                              </div>
                              {t.visitorPhone && (
                                <span className="text-[10px] font-mono-numbers text-slate-500 block truncate">
                                  {t.visitorPhone}
                                </span>
                              )}
                              {lastMsg && (
                                <p
                                  className={`text-xs truncate mt-0.5 ${
                                    t.unreadByStaff > 0
                                      ? 'font-bold text-slate-900'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  {lastMsg.senderRole !== 'visitor'
                                    ? isBn
                                      ? 'আপনি: '
                                      : 'You: '
                                    : ''}
                                  {lastMsg.text}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-8 text-center text-xs text-slate-500 font-semibold">
                        {isBn ? 'কোনো মেসেজ পাওয়া যায়নি।' : 'No conversations found.'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Messenger Conversation Window */}
                <div className="flex-1 flex flex-col min-h-0 bg-[#F0F2F5]">
                  {activeThread ? (
                    <>
                      <div className="px-4 sm:px-5 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0 shadow-2xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-full ${getMessengerAvatarColor(activeThread.visitorName)} text-white font-black text-sm flex items-center justify-center shrink-0`}
                          >
                            {getNameInitial(activeThread.visitorName)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-black text-slate-900 truncate">
                              {activeThread.visitorName}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                              {activeThread.visitorPhone && (
                                <a
                                  href={`tel:${activeThread.visitorPhone.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d+]/g, '')}`}
                                  className="inline-flex items-center gap-1 font-mono-numbers font-bold text-[#0084FF] hover:underline"
                                >
                                  <Phone className="w-3 h-3" />
                                  {activeThread.visitorPhone}
                                </a>
                              )}
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                <Lock className="w-3 h-3" />
                                {isBn ? 'শুধু এডমিন ও মেম্বাররা দেখতে পারবেন' : 'Staff Private'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {activeThread.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={() => void handleMarkResolved(activeThread.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isBn ? 'সমাধান' : 'Resolved'}</span>
                            </button>
                          )}

                          {staffSession.role === 'admin' &&
                            (confirmDeleteThreadId === activeThread.id ? (
                              <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-full">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteThread(activeThread.id)}
                                  className="px-2 py-0.5 bg-rose-600 text-white rounded-full text-[11px] font-bold cursor-pointer"
                                >
                                  {isBn ? 'ডিলিট' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteThreadId(null)}
                                  className="px-2 py-0.5 text-slate-600 text-[11px] font-bold cursor-pointer"
                                >
                                  {isBn ? 'না' : 'Cancel'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteThreadId(activeThread.id)}
                                className="inline-flex items-center gap-1 p-2 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                                title={isBn ? 'থ্রেড ডিলিট' : 'Delete thread'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      </div>

                      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 text-xs sm:text-sm">
                        {activeThread.messages.map((m) => {
                          const isStaff = m.senderRole === 'admin' || m.senderRole === 'member';
                          return (
                            <div
                              key={m.id}
                              className={`flex items-end gap-2 ${isStaff ? 'justify-end' : 'justify-start'}`}
                            >
                              {!isStaff && (
                                <div
                                  className={`w-7 h-7 rounded-full ${getMessengerAvatarColor(m.senderName)} text-white font-bold text-[11px] flex items-center justify-center shrink-0 mb-0.5`}
                                >
                                  {getNameInitial(m.senderName)}
                                </div>
                              )}
                              <div
                                className={`max-w-[78%] px-4 py-2.5 rounded-2xl shadow-2xs ${
                                  isStaff
                                    ? 'bg-linear-to-r from-[#0084FF] to-indigo-600 text-white rounded-br-xs'
                                    : 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs'
                                }`}
                              >
                                <div
                                  className={`text-[11px] font-extrabold mb-0.5 ${
                                    isStaff ? 'text-blue-100' : 'text-[#0084FF]'
                                  }`}
                                >
                                  {m.senderName}
                                  {m.senderRole === 'admin' && ' • Admin'}
                                  {m.senderRole === 'member' && ' • Member'}
                                </div>
                                <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                                <span
                                  className={`text-[10px] mt-1 block text-right ${
                                    isStaff ? 'text-blue-100' : 'text-slate-400'
                                  }`}
                                >
                                  {formatTime(m.createdAt)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>

                      <form
                        onSubmit={handleReplySubmit}
                        className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2.5 shrink-0"
                      >
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={
                            isBn
                              ? `Aa ${staffSession.name} হিসেবে ব্যক্তিগত উত্তর লিখুন...`
                              : `Aa Reply as ${staffSession.name}...`
                          }
                          className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-[#F0F2F5] border border-slate-200 text-slate-900 rounded-full focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
                        />
                        <button
                          type="submit"
                          disabled={isSending || !replyText.trim()}
                          className="px-4 sm:px-5 py-2.5 bg-[#0084FF] hover:bg-blue-700 disabled:opacity-50 text-white rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                        >
                          <Send className="w-4 h-4" />
                          <span>{isBn ? 'পাঠান' : 'Send'}</span>
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-sm text-slate-500 gap-2">
                      <MessageCircle className="w-10 h-10 text-slate-300" />
                      <span>{isBn ? 'বাম পাশ থেকে যেকোনো একটি চ্যাট নির্বাচন করুন।' : 'Select a conversation.'}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Members & PIN Access Manager (Admin Only) */
              <div className="flex-1 overflow-y-auto p-5 bg-slate-50 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Add New Member Form */}
                  <form
                    onSubmit={handleAddMemberSubmit}
                    className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 shadow-2xs"
                  >
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-indigo-600" />
                      <span>
                        {isBn ? 'নতুন মেম্বার যোগ করুন (চ্যাট অ্যাক্সেস)' : 'Add Chat Member'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {isBn
                        ? 'শুধু এখানে যুক্ত থাকা সক্রিয় মেম্বাররাই ভিজিটরদের মেসেজ দেখতে ও উত্তর দিতে পারবেন।'
                        : 'Only active Members listed here can log in to view and reply to visitor messages.'}
                    </p>

                    <input
                      type="text"
                      required
                      value={newMemName}
                      onChange={(e) => setNewMemName(e.target.value)}
                      placeholder={isBn ? 'মেম্বারের নাম *' : 'Member Name *'}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                    />
                    <input
                      type="text"
                      value={newMemDesig}
                      onChange={(e) => setNewMemDesig(e.target.value)}
                      placeholder={isBn ? 'পদবি (যেমন: ম্যানেজার / গাইড)' : 'Designation'}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={newMemPhone}
                        onChange={(e) => setNewMemPhone(e.target.value)}
                        placeholder={isBn ? 'মোবাইল নাম্বার' : 'Phone'}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-numbers text-slate-900"
                      />
                      <input
                        type="text"
                        required
                        value={newMemPin}
                        onChange={(e) => setNewMemPin(e.target.value)}
                        placeholder={isBn ? 'গোপন পিন *' : 'PIN *'}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-numbers text-slate-900"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isBn ? 'মেম্বার যুক্ত করুন' : 'Add Member'}</span>
                    </button>

                    {/* Change Admin PIN */}
                    <div className="pt-4 border-t border-slate-100 space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        {isBn
                          ? `বর্তমান অ্যাডমিন পিন: ${currentAdminPin || '••••'}`
                          : `Current Admin PIN: ${currentAdminPin || '••••'}`}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newAdminPin}
                          onChange={(e) => setNewAdminPin(e.target.value)}
                          placeholder={isBn ? 'নতুন অ্যাডমিন পিন' : 'New Admin PIN'}
                          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-numbers text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={(e) => void handleUpdateAdminPinSubmit(e)}
                          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                        >
                          {isBn ? 'আপডেট' : 'Update'}
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Members List */}
                  <div className="lg:col-span-7 space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>
                        {isBn
                          ? 'অনুমোদিত মেম্বার তালিকা (যারা উত্তর দিতে পারবেন)'
                          : 'Authorized Chat Members'}
                      </span>
                    </h3>
                    <div className="space-y-2.5">
                      {members.map((m) => (
                        <div
                          key={m.id}
                          className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-slate-900">
                                {m.name}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  m.active
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {m.active ? (isBn ? 'সক্রিয়' : 'Active') : isBn ? 'নিষ্ক্রিয়' : 'Inactive'}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-blue-700">{m.designation}</p>
                            <p className="text-xs font-mono-numbers text-slate-600">
                              {m.phone} • PIN:{' '}
                              <span className="font-bold text-slate-900">{m.pin}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleToggleMemberActive(m)}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                            >
                              {m.active ? (isBn ? 'বন্ধ করুন' : 'Disable') : isBn ? 'চালু করুন' : 'Enable'}
                            </button>

                            {confirmDeleteMemberId === m.id ? (
                              <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteMember(m.id)}
                                  className="px-2 py-0.5 bg-rose-600 text-white rounded text-[11px] font-bold cursor-pointer"
                                >
                                  {isBn ? 'নিশ্চিত' : 'Yes'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMemberId(null)}
                                  className="px-1.5 py-0.5 text-slate-600 text-[11px] font-bold cursor-pointer"
                                >
                                  {isBn ? 'না' : 'No'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMemberId(m.id)}
                                className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                title={isBn ? 'ডিলিট' : 'Delete'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
