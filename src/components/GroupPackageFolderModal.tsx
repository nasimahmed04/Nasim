import React, { useState, useEffect } from 'react';
import {
  X,
  GraduationCap,
  Factory,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Clock,
  Users,
  Utensils,
  CheckCircle2,
  Save,
  ArrowLeft,
  Bus,
} from 'lucide-react';
import {
  Language,
  TourPackage,
  GroupFolderType,
  GroupPackageItem,
} from '../types/travel';
import { generateDefaultSeats } from '../data/travelData';
import { DEFAULT_GROUP_PACKAGES } from '../utils/travelContentStore';
import coxsBazarImg from '../assets/images/tour_coxs_bazar_1794755953676.jpg';
import sajekValleyImg from '../assets/images/tour_sajek_valley_1794755954131.jpg';
import sundarbansImg from '../assets/images/tour_sundarbans_1794755955336.jpg';
import sylhetJaflongImg from '../assets/images/tour_sylhet_jaflong_1794755955540.jpg';

export type { GroupFolderType, GroupPackageItem };

interface GroupPackageFolderModalProps {
  isOpen: boolean;
  folderType: GroupFolderType;
  onClose: () => void;
  onSelectForBooking: (pkg: TourPackage) => void;
  lang: Language;
  items?: GroupPackageItem[];
  onAddItem?: (item: GroupPackageItem) => void;
  onUpdateItem?: (item: GroupPackageItem) => void;
  onDeleteItem?: (id: string) => void;
  canEdit?: boolean;
  sourceView?: 'traveler' | 'admin';
  onSwitchFolder?: (folder: GroupFolderType) => void;
}

