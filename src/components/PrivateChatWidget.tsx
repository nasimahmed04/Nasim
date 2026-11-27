import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  ShieldCheck,
  UserCheck,
  X,
  CheckCircle2,
  Phone,
  User,
  Lock,
  ArrowLeft,
  UserPlus,
  MessageCircle,
} from 'lucide-react';
import { Language, PrivateChatThread, StaffSession } from '../types/travel';
import { AnimatedLogoutButton } from './AnimatedLogoutButton';

interface SharedPrivateChatProps {
  lang: Language;
  myThread: PrivateChatThread | null;
  visitorName: string;
  visitorPhone: string;
  onUpdateVisitorProfile: (name: string, phone: string) => void;
  onSendVisitorMessage: (text: string, name?: string, phone?: string) => Promise<void>;
  onResetVisitorSession: () => void;
  staffSession: StaffSession | null;
  staffThreads: PrivateChatThread[];
  onStaffLogin: (identifier: string, pin: string) => Promise<void>;
  onStaffLogout: () => void;
  onSendStaffReply: (threadId: string, text: string) => Promise<void>;
  onMarkThreadRead?: (threadId: string) => void;
  onRefresh: () => void;
}

const CHAT_AVATAR_SEQUENCE = [
  {
    key: 'msg-1',
    src: '/assets/aistudio/IMG_20261115_235744_be11cb91.jpg',
    alt: 'মেসেজ আইকন',
  },
  {
    key: 'male-agent',
    src: '/assets/aistudio/IMG_20261115_235908_2b061fbf.jpg',
    alt: 'সাপোর্ট এজেন্ট (পুরুষ)',
  },
  {
    key: 'msg-2',
    src: '/assets/aistudio/IMG_20261115_235744_be11cb91.jpg',
    alt: 'মেসেজ লোগো',
  },
  {
    key: 'female-agent',
    src: '/assets/aistudio/IMG_20261115_235703_eb5996a3.jpg',
    alt: 'সাপোর্ট এজেন্ট (নারী)',
  },
] as const;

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

const CyclingChatAvatar: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % CHAT_AVATAR_SEQUENCE.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const sizeClass =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const dotClass =
    size === 'lg'
      ? 'w-4 h-4 p-[2px]'
      : size === 'sm'
        ? 'w-3 h-3 p-[1.5px]'
        : 'w-3.5 h-3.5 p-[2px]';

  const current = CHAT_AVATAR_SEQUENCE[step];

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${sizeClass}`}>
      <div className="w-full h-full rounded-full overflow-hidden bg-white border-2 border-white shadow-lg ring-1 ring-blue-500/20 relative">
        {CHAT_AVATAR_SEQUENCE.map((item, idx) => {
          const isActive = idx === step;
          return (
            <img
              key={item.key}
              src={item.src}
              alt={item.alt}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ease-out ${
                isActive ? 'opacity-100 scale-[1.34] translate-x-[2%] translate-y-[2%]' : 'opacity-0 scale-110'
              }`}
            />
          );
        })}
      </div>
      <span
        aria-label={current.alt}
        className={`absolute -bottom-0.5 -right-0.5 rounded-full bg-white shadow-sm ${dotClass}`}
      >
        <span className="block w-full h-full rounded-full animate-green-blink" />
      </span>
    </div>
  );
};

const formatChatTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const PrivateChatPanel: React.FC<
  SharedPrivateChatProps & {
    compact?: boolean;
    onCloseFloating?: () => void;
  }
