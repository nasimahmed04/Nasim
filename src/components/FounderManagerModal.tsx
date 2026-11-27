import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Award,
  Plus,
  Pencil,
  Trash2,
  PhoneCall,
  Briefcase,
  Search,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Save,
  UserCheck,
} from 'lucide-react';
import { FounderMember, Language } from '../types/travel';

interface FounderManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  founders: FounderMember[];
  onAddFounder: (member: FounderMember) => void;
  onUpdateFounder: (member: FounderMember) => void;
  onDeleteFounder: (id: string) => void;
  lang: Language;
}

interface FounderFormState {
  id: string;
  name: string;
  designation: string;
  phone: string;
  photo: string;
}

const PRESET_PHOTOS = [
  {
    labelBn: 'পুরুষ পোর্ট্রেট ১',
    labelEn: 'Portrait 1',
    url: '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
  },
  {
    labelBn: 'পুরুষ পোর্ট্রেট ২',
    labelEn: 'Portrait 2',
    url: '/assets/aistudio/Friendly_Bearded_Man_in_Burgundy_Shirt_8650e691.png',
  },
  {
    labelBn: 'নারী পোর্ট্রেট',
    labelEn: 'Portrait 3',
    url: '/assets/aistudio/Smiling_Woman_in_Lavender_Hijab_7f9836f2.png',
  },
  {
    labelBn: 'টোটো কম্পানি লোগো',
    labelEn: 'Company Logo',
    url: '/assets/aistudio/Logo_1f6b561d.jpg',
  },
];

const createEmptyFounderForm = (): FounderFormState => ({
  id: '',
  name: '',
  designation: '',
  phone: '',
  photo: '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
});