export const GroupPackageFolderModal: React.FC<GroupPackageFolderModalProps> = ({
  isOpen,
  folderType,
  onClose,
  onSelectForBooking,
  lang,
  items: controlledItems,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  canEdit,
  sourceView = 'traveler',
  onSwitchFolder,
}) => {
  const isBn = lang === 'bn';
  const canManage = canEdit ?? sourceView === 'admin';
  const [localItems, setLocalItems] = useState<GroupPackageItem[]>(DEFAULT_GROUP_PACKAGES);
  const items = controlledItems ?? localItems;

  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState({
    id: '',
    title: '',
    destination: '',
    duration: '২ রাত / ৩ দিন',
    minGroupSize: '৪০-৪৫ জন',
    pricePerPerson: '500',
    departureDate: 'আলোচনা সাপেক্ষে / ছুটির দিন',
    meals: '৩ বেলা মানসম্মত খাবার ও নাস্তা',
    facilities: 'রিজার্ভ বাস, হোটেল/রিসোর্ট ও অভিজ্ঞ গাইড',
    image: coxsBazarImg,
  });

  useEffect(() => {
    if (!isOpen) return;
    setMode('list');
    setNotice(null);
    setConfirmDeleteId(null);
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMode((prev) => {
          if (prev !== 'list') return 'list';
          onClose();
          return prev;
        });
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, folderType, onClose]);

  if (!isOpen) return null;

  const isSchool = folderType === 'school_college';
  const folderItems = items.filter((item) => item.folderType === folderType);

  const handleOpenAdd = () => {
    if (!canManage) return;
    setForm({
      id: '',
      title: '',
      destination: '',
      duration: '২ রাত / ৩ দিন',
      minGroupSize: isSchool ? '৪০-৪৫ জন শিক্ষার্থী ও শিক্ষক' : '৪০-৪৫ জন গার্মেন্টস কর্মী',
      pricePerPerson: '500',
      departureDate: isSchool ? 'শিক্ষাপ্রতিষ্ঠানের নির্ধারিত তারিখ' : 'সাপ্তাহিক বা সরকারি ছুটির দিন',
      meals: '৩ বেলা মানসম্মত খাবার ও নাস্তা',
      facilities: 'রিজার্ভ বাস, আবাসন ও অভিজ্ঞ ট্যুর গাইড',
      image: coxsBazarImg,
    });
    setNotice(null);
    setMode('add');
  };

  const handleOpenEdit = (item: GroupPackageItem) => {
    if (!canManage) return;
    setForm({
      id: item.id,
      title: item.title,
      destination: item.destination,
      duration: item.duration,
      minGroupSize: item.minGroupSize,
      pricePerPerson: String(item.pricePerPerson),
      departureDate: item.departureDate,
      meals: item.meals,
      facilities: item.facilities,
      image: item.image,
    });
    setNotice(null);
    setMode('edit');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !form.title.trim() || !form.destination.trim()) return;
    const price = Math.max(0, Number(form.pricePerPerson) || 500);

    if (mode === 'edit' && form.id) {
      const existing = items.find((p) => p.id === form.id);
      const updated: GroupPackageItem = {
        id: form.id,
        folderType: existing?.folderType ?? folderType,
        title: form.title.trim(),
        destination: form.destination.trim(),
        duration: form.duration.trim() || '২ রাত / ৩ দিন',
        minGroupSize: form.minGroupSize.trim() || '৪০-৪৫ জন',
        pricePerPerson: price,
        departureDate: form.departureDate.trim() || 'আলোচনা সাপেক্ষে',
        meals: form.meals.trim() || '৩ বেলা খাবার',
        facilities: form.facilities.trim() || 'রিজার্ভ বাস ও গাইড',
        image: form.image,
        addedFrom: existing?.addedFrom ?? sourceView,
      };
      if (onUpdateItem) {
        onUpdateItem(updated);
      } else {
        setLocalItems((prev) => prev.map((p) => (p.id === form.id ? updated : p)));
      }
      setNotice(isBn ? 'প্যাকেজ সফলভাবে আপডেট করা হয়েছে।' : 'Package updated.');
    } else {
      const created: GroupPackageItem = {
        id: `${isSchool ? 'SCH' : 'GRM'}-${Date.now().toString().slice(-5)}`,
        folderType,
        title: form.title.trim(),
        destination: form.destination.trim(),
        duration: form.duration.trim() || '২ রাত / ৩ দিন',
        minGroupSize: form.minGroupSize.trim() || '৪০-৪৫ জন',
        pricePerPerson: price,
        departureDate: form.departureDate.trim() || 'আলোচনা সাপেক্ষে',
        meals: form.meals.trim() || '৩ বেলা খাবার',
        facilities: form.facilities.trim() || 'রিজার্ভ বাস ও গাইড',
        image: form.image,
        addedFrom: sourceView,
      };
      if (onAddItem) {
        onAddItem(created);
      } else {
        setLocalItems((prev) => [created, ...prev]);
      }
      setNotice(isBn ? 'নতুন প্যাকেজ ফোল্ডারে যুক্ত হয়েছে ও ভ্রমণ ফোল্ডারে সিঙ্ক হয়েছে।' : 'New package added.');
    }
    setMode('list');
  };

  const handleDelete = (id: string) => {
    if (!canManage) return;
    if (onDeleteItem) {
      onDeleteItem(id);
    } else {
      setLocalItems((prev) => prev.filter((p) => p.id !== id));
    }
    setConfirmDeleteId(null);
    setNotice(isBn ? 'প্যাকেজ ডিলিট করা হয়েছে।' : 'Package deleted.');
  };

  const handleBookPackage = (item: GroupPackageItem) => {
    const mapped: TourPackage = {
      id: item.id,
      title: item.title,
      englishTitle: item.title,
      destination: item.destination,
      englishDestination: item.destination,
      duration: item.duration,
      departureDate: item.departureDate,
      returnDate: 'ট্রিপ শেষে ফেরত',
      departureTime: 'রাত ১০:০০ মি.',
      busNumber: 'ঢাকা-মেট্রো-রিজার্ভ',
      fromLocation: isSchool ? 'শিক্ষাপ্রতিষ্ঠান প্রাঙ্গণ, ঢাকা' : 'ফ্যাক্টরি গেট / ঢাকা',
      toLocation: item.destination,
      image: item.image,
      badge: isSchool ? 'স্কুল-কলেজ প্যাকেজ' : 'গার্মেন্টস স্পেশাল',
      basePriceSingle: item.pricePerPerson,
      basePriceFriends: item.pricePerPerson,
      basePriceCouple: item.pricePerPerson * 2,
      basePriceFamily: item.pricePerPerson * 4,
      mealPlan: {
        frequency: item.meals,
        breakfast: 'সকালের নাস্তা ও চা',
        lunch: 'দুপুরের ভাত, মাছ/মাংস ও সবজি',
        dinner: 'রাতের স্পেশাল খাবার',
      },
      hotelDetails: {
        name: 'গ্রুপ রিসোর্ট ও হোটেল ব্যবস্থা',
        category: 'গ্রুপ প্যাকেজ',
        roomType: 'শেয়ার্ড ও ফ্যামিলি রুম',
        location: item.destination,
        facilities: [item.facilities],
      },
      seats: generateDefaultSeats([]),
      guide: {
        name: 'টোটো কম্পানি গ্রুপ লিডার',
        phone: '০১৭০০-০০০০০০',
        experience: 'অভিজ্ঞ গ্রুপ কো-অর্ডিনেটর',
        rating: 4.9,
        bio: 'স্কুল, কলেজ ও গার্মেন্টস গ্রুপ ট্যুর পরিচালনায় অভিজ্ঞ।',
      },
      rating: 4.9,
      reviewsCount: 25,
      reviews: [],
      itinerary: [],
      highlights: [item.minGroupSize, item.meals, item.facilities],
    };

    onClose();
    onSelectForBooking(mapped);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0 ${
            isSchool
              ? 'bg-linear-to-r from-indigo-700 via-blue-700 to-slate-900'
              : 'bg-linear-to-r from-teal-700 via-emerald-700 to-slate-900'
          }`}
        >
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
              {isSchool ? (
                <GraduationCap className="w-5 h-5 text-amber-300" />
              ) : (
                <Factory className="w-5 h-5 text-amber-300" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight truncate">
                {isSchool
                  ? isBn
                    ? 'স্কুল ও কলেজ প্যাকেজ ফোল্ডার'
                    : 'School & College Package Folder'
                  : isBn
                    ? 'গার্মেন্টস কর্মীদের প্যাকেজ ফোল্ডার'
                    : 'Garments Workers Package Folder'}
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 truncate">
                {isSchool
                  ? isBn
                    ? 'শিক্ষা সফর, স্টাডি ট্যুর ও ব্যাচ ভ্রমণের বিশেষ গ্রুপ প্যাকেজ'
                    : 'Study tours, excursions & campus group packages'
                  : isBn
                    ? 'গার্মেন্টস কর্মী ও ফ্যাক্টরি পিকনিকের জন্য সাশ্রয়ী গ্রুপ প্যাকেজ'
                    : 'Affordable factory picnic & holiday packages for garments workers'}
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
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50">
          {notice && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{notice}</span>
              </div>
              <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {mode === 'list' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {onSwitchFolder && (
                    <div className="inline-flex bg-white border border-slate-200 rounded-xl p-0.5 text-xs font-bold shadow-2xs">
                      <button
                        type="button"
                        onClick={() => onSwitchFolder('school_college')}
                        className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                          isSchool
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {isBn ? 'স্কুল ও কলেজ' : 'School & College'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchFolder('garments')}
                        className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                          !isSchool
                            ? 'bg-teal-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {isBn ? 'গার্মেন্টস কর্মী' : 'Garments'}
                      </button>
                    </div>
                  )}
                  <div className="text-xs font-bold text-slate-600">
                    {isBn
                      ? `মোট ${folderItems.length}টি স্পেশাল প্যাকেজ রয়েছে`
                      : `${folderItems.length} special packages`}
                  </div>
                </div>
                {canManage && (
                  <button
                    type="button"
                    onClick={handleOpenAdd}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isBn ? 'নতুন প্যাকেজ যোগ করুন' : 'Add Package'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {folderItems.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-36 bg-slate-200">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/80 text-amber-300 text-xs font-mono-numbers font-black">
                        ৳{pkg.pricePerPerson} / {isBn ? 'জন' : 'pax'}
                      </span>
                      {pkg.addedFrom === 'traveler' && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold shadow">
                          {isBn ? 'ভ্রমণ সাইট' : 'Traveler Site'}
                        </span>
                      )}
                    </div>

                    <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-black text-slate-900 leading-snug">
                          {pkg.title}
                        </h3>
                        <div className="space-y-1 text-xs text-slate-600">
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                            <span>{pkg.destination}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span>{pkg.duration}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{pkg.minGroupSize}</span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <Utensils className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span>{pkg.meals}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                            {pkg.facilities}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <button
                          type="button"
                          onClick={() => handleBookPackage(pkg)}
                          className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Bus className="w-3.5 h-3.5" />
                          <span>{isBn ? 'বুকিং ও সিট নির্বাচন' : 'Book Package'}</span>
                        </button>

                        {canManage && (
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(pkg)}
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>{isBn ? 'ইডিট' : 'Edit'}</span>
                            </button>

                            {confirmDeleteId === pkg.id ? (
                              <div className="flex items-center gap-1 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(pkg.id)}
                                  className="px-2 py-0.5 bg-rose-600 text-white rounded text-[11px] font-bold cursor-pointer"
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
                                onClick={() => setConfirmDeleteId(pkg.id)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>{isBn ? 'ডিলিট' : 'Delete'}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <form
              onSubmit={handleSave}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs max-w-2xl mx-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  {mode === 'edit'
                    ? isBn
                      ? 'গ্রুপ প্যাকেজ ইডিট করুন'
                      : 'Edit Group Package'
                    : isBn
                      ? 'নতুন গ্রুপ প্যাকেজ যোগ করুন'
                      : 'Add Group Package'}
                </h3>
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ফিরে যান' : 'Back'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'প্যাকেজের নাম *' : 'Package Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder={
                      isSchool
                        ? 'যেমন: কক্সবাজার কলেজ শিক্ষা সফর প্যাকেজ'
                        : 'যেমন: গার্মেন্টস পিকনিক স্পেশাল কক্সবাজার'
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'ভ্রমণ স্থান *' : 'Destination *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
                    placeholder="যেমন: কক্সবাজার ও ইনানী"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'জনপ্রতি প্যাকেজ ফি (৳)' : 'Price Per Person (৳)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.pricePerPerson}
                    onChange={(e) => setForm((p) => ({ ...p, pricePerPerson: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'সময়কাল' : 'Duration'}
                  </label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'গ্রুপ সদস্য সংখ্যা' : 'Group Size'}
                  </label>
                  <input
                    type="text"
                    value={form.minGroupSize}
                    onChange={(e) => setForm((p) => ({ ...p, minGroupSize: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'খাবার ব্যবস্থা' : 'Meal Plan'}
                  </label>
                  <input
                    type="text"
                    value={form.meals}
                    onChange={(e) => setForm((p) => ({ ...p, meals: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'সুযোগ-সুবিধা' : 'Facilities'}
                  </label>
                  <textarea
                    rows={2}
                    value={form.facilities}
                    onChange={(e) => setForm((p) => ({ ...p, facilities: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {isBn ? 'ছবি বাছাই করুন' : 'Select Image'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'কক্সবাজার', img: coxsBazarImg },
                      { label: 'সাজেক', img: sajekValleyImg },
                      { label: 'সুন্দরবন', img: sundarbansImg },
                      { label: 'সিলেট', img: sylhetJaflongImg },
                    ].map((opt) => (
                      <button
                        type="button"
                        key={opt.label}
                        onClick={() => setForm((p) => ({ ...p, image: opt.img }))}
                        className={`rounded-xl overflow-hidden border-2 cursor-pointer text-center ${
                          form.image === opt.img
                            ? 'border-blue-600 ring-2 ring-blue-200'
                            : 'border-slate-200'
                        }`}
                      >
                        <img src={opt.img} alt={opt.label} className="w-full h-12 object-cover" />
                        <span className="block text-[10px] font-bold py-0.5 text-slate-700">
                          {opt.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isBn ? 'সেভ করুন' : 'Save'}</span>
                </button>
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
