import React, { useState, useEffect } from 'react';
import {
  X,
  Compass,
  FolderKanban,
  GraduationCap,
  Factory,
  Radio,
  Image as ImageIcon,
  Video,
  Building2,
  SlidersHorizontal,
  Award,
  Users,
  FolderSearch,
  CreditCard,
  FolderOpen,
  MessageSquare,
  RefreshCw,
  Save,
  RotateCcw,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  Trash2,
  ArrowLeft,
  CheckSquare,
} from 'lucide-react';
import {
  Language,
  HeadOfficeInfo,
  MemberPermissionKey,
  TravelSiteOptions,
  TravelSyncActivityItem,
  VromonSyncCategory,
} from '../types/travel';
import {
  DEFAULT_HEAD_OFFICE_INFO,
  DEFAULT_TRAVEL_SITE_OPTIONS,
} from '../utils/travelContentStore';

export type VromonTab = 'folders' | 'siteOptions' | 'headOffice';

interface VromonFolderModalProps {
  isOpen: boolean;
  initialTab?: VromonTab;
  onClose: () => void;
  lang: Language;
  isAdmin?: boolean;
  allowedPermissions?: MemberPermissionKey[];
  // Counts for all folders
  packagesCount: number;
  schoolCount: number;
  garmentsCount: number;
  breakingNewsCount: number;
  galleryCount: number;
  videoCount: number;
  foundersCount: number;
  bookingsCount: number;
  pendingConfirmCount?: number;
  dueCount: number;
  membersCount: number;
  unreadChatCount: number;
  // Auto-sync activity feed
  syncFeed: TravelSyncActivityItem[];
  onClearSyncFeed: () => void;
  // Editable options & Head Office
  siteOptions: TravelSiteOptions;
  onSaveSiteOptions: (next: TravelSiteOptions) => void | Promise<void>;
  headOffice: HeadOfficeInfo;
  onSaveHeadOffice: (next: HeadOfficeInfo) => void | Promise<void>;
  // Callbacks to open all sub-folders cleanly
  onOpenPackageManager: () => void;
  onOpenSchoolCollegeFolder: () => void;
  onOpenGarmentsFolder: () => void;
  onOpenBreakingNews: () => void;
  onOpenGallery: () => void;
  onOpenVideo: () => void;
  onOpenFounderManager: () => void;
  onOpenPassengerManifest: () => void;
  onOpenDocSearch: () => void;
  onOpenTicketConfirm?: () => void;
  onOpenDuePayment: () => void;
  onOpenMemberDirectory: () => void;
  onOpenStaffInbox: () => void;
}