export const FounderManagerModal: React.FC<FounderManagerModalProps> = ({
  isOpen,
  onClose,
  founders,
  onAddFounder,
  onUpdateFounder,
  onDeleteFounder,
  lang,
}) => {
  const isBn = lang === 'bn';

  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState<FounderFormState>(createEmptyFounderForm);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode !== 'list') {
          setMode('list');
          setStatusMessage(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, mode, onClose]);

  if (!isOpen) return null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFounders = founders.filter((f) => {
    if (!normalizedQuery) return true;
    return (
      f.name.toLowerCase().includes(normalizedQuery) ||
      f.designation.toLowerCase().includes(normalizedQuery) ||
      f.phone.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleOpenAdd = () => {
    setForm(createEmptyFounderForm());
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setMode('add');
  };

  const handleOpenEdit = (member: FounderMember) => {
    setForm({
      id: member.id,
      name: member.name,
      designation: member.designation,
      phone: member.phone,
      photo: member.photo,
    });
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setMode('edit');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusMessage({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে একটি বৈধ ছবি ফাইল (JPG/PNG/WebP) নির্বাচন করুন।'
          : 'Please choose a valid image file.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photo: reader.result as string }));
        setStatusMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedDesig = form.designation.trim();
    const trimmedPhone = form.phone.trim();

    if (!trimmedName || !trimmedDesig || !trimmedPhone) {
      setStatusMessage({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে নাম, পদবি এবং মোবাইল নাম্বার অবশ্যই পূরণ করুন।'
          : 'Please fill in Name, Designation, and Phone Number.',
      });
      return;
    }

    const memberPayload: FounderMember = {
      id: mode === 'edit' && form.id ? form.id : `FND-${Date.now().toString().slice(-6)}`,
      name: trimmedName,
      designation: trimmedDesig,
      phone: trimmedPhone,
      photo: form.photo.trim() || '/assets/aistudio/Logo_1f6b561d.jpg',
    };

    if (mode === 'edit') {
      onUpdateFounder(memberPayload);
      setStatusMessage({
        type: 'success',
        text: isBn
          ? `"${memberPayload.name}" এর তথ্য সফলভাবে আপডেট করা হয়েছে।`
          : `Updated "${memberPayload.name}" successfully.`,
      });
    } else {
      onAddFounder(memberPayload);
      setStatusMessage({
        type: 'success',
        text: isBn
          ? `নতুন প্রতিষ্ঠাতা "${memberPayload.name}" যুক্ত করা হয়েছে।`
          : `Added "${memberPayload.name}" successfully.`,
      });
    }

    setMode('list');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-linear-to-r from-indigo-700 via-violet-700 to-blue-700 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (mode !== 'list') {
                  setMode('list');
                  setStatusMessage(null);
                } else {
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight truncate">
                {isBn
                  ? 'Founder / প্রতিষ্ঠাতা ম্যানেজমেন্ট ফোল্ডার'
                  : 'Founder / Leadership Folder'}
              </h2>
              <p className="text-[11px] sm:text-xs text-indigo-100 truncate">
                {isBn
                  ? 'ভ্রমণ সাইটের ছবি, নাম, পদবি ও নাম্বার এখান থেকে এড, ইডিট ও ডিলিট করুন'
                  : 'Add, edit or delete founder portraits, names, designations & numbers'}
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
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-3 ${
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
                className="p-1 hover:opacity-70 cursor-pointer"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {mode === 'list' ? (
            <>
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isBn
                        ? 'নাম, পদবি বা নাম্বার দিয়ে খুঁজুন...'
                        : 'Search by name, designation or phone...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isBn ? 'নতুন প্রতিষ্ঠাতা যোগ করুন' : 'Add New Founder'}</span>
                </button>
              </div>

              {/* Cards List */}
              {filteredFounders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredFounders.map((member) => (
                    <div
                      key={member.id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <img
                          src={member.photo || '/assets/aistudio/Logo_1f6b561d.jpg'}
                          alt={member.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              '/assets/aistudio/Logo_1f6b561d.jpg';
                          }}
                          className="w-20 h-24 rounded-xl object-cover object-top border border-slate-200 bg-slate-100 shrink-0"
                        />

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <span className="inline-block text-[10px] font-mono-numbers font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {member.id}
                          </span>
                          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug break-words">
                            {member.name}
                          </h3>
                          <p className="text-xs font-semibold text-blue-700 flex items-start gap-1 leading-snug">
                            <Briefcase className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            <span>{member.designation}</span>
                          </p>
                          <p className="text-xs font-mono-numbers font-bold text-slate-700 flex items-center gap-1">
                            <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{member.phone}</span>
                          </p>
                        </div>
                      </div>

                      {/* Edit & Delete Controls */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(member)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{isBn ? 'ইডিট' : 'Edit'}</span>
                        </button>

                        {confirmDeleteId === member.id ? (
                          <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteFounder(member.id);
                                setConfirmDeleteId(null);
                                setStatusMessage({
                                  type: 'success',
                                  text: isBn
                                    ? `"${member.name}" ডিলিট করা হয়েছে।`
                                    : `Deleted "${member.name}".`,
                                });
                              }}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-[11px] font-bold cursor-pointer"
                            >
                              {isBn ? 'নিশ্চিত ডিলিট' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-slate-600 hover:text-slate-900 text-[11px] font-bold cursor-pointer"
                            >
                              {isBn ? 'না' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(member.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isBn ? 'ডিলিট' : 'Delete'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                  <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">
                    {isBn ? 'কোনো প্রতিষ্ঠাতা পাওয়া যায়নি।' : 'No founders found.'}
                  </p>
                </div>
              )}
            </>
          ) : (
            /* Add / Edit Form */
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-2xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <button
                  type="button"
                  onClick={() => {
                    setMode('list');
                    setStatusMessage(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isBn ? 'তালিকায় ফিরে যান' : 'Back to list'}</span>
                </button>
                <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                  {mode === 'edit'
                    ? isBn
                      ? 'প্রতিষ্ঠাতার তথ্য ইডিট'
                      : 'Edit Founder'
                    : isBn
                      ? 'নতুন প্রতিষ্ঠাতা যোগ'
                      : 'Add New Founder'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                {/* Left: Photo Preview & Upload */}
                <div className="md:col-span-5 space-y-3">
                  <label className="block text-xs font-bold text-slate-700">
                    {isBn ? 'ছবি প্রিভিউ ও আপলোড' : 'Photo Preview & Upload'}
                  </label>
                  <div className="aspect-[4/4.2] max-w-[220px] mx-auto rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-100 shadow-xs">
                    <img
                      src={form.photo || '/assets/aistudio/Logo_1f6b561d.jpg'}
                      alt="Preview"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          '/assets/aistudio/Logo_1f6b561d.jpg';
                      }}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <label className="relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      aria-label={isBn ? 'ডিভাইস থেকে ছবি আপলোড' : 'Upload Photo from Device'}
                    />
                    <Upload className="w-4 h-4" />
                    <span>{isBn ? 'ডিভাইস থেকে ছবি আপলোড' : 'Upload Photo from Device'}</span>
                  </label>

                  <div>
                    <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                      {isBn ? 'দ্রুত ছবি বাছাই করুন:' : 'Quick presets:'}
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {PRESET_PHOTOS.map((preset) => (
                        <button
                          type="button"
                          key={preset.url}
                          onClick={() => setForm((prev) => ({ ...prev, photo: preset.url }))}
                          title={isBn ? preset.labelBn : preset.labelEn}
                          className={`rounded-lg overflow-hidden border-2 aspect-square cursor-pointer transition-all ${
                            form.photo === preset.url
                              ? 'border-indigo-600 ring-2 ring-indigo-300'
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={isBn ? preset.labelBn : preset.labelEn}
                            className="w-full h-full object-cover object-top"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Form Fields */}
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'নাম (Name) *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder={isBn ? 'উদাঃ মোঃ আরিফুল ইসলাম' : 'e.g. Md. Ariful Islam'}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'পদবি (Designation) *' : 'Designation *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.designation}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, designation: e.target.value }))
                      }
                      placeholder={
                        isBn
                          ? 'উদাঃ প্রতিষ্ঠাতা ও চেয়ারম্যান'
                          : 'e.g. Founder & Chairman'
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'মোবাইল নাম্বার (Number) *' : 'Phone Number *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.phone}
                      onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder={isBn ? 'উদাঃ ০১৭১০-১১২২৩৩' : 'e.g. +880 1710-112233'}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-numbers font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isBn ? 'ছবির লিংক (ঐচ্ছিক)' : 'Photo URL (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={form.photo.startsWith('data:') ? '' : form.photo}
                      onChange={(e) => setForm((prev) => ({ ...prev, photo: e.target.value }))}
                      placeholder="/assets/aistudio/... or https://..."
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-numbers text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('list');
                        setStatusMessage(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isBn ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {mode === 'edit'
                          ? isBn
                            ? 'পরিবর্তন সেভ করুন'
                            : 'Save Changes'
                          : isBn
                            ? 'প্রতিষ্ঠাতা সংরক্ষণ করুন'
                            : 'Save Founder'}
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
              onClick={() => {
                setMode('list');
                setStatusMessage(null);
              }}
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
