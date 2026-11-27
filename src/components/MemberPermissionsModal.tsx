import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowLeft,
  ShieldCheck,
  UserPlus,
  Users,
  KeyRound,
  CheckSquare,
  Square,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Save,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  ChatReplyMember,
  Language,
  MemberPermissionKey,
  StaffSession,
} from '../types/travel';
import {
  addStaffMember,
  deleteStaffMember,
  fetchStaffMembers,
  updateAdminCredentials,
  updateStaffMember,
} from '../utils/chatApi';
import {
  ALL_MEMBER_PERMISSIONS,
  MEMBER_PERMISSION_OPTIONS,
} from '../utils/memberPermissions';

interface MemberPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffSession: StaffSession | null;
  lang: Language;
  onMembersUpdated?: () => void;
}

interface MemberEditorState {
  originalId: string | null;
  id: string;
  name: string;
  designation: string;
  phone: string;
  pin: string;
  active: boolean;
  permissions: MemberPermissionKey[];
}

const createEmptyEditor = (): MemberEditorState => ({
  originalId: null,
  id: '',
  name: '',
  designation: '',
  phone: '',
  pin: '',
  active: true,
  permissions: ['booking_invoice', 'passenger_manifest'],
});

export const MemberPermissionsModal: React.FC<MemberPermissionsModalProps> = ({
  isOpen,
  onClose,
  staffSession,
  lang,
  onMembersUpdated,
}) => {
  const isBn = lang === 'bn';
  const [members, setMembers] = useState<ChatReplyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editor, setEditor] = useState<MemberEditorState>(createEmptyEditor);
  const [showPinMap, setShowPinMap] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Admin credential settings
  const [currentAdminId, setCurrentAdminId] = useState('admin');
  const [currentAdminPin, setCurrentAdminPin] = useState('');
  const [editAdminId, setEditAdminId] = useState('');
  const [editAdminPin, setEditAdminPin] = useState('');

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    if (!staffSession || staffSession.role !== 'admin') return;
    setLoading(true);
    try {
      const data = await fetchStaffMembers(staffSession.token);
      setMembers(data.members);
      if (data.adminId) {
        setCurrentAdminId(data.adminId);
        setEditAdminId(data.adminId);
      }
      if (data.adminPin) {
        setCurrentAdminPin(data.adminPin);
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load members',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setMode('list');
    setNotice(null);
    setConfirmDeleteId(null);
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, staffSession?.token]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode === 'form') setMode('list');
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, mode, onClose]);

  if (!isOpen) return null;

  const isAdmin = staffSession?.role === 'admin';

  const handleOpenAdd = () => {
    setEditor({
      ...createEmptyEditor(),
      id: `MEM-${Date.now().toString().slice(-4)}`,
    });
    setNotice(null);
    setMode('form');
  };

  const handleOpenEdit = (m: ChatReplyMember) => {
    setEditor({
      originalId: m.id,
      id: m.id,
      name: m.name,
      designation: m.designation,
      phone: m.phone,
      pin: m.pin || '',
      active: m.active,
      permissions: Array.isArray(m.permissions) ? [...m.permissions] : [],
    });
    setNotice(null);
    setMode('form');
  };

  const toggleFormPermission = (key: MemberPermissionKey) => {
    setEditor((prev) => {
      const exists = prev.permissions.includes(key);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((k) => k !== key)
          : [...prev.permissions, key],
      };
    });
  };

  const handleSaveMemberForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffSession || !isAdmin) return;

    const cleanId = editor.id.trim();
    const cleanName = editor.name.trim();
    const cleanPin = editor.pin.trim();

    if (!cleanId || !cleanName || !cleanPin) {
      setNotice({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে মেম্বারের নাম, লগইন আইডি এবং পাসওয়ার্ড পূরণ করুন।'
          : 'Please enter Member Name, Login ID, and Password.',
      });
      return;
    }

    setIsSaving(true);
    setNotice(null);
    try {
      if (editor.originalId) {
        const updated = await updateStaffMember(staffSession.token, editor.originalId, {
          newId: cleanId !== editor.originalId ? cleanId : undefined,
          name: cleanName,
          designation: editor.designation.trim() || 'মেম্বার / কর্মী (Member)',
          phone: editor.phone.trim() || '০১৭০০-০০০০০০',
          pin: cleanPin,
          active: editor.active,
          permissions: editor.permissions,
        });
        setMembers((prev) =>
          prev.map((item) => (item.id === editor.originalId ? updated : item))
        );
        setNotice({
          type: 'success',
          text: isBn
            ? `মেম্বার "${updated.name}" (${updated.id}) এর আইডি, পাসওয়ার্ড ও ${updated.permissions.length}টি অপশন সেভ করা হয়েছে।`
            : `Updated Member "${updated.name}" (${updated.id}).`,
        });
      } else {
        const created = await addStaffMember(staffSession.token, {
          id: cleanId,
          name: cleanName,
          designation: editor.designation.trim() || 'মেম্বার / কর্মী (Member)',
          phone: editor.phone.trim() || '০১৭০০-০০০০০০',
          pin: cleanPin,
          active: editor.active,
          permissions: editor.permissions,
        });
        setMembers((prev) => [...prev, created]);
        setNotice({
          type: 'success',
          text: isBn
            ? `নতুন মেম্বার "${created.name}" যুক্ত হয়েছে! লগইন আইডি: ${created.id} | পাসওয়ার্ড: ${created.pin}`
            : `Added Member "${created.name}" (${created.id}).`,
        });
      }
      setMode('list');
      onMembersUpdated?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save failed',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickTogglePermission = async (
    member: ChatReplyMember,
    permKey: MemberPermissionKey
  ) => {
    if (!staffSession || !isAdmin) return;
    const currentPerms = Array.isArray(member.permissions) ? member.permissions : [];
    const nextPerms = currentPerms.includes(permKey)
      ? currentPerms.filter((k) => k !== permKey)
      : [...currentPerms, permKey];

    try {
      const updated = await updateStaffMember(staffSession.token, member.id, {
        permissions: nextPerms,
      });
      setMembers((prev) => prev.map((m) => (m.id === member.id ? updated : m)));
      onMembersUpdated?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update permission',
      });
    }
  };

  const handleToggleActive = async (member: ChatReplyMember) => {
    if (!staffSession || !isAdmin) return;
    try {
      const updated = await updateStaffMember(staffSession.token, member.id, {
        active: !member.active,
      });
      setMembers((prev) => prev.map((m) => (m.id === member.id ? updated : m)));
      onMembersUpdated?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Status update failed',
      });
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!staffSession || !isAdmin) return;
    try {
      await deleteStaffMember(staffSession.token, memberId);
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      setConfirmDeleteId(null);
      setNotice({
        type: 'success',
        text: isBn ? 'মেম্বার অ্যাকাউন্ট মুছে ফেলা হয়েছে।' : 'Member deleted.',
      });
      onMembersUpdated?.();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed',
      });
    }
  };

  const handleUpdateAdminCreds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffSession || !isAdmin) return;
    if (!editAdminId.trim() && !editAdminPin.trim()) return;
    setIsSaving(true);
    setNotice(null);
    try {
      const res = await updateAdminCredentials(staffSession.token, {
        adminId: editAdminId.trim() || undefined,
        adminPin: editAdminPin.trim() || undefined,
      });
      setCurrentAdminId(res.adminId);
      setCurrentAdminPin(res.adminPin);
      setEditAdminPin('');
      setNotice({
        type: 'success',
        text: isBn
          ? `অ্যাডমিন লগইন তথ্য আপডেট হয়েছে (আইডি: ${res.adminId})।`
          : `Admin credentials updated (ID: ${res.adminId}).`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update Admin credentials',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-linear-to-r from-indigo-900 via-blue-900 to-slate-900 text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (mode === 'form' ? setMode('list') : onClose())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                {isBn
                  ? 'মেম্বার / কর্মী আইডি, পাসওয়ার্ড ও অপশন অনুমতি (টিক দিন)'
                  : 'Member IDs, Passwords & Option Permissions'}
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-200 truncate">
                {isBn
                  ? 'অ্যাডমিন যে অপশনগুলোতে টিক (✓) দেবেন, মেম্বার লগইন করে কেবল সেগুলোই দেখতে ও চালাতে পারবেন'
                  : 'Members can only view and use the exact options checked by the Admin'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div
            className={`px-5 py-2.5 border-b text-xs font-bold flex items-center justify-between gap-2 shrink-0 ${
              notice.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {notice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="p-1 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Body */}
        {!isAdmin ? (
          <div className="p-10 text-center text-sm font-bold text-rose-700 bg-rose-50">
            {isBn
              ? 'শুধুমাত্র অ্যাডমিন মেম্বার আইডি, পাসওয়ার্ড ও অনুমতি পরিবর্তন করতে পারবেন।'
              : 'Admin access required.'}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50 space-y-5">
            {mode === 'list' ? (
              <>
                {/* Top Action + Admin Credentials Bar */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3 shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                        <Users className="w-4 h-4 text-indigo-600" />
                        <span>
                          {isBn
                            ? `মোট কর্মী / মেম্বার আইডি: ${members.length} জন`
                            : `Total Member Accounts: ${members.length}`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {isBn
                          ? 'নতুন মেম্বার যোগ করে আইডি, পাসওয়ার্ড দিন এবং নিচের অপশনগুলোতে টিক (✓) দিন।'
                          : 'Add a Member ID + Password and tick allowed options.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenAdd}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>
                        {isBn
                          ? 'নতুন মেম্বার আইডি ও পারমিশন যোগ করুন'
                          : 'Add Member ID & Permissions'}
                      </span>
                    </button>
                  </div>

                  {/* Admin ID & Password Settings */}
                  <form
                    onSubmit={handleUpdateAdminCreds}
                    className="lg:col-span-7 bg-white rounded-2xl border border-blue-200 p-4 space-y-3 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900">
                        <KeyRound className="w-4 h-4 text-blue-600" />
                        <span>
                          {isBn ? 'অ্যাডমিন লগইন আইডি ও পাসওয়ার্ড সেটিংস' : 'Admin Credentials'}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono-numbers font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-lg">
                        ID: {currentAdminId} • Pass: {currentAdminPin || '••••'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={editAdminId}
                        onChange={(e) => setEditAdminId(e.target.value)}
                        placeholder={isBn ? 'অ্যাডমিন আইডি' : 'Admin ID'}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                      />
                      <input
                        type="text"
                        value={editAdminPin}
                        onChange={(e) => setEditAdminPin(e.target.value)}
                        placeholder={isBn ? 'নতুন পাসওয়ার্ড (ঐচ্ছিক)' : 'New Password (optional)'}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-numbers text-slate-900"
                      />
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-60"
                      >
                        {isBn ? 'অ্যাডমিন তথ্য সেভ' : 'Update Admin'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Members List with Inline Permission Checkboxes */}
                {loading ? (
                  <div className="py-12 text-center text-sm font-bold text-slate-500">
                    {isBn ? 'লোড হচ্ছে...' : 'Loading...'}
                  </div>
                ) : members.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-700">
                      {isBn ? 'এখনো কোনো মেম্বার অ্যাকাউন্ট তৈরি করা হয়নি।' : 'No member accounts yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {members.map((member) => {
                      const perms = Array.isArray(member.permissions) ? member.permissions : [];
                      const isPinShown = Boolean(showPinMap[member.id]);
                      return (
                        <div
                          key={member.id}
                          className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-2xs space-y-4 ${
                            member.active ? 'border-slate-200' : 'border-rose-200 bg-rose-50/30'
                          }`}
                        >
                          {/* Top Row: Member Info & Controls */}
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                  {member.name}
                                </h3>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    member.active
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {member.active
                                    ? isBn
                                      ? 'সক্রিয় (Active)'
                                      : 'Active'
                                    : isBn
                                      ? 'বন্ধ (Disabled)'
                                      : 'Disabled'}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold">
                                  {isBn
                                    ? `চালু অপশন: ${perms.length}/${MEMBER_PERMISSION_OPTIONS.length}`
                                    : `${perms.length}/${MEMBER_PERMISSION_OPTIONS.length} Enabled`}
                                </span>
                              </div>
                              <p className="text-xs font-semibold text-blue-700">
                                {member.designation} • {member.phone}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                                <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono-numbers font-bold text-slate-800">
                                  {isBn ? 'মেম্বার আইডি:' : 'ID:'}{' '}
                                  <span className="text-blue-700">{member.id}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-mono-numbers font-bold text-amber-900">
                                  <span>{isBn ? 'পাসওয়ার্ড:' : 'Pass:'}</span>
                                  <span>{isPinShown ? member.pin : '••••'}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setShowPinMap((p) => ({
                                        ...p,
                                        [member.id]: !p[member.id],
                                      }))
                                    }
                                    className="text-amber-700 hover:text-amber-950 cursor-pointer"
                                    aria-label="Toggle password visibility"
                                  >
                                    {isPinShown ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(member)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-800 hover:text-white border border-blue-200 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>{isBn ? 'আইডি/পাসওয়ার্ড ও ইডিট' : 'Edit'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => void handleToggleActive(member)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                {member.active
                                  ? isBn
                                    ? 'লগইন বন্ধ করুন'
                                    : 'Disable'
                                  : isBn
                                    ? 'লগইন চালু করুন'
                                    : 'Enable'}
                              </button>

                              {confirmDeleteId === member.id ? (
                                <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-xl">
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteMember(member.id)}
                                    className="px-2 py-0.5 bg-rose-600 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                                  >
                                    {isBn ? 'নিশ্চিত' : 'Yes'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-1.5 py-0.5 text-slate-600 text-[11px] font-bold cursor-pointer"
                                  >
                                    {isBn ? 'না' : 'No'}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(member.id)}
                                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                                  title={isBn ? 'ডিলিট' : 'Delete'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Direct Tick-Box Grid for Member Permissions */}
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-slate-700">
                                {isBn
                                  ? 'এই মেম্বার কিকি অপশন চালাতে পারবে (সরাসরি টিক দিন):'
                                  : 'Allowed Options (Click to Tick/Untick):'}
                              </span>
                              <div className="flex items-center gap-2 text-[11px] font-bold">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!staffSession) return;
                                    void updateStaffMember(staffSession.token, member.id, {
                                      permissions: [...ALL_MEMBER_PERMISSIONS],
                                    }).then((updated) => {
                                      setMembers((prev) =>
                                        prev.map((m) => (m.id === member.id ? updated : m))
                                      );
                                      onMembersUpdated?.();
                                    });
                                  }}
                                  className="text-emerald-700 hover:underline cursor-pointer"
                                >
                                  {isBn ? 'সব টিক দিন' : 'Select All'}
                                </button>
                                <span className="text-slate-300">|</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!staffSession) return;
                                    void updateStaffMember(staffSession.token, member.id, {
                                      permissions: [],
                                    }).then((updated) => {
                                      setMembers((prev) =>
                                        prev.map((m) => (m.id === member.id ? updated : m))
                                      );
                                      onMembersUpdated?.();
                                    });
                                  }}
                                  className="text-rose-700 hover:underline cursor-pointer"
                                >
                                  {isBn ? 'সব বাদ দিন' : 'Clear All'}
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                              {MEMBER_PERMISSION_OPTIONS.map((opt) => {
                                const isChecked = perms.includes(opt.key);
                                return (
                                  <button
                                    type="button"
                                    key={opt.key}
                                    onClick={() => void handleQuickTogglePermission(member, opt.key)}
                                    className={`flex items-start gap-2 px-2.5 py-2 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                                      isChecked
                                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                    }`}
                                  >
                                    {isChecked ? (
                                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    ) : (
                                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                    )}
                                    <span className="leading-snug">
                                      {isBn ? opt.labelBn : opt.labelEn}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              /* Add / Edit Member + Credentials + Permissions Checkboxes Form */
              <form
                onSubmit={handleSaveMemberForm}
                className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="text-base font-black text-slate-900">
                    {editor.originalId
                      ? isBn
                        ? 'মেম্বারের আইডি, পাসওয়ার্ড ও অনুমতি ইডিট করুন'
                        : 'Edit Member Credentials & Permissions'
                      : isBn
                        ? 'নতুন মেম্বার আইডি, পাসওয়ার্ড ও অনুমতি যোগ করুন'
                        : 'Add New Member Account & Permissions'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMode('list')}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {isBn ? 'তালিকায় ফিরে যান' : 'Back to List'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'মেম্বার লগইন আইডি (Member ID) *' : 'Member Login ID *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={editor.id}
                      onChange={(e) => setEditor((p) => ({ ...p, id: e.target.value }))}
                      placeholder={isBn ? 'যেমন: MEM-104 বা rahim01' : 'e.g. MEM-104'}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-mono-numbers font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'পাসওয়ার্ড / পিন (Password) *' : 'Password / PIN *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={editor.pin}
                      onChange={(e) => setEditor((p) => ({ ...p, pin: e.target.value }))}
                      placeholder={isBn ? 'যেমন: 4567 বা pass123' : 'Enter password'}
                      className="w-full px-3.5 py-2 bg-amber-50 border border-amber-300 rounded-xl text-xs sm:text-sm font-mono-numbers font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'মেম্বারের নাম *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={editor.name}
                      onChange={(e) => setEditor((p) => ({ ...p, name: e.target.value }))}
                      placeholder={isBn ? 'মেম্বার বা কর্মীর পুরো নাম' : 'Full name'}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'পদবি (Designation)' : 'Designation'}
                    </label>
                    <input
                      type="text"
                      value={editor.designation}
                      onChange={(e) => setEditor((p) => ({ ...p, designation: e.target.value }))}
                      placeholder={isBn ? 'যেমন: ম্যানেজার / ট্যুর গাইড' : 'Manager / Guide'}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'মোবাইল নাম্বার' : 'Mobile Number'}
                    </label>
                    <input
                      type="text"
                      value={editor.phone}
                      onChange={(e) => setEditor((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="০১৭০০-০০০০০০"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-mono-numbers text-slate-900"
                    />
                  </div>

                  <div className="flex items-end">
                    <label className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-bold text-slate-800">
                      <input
                        type="checkbox"
                        checked={editor.active}
                        onChange={(e) => setEditor((p) => ({ ...p, active: e.target.checked }))}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <span>
                        {isBn ? 'এই আইডি দিয়ে লগইন চালু থাকবে' : 'Account Active for Login'}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Permission Checkboxes */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">
                        {isBn
                          ? 'এই মেম্বার কিকি অপশন দেখতে ও চালাতে পারবে — টিক (✓) দিন:'
                          : 'Select Options This Member Can View & Operate:'}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {isBn
                          ? `নির্বাচিত অপশন: ${editor.permissions.length}টি`
                          : `Selected: ${editor.permissions.length}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditor((p) => ({
                            ...p,
                            permissions: [...ALL_MEMBER_PERMISSIONS],
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer"
                      >
                        {isBn ? 'সব টিক দিন' : 'Select All'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditor((p) => ({ ...p, permissions: [] }))}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold cursor-pointer"
                      >
                        {isBn ? 'সব বাদ দিন' : 'Clear All'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {MEMBER_PERMISSION_OPTIONS.map((opt) => {
                      const isChecked = editor.permissions.includes(opt.key);
                      return (
                        <button
                          type="button"
                          key={opt.key}
                          onClick={() => toggleFormPermission(opt.key)}
                          className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <span className="text-xs font-extrabold block leading-snug">
                              {isBn ? opt.labelBn : opt.labelEn}
                            </span>
                            <span className="text-[11px] text-slate-500 block mt-0.5 leading-snug">
                              {isBn ? opt.descBn : opt.descEn}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setMode('list')}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {isSaving
                        ? isBn
                          ? 'সংরক্ষণ হচ্ছে...'
                          : 'Saving...'
                        : isBn
                          ? 'মেম্বার ও অনুমতি সংরক্ষণ করুন'
                          : 'Save Member & Permissions'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => (mode === 'form' ? setMode('list') : onClose())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
