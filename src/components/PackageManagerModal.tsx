import React, { useState, useEffect } from 'react';
import {
  X,
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Search,
  CheckCircle2,
  AlertTriangle,
  Save,
  ArrowLeft,
  Bus,
} from 'lucide-react';
import { TourPackage, Language } from '../types/travel';
import { generateDefaultSeats } from '../data/travelData';
import defaultTourImg from '../assets/images/tour_coxs_bazar_1794755953676.jpg';

interface PackageManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: TourPackage[];
  onAddPackage: (newPkg: TourPackage) => void;
  onUpdatePackage: (updatedPkg: TourPackage) => void;
  onDeletePackage: (packageId: string) => void;
  lang: Language;
  canEdit?: boolean;
  sourceView?: 'traveler' | 'admin';
}

interface PackageFormState {
  id: string;
  title: string;
  englishTitle: string;
  destination: string;
  englishDestination: string;
  duration: string;
  departureDate: string;
  returnDate: string;
  departureTime: string;
  fromLocation: string;
  toLocation: string;
  busNumber: string;
  badge: string;
  basePriceSingle: string;
  basePriceFriends: string;
  basePriceCouple: string;
  basePriceFamily: string;
  hotelName: string;
  mealSummary: string;
  image: string;
}

const createEmptyForm = (): PackageFormState => ({
  id: '',
  title: '',
  englishTitle: '',
  destination: '',
  englishDestination: '',
  duration: '২ রাত / ৩ দিন',
  departureDate: '',
  returnDate: '',
  departureTime: 'রাত ১০:৩০ মি.',
  fromLocation: 'ঢাকা (সায়দাবাদ / আরামবাগ)',
  toLocation: '',
  busNumber: 'ঢাকা-মেট্রো- - ',
  badge: 'নতুন প্যাকেজ',
  basePriceSingle: '500',
  basePriceFriends: '500',
  basePriceCouple: '1000',
  basePriceFamily: '2000',
  hotelName: 'প্রিমিয়াম স্ট্যান্ডার্ড রিসোর্ট / হোটেল',
  mealSummary: 'প্রতিদিন ৩ বেলা মানসম্মত খাবার ও নাস্তা',
  image: defaultTourImg,
});

const packageToForm = (pkg: TourPackage): PackageFormState => ({
  id: pkg.id,
  title: pkg.title,
  englishTitle: pkg.englishTitle,
  destination: pkg.destination,
  englishDestination: pkg.englishDestination,
  duration: pkg.duration,
  departureDate: pkg.departureDate,
  returnDate: pkg.returnDate,
  departureTime: pkg.departureTime,
  fromLocation: pkg.fromLocation,
  toLocation: pkg.toLocation,
  busNumber: pkg.busNumber,
  badge: pkg.badge || '',
  basePriceSingle: String(pkg.basePriceSingle),
  basePriceFriends: String(pkg.basePriceFriends),
  basePriceCouple: String(pkg.basePriceCouple),
  basePriceFamily: String(pkg.basePriceFamily),
  hotelName: pkg.hotelDetails.name,
  mealSummary: pkg.mealPlan.frequency,
  image: pkg.image,
});

