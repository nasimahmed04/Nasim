import React, { useState, useEffect } from 'react';
import {
  Home,
  Image as ImageIcon,
  Video,
  Package,
  Building2,
  ChevronDown,
  GraduationCap,
  Factory,
  Compass,
  FolderPlus,
  ArrowDown,
  X,
  CreditCard,
  Download,
  Users,
} from 'lucide-react';
import { Language, TravelSiteOptions } from '../types/travel';
import { DEFAULT_TRAVEL_SITE_OPTIONS } from '../utils/travelContentStore';
import oceanBgImg from '../assets/images/tour_coxs_bazar_1794755953676.jpg';

interface HeroSectionProps {
  onExploreClick: () => void;
  onHomeClick: () => void;
  onOpenGallery: () => void;
  onOpenVideo: () => void;
  onOpenSchoolCollegeFolder: () => void;
  onOpenGarmentsFolder: () => void;
  onOpenPackageManager: () => void;
  onOpenHeadOffice: () => void;
  onOpenHostMemberFolder?: () => void;
  hostMemberCount?: number;
  onOpenDuePayment?: () => void;
  onOpenDocSearch?: () => void;
  lang: Language;
  topBanner?: React.ReactNode;
  siteOptions?: TravelSiteOptions;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreClick,
  onHomeClick,
  onOpenGallery,
  onOpenVideo,
  onOpenSchoolCollegeFolder,
  onOpenGarmentsFolder,
  onOpenPackageManager,
  onOpenHeadOffice,
  onOpenHostMemberFolder,
  hostMemberCount,
  onOpenDuePayment,
  onOpenDocSearch,
  lang,
  topBanner,
  siteOptions = DEFAULT_TRAVEL_SITE_OPTIONS,
}) => {
  const isBn = lang === 'bn';
  const [isPkgDropdownOpen, setIsPkgDropdownOpen] = useState(false);

  useEffect(() => {
    if (!isPkgDropdownOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPkgDropdownOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isPkgDropdownOpen]);

  return (
    <div className="w-full bg-slate-950 text-white pb-24 sm:pb-32 no-print relative z-10">
      {/* Clipped Watermark & 3D Waves Layer */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Translucent Ocean Watermark Background (জল ছাপ সমুদ্রের ছবি — ডান থেকে বাম সম্পূর্ণ পেজ জুড়ে) */}
        <img
          src={oceanBgImg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80 brightness-95 contrast-110 select-none"
        />

        {/* Translucent Deep Ocean Overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-blue-950/42 via-blue-900/22 to-cyan-950/48" />

        {/* Subtle Watermark Sea Crest Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[340px] rounded-full bg-cyan-400/20 blur-3xl" />

        {/* Animated 3D Ocean Water Waves (৩ডি ঢেউ) */}
        <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 overflow-hidden z-0">
          {/* Back 3D Deep Swell Layer */}
          <svg
            className="absolute bottom-4 left-0 w-[200%] h-24 sm:h-32 animate-ocean-wave-slow opacity-70 drop-shadow-[0_-6px_14px_rgba(56,189,248,0.35)]"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="heroWaveBack3D" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
                <stop offset="45%" stopColor="#0284c7" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.85" />
              </linearGradient>
            </defs>
            <path
              d="M0,48 C120,88 240,8 360,48 C480,88 600,8 720,48 C840,88 960,8 1080,48 C1200,88 1320,8 1440,48 L1440,120 L0,120 Z"
              fill="url(#heroWaveBack3D)"
            />
            <path
              d="M0,48 C120,88 240,8 360,48 C480,88 600,8 720,48 C840,88 960,8 1080,48 C1200,88 1320,8 1440,48"
              fill="none"
              stroke="rgba(186,230,253,0.45)"
              strokeWidth="2"
            />
          </svg>

          {/* Middle 3D Rolling Wave Layer */}
          <svg
            className="absolute bottom-1 left-0 w-[200%] h-20 sm:h-28 animate-ocean-wave-mid opacity-85 drop-shadow-[0_-8px_16px_rgba(14,165,233,0.45)]"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="heroWaveMid3D" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.7" />
                <stop offset="40%" stopColor="#0ea5e9" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <path
              d="M0,56 C120,14 240,96 360,56 C480,14 600,96 720,56 C840,14 960,96 1080,56 C1200,14 1320,96 1440,56 L1440,120 L0,120 Z"
              fill="url(#heroWaveMid3D)"
            />
            <path
              d="M0,56 C120,14 240,96 360,56 C480,14 600,96 720,56 C840,14 960,96 1080,56 C1200,14 1320,96 1440,56"
              fill="none"
              stroke="rgba(224,242,254,0.7)"
              strokeWidth="2.5"
            />
          </svg>

          {/* Front 3D Specular Foam Crest Blending Into Page */}
          <svg
            className="absolute -bottom-1 left-0 w-[200%] h-14 sm:h-20 animate-ocean-wave-fast drop-shadow-[0_-6px_12px_rgba(255,255,255,0.28)]"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="heroWaveFront3D" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.88" />
                <stop offset="55%" stopColor="#f0f9ff" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <path
              d="M0,64 C120,104 240,22 360,64 C480,104 600,22 720,64 C840,104 960,22 1080,64 C1200,104 1320,22 1440,64 L1440,120 L0,120 Z"
              fill="url(#heroWaveFront3D)"
            />
            <path
              d="M0,64 C120,104 240,22 360,64 C480,104 600,22 720,64 C840,104 960,22 1080,64 C1200,104 1320,22 1440,64"
              fill="none"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>

      {topBanner}

      <div className="w-full px-3 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-7 relative z-20">
        {/* Hero Menu Bar (হোম, গ্যালারি, ভিডিও, প্যাকেজ, হেড অফিস) */}
        <nav
          aria-label={isBn ? 'ভ্রমণ মেনু বার' : 'Travel Menu Bar'}
          className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 bg-slate-950/65 backdrop-blur-md p-1.5 sm:p-2 rounded-2xl border border-white/20 shadow-lg relative z-30"
        >
          <button
            type="button"
            onClick={onHomeClick}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/15 hover:bg-blue-600 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5 text-amber-300" />
            <span>{isBn ? siteOptions.menuHomeBn : siteOptions.menuHomeEn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenGallery}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/15 hover:bg-blue-600 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5 text-sky-300" />
            <span>{isBn ? siteOptions.menuGalleryBn : siteOptions.menuGalleryEn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenVideo}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/15 hover:bg-rose-600 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Video className="w-3.5 h-3.5 text-rose-300" />
            <span>{isBn ? siteOptions.menuVideoBn : siteOptions.menuVideoEn}</span>
          </button>

          {/* Package Folder Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsPkgDropdownOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isPkgDropdownOpen ? 'bg-blue-600' : 'bg-white/15 hover:bg-blue-600'
              }`}
            >
              <Package className="w-3.5 h-3.5 text-emerald-300" />
              <span>{isBn ? siteOptions.menuPackageBn : siteOptions.menuPackageEn}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  isPkgDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isPkgDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsPkgDropdownOpen(false)}
                />
                <div className="absolute left-0 top-12 z-40 w-72 sm:w-80 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 py-2 overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      {isBn ? 'প্যাকেজ ফোল্ডার সমূহ' : 'Package Folders'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPkgDropdownOpen(false)}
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
                      setIsPkgDropdownOpen(false);
                      onOpenSchoolCollegeFolder();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-indigo-50 text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-xs font-black text-slate-900 block">
                        {isBn ? 'স্কুল ও কলেজ প্যাকেজ ফোল্ডার' : 'School & College Folder'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {isBn ? 'শিক্ষা সফর ও স্টুডেন্ট গ্রুপ প্যাকেজ (৬টি+)' : 'Study tour & campus packages'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPkgDropdownOpen(false);
                      onOpenGarmentsFolder();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-teal-50 text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                      <Factory className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-xs font-black text-slate-900 block">
                        {isBn ? 'গার্মেন্টস কর্মী প্যাকেজ ফোল্ডার' : 'Garments Workers Folder'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {isBn ? 'ফ্যাক্টরি পিকনিক ও সাশ্রয়ী গ্রুপ ট্যুর (৬টি+)' : 'Factory picnic & group trips'}
                      </span>
                    </div>
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsPkgDropdownOpen(false);
                      onExploreClick();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-blue-50 text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <Compass className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-xs font-black text-slate-900 block">
                        {isBn ? 'সকল রেগুলার ট্যুর প্যাকেজ' : 'All Regular Packages'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {isBn ? 'কক্সবাজার, সাজেক, সুন্দরবন ও সিলেট' : "Cox's Bazar, Sajek, Sundarbans"}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPkgDropdownOpen(false);
                      onOpenPackageManager();
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-emerald-50 text-left flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <FolderPlus className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-xs font-black text-slate-900 block">
                        {isBn ? 'ট্যুর প্যাকেজ ফোল্ডার' : 'Tour Package Folder'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {isBn ? 'সকল প্যাকেজ, সময় ও ফি দেখুন' : 'View all tour packages & fees'}
                      </span>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          {onOpenHostMemberFolder && (
            <button
              type="button"
              onClick={onOpenHostMemberFolder}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/15 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-emerald-300" />
              <span>
                {isBn
                  ? `হোস্ট (Host)/মেম্বার (Member)${typeof hostMemberCount === 'number' ? ` (${hostMemberCount})` : ''}`
                  : `Host / Member${typeof hostMemberCount === 'number' ? ` (${hostMemberCount})` : ''}`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHeadOffice}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/15 hover:bg-amber-500 hover:text-slate-950 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-300" />
            <span>{isBn ? siteOptions.menuHeadOfficeBn : siteOptions.menuHeadOfficeEn}</span>
          </button>
        </nav>

        {/* Hero Title & Summary */}
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.18] drop-shadow-md">
            {isBn ? (
              <>
                <span className="text-amber-300">{siteOptions.heroBrandHighlightBn}</span>{' '}
                {siteOptions.heroTitleRestBn}
              </>
            ) : (
              <>
                <span className="text-amber-300">{siteOptions.heroBrandHighlightEn}</span>{' '}
                {siteOptions.heroTitleRestEn}
              </>
            )}
          </h1>
          <p className="text-sm sm:text-base text-blue-100 leading-relaxed max-w-2xl drop-shadow-xs">
            {isBn ? siteOptions.heroSubtitleBn : siteOptions.heroSubtitleEn}
          </p>
        </div>

        {/* Explore Packages + Quick Actions (বাকি টাকা পরিশোধ + টিকিট ডাউনলোড) */}
        <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm sm:text-base font-extrabold transition-colors cursor-pointer whitespace-nowrap shadow-lg border border-blue-400/30"
          >
            <span>{isBn ? siteOptions.heroExploreBtnBn : siteOptions.heroExploreBtnEn}</span>
            <ArrowDown className="w-4 h-4" />
          </button>

          {onOpenDuePayment && (
            <button
              type="button"
              onClick={onOpenDuePayment}
              className="inline-flex items-center gap-2 py-3 px-5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-2xl text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap shadow-lg border border-amber-200"
            >
              <CreditCard className="w-4 h-4 text-slate-900" />
              <span>{isBn ? 'বাকি টাকা পরিশোধ' : 'Pay Due Balance'}</span>
            </button>
          )}

          {onOpenDocSearch && (
            <button
              type="button"
              onClick={onOpenDocSearch}
              className="inline-flex items-center gap-2 py-3 px-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap shadow-lg border border-emerald-300"
            >
              <Download className="w-4 h-4 text-slate-950" />
              <span>{isBn ? 'টিকিট ও ইনভয়েস ডাউনলোড' : 'Download Ticket & Invoice'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