> = ({
  lang,
  myThread,
  visitorName,
  visitorPhone,
  onUpdateVisitorProfile,
  onSendVisitorMessage,
  onResetVisitorSession,
  staffSession,
  staffThreads,
  onStaffLogout,
  onSendStaffReply,
  onMarkThreadRead,
  compact = false,
  onCloseFloating,
}) => {
  const isBn = lang === 'bn';
  const [textInput, setTextInput] = useState('');
  const [nameInput, setNameInput] = useState(visitorName);
  const [phoneInput, setPhoneInput] = useState(visitorPhone);
  const [hasStartedIdentity, setHasStartedIdentity] = useState(
    () => Boolean(visitorName.trim() || myThread?.visitorName)
  );
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Staff Inbox active thread
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [staffReplyText, setStaffReplyText] = useState('');

  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const canStaffViewInbox = Boolean(
    staffSession &&
      (staffSession.role === 'admin' || staffSession.permissions?.includes('visitor_chat'))
  );

  useEffect(() => {
    setNameInput(visitorName);
    if (visitorName.trim()) {
      setHasStartedIdentity(true);
    }
  }, [visitorName]);

  useEffect(() => {
    if (myThread?.visitorName) {
      setNameInput(myThread.visitorName);
      setHasStartedIdentity(true);
    }
  }, [myThread?.visitorName]);

  useEffect(() => {
    setPhoneInput(visitorPhone);
  }, [visitorPhone]);

  useEffect(() => {
    if (canStaffViewInbox && staffThreads.length > 0) {
      if (!selectedThreadId || !staffThreads.some((t) => t.id === selectedThreadId)) {
        setSelectedThreadId(staffThreads[0].id);
      }
    }
  }, [canStaffViewInbox, staffThreads, selectedThreadId]);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [myThread?.messages.length, selectedThreadId, staffThreads]);

  const activeStaffThread =
    staffThreads.find((t) => t.id === selectedThreadId) || staffThreads[0] || null;

  const activeVisitorDisplayName = (myThread?.visitorName || nameInput || visitorName).trim();

  const handleConfirmNameStart = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setErrorMsg(isBn ? 'মেসেজ পাঠাতে প্রথমে আপনার নাম লিখুন।' : 'Please enter your name first.');
      return;
    }
    onUpdateVisitorProfile(cleanName, phoneInput.trim());
    setHasStartedIdentity(true);
  };

  const handleSwitchVisitorName = () => {
    setErrorMsg(null);
    setTextInput('');
    setNameInput('');
    setPhoneInput('');
    setHasStartedIdentity(false);
    onResetVisitorSession();
  };

  const handleVisitorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = textInput.trim();
    const cleanName = activeVisitorDisplayName || nameInput.trim();
    if (!cleanName) {
      setHasStartedIdentity(false);
      setErrorMsg(isBn ? 'মেসেজ পাঠাতে অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your name.');
      return;
    }
    if (!trimmed) return;

    const cleanPhone = (myThread?.visitorPhone || phoneInput).trim();
    onUpdateVisitorProfile(cleanName, cleanPhone);

    setIsSending(true);
    try {
      await onSendVisitorMessage(trimmed, cleanName, cleanPhone);
      setTextInput('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isBn
            ? 'মেসেজ পাঠানো যায়নি, অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Failed to send message.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSelectStaffThread = (t: PrivateChatThread) => {
    setSelectedThreadId(t.id);
    if (t.unreadByStaff > 0 && onMarkThreadRead) {
      onMarkThreadRead(t.id);
    }
  };

  const handleStaffReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStaffThread || !staffReplyText.trim()) return;
    setErrorMsg(null);
    setIsSending(true);
    try {
      await onSendStaffReply(activeStaffThread.id, staffReplyText.trim());
      setStaffReplyText('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isBn
            ? 'উত্তর পাঠানো যায়নি।'
            : 'Failed to send reply.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const totalStaffUnread = staffThreads.reduce((acc, t) => acc + (t.unreadByStaff || 0), 0);

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-full">
      {/* Messenger Top Header */}
      <div className="bg-linear-to-r from-[#0084FF] via-blue-600 to-indigo-700 text-white px-3.5 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {onCloseFloating && (
            <button
              type="button"
              onClick={onCloseFloating}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold border border-white/20 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}
          {canStaffViewInbox ? (
            <div className="w-9 h-9 rounded-full bg-white text-[#0084FF] flex items-center justify-center shrink-0 shadow-sm">
              <MessageCircle className="w-5 h-5" />
            </div>
          ) : (
            <CyclingChatAvatar size="sm" />
          )}
          <div className="min-w-0">
            <h3 className="font-extrabold text-sm text-white leading-snug truncate flex items-center gap-1.5">
              <span>
                {canStaffViewInbox
                  ? isBn
                    ? `মেসেঞ্জার ইনবক্স (${staffSession?.role === 'admin' ? 'এডমিন' : 'মেম্বার'})`
                    : `Messenger Inbox (${staffSession?.role})`
                  : isBn
                    ? 'TCTT মেসেঞ্জার সাপোর্ট'
                    : 'TCTT Messenger'}
              </span>
            </h3>
            <p className="text-[10px] text-blue-100 font-semibold truncate flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse shrink-0" />
              <span>
                {canStaffViewInbox
                  ? `${staffSession?.name} • ${staffThreads.length} ${isBn ? 'জন' : 'chats'}`
                  : isBn
                    ? 'গোপন মেসেঞ্জার • শুধু এডমিন ও মেম্বাররা উত্তর দিবেন'
                    : 'Private Messenger • Admin & Members Only'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canStaffViewInbox && (
            <AnimatedLogoutButton
              onLogout={onStaffLogout}
              size="header"
              label="Log Out"
              title={isBn ? 'লগআউট' : 'Log Out'}
            />
          )}

          {onCloseFloating && (
            <button
              type="button"
              onClick={onCloseFloating}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isBn ? 'চ্যাট বন্ধ করুন' : 'Close chat'}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Strict Privacy Notice Strip */}
      <div className="bg-slate-900 text-emerald-300 px-3 py-1.5 text-[10px] font-bold flex items-center justify-center gap-1.5 shrink-0">
        <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
        <span className="truncate">
          {canStaffViewInbox
            ? isBn
              ? 'এন্ড-টু-এন্ড প্রাইভেট ইনবক্স: প্রতিটি প্রেরকের মেসেজ আলাদা নামে আসছে'
              : 'Private Staff Messenger: Separate threads by sender name'
            : isBn
              ? '১০০% গোপন: আপনার মেসেজ শুধু এডমিন ও মেম্বাররাই দেখতে পারবেন'
              : '100% Private: Only Admin & Members can view your messages'}
        </span>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="bg-rose-50 border-b border-rose-200 px-3.5 py-2 text-[11px] font-bold text-rose-700 flex items-center justify-between gap-2 shrink-0">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-600 hover:text-rose-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* BODY: Authenticated Staff Messenger Inbox OR Strictly Private Visitor Messenger */}
      {canStaffViewInbox ? (
        <div
          className={`flex-1 flex ${
            compact ? 'flex-col' : 'flex-col md:flex-row'
          } min-h-0 bg-[#F0F2F5]`}
        >
          {/* Messenger Contact List (Separate Named Conversations) */}
          <div
            className={`${
              compact
                ? 'border-b border-slate-200 overflow-x-auto flex gap-2 p-2 bg-white shrink-0'
                : 'md:w-72 border-b md:border-b-0 md:border-r border-slate-200 bg-white overflow-y-auto shrink-0'
            }`}
          >
            {staffThreads.length > 0 ? (
              staffThreads.map((t) => {
                const isSelected = activeStaffThread?.id === t.id;
                const lastMsg = t.messages[t.messages.length - 1];
                const avatarBg = getMessengerAvatarColor(t.visitorName);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => handleSelectStaffThread(t)}
                    className={`${
                      compact
                        ? 'min-w-[165px] max-w-[190px] text-left p-2 rounded-2xl border shrink-0 flex items-center gap-2'
                        : 'w-full text-left px-3.5 py-3 border-b border-slate-100 flex items-center gap-2.5'
                    } transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-[#0084FF] shadow-2xs'
                        : 'hover:bg-slate-50 border-slate-200 bg-white'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`w-9 h-9 rounded-full ${avatarBg} text-white font-black text-xs flex items-center justify-center shadow-xs`}
                      >
                        {getNameInitial(t.visitorName)}
                      </div>
                      {t.unreadByStaff > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-rose-600 border-2 border-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-slate-900 truncate">
                          {t.visitorName}
                        </span>
                        {t.unreadByStaff > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#0084FF] text-white text-[9px] font-bold font-mono-numbers shrink-0">
                            {t.unreadByStaff}
                          </span>
                        )}
                      </div>
                      {lastMsg && (
                        <p className="text-[10px] text-slate-600 truncate mt-0.5">
                          {lastMsg.senderRole !== 'visitor' ? (isBn ? 'আপনি: ' : 'You: ') : ''}
                          {lastMsg.text}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-slate-500 w-full font-semibold">
                {isBn ? 'এখনো কোনো মেসেজ আসেনি।' : 'No messages yet.'}
              </div>
            )}
          </div>

          {/* Active Conversation + Reply Input */}
          <div className="flex-1 flex flex-col min-h-0">
            {activeStaffThread ? (
              <>
                <div className="px-3.5 py-2 bg-white border-b border-slate-200 flex items-center justify-between text-xs shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full ${getMessengerAvatarColor(activeStaffThread.visitorName)} text-white font-black text-[11px] flex items-center justify-center shrink-0`}
                    >
                      {getNameInitial(activeStaffThread.visitorName)}
                    </div>
                    <div className="min-w-0">
                      <span className="font-extrabold text-slate-900 block truncate">
                        {activeStaffThread.visitorName}
                      </span>
                      {activeStaffThread.visitorPhone && (
                        <span className="text-[10px] text-slate-500 font-mono-numbers block">
                          {activeStaffThread.visitorPhone}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0084FF] border border-blue-200 shrink-0">
                    <UserCheck className="w-3 h-3" />
                    <span>{activeStaffThread.messages.length}</span>
                  </span>
                </div>

                <div
                  ref={messagesContainerRef}
                  className="flex-1 p-3.5 overflow-y-auto space-y-2.5 text-xs bg-[#F0F2F5]"
                >
                  {activeStaffThread.messages.map((m) => {
                    const isStaff = m.senderRole === 'admin' || m.senderRole === 'member';
                    return (
                      <div
                        key={m.id}
                        className={`flex items-end gap-1.5 ${isStaff ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isStaff && (
                          <div
                            className={`w-6 h-6 rounded-full ${getMessengerAvatarColor(m.senderName)} text-white font-bold text-[10px] flex items-center justify-center shrink-0 mb-0.5`}
                          >
                            {getNameInitial(m.senderName)}
                          </div>
                        )}
                        <div
                          className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl shadow-2xs ${
                            isStaff
                              ? 'bg-linear-to-r from-[#0084FF] to-indigo-600 text-white rounded-br-xs'
                              : 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-extrabold mb-0.5 ${
                              isStaff ? 'text-blue-100' : 'text-[#0084FF]'
                            }`}
                          >
                            {m.senderName}
                            {m.senderRole === 'admin' && ' • Admin'}
                            {m.senderRole === 'member' && ' • Member'}
                          </div>
                          <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                          <span
                            className={`text-[9px] mt-1 block text-right ${
                              isStaff ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            {formatChatTime(m.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleStaffReplySubmit}
                  className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={staffReplyText}
                    onChange={(e) => setStaffReplyText(e.target.value)}
                    placeholder={
                      isBn
                        ? `Aa ${staffSession?.name || 'Staff'} হিসেবে উত্তর লিখুন...`
                        : `Aa Reply as ${staffSession?.name || 'Staff'}...`
                    }
                    className="flex-1 px-3.5 py-2 text-xs bg-[#F0F2F5] border border-slate-200 text-slate-900 rounded-full focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !staffReplyText.trim()}
                    className="w-9 h-9 bg-[#0084FF] hover:bg-blue-700 text-white rounded-full flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0 shadow-xs transition-colors"
                    aria-label={isBn ? 'উত্তর পাঠান' : 'Send reply'}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-xs text-slate-500 font-semibold">
                {isBn ? 'কোনো প্রেরকের মেসেজ নির্বাচন করুন।' : 'Select a conversation to reply.'}
              </div>
            )}
          </div>
        </div>
      ) : !hasStartedIdentity ? (
        /* STEP 1 FOR VISITOR: Must enter Name so every Messenger chat arrives under a separate name */
        <form
          onSubmit={handleConfirmNameStart}
          className="flex-1 p-5 bg-[#F0F2F5] flex flex-col justify-center space-y-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3.5">
            <div className="flex items-center gap-3">
              <CyclingChatAvatar size="md" />
              <div>
                <h4 className="text-sm font-black text-slate-900">
                  {isBn ? 'মেসেঞ্জার চ্যাট শুরু করুন' : 'Start Messenger Chat'}
                </h4>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {isBn
                    ? 'আপনার নাম দিয়ে মেসেজ শুরু করুন। অন্য কেউ আপনার মেসেজ দেখতে পারবে না।'
                    : 'Enter your name to start a completely private chat with our Admin & Members.'}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isBn ? 'আপনার নাম *' : 'Your Name *'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={isBn ? 'আপনার পূর্ণ নাম লিখুন' : 'Enter your full name'}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {isBn ? 'মোবাইল নাম্বার (ঐচ্ছিক)' : 'Mobile Number (Optional)'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder={isBn ? '01XXX-XXXXXX' : 'Phone number'}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono-numbers font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-linear-to-r from-[#0084FF] to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isBn ? 'মেসেজ শুরু করুন' : 'Start Chat'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* STEP 2 FOR VISITOR: Private 1-on-1 Messenger Conversation Stream */
        <>
          {/* Current Sender Identity Bar + Switch Name button for complete multi-person privacy */}
          <div className="bg-white px-3 py-2 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-full ${getMessengerAvatarColor(activeVisitorDisplayName)} text-white font-black text-[11px] flex items-center justify-center shrink-0`}
              >
                {getNameInitial(activeVisitorDisplayName)}
              </div>
              <div className="min-w-0">
                <span className="text-xs font-extrabold text-slate-900 block truncate">
                  {activeVisitorDisplayName}
                </span>
                {phoneInput.trim() && (
                  <span className="text-[10px] font-mono-numbers text-slate-500 block leading-none">
                    {phoneInput.trim()}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSwitchVisitorName}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#0084FF] border border-slate-200 text-[10px] font-bold transition-colors cursor-pointer shrink-0"
              title={isBn ? 'অন্য নামে নতুন ব্যক্তিগত চ্যাট শুরু করুন' : 'Start new chat with a different name'}
            >
              <UserPlus className="w-3 h-3" />
              <span>{isBn ? 'নতুন নামে চ্যাট' : 'New Name'}</span>
            </button>
          </div>

          {/* Messenger Bubbles Stream */}
          <div
            ref={messagesContainerRef}
            className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-[#F0F2F5] text-xs"
          >
            {/* Welcome bubble */}
            <div className="flex items-end gap-2 justify-start">
              <CyclingChatAvatar size="sm" />
              <div className="max-w-[82%] px-3.5 py-2.5 rounded-2xl rounded-bl-xs bg-white text-slate-800 border border-slate-200 shadow-2xs space-y-1">
                <div className="text-[10px] font-extrabold text-[#0084FF] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isBn ? 'টোটো কম্পানি অ্যাডমিন ও মেম্বার ডেস্ক' : 'TCTT Support Desk'}</span>
                </div>
                <p className="leading-relaxed">
                  {isBn
                    ? `আসসালামু আলাইকুম ${activeVisitorDisplayName}! আপনার প্রশ্ন বা মেসেজ লিখুন — শুধুমাত্র আমাদের এডমিন ও মেম্বাররা গোপনে দেখে উত্তর দিবেন।`
                    : `Hello ${activeVisitorDisplayName}! Send your message — only our Admin & Members can view and reply privately.`}
                </p>
              </div>
            </div>

            {myThread?.messages.map((m) => {
              const isMe = m.senderRole === 'visitor';
              return (
                <div
                  key={m.id}
                  className={`flex items-end gap-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMe && (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mb-0.5">
                      {getNameInitial(m.senderName)}
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-linear-to-r from-[#0084FF] to-blue-600 text-white font-medium rounded-br-xs'
                        : 'bg-white text-slate-900 border border-indigo-200 rounded-bl-xs'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1 text-[10px] font-extrabold mb-0.5 ${
                        isMe ? 'text-blue-100' : 'text-indigo-700'
                      }`}
                    >
                      {!isMe && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                      <span>
                        {m.senderName}
                        {m.senderRole === 'admin' && ' • Admin'}
                        {m.senderRole === 'member' && ' • Member'}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <span
                      className={`text-[9px] mt-1 block text-right ${
                        isMe ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {formatChatTime(m.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Messenger Bottom Input */}
          <form
            onSubmit={handleVisitorSubmit}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                isBn ? 'Aa মেসেঞ্জারে আপনার মেসেজ লিখুন...' : 'Aa Type a message...'
              }
              className="flex-1 px-3.5 py-2 text-xs bg-[#F0F2F5] border border-slate-200 text-slate-900 placeholder-slate-500 rounded-full focus:outline-none focus:ring-2 focus:ring-[#0084FF]"
            />
            <button
              type="submit"
              disabled={isSending || !textInput.trim()}
              className="w-9 h-9 bg-[#0084FF] hover:bg-blue-700 disabled:opacity-45 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-xs"
              aria-label={isBn ? 'পাঠান' : 'Send'}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}

      {/* Keep totalStaffUnread used neatly if staff */}
      {canStaffViewInbox && totalStaffUnread > 0 && (
        <div className="bg-blue-50 border-t border-blue-200 px-3 py-1 text-[10px] font-bold text-[#0084FF] text-center shrink-0">
          {isBn ? `${totalStaffUnread}টি নতুন অপঠিত মেসেজ` : `${totalStaffUnread} unread messages`}
        </div>
      )}
    </div>
  );
};

export const PrivateChatSection: React.FC<SharedPrivateChatProps> = (props) => {
  const isBn = props.lang === 'bn';

  return (
    <section
      id="chatbox"
      className="bg-linear-to-b from-white to-slate-100 border-t border-slate-200 py-14 no-print"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="flex justify-center">
            <CyclingChatAvatar size="lg" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {isBn ? 'টোটো কম্পানি মেসেঞ্জার হেল্প লাইন' : 'Toto Company Messenger'}
          </h2>
        </div>

        <div className="h-[520px]">
          <PrivateChatPanel {...props} />
        </div>
      </div>
    </section>
  );
};

export const PrivateChatFloating: React.FC<
  SharedPrivateChatProps & {
    isOpen: boolean;
    onToggleOpen: (open: boolean) => void;
  }
> = ({ isOpen, onToggleOpen, ...props }) => {
  const isBn = props.lang === 'bn';
  const canStaffView =
    props.staffSession &&
    (props.staffSession.role === 'admin' || props.staffSession.permissions?.includes('visitor_chat'));
  const staffUnread = canStaffView
    ? props.staffThreads.reduce((s, t) => s + (t.unreadByStaff || 0), 0)
    : 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onToggleOpen]);

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print">
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          className="relative group inline-flex items-center justify-center bg-white/95 hover:bg-white hover:scale-105 p-1 rounded-full shadow-2xl border-2 border-[#0084FF]/30 hover:border-[#0084FF] transition-all cursor-pointer"
          aria-label={isBn ? 'মেসেঞ্জার চ্যাট খুলুন' : 'Open Messenger'}
          title={isBn ? 'টোটো মেসেঞ্জার হেল্প লাইন' : 'Messenger Help Line'}
        >
          <CyclingChatAvatar size="md" />
          {staffUnread > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold font-mono-numbers shadow">
              {staffUnread}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div className="w-[92vw] sm:w-[400px] h-[540px] max-h-[85vh]">
          <PrivateChatPanel
            {...props}
            compact
            onCloseFloating={() => onToggleOpen(false)}
          />
        </div>
      )}
    </div>
  );
};
