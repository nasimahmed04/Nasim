import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Phone,
  MapPin,
  CreditCard,
  UserCheck,
  Search,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Save,
  ShieldCheck,
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  ChatReplyMember,
  DirectoryMember,
  Language,
  MemberPermissionKey,
} from '../types/travel';
import {
  addStaffMember,
  fetchStaffMembers,
  updateStaffMember,
} from '../utils/chatApi';
import {
  ALL_MEMBER_PERMISSIONS,
  MEMBER_PERMISSION_OPTIONS,
} from '../utils/memberPermissions';

interface MemberDirectoryModalProps {
  isOpen: boolean;
  initialMode?: 'list' | 'add';
  onClose: () => void;
  members: DirectoryMember[];
  onAddMember: (payload: Omit<DirectoryMember, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateMember: (
    id: string,
    payload: Partial<Omit<DirectoryMember, 'id' | 'createdAt'>>
  ) => Promise<void>;
  onDeleteMember: (id: string) => Promise<void>;
  lang: Language;
  isAdmin?: boolean;
  staffToken?: string;
}

interface MemberFormState {
  id: string;
  name: string;
  phone: string;
  nidOrBirthCert: string;
  address: string;
  recommenderName: string;
  photo: string;
  staffMemberId?: string;
  enableLogin: boolean;
  loginId: string;
  loginPassword: string;
  designation: string;
  permissions: MemberPermissionKey[];
}

const PRESET_PORTRAITS = [
  {
    labelBn: 'পাসপোর্ট (ছেলে)',
    url: '/assets/aistudio/360_F_959217710_7tXOGV30gaUOjgGuMvnFzAwZhOOXbgvd_e935ccfc.jpg',
  },
  {
    labelBn: 'পাসপোর্ট (মেয়ে)',
    url: '/assets/aistudio/images_393344c1.jpg',
  },
  {
    labelBn: 'পোর্ট্রেট ৩',
    url: '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
  },
  {
    labelBn: 'পোর্ট্রেট ৪',
    url: '/assets/aistudio/Smiling_Woman_in_Lavender_Hijab_7f9836f2.png',
  },
];

const createEmptyForm = (): MemberFormState => ({
  id: '',
  name: '',
  phone: '',
  nidOrBirthCert: '',
  address: '',
  recommenderName: '',
  photo: '/assets/aistudio/360_F_959217710_7tXOGV30gaUOjgGuMvnFzAwZhOOXbgvd_e935ccfc.jpg',
  staffMemberId: undefined,
  enableLogin: true,
  loginId: `MEM-${Date.now().toString().slice(-4)}`,
  loginPassword: '',
  designation: 'মেম্বার / কর্মী (Member)',
  permissions: ['booking_invoice', 'passenger_manifest'],
});

const compressImageToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ছবি পড়া যায়নি।'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('অবৈধ ছবি ফাইল।'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });

export const MemberDirectoryModal: React.FC<MemberDirectoryModalProps> = ({
  isOpen,
  initialMode = 'list',
  onClose,
  members,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  lang,
  isAdmin = true,
  staffToken,
}) => {
  const isBn = lang === 'bn';
  const [mode, setMode] = useState<'list' | 'add' | 'edit'>(
    isAdmin ? initialMode : 'list'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState<MemberFormState>(createEmptyForm);
  const [staffAccounts, setStaffAccounts] = useState<ChatReplyMember[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(isAdmin ? initialMode : 'list');
    if (isAdmin && initialMode === 'add') {
      setForm(createEmptyForm());
    }
    setStatusMessage(null);
    setConfirmDeleteId(null);

    if (isAdmin && staffToken) {
      fetchStaffMembers(staffToken)
        .then((res) => setStaffAccounts(res.members))
        .catch(() => {
          // ignore
        });
    }
  }, [isOpen, initialMode, isAdmin, staffToken]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode !== 'list') setMode('list');
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, mode, onClose]);

  if (!isOpen) return null;

  const q = searchQuery.trim().toLowerCase();
  const filteredMembers = members.filter((m) => {
    if (!q) return true;
    if (!isAdmin) {
      return m.name.toLowerCase().includes(q);
    }
    return (
      m.name.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.nidOrBirthCert.toLowerCase().includes(q) ||
      m.address.toLowerCase().includes(q) ||
      m.recommenderName.toLowerCase().includes(q)
    );
  });

  const handleOpenAdd = () => {
    if (!isAdmin) return;
    setForm(createEmptyForm());
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setMode('add');
  };

  const handleOpenEdit = (member: DirectoryMember) => {
    if (!isAdmin) return;
    const linkedStaff = staffAccounts.find(
      (s) =>
        (member.staffMemberId && s.id === member.staffMemberId) ||
        s.name.trim() === member.name.trim()
    );
    setForm({
      id: member.id,
      name: member.name,
      phone: member.phone,
      nidOrBirthCert: member.nidOrBirthCert,
      address: member.address,
      recommenderName: member.recommenderName,
      photo: member.photo,
      staffMemberId: linkedStaff?.id || member.staffMemberId,
      enableLogin: Boolean(linkedStaff),
      loginId: linkedStaff?.id || `MEM-${Date.now().toString().slice(-4)}`,
      loginPassword: linkedStaff?.pin || '',
      designation: linkedStaff?.designation || 'মেম্বার / কর্মী (Member)',
      permissions: linkedStaff?.permissions || ['booking_invoice', 'passenger_manifest'],
    });
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setMode('edit');
  };

  const togglePermission = (key: MemberPermissionKey) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((k) => k !== key)
        : [...prev.permissions, key],
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatusMessage({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে বৈধ ছবি ফাইল (JPG/PNG/WebP) নির্বাচন করুন।'
          : 'Please upload a valid image file.',
      });
      return;
    }

    try {
      const dataUrl = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, photo: dataUrl }));
      setStatusMessage(null);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanPhone = form.phone.trim();

    if (!cleanName || !cleanPhone) {
      setStatusMessage({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে কমপক্ষে মেম্বারের নাম এবং মোবাইল নাম্বার লিখুন।'
          : 'Please enter at least Member Name and Mobile Number.',
      });
      return;
    }

    if (isAdmin && form.enableLogin && staffToken) {
      if (!form.loginId.trim() || !form.loginPassword.trim()) {
        setStatusMessage({
          type: 'error',
          text: isBn
            ? 'লগইন চালু রাখতে মেম্বার আইডি এবং পাসওয়ার্ড উভয়ই লিখুন।'
            : 'Please enter both Member ID and Password for login access.',
        });
        return;
      }
    }

    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      let linkedStaffId = form.staffMemberId;
      if (isAdmin && form.enableLogin && staffToken) {
        const cleanLoginId = form.loginId.trim();
        const cleanPass = form.loginPassword.trim();
        const existingLinked = staffAccounts.find((s) => s.id === form.staffMemberId);
        if (existingLinked) {
          const updatedStaff = await updateStaffMember(staffToken, existingLinked.id, {
            newId: cleanLoginId !== existingLinked.id ? cleanLoginId : undefined,
            name: cleanName,
            designation: form.designation.trim() || 'মেম্বার / কর্মী (Member)',
            phone: cleanPhone,
            pin: cleanPass,
            active: true,
            permissions: form.permissions,
          });
          linkedStaffId = updatedStaff.id;
          setStaffAccounts((prev) =>
            prev.map((s) => (s.id === existingLinked.id ? updatedStaff : s))
          );
        } else {
          const createdStaff = await addStaffMember(staffToken, {
            id: cleanLoginId,
            name: cleanName,
            designation: form.designation.trim() || 'মেম্বার / কর্মী (Member)',
            phone: cleanPhone,
            pin: cleanPass,
            active: true,
            permissions: form.permissions,
          });
          linkedStaffId = createdStaff.id;
          setStaffAccounts((prev) => [...prev, createdStaff]);
        }
      }

      const payload = {
        name: cleanName,
        phone: cleanPhone,
        nidOrBirthCert: form.nidOrBirthCert.trim() || 'উল্লেখ নেই',
        address: form.address.trim() || 'উল্লেখ নেই',
        recommenderName: form.recommenderName.trim() || 'উল্লেখ নেই',
        photo: form.photo.trim() || '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
        staffMemberId: linkedStaffId,
      };

      if (mode === 'edit' && form.id) {
        await onUpdateMember(form.id, payload);
        setStatusMessage({
          type: 'success',
          text: isBn
            ? `"${payload.name}" এর তথ্য${linkedStaffId ? ` (আইডি: ${linkedStaffId})` : ''} সফলভাবে আপডেট করা হয়েছে।`
            : `Updated "${payload.name}" successfully.`,
        });
      } else {
        await onAddMember(payload);
        setStatusMessage({
          type: 'success',
          text: isBn
            ? `নতুন মেম্বার "${payload.name}" যুক্ত হয়েছে${
                linkedStaffId
                  ? ` — লগইন আইডি: ${linkedStaffId} | পাসওয়ার্ড: ${form.loginPassword.trim()} (${form.permissions.length}টি অপশন সক্রিয়)`
                  : '।'
              }`
            : `Added "${payload.name}" to Member Folder.`,
        });
      }
      setMode('list');
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Operation failed',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsSubmitting(true);
    try {
      await onDeleteMember(id);
      setConfirmDeleteId(null);
      setStatusMessage({
        type: 'success',
        text: isBn ? 'সদস্য তালিকা থেকে ডিলিট করা হয়েছে।' : 'Member deleted.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-linear-to-r from-emerald-700 via-teal-700 to-slate-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (mode !== 'list' ? setMode('list') : onClose())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight truncate">
                {isBn
                  ? `হোস্ট (Host)/মেম্বার (Member) (${members.length})`
                  : `Host / Member Folder (${members.length})`}
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-100 truncate">
                {isAdmin
                  ? isBn
                    ? 'সব তথ্য (পাসপোর্ট ছবি, নাম, মোবাইল, এনআইডি, ঠিকানা) দেখুন, যোগ, ইডিট ও ডিলিট করুন'
                    : 'View all details and add, edit or delete hosts and members'
                  : isBn
                    ? 'টোটো কোম্পানি ট্যুর অ্যান্ড ট্রাভেলসের তালিকাভুক্ত হোস্ট ও মেম্বার (পাসপোর্ট ছবি ও নাম)'
                    : 'Registered hosts & members of Toto Company Tour & Travels'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close modal'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50">
          {statusMessage && (
            <div
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="cursor-pointer"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {mode === 'list' ? (
            <>
              {/* Search & Add Top Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isAdmin
                        ? isBn
                          ? 'নাম, মোবাইল, এনআইডি/জন্মনিবন্ধন বা ঠিকানা খুঁজুন...'
                          : 'Search name, phone, NID, address...'
                        : isBn
                          ? 'হোস্ট বা মেম্বারের নাম খুঁজুন...'
                          : 'Search host or member name...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleOpenAdd}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isBn ? 'এড মেম্বার (+ নতুন যোগ)' : 'Add Member'}</span>
                  </button>
                )}
              </div>

              {/* Members Cards Grid */}
              {filteredMembers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">
                    {isBn ? 'কোনো হোস্ট বা মেম্বার পাওয়া যায়নি।' : 'No hosts or members found.'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isAdmin
                      ? isBn
                        ? 'উপরের "এড মেম্বার" বাটনে ক্লিক করে নতুন হোস্ট/মেম্বার যোগ করুন।'
                        : 'Click "Add Member" above to add a host or member.'
                      : isBn
                        ? 'অ্যাডমিন প্যানেল থেকে হোস্ট বা মেম্বার যুক্ত করলে এখানে দেখাবে।'
                        : 'Hosts and members added from Admin Panel will appear here.'}
                  </p>
                </div>
              ) : !isAdmin ? (
                /* Traveler Public View: Passport-size Photo & Name Only */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredMembers.map((m, idx) => (
                    <div
                      key={m.id}
                      className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs hover:shadow-md transition-all flex items-center gap-3.5"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={m.photo}
                          alt={m.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-20 rounded-xl object-cover object-top border-2 border-emerald-200 bg-white shadow-2xs"
                        />
                        <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-mono-numbers font-black shadow-2xs">
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-2">
                          {m.name}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMembers.map((m, idx) => (
                    <div
                      key={m.id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:shadow-md transition-all flex gap-3.5 items-start"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={m.photo}
                          alt={m.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-20 rounded-xl object-cover object-top border-2 border-emerald-200 bg-white shadow-2xs"
                        />
                        <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-mono-numbers font-bold">
                          #{idx + 1}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight truncate">
                            {m.name}
                          </h3>
                        </div>

                        <div className="space-y-1 text-xs text-slate-700">
                          <a
                            href={`tel:${m.phone
                              .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
                              .replace(/[^\d+]/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-mono-numbers font-bold text-emerald-700 hover:underline"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            <span>{m.phone}</span>
                          </a>
                          <div className="flex items-center gap-1.5 font-mono-numbers text-slate-700">
                            <CreditCard className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span className="truncate">
                              {isBn ? 'এনআইডি/জন্মনিবন্ধন:' : 'NID/Birth:'} {m.nidOrBirthCert}
                            </span>
                          </div>
                          <div className="flex items-start gap-1.5 text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{m.address}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-indigo-700 font-semibold">
                            <UserCheck className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {isBn ? 'রিকোয়েস্টকারী:' : 'Coordinator:'} {m.recommenderName}
                            </span>
                          </div>
                        </div>

                        {/* Edit & Delete Buttons (Admin Only) */}
                        <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(m)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{isBn ? 'ইডিট ও পারমিশন' : 'Edit'}</span>
                          </button>

                          {confirmDeleteId === m.id ? (
                            <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg">
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => void handleDelete(m.id)}
                                className="px-2 py-0.5 bg-rose-600 text-white rounded text-[11px] font-bold cursor-pointer"
                              >
                                {isBn ? 'নিশ্চিত ডিলিট' : 'Confirm'}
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
                              onClick={() => setConfirmDeleteId(m.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isBn ? 'ডিলিট' : 'Delete'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* ADD OR EDIT FORM */
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-emerald-600" />
                  <span>
                    {mode === 'edit'
                      ? isBn
                        ? 'মেম্বারের তথ্য ইডিট করুন'
                        : 'Edit Member Details'
                      : isBn
                        ? 'নতুন মেম্বার যোগ করুন (এড মেম্বার)'
                        : 'Add New Member'}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'তালিকায় ফিরুন' : 'Back to List'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Photo Upload & Presets */}
                <div className="md:col-span-4 space-y-3">
                  <label className="block text-xs font-bold text-slate-700">
                    {isBn ? 'মেম্বারের ছবি' : 'Member Photo'}
                  </label>
                  <div className="flex flex-col items-center p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <img
                      src={form.photo}
                      alt="Member Preview"
                      className="w-28 h-28 rounded-2xl object-cover border-2 border-emerald-500/30 shadow-sm bg-white"
                    />
                    <label className="relative overflow-hidden w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePhotoUpload(e)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        aria-label={isBn ? 'ছবি আপলোড করুন' : 'Upload Photo'}
                      />
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isBn ? 'ছবি আপলোড করুন' : 'Upload Photo'}</span>
                    </label>

                    <div className="w-full pt-1">
                      <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                        {isBn ? 'অথবা দ্রুত ছবি বাছুন:' : 'Or choose preset:'}
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {PRESET_PORTRAITS.map((preset) => (
                          <button
                            type="button"
                            key={preset.url}
                            onClick={() => setForm((p) => ({ ...p, photo: preset.url }))}
                            className={`rounded-xl overflow-hidden border-2 cursor-pointer ${
                              form.photo === preset.url
                                ? 'border-emerald-600 ring-2 ring-emerald-200'
                                : 'border-slate-200'
                            }`}
                            title={preset.labelBn}
                          >
                            <img
                              src={preset.url}
                              alt={preset.labelBn}
                              className="w-full h-11 object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Information Fields */}
                <div className="md:col-span-8 space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {isBn ? 'মেম্বারের নাম *' : 'Full Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="যেমন: মোঃ কামরুল হাসান"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {isBn ? 'মোবাইল নাম্বার *' : 'Mobile Number *'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="যেমন: ০১৭০০-০০০০০০"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {isBn ? 'এনআইডি / জন্মনিবন্ধন নাম্বার' : 'NID / Birth Certificate No'}
                      </label>
                      <input
                        type="text"
                        value={form.nidOrBirthCert}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, nidOrBirthCert: e.target.value }))
                        }
                        placeholder="যেমন: ১৯৯৫১২৩৪৫৬৭৮৯০১১"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {isBn ? 'রিকোয়েস্টকারীর নাম' : 'Requester / Recommender Name'}
                      </label>
                      <input
                        type="text"
                        value={form.recommenderName}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, recommenderName: e.target.value }))
                        }
                        placeholder="যার মাধ্যমে যুক্ত হয়েছেন তার নাম"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {isBn ? 'পূর্ণ ঠিকানা' : 'Full Address'}
                    </label>
                    <textarea
                      rows={2}
                      value={form.address}
                      onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                      placeholder="বাড়ি/গ্রাম, রোড/ইউনিয়ন, থানা, জেলা"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>

                  {/* Member Login ID, Password & Permission Checkboxes */}
                  {isAdmin && staffToken && (
                    <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 space-y-3">
                      <label className="flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm font-extrabold text-indigo-950">
                        <input
                          type="checkbox"
                          checked={form.enableLogin}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, enableLogin: e.target.checked }))
                          }
                          className="w-4 h-4 accent-indigo-600"
                        />
                        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>
                          {isBn
                            ? 'এই মেম্বারকে কর্মী লগইন আইডি, পাসওয়ার্ড ও অপশন পারমিশন দিন'
                            : 'Assign Member Login ID, Password & Option Permissions'}
                        </span>
                      </label>

                      {form.enableLogin && (
                        <div className="space-y-3 pt-1">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {isBn ? 'মেম্বার আইডি (ID) *' : 'Member ID *'}
                              </label>
                              <input
                                type="text"
                                required={form.enableLogin}
                                value={form.loginId}
                                onChange={(e) =>
                                  setForm((p) => ({ ...p, loginId: e.target.value }))
                                }
                                placeholder="যেমন: MEM-104"
                                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-mono-numbers font-bold text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {isBn ? 'পাসওয়ার্ড *' : 'Password *'}
                              </label>
                              <input
                                type="text"
                                required={form.enableLogin}
                                value={form.loginPassword}
                                onChange={(e) =>
                                  setForm((p) => ({ ...p, loginPassword: e.target.value }))
                                }
                                placeholder="পাসওয়ার্ড দিন"
                                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-mono-numbers font-bold text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {isBn ? 'পদবি' : 'Designation'}
                              </label>
                              <input
                                type="text"
                                value={form.designation}
                                onChange={(e) =>
                                  setForm((p) => ({ ...p, designation: e.target.value }))
                                }
                                placeholder="ম্যানেজার / কর্মী"
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold text-indigo-950">
                                {isBn
                                  ? `কিকি অপশন চালাতে পারবে — টিক দিন (${form.permissions.length}টি নির্বাচিত):`
                                  : `Allowed Options (${form.permissions.length} selected):`}
                              </span>
                              <div className="flex items-center gap-2 text-[11px] font-bold">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setForm((p) => ({
                                      ...p,
                                      permissions: [...ALL_MEMBER_PERMISSIONS],
                                    }))
                                  }
                                  className="text-emerald-700 hover:underline cursor-pointer"
                                >
                                  {isBn ? 'সব টিক দিন' : 'Select All'}
                                </button>
                                <span className="text-slate-300">|</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setForm((p) => ({ ...p, permissions: [] }))
                                  }
                                  className="text-rose-700 hover:underline cursor-pointer"
                                >
                                  {isBn ? 'সব বাদ দিন' : 'Clear All'}
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                              {MEMBER_PERMISSION_OPTIONS.map((opt) => {
                                const checked = form.permissions.includes(opt.key);
                                return (
                                  <button
                                    type="button"
                                    key={opt.key}
                                    onClick={() => togglePermission(opt.key)}
                                    className={`flex items-start gap-2 px-2.5 py-2 rounded-xl border text-left text-[11px] transition-colors cursor-pointer ${
                                      checked
                                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    {checked ? (
                                      <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    ) : (
                                      <Square className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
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
                      )}
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMode('list')}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      {isBn ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {isSubmitting
                          ? isBn
                            ? 'সেভ হচ্ছে...'
                            : 'Saving...'
                          : mode === 'edit'
                            ? isBn
                              ? 'আপডেট সেভ করুন'
                              : 'Update Member'
                            : isBn
                              ? 'মেম্বার সেভ করুন'
                              : 'Save Member'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          {mode !== 'list' ? (
            <button
              type="button"
              onClick={() => setMode('list')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'তালিকায় ব্যাক' : 'Back to List'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
          )}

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