export const PackageManagerModal: React.FC<PackageManagerModalProps> = ({
  isOpen,
  onClose,
  packages,
  onAddPackage,
  onUpdatePackage,
  onDeletePackage,
  lang,
  canEdit,
  sourceView = 'admin',
}) => {
  const isBn = lang === 'bn';
  const canManage = canEdit ?? sourceView === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [form, setForm] = useState<PackageFormState>(createEmptyForm);
  const [editingSourcePkg, setEditingSourcePkg] = useState<TourPackage | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode !== 'list') {
          setMode('list');
          setEditingSourcePkg(null);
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
  const filteredPackages = packages.filter((pkg) => {
    if (!normalizedQuery) return true;
    return (
      pkg.title.toLowerCase().includes(normalizedQuery) ||
      pkg.englishTitle.toLowerCase().includes(normalizedQuery) ||
      pkg.destination.toLowerCase().includes(normalizedQuery) ||
      pkg.englishDestination.toLowerCase().includes(normalizedQuery) ||
      pkg.departureDate.toLowerCase().includes(normalizedQuery) ||
      pkg.departureTime.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleOpenAdd = () => {
    if (!canManage) return;
    setForm(createEmptyForm());
    setEditingSourcePkg(null);
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setMode('add');
  };

  const handleOpenEdit = (pkg: TourPackage) => {
    if (!canManage) return;
    setForm(packageToForm(pkg));
    setEditingSourcePkg(pkg);
    setConfirmDeleteId(null);
    setStatusMessage(null);
    setMode('edit');
  };

  const handleBackToList = () => {
    setMode('list');
    setEditingSourcePkg(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    const trimmedTitle = form.title.trim();
    const trimmedDest = form.destination.trim();
    const trimmedDepDate = form.departureDate.trim();
    const trimmedRetDate = form.returnDate.trim();
    const trimmedDepTime = form.departureTime.trim();

    if (!trimmedTitle || !trimmedDest || !trimmedDepDate || !trimmedRetDate || !trimmedDepTime) {
      setStatusMessage({
        type: 'error',
        text: isBn
          ? 'অনুগ্রহ করে প্যাকেজের নাম, গন্তব্য, রওনার তারিখ, ফেরার তারিখ এবং সময় পূরণ করুন।'
          : 'Please fill in Package Name, Destination, Departure Date, Return Date, and Time.',
      });
      return;
    }

    const singleFee = Math.max(0, Number(form.basePriceSingle) || 0);
    const friendsFee = Math.max(0, Number(form.basePriceFriends) || singleFee);
    const coupleFee = Math.max(0, Number(form.basePriceCouple) || singleFee * 2);
    const familyFee = Math.max(0, Number(form.basePriceFamily) || singleFee * 4);

    if (mode === 'edit' && editingSourcePkg) {
      const updated: TourPackage = {
        ...editingSourcePkg,
        title: trimmedTitle,
        englishTitle: form.englishTitle.trim() || trimmedTitle,
        destination: trimmedDest,
        englishDestination: form.englishDestination.trim() || trimmedDest,
        duration: form.duration.trim() || editingSourcePkg.duration,
        departureDate: trimmedDepDate,
        returnDate: trimmedRetDate,
        departureTime: trimmedDepTime,
        fromLocation: form.fromLocation.trim() || editingSourcePkg.fromLocation,
        toLocation: form.toLocation.trim() || trimmedDest,
        busNumber: form.busNumber.trim() || editingSourcePkg.busNumber,
        badge: form.badge.trim() || undefined,
        basePriceSingle: singleFee,
        basePriceFriends: friendsFee,
        basePriceCouple: coupleFee,
        basePriceFamily: familyFee,
        image: form.image.trim() || editingSourcePkg.image,
        mealPlan: {
          ...editingSourcePkg.mealPlan,
          frequency: form.mealSummary.trim() || editingSourcePkg.mealPlan.frequency,
        },
        hotelDetails: {
          ...editingSourcePkg.hotelDetails,
          name: form.hotelName.trim() || editingSourcePkg.hotelDetails.name,
        },
      };

      onUpdatePackage(updated);
      setStatusMessage({
        type: 'success',
        text: isBn
          ? `✅ "${updated.title}" প্যাকেজের নাম, ফি, সময় ও তারিখ সফলভাবে আপডেট হয়েছে!`
          : `✅ "${updated.englishTitle}" updated successfully!`,
      });
      setMode('list');
      setEditingSourcePkg(null);
      return;
    }

    // Add New Package
    const slugBase = (form.englishTitle || trimmedDest || 'tour-pkg')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'tour-pkg';
    const newId = `${slugBase}-${Date.now().toString().slice(-5)}`;

    const newPackage: TourPackage = {
      id: newId,
      title: trimmedTitle,
      englishTitle: form.englishTitle.trim() || trimmedTitle,
      destination: trimmedDest,
      englishDestination: form.englishDestination.trim() || trimmedDest,
      duration: form.duration.trim() || '২ রাত / ৩ দিন',
      departureDate: trimmedDepDate,
      returnDate: trimmedRetDate,
      departureTime: trimmedDepTime,
      busNumber: form.busNumber.trim() || 'ঢাকা-মেট্রো- - ',
      fromLocation: form.fromLocation.trim() || 'ঢাকা (সায়দাবাদ / আরামবাগ)',
      toLocation: form.toLocation.trim() || trimmedDest,
      image: form.image.trim() || defaultTourImg,
      badge: form.badge.trim() || undefined,
      basePriceSingle: singleFee,
      basePriceFriends: friendsFee,
      basePriceCouple: coupleFee,
      basePriceFamily: familyFee,
      mealPlan: {
        frequency: form.mealSummary.trim() || 'প্রতিদিন ৩ বেলা মানসম্মত খাবার + নাস্তা',
        breakfast: 'সকালের নাস্তা (খিচুড়ি/পরোটা, ডিম ও চা)।',
        lunch: 'দুপুরের খাবার (ভাত, মাছ/মাংস, ডাল ও সালাদ)।',
        dinner: 'রাতের খাবার (স্পেশাল ডিনার/বারবিকিউ)।',
      },
      hotelDetails: {
        name: form.hotelName.trim() || 'প্রিমিয়াম রিসোর্ট / হোটেল',
        category: 'প্রিমিয়াম এসি ও নন-এসি রুম',
        roomType: 'ডিলাক্স কাপল ও ফ্যামিলি রুম',
        location: trimmedDest,
        facilities: ['২৪ ঘণ্টা ওয়াইফাই', 'পরিচ্ছন্ন রুম সার্ভিস', 'নিরাপত্তা ব্যবস্থা'],
      },
      seats: generateDefaultSeats([]),
      guide: {
        name: 'টোটো কম্পানি অনুমোদিত ট্যুর গাইড',
        phone: '০১৭০০-০০০০০০',
        experience: '৫+ বছরের অভিজ্ঞতা',
        rating: 4.9,
        bio: 'ভ্রমণকারীদের সার্বক্ষণিক সহায়তা ও গাইডলাইন প্রদানকারী অভিজ্ঞ ট্যুর পরিচালক।',
      },
      rating: 4.9,
      reviewsCount: 1,
      reviews: [],
      itinerary: [
        {
          day: 'দিন ০১',
          title: 'যাত্রা শুরু ও গন্তব্যে পৌঁছানো',
          activities: ['নির্ধারিত সময়ে বাসে রওনা', 'গন্তব্যে পৌঁছে হোটেল চেক-ইন ও সাইটসিয়িং'],
        },
      ],
      highlights: ['আরামদায়ক বাস সার্ভিস', 'মানসম্মত আবাসন', '৩ বেলা খাবার'],
    };

    onAddPackage(newPackage);
    setStatusMessage({
      type: 'success',
      text: isBn
        ? `✅ নতুন প্যাকেজ "${newPackage.title}" সফলভাবে যুক্ত হয়েছে!`
        : `✅ New package "${newPackage.englishTitle}" added successfully!`,
    });
    setMode('list');
  };

  const handleConfirmDelete = (pkg: TourPackage) => {
    if (!canManage) return;
    onDeletePackage(pkg.id);
    setConfirmDeleteId(null);
    setStatusMessage({
      type: 'success',
      text: isBn
        ? `🗑️ "${pkg.title}" প্যাকেজটি ডিলিট করা হয়েছে।`
        : `🗑️ Package "${pkg.englishTitle}" has been deleted.`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5 no-print"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-300 overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-linear-to-r from-emerald-900 via-teal-800 to-slate-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={mode !== 'list' ? handleBackToList : onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md shrink-0">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white truncate">
                {canManage
                  ? isBn
                    ? 'ট্যুর প্যাকেজ ম্যানেজমেন্ট ফোল্ডার (Add / Edit / Delete)'
                    : 'Tour Package Manager Folder (Add / Edit / Delete)'
                  : isBn
                    ? 'ট্যুর প্যাকেজ ফোল্ডার'
                    : 'Tour Package Folder'}
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-100 truncate">
                {canManage
                  ? isBn
                    ? 'প্যাকেজের নাম, ফি/টাকা, সময় ও তারিখ নতুন করে যুক্ত, পরিবর্তন বা ডিলিট করুন'
                    : 'Add, edit, or delete package names, fees, departure times, and dates'
                  : isBn
                    ? 'সকল প্যাকেজের নাম, ফি/টাকা, সময় ও তারিখ দেখুন'
                    : 'Browse tour packages, fees, departure schedules, and dates'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Feedback Banner */}
        {statusMessage && (
          <div
            className={`px-5 py-2.5 text-xs font-bold flex items-center justify-between gap-2 border-b shrink-0 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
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
              className="px-1.5 py-0.5 rounded hover:bg-black/5 cursor-pointer font-black"
            >
              ✕
            </button>
          </div>
        )}

        {/* VIEW 1: PACKAGE LIST + SEARCH + ADD/EDIT/DELETE ACTIONS */}
        {mode === 'list' && (
          <>
            {/* Search & Add Bar */}
            <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isBn
                      ? 'প্যাকেজের নাম, স্থান বা তারিখ দিয়ে সার্চ করুন...'
                      : 'Search by package name, destination, or date...'
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs font-bold text-slate-600 bg-white border border-slate-300 px-3 py-2.5 rounded-xl font-mono-numbers">
                  {isBn ? `মোট প্যাকেজ: ${packages.length}টি` : `Total: ${packages.length}`}
                </span>
                {canManage && (
                  <button
                    type="button"
                    onClick={handleOpenAdd}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-sm transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isBn ? 'নতুন প্যাকেজ এড করুন' : 'Add New Package'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Package Cards List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 bg-slate-100/70">
              {filteredPackages.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
                  <FolderKanban className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">
                    {packages.length === 0
                      ? isBn
                        ? 'বর্তমানে কোনো ট্যুর প্যাকেজ নেই।'
                        : 'No tour packages found.'
                      : isBn
                      ? 'সার্চ অনুযায়ী কোনো প্যাকেজ পাওয়া যায়নি।'
                      : 'No packages match your search.'}
                  </p>
                  {canManage && (
                    <button
                      type="button"
                      onClick={handleOpenAdd}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isBn ? 'নতুন প্যাকেজ তৈরি করুন' : 'Create Package'}</span>
                    </button>
                  )}
                </div>
              ) : (
                filteredPackages.map((pkg, idx) => {
                  const bookedCount = pkg.seats.filter((s) => s.isBooked).length;
                  const isDeleting = confirmDeleteId === pkg.id;

                  return (
                    <div
                      key={pkg.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Left: Package Info */}
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono font-black bg-slate-900 text-white px-2 py-0.5 rounded-md">
                              #{idx + 1}
                            </span>
                            {pkg.badge && (
                              <span className="text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md">
                                {pkg.badge}
                              </span>
                            )}
                            <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-mono-numbers">
                              {isBn
                                ? `সিট বুকড: ${bookedCount}/৪৫`
                                : `Booked: ${bookedCount}/45`}
                            </span>
                          </div>

                          <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                            {pkg.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <MapPin className="w-3.5 h-3.5 text-rose-500" />
                              {pkg.destination}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Calendar className="w-3.5 h-3.5 text-blue-600" />
                              {isBn ? 'রওনা:' : 'Depart:'}{' '}
                              <strong className="text-slate-900">{pkg.departureDate}</strong> →{' '}
                              {isBn ? 'ফেরা:' : 'Return:'}{' '}
                              <strong className="text-slate-900">{pkg.returnDate}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              {isBn ? 'সময়:' : 'Time:'}{' '}
                              <strong className="text-slate-900">{pkg.departureTime}</strong> ({pkg.duration})
                            </span>
                          </div>

                          {/* Pricing Pills Row */}
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] sm:text-xs">
                            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg font-bold text-slate-800">
                              {isBn ? 'সিংগেল:' : 'Single:'}{' '}
                              <span className="font-mono-numbers text-blue-700">
                                ৳{pkg.basePriceSingle.toLocaleString()}
                              </span>
                            </span>
                            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg font-bold text-slate-800">
                              {isBn ? 'ফ্রেন্ডস:' : 'Friends:'}{' '}
                              <span className="font-mono-numbers text-blue-700">
                                ৳{pkg.basePriceFriends.toLocaleString()}
                              </span>
                            </span>
                            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg font-bold text-slate-800">
                              {isBn ? 'কাপল:' : 'Couple:'}{' '}
                              <span className="font-mono-numbers text-emerald-700">
                                ৳{pkg.basePriceCouple.toLocaleString()}
                              </span>
                            </span>
                            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg font-bold text-slate-800">
                              {isBn ? 'ফ্যামিলি:' : 'Family:'}{' '}
                              <span className="font-mono-numbers text-purple-700">
                                ৳{pkg.basePriceFamily.toLocaleString()}
                              </span>
                            </span>
                          </div>
                        </div>

                        {/* Right: Edit & Delete Buttons (Admin & Member Only) */}
                        {canManage && (
                          <div className="flex items-center gap-2 shrink-0 self-start lg:self-center">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(pkg)}
                              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{isBn ? 'এডিট (Edit)' : 'Edit'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteId(isDeleting ? null : pkg.id)
                              }
                              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isBn ? 'ডিলেট (Delete)' : 'Delete'}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Inline Delete Confirmation Box (Admin & Member Only) */}
                      {canManage && isDeleting && (
                        <div className="bg-rose-50 border border-rose-300 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 text-rose-900 font-bold">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>
                              {isBn
                                ? `আপনি কি নিশ্চিতভাবে "${pkg.title}" প্যাকেজটি ডিলেট করতে চান?`
                                : `Are you sure you want to delete "${pkg.englishTitle}"?`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-100 cursor-pointer"
                            >
                              {isBn ? 'বাতিল' : 'Cancel'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(pkg)}
                              className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-black cursor-pointer"
                            >
                              {isBn ? 'হ্যাঁ, ডিলেট করুন' : 'Yes, Delete'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* VIEW 2: ADD OR EDIT PACKAGE FORM */}
        {(mode === 'add' || mode === 'edit') && (
          <form
            onSubmit={handleFormSubmit}
            className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50 text-xs sm:text-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={handleBackToList}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'তালিকায় ফিরে যান' : 'Back to List'}</span>
              </button>
              <span className="font-black text-slate-800 text-sm sm:text-base">
                {mode === 'add'
                  ? isBn
                    ? '➕ নতুন ট্যুর প্যাকেজ যুক্ত করুন'
                    : '➕ Add New Tour Package'
                  : isBn
                  ? '✏️ প্যাকেজের তথ্য এডিট করুন'
                  : '✏️ Edit Tour Package'}
              </span>
            </div>

            {/* Section 1: Package Name & Destination */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                {isBn ? '১. প্যাকেজের নাম ও গন্তব্য' : '1. Package Name & Destination'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'প্যাকেজের নাম (বাংলা) *' : 'Package Title (Bengali) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="উদাঃ কক্সবাজার সমুদ্র বিলাস ও ইনানী লাক্সারি ট্যুর"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'প্যাকেজের নাম (English)' : 'Package Title (English)'}
                  </label>
                  <input
                    type="text"
                    value={form.englishTitle}
                    onChange={(e) => setForm({ ...form, englishTitle: e.target.value })}
                    placeholder="e.g., Cox's Bazar Deluxe Tour"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'গন্তব্য / স্থান *' : 'Destination *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    placeholder="উদাঃ কক্সবাজার / সাজেক ভ্যালি / সিলেট"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'গন্তব্য (English)' : 'Destination (English)'}
                  </label>
                  <input
                    type="text"
                    value={form.englishDestination}
                    onChange={(e) => setForm({ ...form, englishDestination: e.target.value })}
                    placeholder="e.g., Cox's Bazar"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'ট্যাগ / ব্যাজ (ঐচ্ছিক)' : 'Badge Label (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="উদাঃ সেরা অফার / জনপ্রিয় ট্রিপ"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Time & Date */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                {isBn ? '২. সময়, তারিখ ও বাস রুট' : '2. Time, Dates & Bus Route'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'রওনার তারিখ *' : 'Departure Date *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.departureDate}
                    onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
                    placeholder="উদাঃ ১৫ নভেম্বর ২০২৬"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'ফেরার তারিখ *' : 'Return Date *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.returnDate}
                    onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
                    placeholder="উদাঃ ১৯ নভেম্বর ২০২৬"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'ছাড়ার সময় *' : 'Departure Time *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.departureTime}
                    onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
                    placeholder="উদাঃ রাত ১০:৩০ মি."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'ভ্রমণ সময়কাল' : 'Duration'}
                  </label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="উদাঃ ৩ রাত / ৪ দিন"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'রওনার স্থান (হইতে)' : 'From Location'}
                  </label>
                  <input
                    type="text"
                    value={form.fromLocation}
                    onChange={(e) => setForm({ ...form, fromLocation: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'গন্তব্য পয়েন্ট (পর্যন্ত)' : 'To Location'}
                  </label>
                  <input
                    type="text"
                    value={form.toLocation}
                    onChange={(e) => setForm({ ...form, toLocation: e.target.value })}
                    placeholder="উদাঃ কক্সবাজার কলাতলী"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Bus className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isBn ? 'বাস / গাড়ির নম্বর' : 'Bus Number'}</span>
                  </label>
                  <input
                    type="text"
                    value={form.busNumber}
                    onChange={(e) => setForm({ ...form, busNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Fee / Pricing */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200 shadow-2xs space-y-4">
              <h4 className="font-black text-emerald-900 text-xs uppercase tracking-wider border-b border-emerald-100 pb-2">
                {isBn ? '৩. প্যাকেজ ফি / টাকার পরিমাণ (৳)' : '3. Package Fee / Pricing (৳)'}
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'সিংগেল ফি (৳) *' : 'Single Fee (৳) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.basePriceSingle}
                    onChange={(e) => setForm({ ...form, basePriceSingle: e.target.value })}
                    className="w-full p-2.5 bg-emerald-50/50 border border-emerald-300 rounded-xl text-sm font-mono-numbers font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'ফ্রেন্ডস ফি (৳) *' : 'Friends Fee (৳) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.basePriceFriends}
                    onChange={(e) => setForm({ ...form, basePriceFriends: e.target.value })}
                    className="w-full p-2.5 bg-emerald-50/50 border border-emerald-300 rounded-xl text-sm font-mono-numbers font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'কাপল ফি (৳) *' : 'Couple Fee (৳) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.basePriceCouple}
                    onChange={(e) => setForm({ ...form, basePriceCouple: e.target.value })}
                    className="w-full p-2.5 bg-emerald-50/50 border border-emerald-300 rounded-xl text-sm font-mono-numbers font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'ফ্যামিলি ফি (৳) *' : 'Family Fee (৳) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.basePriceFamily}
                    onChange={(e) => setForm({ ...form, basePriceFamily: e.target.value })}
                    className="w-full p-2.5 bg-emerald-50/50 border border-emerald-300 rounded-xl text-sm font-mono-numbers font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Optional Details */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                {isBn ? '৪. হোটেল, খাবার ও ছবি (ঐচ্ছিক)' : '4. Hotel, Meals & Cover Image (Optional)'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'হোটেল / রিসোর্টের নাম' : 'Hotel / Resort Name'}
                  </label>
                  <input
                    type="text"
                    value={form.hotelName}
                    onChange={(e) => setForm({ ...form, hotelName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'খাবারের বিবরণ' : 'Meal Plan Summary'}
                  </label>
                  <input
                    type="text"
                    value={form.mealSummary}
                    onChange={(e) => setForm({ ...form, mealSummary: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'কভার ছবির লিংক (URL)' : 'Cover Image URL'}
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-700"
                  />
                </div>
              </div>
            </div>

            {/* Form Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleBackToList}
                className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                {isBn ? 'বাতিল করুন' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>
                  {mode === 'add'
                    ? isBn
                      ? 'নতুন প্যাকেজ সংরক্ষণ করুন'
                      : 'Save New Package'
                    : isBn
                    ? 'আপডেট সংরক্ষণ করুন'
                    : 'Save Changes'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Modal Footer (List Mode) */}
        {mode === 'list' && (
          <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 shrink-0">
            <span className="hidden sm:inline">
              {isBn
                ? 'টিপস: যেকোনো পরিবর্তন সাথে সাথেই বুকিং ফর্ম, ট্যুর ম্যানিফেস্ট ও ভ্রমণ সাইটে আপডেট হবে।'
                : 'Tip: Any edits or additions immediately sync across booking forms, manifests, and the traveler portal.'}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাক' : 'Back'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
