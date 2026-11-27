import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Compass,
  PhoneCall,
  MoreVertical,
  CreditCard,
  MessageSquare,
  Award,
  ShieldCheck,
  GraduationCap,
  Factory,
  X,
  Download,
  Users,
} from 'lucide-react';
import { Language, HeadOfficeInfo, StaffSession } from '../types/travel';
import { DEFAULT_HEAD_OFFICE_INFO } from '../utils/travelContentStore';
import { AnimatedLogoutButton } from './AnimatedLogoutButton';

interface NavbarProps {
  currentView: 'traveler' | 'admin';
  onToggleView: (view: 'traveler' | 'admin') => void;
  onOpenSupport: () => void;
  onOpenEmployeePortal: () => void;
  onOpenDuePayment: () => void;
  onOpenDocSearch: () => void;
  onOpenPassengerManifest: () => void;
  onOpenPackageManager: () => void;
  onOpenSchoolCollegeFolder: () => void;
  onOpenGarmentsFolder: () => void;
  onOpenHostMemberFolder?: () => void;
  hostMemberCount?: number;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  headOffice?: HeadOfficeInfo;
  staffSession?: StaffSession | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onToggleView,
  onOpenSupport,
  onOpenEmployeePortal,
  onOpenDuePayment,
  onOpenDocSearch,
  onOpenSchoolCollegeFolder,
  onOpenGarmentsFolder,
  onOpenHostMemberFolder,
  hostMemberCount,
  lang,
  onToggleLang,
  headOffice = DEFAULT_HEAD_OFFICE_INFO,
  staffSession = null,
  onLogout,
}) => {
  const isBn = lang === 'bn';
  const [isThreeDotsOpen, setIsThreeDotsOpen] = useState(false);

  useEffect(() => {
    if (!isThreeDotsOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsThreeDotsOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isThreeDotsOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs no-print">
      <div className="w-full px-1.5 sm:px-5 lg:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-3">
        {/* Zone 1: Toto Company Brand & Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink">
          <img
            src="/assets/aistudio/Logo_1f6b561d.jpg"
            alt="Toto Company Logo"
            className="w-7 h-7 sm:w-10 sm:h-10 rounded-full border-2 border-blue-600/20 object-cover shadow-xs shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0 overflow-hidden">
            <span className="font-black text-[11px] sm:text-lg text-slate-900 tracking-tight block leading-none truncate">
              Toto Company
            </span>
            <span className="text-[7.5px] sm:text-[10px] font-bold text-blue-700 tracking-tight sm:tracking-wider uppercase block leading-tight truncate">
              Tour &amp; Travels (TCTT)
            </span>
          </div>
        </div>

        {/* Zone 2: Landing Page Navigation Links */}
        <nav className="hidden lg:flex flex-1 items-center justify-center gap-4 xl:gap-6 text-xs sm:text-sm font-bold text-slate-600">
          <a
            href="#packages"
            className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            {isBn ? 'ভ্রমণ প্যাকেজ' : 'Packages'}
          </a>
          <button
            type="button"
            onClick={onOpenDuePayment}
            className="hover:text-amber-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isBn ? 'বাকি পরিশোধ' : 'Due Pay'}
          </button>
          <button
            type="button"
            onClick={onOpenDocSearch}
            className="hover:text-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isBn ? 'টিকিট ডাউনলোড' : 'Ticket Download'}
          </button>
          <a
            href="#founders"
            className="hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            {isBn ? 'Founder / প্রতিষ্ঠাতা' : 'Founders'}
          </a>
          {onOpenHostMemberFolder && (
            <button
              type="button"
              onClick={onOpenHostMemberFolder}
              className="hover:text-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isBn
                ? `হোস্ট (Host)/মেম্বার (Member)${typeof hostMemberCount === 'number' ? ` (${hostMemberCount})` : ''}`
                : `Host / Member${typeof hostMemberCount === 'number' ? ` (${hostMemberCount})` : ''}`}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSupport}
            className="hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isBn ? 'হেল্প লাইন' : 'Help Line'}
          </button>
        </nav>

        {/* Zone 3: Language + Employee Site + Admin Switch + Folder Menu */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="hidden sm:flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => onToggleLang('bn')}
              className={`px-2 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                isBn ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                !isBn ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ENG
            </button>
          </div>

          <a
            href={`tel:${headOffice.hotlinePhone
              .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
              .replace(/[^\d+]/g, '')}`}
            className="hidden 2xl:flex items-center gap-1.5 text-xs font-mono-numbers font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap"
          >
            <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
            <span>{headOffice.hotlinePhone}</span>
          </a>

          <button
            type="button"
            onClick={onOpenEmployeePortal}
            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 sm:py-2 text-[9px] sm:text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg sm:rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            title={
              staffSession?.role === 'member'
                ? isBn
                  ? `মেম্বার প্যানেল (${staffSession.memberId})`
                  : 'Member Panel'
                : isBn
                  ? 'মেম্বার / কর্মী লগইন'
                  : 'Member Login'
            }
          >
            <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>
              {staffSession?.role === 'member'
                ? isBn
                  ? 'মেম্বার প্যানেল'
                  : 'Member Panel'
                : isBn
                  ? 'মেম্বার লগইন'
                  : 'Member Login'}
            </span>
          </button>

          {currentView === 'traveler' ? (
            <button
              type="button"
              onClick={() => onToggleView('admin')}
              className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3.5 py-1.5 sm:py-2 text-[9px] sm:text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg sm:rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <LayoutDashboard className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>
                {staffSession?.role === 'admin'
                  ? isBn
                    ? 'অ্যাডমিন প্যানেল'
                    : 'Admin Panel'
                  : isBn
                    ? 'অ্যাডমিন লগইন'
                    : 'Admin Login'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleView('traveler')}
              className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-3.5 py-1.5 sm:py-2 text-[9px] sm:text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg sm:rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>{isBn ? 'ভ্রমণ সাইট' : 'Traveler Site'}</span>
            </button>
          )}

          {/* Three-Dots Folder Menu */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsThreeDotsOpen(!isThreeDotsOpen)}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer border border-slate-200"
              title={isBn ? 'ফোল্ডার ও সেবা মেনু' : 'Folders & Options'}
              aria-label="Three dots menu"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {isThreeDotsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsThreeDotsOpen(false)}
                />
                <div className="absolute right-0 top-10 sm:top-11 z-50 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 w-[min(18rem,calc(100vw-1rem))]">
                  <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {isBn ? 'ডকুমেন্ট ও প্যাকেজ ফোল্ডার' : 'Folders & Tools'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsThreeDotsOpen(false)}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-600 text-slate-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      aria-label={isBn ? 'মেনু বন্ধ করুন' : 'Close menu'}
                      title={isBn ? 'বন্ধ করুন' : 'Close'}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      onOpenSchoolCollegeFolder();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-indigo-50 text-left text-xs font-bold text-slate-800 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <span className="block text-slate-900">
                        {isBn ? 'স্কুল ও কলেজ প্যাকেজ ফোল্ডার' : 'School & College Packages'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isBn ? 'শিক্ষা সফর ও স্টুডেন্ট গ্রুপ ট্যুর' : 'Study tour & campus groups'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      onOpenGarmentsFolder();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-teal-50 text-left text-xs font-bold text-slate-800 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Factory className="w-4 h-4 text-teal-600 shrink-0" />
                    <div>
                      <span className="block text-slate-900">
                        {isBn ? 'গার্মেন্টস কর্মী প্যাকেজ ফোল্ডার' : 'Garments Workers Packages'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isBn ? 'ফ্যাক্টরি পিকনিক ও সাশ্রয়ী গ্রুপ ট্রিপ' : 'Factory picnic & worker trips'}
                      </span>
                    </div>
                  </button>

                  {onOpenHostMemberFolder && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsThreeDotsOpen(false);
                        onOpenHostMemberFolder();
                      }}
                      className="w-full px-3.5 py-2.5 hover:bg-emerald-50 text-left text-xs font-bold text-slate-800 flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="block text-slate-900">
                          {isBn
                            ? `হোস্ট (Host)/মেম্বার (Member)${typeof hostMemberCount === 'number' ? ` (${hostMemberCount})` : ''}`
                            : `Host / Member${typeof hostMemberCount === 'number' ? ` (${hostMemberCount})` : ''}`}
                        </span>
                        <span className="text-[10px] text-slate-500 font-normal">
                          {isBn ? 'হোস্ট ও মেম্বারদের নামের তালিকা' : 'Registered hosts & members'}
                        </span>
                      </div>
                    </button>
                  )}

                  <div className="border-t border-slate-100 my-1"></div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      onOpenDuePayment();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-amber-50 text-left text-xs font-bold text-slate-800 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="block text-slate-900">
                        {isBn ? 'বাকি টাকা পরিশোধ' : 'Due Balance Payment'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isBn ? 'বকেয়া পরিশোধ ও রসিদ সংগ্রহ' : 'Clear due payment & get receipt'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      onOpenDocSearch();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-emerald-50 text-left text-xs font-bold text-slate-800 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="block text-slate-900">
                        {isBn ? 'টিকিট ও ইনভয়েস ডাউনলোড' : 'Ticket & Invoice Download'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isBn ? 'নাম, নাম্বার, টিকিট নাম্বার দিয়ে সার্চ' : 'Search by Name, Phone, Ticket No'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      const el = document.getElementById('founders');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-indigo-50 text-left text-xs font-bold text-slate-800 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div>
                      <span className="block text-slate-900">
                        {isBn ? 'Founder / প্রতিষ্ঠাতা' : 'Founder / Leadership'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isBn ? 'প্রতিষ্ঠাতাগণের ছবি, পদবি ও নাম্বার' : 'View founders & contact info'}
                      </span>
                    </div>
                  </button>

                  <div className="border-t border-slate-100 my-1"></div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      onOpenEmployeePortal();
                    }}
                    className="w-full px-3.5 py-2 hover:bg-rose-50 text-left text-xs font-bold text-rose-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
                    <div>
                      <span className="block">
                        {staffSession?.role === 'member'
                          ? isBn
                            ? `মেম্বার প্যানেল (${staffSession.memberId})`
                            : `Member Panel (${staffSession.memberId})`
                          : isBn
                            ? 'মেম্বার / কর্মী লগইন'
                            : 'Member / Staff Login'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {isBn ? 'মেম্বার আইডি ও পাসওয়ার্ড দিয়ে প্রবেশ' : 'Staff & member portal'}
                      </span>
                    </div>
                  </button>

                  {staffSession && onLogout && (
                    <div className="px-3.5 py-2 flex flex-col items-center gap-1 border-y border-slate-100 my-1">
                      <span className="text-[10px] font-bold text-slate-500">
                        {isBn
                          ? `অ্যাকাউন্ট (${staffSession.memberId})`
                          : `Session (${staffSession.memberId})`}
                      </span>
                      <AnimatedLogoutButton
                        onLogout={() => {
                          setIsThreeDotsOpen(false);
                          onLogout();
                        }}
                        size="menu"
                        label="Log Out"
                        title={
                          isBn
                            ? `লগআউট (${staffSession.memberId})`
                            : `Log Out (${staffSession.memberId})`
                        }
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsThreeDotsOpen(false);
                      onOpenSupport();
                    }}
                    className="w-full px-3.5 py-2 hover:bg-slate-50 text-left text-xs font-bold text-slate-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>{isBn ? 'হেল্প লাইন' : 'Help Line'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