export const VromonFolderModal: React.FC<VromonFolderModalProps> = ({
  isOpen,
  initialTab = 'folders',
  onClose,
  lang,
  isAdmin = true,
  allowedPermissions = [],
  packagesCount,
  schoolCount,
  garmentsCount,
  breakingNewsCount,
  galleryCount,
  videoCount,
  foundersCount,
  bookingsCount,
  pendingConfirmCount = 0,
  dueCount,
  membersCount,
  unreadChatCount,
  syncFeed,
  onClearSyncFeed,
  siteOptions,
  onSaveSiteOptions,
  headOffice,
  onSaveHeadOffice,
  onOpenPackageManager,
  onOpenSchoolCollegeFolder,
  onOpenGarmentsFolder,
  onOpenBreakingNews,
  onOpenGallery,
  onOpenVideo,
  onOpenFounderManager,
  onOpenPassengerManifest,
  onOpenDocSearch,
  onOpenTicketConfirm,
  onOpenDuePayment,
  onOpenMemberDirectory,
  onOpenStaffInbox,
}) => {
  const isBn = lang === 'bn';
  const hasPerm = (key: MemberPermissionKey) => isAdmin || allowedPermissions.includes(key);
  const [activeTab, setActiveTab] = useState<VromonTab>(initialTab);
  const [optDraft, setOptDraft] = useState<TravelSiteOptions>(siteOptions);
  const [officeDraft, setOfficeDraft] = useState<HeadOfficeInfo>(headOffice);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const wasOpenRef = React.useRef(false);

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      if ((initialTab === 'siteOptions' || initialTab === 'headOffice') && !hasPerm('site_content_edit')) {
        setActiveTab('folders');
      } else {
        setActiveTab(initialTab);
      }
      setOptDraft(siteOptions);
      setOfficeDraft(headOffice);
      setSavedNotice(null);
      setSaveError(null);
    }
  }, [isOpen, initialTab, siteOptions, headOffice]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTab((prev) => {
          if (prev !== 'folders') return 'folders';
          onClose();
          return prev;
        });
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSaveOptions = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSavedNotice(null);
    try {
      await onSaveSiteOptions(optDraft);
      setSavedNotice(
        isBn
          ? 'ভ্রমণ সাইটের সকল মেনু ও লেখা সাথে সাথে গ্রাহক প্যানেলে আপডেট হয়েছে!'
          : 'All Traveler Site texts & options synced live!'
      );
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : isBn
            ? 'আপডেট সেভ করা যায়নি! অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Failed to save options.'
      );
    }
  };

  const handleSaveOffice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSavedNotice(null);
    try {
      await onSaveHeadOffice(officeDraft);
      setSavedNotice(
        isBn
          ? 'হেড অফিস ঠিকানা, লোকেশন ও মোবাইল নাম্বার সাথে সাথে গ্রাহক প্যানেলে আপডেট হয়েছে!'
          : 'Head Office info synced live!'
      );
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : isBn
            ? 'হেড অফিস তথ্য সেভ করা যায়নি!'
            : 'Failed to save head office info.'
      );
    }
  };

  const openCategoryFolder = (category: VromonSyncCategory) => {
    switch (category) {
      case 'package':
        onOpenPackageManager();
        break;
      case 'school_college':
        onOpenSchoolCollegeFolder();
        break;
      case 'garments':
        onOpenGarmentsFolder();
        break;
      case 'gallery':
        onOpenGallery();
        break;
      case 'video':
        onOpenVideo();
        break;
      case 'booking':
        onOpenDocSearch();
        break;
      case 'breaking':
        onOpenBreakingNews();
        break;
      case 'founder':
        onOpenFounderManager();
        break;
      case 'chat':
        onOpenStaffInbox();
        break;
      case 'site_options':
        setActiveTab('siteOptions');
        break;
      case 'head_office':
        setActiveTab('headOffice');
        break;
    }
  };

  const categoryBadge = (category: VromonSyncCategory) => {
    switch (category) {
      case 'gallery':
        return isBn ? 'গ্যালারি' : 'Gallery';
      case 'video':
        return isBn ? 'ভিডিও' : 'Video';
      case 'school_college':
        return isBn ? 'স্কুল ও কলেজ' : 'School/College';
      case 'garments':
        return isBn ? 'গার্মেন্টস' : 'Garments';
      case 'package':
        return isBn ? 'ট্যুর প্যাকেজ' : 'Package';
      case 'booking':
        return isBn ? 'টিকেট/বুকিং' : 'Booking';
      case 'breaking':
        return isBn ? 'ব্রেকিং নিউজ' : 'Breaking News';
      case 'founder':
        return isBn ? 'প্রতিষ্ঠাতা' : 'Founder';
      case 'chat':
        return isBn ? 'মেসেজ/হেল্পলাইন' : 'Help Line';
      case 'head_office':
        return isBn ? 'হেড অফিস' : 'Head Office';
      default:
        return isBn ? 'সাইট অপশন' : 'Site Option';
    }
  };

  const allConsolidatedFolders: Array<{
    id: string;
    perm?: MemberPermissionKey;
    anyPerm?: MemberPermissionKey[];
    title: string;
    subtitle: string;
    countLabel: string;
    icon: typeof FolderKanban;
    color: string;
    badgeBg: string;
    onClick: () => void;
  }> = [
    {
      id: 'packages',
      perm: 'packages_manage',
      title: isBn ? 'ট্যুর প্যাকেজ ফোল্ডার' : 'Tour Package Folder',
      subtitle: isBn ? 'প্যাকেজ যোগ, ইডিট, সিট ও ফি' : 'Add, edit & delete packages',
      countLabel: `${packagesCount} ${isBn ? 'টি' : 'items'}`,
      icon: FolderKanban,
      color: 'from-sky-500 to-blue-600',
      badgeBg: 'bg-sky-100 text-sky-800',
      onClick: onOpenPackageManager,
    },
    {
      id: 'school',
      perm: 'group_packages',
      title: isBn ? 'স্কুল ও কলেজ প্যাকেজ ফোল্ডার' : 'School & College Folder',
      subtitle: isBn ? 'শিক্ষা সফর প্যাকেজ এড/ইডিট' : 'Study tour group packages',
      countLabel: `${schoolCount} ${isBn ? 'টি' : 'items'}`,
      icon: GraduationCap,
      color: 'from-indigo-500 to-violet-600',
      badgeBg: 'bg-indigo-100 text-indigo-800',
      onClick: onOpenSchoolCollegeFolder,
    },
    {
      id: 'garments',
      perm: 'group_packages',
      title: isBn ? 'গার্মেন্টস কর্মী প্যাকেজ ফোল্ডার' : 'Garments Package Folder',
      subtitle: isBn ? 'ফ্যাক্টরি পিকনিক ও সাশ্রয়ী ট্যুর' : 'Workers picnic & trips',
      countLabel: `${garmentsCount} ${isBn ? 'টি' : 'items'}`,
      icon: Factory,
      color: 'from-teal-500 to-emerald-600',
      badgeBg: 'bg-teal-100 text-teal-800',
      onClick: onOpenGarmentsFolder,
    },
    {
      id: 'gallery',
      perm: 'gallery_video',
      title: isBn ? 'ফটো গ্যালারি ফোল্ডার' : 'Photo Gallery Folder',
      subtitle: isBn ? 'ট্যুরের ছবি যোগ, ইডিট ও ডিলিট' : 'Upload, edit & delete photos',
      countLabel: `${galleryCount} ${isBn ? 'ছবি' : 'photos'}`,
      icon: ImageIcon,
      color: 'from-blue-600 to-cyan-600',
      badgeBg: 'bg-blue-100 text-blue-800',
      onClick: onOpenGallery,
    },
    {
      id: 'videos',
      perm: 'gallery_video',
      title: isBn ? 'ভ্রমণ ভিডিও ফোল্ডার' : 'Tour Video Folder',
      subtitle: isBn ? 'ভিডিও ও ইউটিউব লিংক এড/ইডিট' : 'Add, edit & delete tour videos',
      countLabel: `${videoCount} ${isBn ? 'ভিডিও' : 'videos'}`,
      icon: Video,
      color: 'from-rose-500 to-red-600',
      badgeBg: 'bg-rose-100 text-rose-800',
      onClick: onOpenVideo,
    },
    {
      id: 'breaking',
      perm: 'breaking_news',
      title: isBn ? 'ব্রেকিং নিউজ ফোল্ডার' : 'Breaking News Folder',
      subtitle: isBn ? 'হিরো ব্রেকিং নিউজ চালু/বন্ধ ও ইডিট' : 'Edit top news ticker',
      countLabel: `${breakingNewsCount} ${isBn ? 'চালু' : 'active'}`,
      icon: Radio,
      color: 'from-pink-600 to-rose-700',
      badgeBg: 'bg-rose-100 text-rose-800',
      onClick: onOpenBreakingNews,
    },
    {
      id: 'siteOptions',
      perm: 'site_content_edit',
      title: isBn ? 'ভ্রমণ সাইট মেনু ও লেখা ইডিট' : 'Edit Site Menus & Texts',
      subtitle: isBn ? 'হোম, মেনু বাটন, শিরোনাম ও ফিচার' : 'Edit hero, menus, footer texts',
      countLabel: isBn ? 'পূর্ণ ইডিট' : 'Editable',
      icon: SlidersHorizontal,
      color: 'from-amber-500 to-orange-600',
      badgeBg: 'bg-amber-100 text-amber-800',
      onClick: () => setActiveTab('siteOptions'),
    },
    {
      id: 'headOffice',
      perm: 'site_content_edit',
      title: isBn ? 'হেড অফিস ঠিকানা ও নাম্বার ইডিট' : 'Edit Head Office & Phones',
      subtitle: isBn ? 'ঠিকানা, লোকেশন, GPS ও মোবাইল' : 'Address, map & phone numbers',
      countLabel: isBn ? 'ইডিটযোগ্য' : 'Editable',
      icon: Building2,
      color: 'from-slate-700 to-slate-900',
      badgeBg: 'bg-slate-200 text-slate-800',
      onClick: () => setActiveTab('headOffice'),
    },
    {
      id: 'founders',
      perm: 'founders_manage',
      title: isBn ? 'Founder / প্রতিষ্ঠাতা ফোল্ডার' : 'Founders Folder',
      subtitle: isBn ? 'ছবি, নাম, পদবি ও মোবাইল এড/ইডিট' : 'Manage founder profiles',
      countLabel: `${foundersCount} ${isBn ? 'জন' : 'pax'}`,
      icon: Award,
      color: 'from-violet-600 to-purple-700',
      badgeBg: 'bg-violet-100 text-violet-800',
      onClick: onOpenFounderManager,
    },
    {
      id: 'manifest',
      perm: 'passenger_manifest',
      title: isBn ? '৪৫ জন যাত্রী তালিকা ফোল্ডার' : '45 Pax Manifest Folder',
      subtitle: isBn ? 'বাস আসন অনুযায়ী যাত্রী শিট ও প্রিন্ট' : 'Seat manifest & A4 print',
      countLabel: `${bookingsCount} ${isBn ? 'বুকিং' : 'bookings'}`,
      icon: Users,
      color: 'from-slate-800 to-blue-900',
      badgeBg: 'bg-slate-200 text-slate-800',
      onClick: onOpenPassengerManifest,
    },
    ...(onOpenTicketConfirm
      ? [
          {
            id: 'ticketConfirm',
            anyPerm: ['booking_invoice', 'doc_search', 'due_payment'] as MemberPermissionKey[],
            title: isBn ? 'টিকিট কনফার্ম (টিক চিহ্ন) ফোল্ডার' : 'Ticket Confirm (Tick) Folder',
            subtitle: isBn
              ? 'পেমেন্ট যাচাই করে টিক চিহ্ন (✓) দিয়ে টিকিট কনফার্ম করুন'
              : 'Tick checkbox to confirm customer tickets',
            countLabel:
              pendingConfirmCount > 0
                ? `${pendingConfirmCount} ${isBn ? 'অপেক্ষমাণ' : 'pending'}`
                : `${bookingsCount} ${isBn ? 'টিকেট' : 'tickets'}`,
            icon: CheckSquare,
            color: 'from-emerald-600 to-teal-700',
            badgeBg:
              pendingConfirmCount > 0
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-800',
            onClick: onOpenTicketConfirm,
          },
        ]
      : []),
    {
      id: 'docs',
      perm: 'doc_search',
      title: isBn ? 'টিকিট ও ইনভয়েস ফোল্ডার' : 'Ticket & Invoice Folder',
      subtitle: isBn ? 'সকল টিকেট সার্চ, প্রিন্ট ও PDF' : 'Search tickets & invoices',
      countLabel: `${bookingsCount} ${isBn ? 'রসিদ' : 'docs'}`,
      icon: FolderSearch,
      color: 'from-blue-700 to-indigo-800',
      badgeBg: 'bg-blue-100 text-blue-800',
      onClick: onOpenDocSearch,
    },
    {
      id: 'due',
      perm: 'due_payment',
      title: isBn ? 'বাকি টাকা পরিশোধ ফোল্ডার' : 'Due Balance Folder',
      subtitle: isBn ? 'বকেয়া তালিকা ও রসিদ আপডেট' : 'Collect due balance',
      countLabel: `${dueCount} ${isBn ? 'বকেয়া' : 'due'}`,
      icon: CreditCard,
      color: 'from-amber-600 to-yellow-600',
      badgeBg: 'bg-amber-100 text-amber-800',
      onClick: onOpenDuePayment,
    },
    {
      id: 'members',
      perm: 'member_directory',
      title: isBn ? 'হোস্ট (Host)/মেম্বার (Member)' : 'Host / Member Folder',
      subtitle: isBn ? 'ছবি, নাম, মোবাইল, NID ও ঠিকানা' : 'All members & NID info',
      countLabel: `${membersCount} ${isBn ? 'জন' : 'members'}`,
      icon: FolderOpen,
      color: 'from-emerald-600 to-green-700',
      badgeBg: 'bg-emerald-100 text-emerald-800',
      onClick: onOpenMemberDirectory,
    },
    {
      id: 'inbox',
      perm: 'visitor_chat',
      title: isBn ? 'হেল্প লাইন ও প্রাইভেট ইনবক্স' : 'Help Line & Private Inbox',
      subtitle: isBn ? 'ভিজিটর মেসেজ ও রিপ্লাই প্যানেল' : 'Visitor messages & reply',
      countLabel: `${unreadChatCount} ${isBn ? 'নতুন' : 'unread'}`,
      icon: MessageSquare,
      color: 'from-rose-600 to-pink-700',
      badgeBg: 'bg-rose-100 text-rose-800',
      onClick: onOpenStaffInbox,
    },
  ];
  const consolidatedFolders = allConsolidatedFolders.filter((f) => {
    if (f.anyPerm) return f.anyPerm.some((p) => hasPerm(p));
    return f.perm ? hasPerm(f.perm) : isAdmin;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="bg-linear-to-r from-blue-800 via-indigo-800 to-slate-900 text-white px-3.5 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (activeTab !== 'folders' ? setActiveTab('folders') : onClose())}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="hidden sm:flex w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 items-center justify-center shadow-md shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-sm sm:text-xl font-black tracking-tight truncate">
                  {isBn ? 'ভ্রমণ ফোল্ডার (এডমিন মাস্টার হাব)' : 'Vromon Folder (Traveler Site Control)'}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-bold">
                  <RefreshCw className="w-3 h-3" />
                  {isBn ? 'অটো-সিঙ্ক চালু' : 'Auto-Sync Active'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5 truncate">
                {isBn
                  ? 'ভ্রমণ সাইটের সকল ফোল্ডার, লেখা ও অপশন এখান থেকে ইডিট করুন।'
                  : 'All previous folders, live Traveler Site updates & full editor in one unified Vromon folder.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close Vromon folder'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('folders')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'folders'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>
              {isBn
                ? `সকল ভ্রমণ ফোল্ডার ও অটো-সিঙ্ক (${consolidatedFolders.length})`
                : `All Folders & Sync (${consolidatedFolders.length})`}
            </span>
          </button>

          {hasPerm('site_content_edit') && (
            <button
              type="button"
              onClick={() => setActiveTab('siteOptions')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'siteOptions'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isBn ? 'ভ্রমণ সাইট মেনু ও লেখা ইডিট' : 'Edit Site Menus & Texts'}</span>
            </button>
          )}

          {hasPerm('site_content_edit') && (
            <button
              type="button"
              onClick={() => setActiveTab('headOffice')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'headOffice'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{isBn ? 'হেড অফিস ঠিকানা ও নাম্বার ইডিট' : 'Edit Head Office Info'}</span>
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-slate-50">
          {saveError && (
            <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-center justify-between">
              <span>⚠️ {saveError}</span>
              <button type="button" onClick={() => setSaveError(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {savedNotice && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{savedNotice}</span>
              </div>
              <button type="button" onClick={() => setSavedNotice(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeTab === 'folders' && (
            <>
              {/* Auto-Sync Feed Banner */}
              <div className="bg-white rounded-2xl border border-blue-200 p-4 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-xs sm:text-sm font-black text-slate-900">
                        {isBn
                          ? 'ভ্রমণ সাইটে নতুন যা এড হয়েছে (লাইভ অটো-সিঙ্ক)'
                          : 'Auto-Synced Additions from Traveler Site'}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {isBn
                          ? 'ভ্রমণ সাইট থেকে ছবি, ভিডিও, প্যাকেজ, বুকিং বা নিউজ যোগ করলে অটো এখানে জমা হয়'
                          : 'Photos, videos, packages, bookings or news added on Traveler Site automatically appear here'}
                      </p>
                    </div>
                  </div>

                  {syncFeed.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearSyncFeed}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-[11px] font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{isBn ? 'লিস্ট ক্লিয়ার' : 'Clear Feed'}</span>
                    </button>
                  )}
                </div>

                {syncFeed.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
                    {syncFeed.slice(0, 12).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold">
                              {categoryBadge(item.category)}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                item.source === 'traveler'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {item.source === 'traveler'
                                ? isBn
                                  ? 'ভ্রমণ সাইট'
                                  : 'Traveler'
                                : isBn
                                  ? 'অ্যাডমিন'
                                  : 'Admin'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono-numbers">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="text-xs font-black text-slate-900 truncate mt-1">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{item.detail}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openCategoryFolder(item.category)}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 text-[11px] font-bold shrink-0 inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>{isBn ? 'খুলুন' : 'Open'}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    {isBn
                      ? 'এখন পর্যন্ত নতুন কোনো আইটেম সিঙ্ক হয়নি — ভ্রমণ সাইট থেকে ছবি, ভিডিও, প্যাকেজ বা বুকিং যোগ করলেই এখানে অটো দেখাবে।'
                      : 'No recent additions logged yet — add a photo, video, package or booking on the Traveler Site to see it here.'}
                  </div>
                )}
              </div>

              {/* Consolidated Folders Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900">
                    {isBn
                      ? 'ভ্রমণ সাইটের সকল ফোল্ডার সমূহ (১ ক্লিকে এড / ইডিট / ডিলিট)'
                      : 'All Consolidated Travel Folders'}
                  </h3>
                  <span className="text-xs font-bold text-slate-500">
                    {consolidatedFolders.length} {isBn ? 'টি ফোল্ডার' : 'Folders'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {consolidatedFolders.map((folder) => {
                    const Icon = folder.icon;
                    return (
                      <button
                        type="button"
                        key={folder.id}
                        onClick={folder.onClick}
                        className="bg-white rounded-2xl border border-slate-200 p-4 text-left hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start justify-between gap-2 w-full">
                          <div
                            className={`w-10 h-10 rounded-xl bg-linear-to-br ${folder.color} text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold font-mono-numbers ${folder.badgeBg}`}
                          >
                            {folder.countLabel}
                          </span>
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                            {folder.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {folder.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'siteOptions' && (
            <form
              onSubmit={handleSaveOptions}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {isBn
                      ? 'ভ্রমণ সাইটের সকল মেনু, হিরো ও ফিচার লেখা ইডিট'
                      : 'Edit All Traveler Site Menus, Hero & Feature Texts'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBn
                      ? 'এখান থেকে সেভ করলেই ভ্রমণ সাইটের লেখা ও মেনু বাটন সাথে সাথে পরিবর্তিত হবে'
                      : 'Changes saved here update the live Traveler Site immediately'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOptDraft(DEFAULT_TRAVEL_SITE_OPTIONS)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ডিফল্ট রিসেট' : 'Reset Default'}</span>
                </button>
              </div>

              {/* Menu Bar Buttons */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-blue-700 uppercase tracking-wider">
                  {isBn ? '১. উপরের মেনু বার অপশনসমূহ' : '1. Hero Menu Bar Labels'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">হোম বাটন (বাংলা)</label>
                    <input
                      type="text"
                      value={optDraft.menuHomeBn}
                      onChange={(e) => setOptDraft((p) => ({ ...p, menuHomeBn: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">গ্যালারি বাটন (বাংলা)</label>
                    <input
                      type="text"
                      value={optDraft.menuGalleryBn}
                      onChange={(e) => setOptDraft((p) => ({ ...p, menuGalleryBn: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ভিডিও বাটন (বাংলা)</label>
                    <input
                      type="text"
                      value={optDraft.menuVideoBn}
                      onChange={(e) => setOptDraft((p) => ({ ...p, menuVideoBn: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">প্যাকেজ বাটন (বাংলা)</label>
                    <input
                      type="text"
                      value={optDraft.menuPackageBn}
                      onChange={(e) => setOptDraft((p) => ({ ...p, menuPackageBn: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">হেড অফিস বাটন (বাংলা)</label>
                    <input
                      type="text"
                      value={optDraft.menuHeadOfficeBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, menuHeadOfficeBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Hero Title & Subtitle */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-black text-indigo-700 uppercase tracking-wider">
                  {isBn ? '২. হিরো ব্যানার ও বাটন লেখা' : '2. Hero Banner & CTA'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">হাইলাইট নাম</label>
                    <input
                      type="text"
                      value={optDraft.heroBrandHighlightBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, heroBrandHighlightBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">শিরোনামের পরের অংশ</label>
                    <input
                      type="text"
                      value={optDraft.heroTitleRestBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, heroTitleRestBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">CTA বাটন লেখা</label>
                    <input
                      type="text"
                      value={optDraft.heroExploreBtnBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, heroExploreBtnBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block font-bold text-slate-700 mb-1">হিরো বিবরণ (Subtitle)</label>
                    <textarea
                      rows={2}
                      value={optDraft.heroSubtitleBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, heroSubtitleBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Packages Section & Why Choose Us */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-black text-emerald-700 uppercase tracking-wider">
                  {isBn ? '৩. প্যাকেজ সেকশন ও ফিচার বক্স লেখা' : '3. Packages & Why Choose Us'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">প্যাকেজ উপরের ট্যাগ</label>
                    <input
                      type="text"
                      value={optDraft.packagesTagBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, packagesTagBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">প্যাকেজ সেকশন হেডিং</label>
                    <input
                      type="text"
                      value={optDraft.packagesHeadingBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, packagesHeadingBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">প্যাকেজ সাব-হেডিং</label>
                    <input
                      type="text"
                      value={optDraft.packagesSubheadingBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, packagesSubheadingBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বিশেষ সেকশন টাইটেল</label>
                    <input
                      type="text"
                      value={optDraft.whyChooseLabelBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, whyChooseLabelBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বিশেষ সেকশন বড় হেডিং</label>
                    <input
                      type="text"
                      value={optDraft.whyChooseHeadingBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, whyChooseHeadingBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কার্ড ১ শিরোনাম</label>
                    <input
                      type="text"
                      value={optDraft.feature1TitleBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, feature1TitleBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কার্ড ১ বিবরণ</label>
                    <input
                      type="text"
                      value={optDraft.feature1DescBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, feature1DescBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কার্ড ২ শিরোনাম</label>
                    <input
                      type="text"
                      value={optDraft.feature2TitleBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, feature2TitleBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কার্ড ২ বিবরণ</label>
                    <input
                      type="text"
                      value={optDraft.feature2DescBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, feature2DescBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কার্ড ৩ শিরোনাম</label>
                    <input
                      type="text"
                      value={optDraft.feature3TitleBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, feature3TitleBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কার্ড ৩ বিবরণ</label>
                    <input
                      type="text"
                      value={optDraft.feature3DescBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, feature3DescBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ফুটার পরিচিতি লেখা</label>
                    <input
                      type="text"
                      value={optDraft.footerAboutBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, footerAboutBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ফুটার ট্যাগলাইন</label>
                    <input
                      type="text"
                      value={optDraft.footerTaglineBn}
                      onChange={(e) =>
                        setOptDraft((p) => ({ ...p, footerTaglineBn: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>{isBn ? 'ভ্রমণ সাইট অপশন সেভ করুন' : 'Save Site Options'}</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'headOffice' && (
            <form
              onSubmit={handleSaveOffice}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {isBn
                      ? 'হেড অফিস ঠিকানা, লোকেশন ও মোবাইল নাম্বার ইডিট'
                      : 'Edit Head Office Address, Location & Numbers'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBn
                      ? 'এখান থেকে পরিবর্তন করলে হেড অফিস পপআপ, মেনু ও ফুটারে সাথে সাথে আপডেট হবে'
                      : 'Updates Head Office modal, Navbar hotline & Footer contact section'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOfficeDraft(DEFAULT_HEAD_OFFICE_INFO)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ডিফল্ট রিসেট' : 'Reset Default'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">অফিস–১ ঠিকানা (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={officeDraft.addressBn}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, addressBn: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">অফিস–২ ঠিকানা (বাংলা)</label>
                  <input
                    type="text"
                    value={officeDraft.office2AddressBn ?? officeDraft.branchNoteBn}
                    onChange={(e) =>
                      setOfficeDraft((p) => ({
                        ...p,
                        office2AddressBn: e.target.value,
                        branchNoteBn: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">লোকেশন ও নির্দেশনা (বাংলা)</label>
                  <input
                    type="text"
                    value={officeDraft.locationBn}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, locationBn: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">মোবাইল নাম্বার–১ (হটলাইন) *</label>
                  <input
                    type="text"
                    required
                    value={officeDraft.hotlinePhone}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, hotlinePhone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">মোবাইল নাম্বার–২ (বুকিং)</label>
                  <input
                    type="text"
                    value={officeDraft.bookingPhone}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, bookingPhone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">মোবাইল নাম্বার–৩ (ম্যানেজার)</label>
                  <input
                    type="text"
                    value={officeDraft.managerPhone}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, managerPhone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">WhatsApp নাম্বার</label>
                  <input
                    type="text"
                    value={officeDraft.whatsappNumbers || ''}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, whatsappNumbers: e.target.value }))}
                    placeholder="01961-462408, 01405-510511"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ফেসবুক পেজ নাম (Facebook Page)</label>
                  <input
                    type="text"
                    value={officeDraft.facebookPageName || ''}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, facebookPageName: e.target.value }))}
                    placeholder="Toto Company Tour & Travels -TCTT"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ফেসবুক পেজ লিংক (URL)</label>
                  <input
                    type="url"
                    value={officeDraft.facebookPageUrl || ''}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, facebookPageUrl: e.target.value }))}
                    placeholder="https://www.facebook.com/..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">ইমেইল (Email)</label>
                  <input
                    type="email"
                    value={officeDraft.email}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">GPS লোকেশন</label>
                  <input
                    type="text"
                    value={officeDraft.gps}
                    onChange={(e) => setOfficeDraft((p) => ({ ...p, gps: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">অফিস খোলা থাকার সময়</label>
                  <input
                    type="text"
                    value={officeDraft.officeHoursBn}
                    onChange={(e) =>
                      setOfficeDraft((p) => ({ ...p, officeHoursBn: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>{isBn ? 'হেড অফিস তথ্য সেভ করুন' : 'Save Head Office Info'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          {activeTab !== 'folders' ? (
            <button
              type="button"
              onClick={() => setActiveTab('folders')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'সকল ফোল্ডারে ব্যাক' : 'Back to Folders'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'ড্যাশবোর্ডে ব্যাক' : 'Back'}</span>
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
