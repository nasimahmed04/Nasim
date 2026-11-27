/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PackageCard } from './components/PackageCard';
import { DestinationModal } from './components/DestinationModal';
import { BookingInvoiceModal } from './components/BookingInvoiceModal';
import { DuePaymentModal } from './components/DuePaymentModal';
import { TicketInvoiceSearchModal } from './components/TicketInvoiceSearchModal';
import { TicketConfirmFolderModal } from './components/TicketConfirmFolderModal';
import { TourPassengerManifestModal } from './components/TourPassengerManifestModal';
import { PackageManagerModal } from './components/PackageManagerModal';
import { FounderManagerModal } from './components/FounderManagerModal';
import { BreakingNewsBar } from './components/BreakingNewsBar';
import { BreakingNewsManagerModal } from './components/BreakingNewsManagerModal';
import { MemberDirectoryModal } from './components/MemberDirectoryModal';
import { StaffInboxModal } from './components/StaffInboxModal';
import { GroupPackageFolderModal, GroupFolderType } from './components/GroupPackageFolderModal';
import { GalleryModal, VideoModal, HeadOfficeModal } from './components/TravelShowcaseModals';
import { VromonFolderModal, VromonTab } from './components/VromonFolderModal';
import { PrivateChatFloating } from './components/PrivateChatWidget';
import { PrintFallbackModal } from './components/PrintFallbackModal';
import { AdminDashboard } from './components/AdminDashboard';
import { PortalLoginModal } from './components/PortalLoginModal';
import { MemberPermissionsModal } from './components/MemberPermissionsModal';
import { FoundersSection } from './components/FoundersSection';
import { ReviewsAndGuides } from './components/ReviewsAndGuides';
import { BirthdayCountdownSection } from './components/BirthdayCountdownSection';
import { Footer } from './components/Footer';
import { INITIAL_PACKAGES, INITIAL_FOUNDERS } from './data/travelData';
import {
  TourPackage,
  BookingInvoice,
  Language,
  Seat,
  FounderMember,
  PrivateChatThread,
  StaffSession,
  MemberPermissionKey,
  BreakingNewsItem,
  DirectoryMember,
  GalleryPhotoItem,
  TourVideoItem,
  GroupPackageItem,
  HeadOfficeInfo,
  TravelSiteOptions,
  TravelSyncActivityItem,
  VromonSyncCategory,
  RemoteSiteState,
  SiteSectionKey,
} from './types/travel';
import {
  getOrCreateVisitorToken,
  rotateVisitorToken,
  getSavedVisitorProfile,
  saveVisitorProfile,
  clearVisitorProfile,
  getSavedStaffSession,
  saveStaffSession,
  fetchMyThread,
  sendVisitorMessage,
  staffLogin,
  fetchStaffMe,
  fetchStaffThreads,
  sendStaffReply,
  updateThreadStatus,
  connectPrivateChatSocket,
} from './utils/chatApi';
import {
  fetchBreakingNews,
  saveBreakingNewsList,
  fetchDirectoryMembers,
  createDirectoryMember,
  updateDirectoryMember,
  deleteDirectoryMember,
  loadLocalBreakingNews,
  loadLocalDirectoryMembers,
  saveLocalBreakingNews,
  saveLocalDirectoryMembers,
  fetchSiteState,
  saveSiteSection,
  savePackageSeatsOnServer,
  createBookingOnServer,
  submitDuePaymentRequestOnServer,
  recordDownloadTimeOnServer,
  verifyBookingPaymentOnServer,
  updateBookingInvoiceOnServer,
} from './utils/siteDataApi';
import {
  STORAGE_KEYS,
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_HEAD_OFFICE_INFO,
  DEFAULT_TRAVEL_SITE_OPTIONS,
  loadGalleryPhotos,
  saveGalleryPhotos,
  loadTourVideos,
  saveTourVideos,
  loadGroupPackages,
  saveGroupPackages,
  loadHeadOfficeInfo,
  saveHeadOfficeInfo,
  loadTravelSiteOptions,
  saveTravelSiteOptions,
  loadSyncFeed,
  saveSyncFeed,
} from './utils/travelContentStore';
import { Compass } from 'lucide-react';
import oceanWatermarkImg from './assets/images/tour_coxs_bazar_1794755953676.jpg';

const INITIAL_SEEDED_BOOKINGS: BookingInvoice[] = [];
const BOOKINGS_STORAGE_KEY = 'tctt_bookings_v1';
const PACKAGES_STORAGE_KEY = 'tctt_packages_v1';

const loadSavedBookings = (): BookingInvoice[] => {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_SEEDED_BOOKINGS;
};

const syncInitialPackagesWithBookings = (
  pkgs: TourPackage[],
  bookings: BookingInvoice[]
): TourPackage[] =>
  pkgs.map((pkg) => {
    const pkgBookings = bookings.filter((b) => b.packageId === pkg.id);
    if (pkgBookings.length === 0) return pkg;
    return {
      ...pkg,
      seats: pkg.seats.map((seat) => {
        const matchedBooking = pkgBookings.find((b) => b.selectedSeats.includes(seat.number));
        if (!matchedBooking) return seat;
        return {
          ...seat,
          isBooked: true,
          bookedBy: matchedBooking.passengerName,
          passengerPhone: matchedBooking.mobileNumber,
          invoiceId: matchedBooking.invoiceId,
        };
      }),
    };
  });

const LEGACY_PACKAGE_PRICE_UPDATES: Record<
  string,
  {
    old: [number, number, number, number];
    next: [number, number, number, number];
  }
> = {
  'coxs-bazar-deluxe': { old: [500, 500, 1000, 2000], next: [3199, 3199, 8400, 3199] },
  'sundarbans-cruise-wild': { old: [800, 800, 1600, 3200], next: [1699, 1699, 3399, 1699] },
  'sylhet-ratargul-jaflong': { old: [500, 500, 1000, 2000], next: [1699, 1699, 3399, 1699] },
  'sreemangal-tea-paradise': { old: [500, 500, 1000, 2000], next: [1699, 1699, 3399, 1699] },
  'rangamati-kaptai-lake': { old: [550, 550, 1100, 2200], next: [1699, 1699, 3399, 1699] },
  'bholaganj-sada-pathor': { old: [500, 500, 1000, 2000], next: [1699, 1699, 3399, 1699] },
  'sitakunda-chandranath-trail': { old: [450, 450, 900, 1800], next: [1699, 1699, 3399, 1699] },
  'bandarban-nilgiri-clouds': { old: [600, 600, 1200, 2400], next: [1699, 1699, 3399, 1699] },
  'tanguar-haor-houseboat': { old: [600, 600, 1200, 2400], next: [1699, 1699, 3399, 1699] },
  'panchagarh-tetulia-kanchenjunga': { old: [550, 550, 1100, 2200], next: [1699, 1699, 3399, 1699] },
  'dinajpur-kantajew-swapnapuri': { old: [500, 500, 1000, 2000], next: [1699, 1699, 3399, 1699] },
  'chattogram-patenga-beach': { old: [500, 500, 1000, 2000], next: [1699, 1699, 3399, 1699] },
  'mawa-ghat-padma-bridge': { old: [450, 450, 900, 1800], next: [1699, 1699, 3399, 1699] },
};

const DELETED_PKG_IDS_KEY = 'tctt_deleted_pkg_ids_v1';

const getDeletedPackageIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(DELETED_PKG_IDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.filter((id) => typeof id === 'string'));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
};

const NEW_DEFAULT_PACKAGE_IDS = new Set([
  'tanguar-haor-houseboat',
  'panchagarh-tetulia-kanchenjunga',
  'dinajpur-kantajew-swapnapuri',
  'chattogram-patenga-beach',
  'mawa-ghat-padma-bridge',
]);

const migrateLegacyPackagePrices = (pkgs: TourPackage[]): TourPackage[] => {
  const updated = pkgs.map((pkg) => {
    const migration = LEGACY_PACKAGE_PRICE_UPDATES[pkg.id];
    if (
      migration &&
      pkg.basePriceSingle === migration.old[0] &&
      pkg.basePriceFriends === migration.old[1] &&
      pkg.basePriceCouple === migration.old[2] &&
      pkg.basePriceFamily === migration.old[3]
    ) {
      return {
        ...pkg,
        basePriceSingle: migration.next[0],
        basePriceFriends: migration.next[1],
        basePriceCouple: migration.next[2],
        basePriceFamily: migration.next[3],
      };
    }
    return pkg;
  });

  const existingIds = new Set(updated.map((p) => p.id));
  const deletedIds = getDeletedPackageIds();
  const missingDefaults = INITIAL_PACKAGES.filter(
    (p) => NEW_DEFAULT_PACKAGE_IDS.has(p.id) && !existingIds.has(p.id) && !deletedIds.has(p.id)
  );
  if (missingDefaults.length === 0) return updated;

  const syncedMissing = syncInitialPackagesWithBookings(missingDefaults, loadSavedBookings());
  return [...updated, ...syncedMissing];
};

const loadSavedPackages = (): TourPackage[] => {
  try {
    const raw = localStorage.getItem(PACKAGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return migrateLegacyPackagePrices(parsed);
      }
    }
  } catch {
    // ignore storage errors
  }
  return syncInitialPackagesWithBookings(INITIAL_PACKAGES, loadSavedBookings());
};

const buildSyncActivityEntry = (
  category: VromonSyncCategory,
  title: string,
  detail: string,
  source: 'traveler' | 'admin'
): TravelSyncActivityItem => ({
  id: `SYNC-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  category,
  title,
  detail,
  source,
  timestamp: new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }),
});

export default function App() {
  // Always start on Landing Page ('traveler') — Admin or Member must log in with ID & Password
  const [currentView, setCurrentView] = useState<'traveler' | 'admin'>('traveler');

  // Always start at the top of the page when entering Traveler Site or switching views (no auto-scroll down)
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentView]);
  
  // Dual Language State: বাংলা ('bn') or English ('en')
  const [lang, setLang] = useState<Language>('bn');
  const isBn = lang === 'bn';

  const [packages, setPackages] = useState<TourPackage[]>(loadSavedPackages);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal State
  const [activeDetailPkg, setActiveDetailPkg] = useState<TourPackage | null>(null);
  const [bookingPkg, setBookingPkg] = useState<TourPackage | null>(null);
  const [bookingSelectedSeats, setBookingSelectedSeats] = useState<string[]>([]);
  const [isPortalLoginOpen, setIsPortalLoginOpen] = useState(false);
  const [portalLoginMode, setPortalLoginMode] = useState<'admin' | 'member'>('member');
  const [isMemberPermissionsModalOpen, setIsMemberPermissionsModalOpen] = useState(false);
  const [isDuePaymentModalOpen, setIsDuePaymentModalOpen] = useState(false);
  const [isDocSearchModalOpen, setIsDocSearchModalOpen] = useState(false);
  const [isTicketConfirmModalOpen, setIsTicketConfirmModalOpen] = useState(false);
  const [isManifestModalOpen, setIsManifestModalOpen] = useState(false);
  const [isPackageManagerModalOpen, setIsPackageManagerModalOpen] = useState(false);
  const [isFounderManagerModalOpen, setIsFounderManagerModalOpen] = useState(false);
  const [isBreakingNewsModalOpen, setIsBreakingNewsModalOpen] = useState(false);
  const [isMemberDirectoryModalOpen, setIsMemberDirectoryModalOpen] = useState(false);
  const [memberDirectoryInitialMode, setMemberDirectoryInitialMode] = useState<'list' | 'add'>('list');
  const [isStaffInboxOpen, setIsStaffInboxOpen] = useState(false);
  const [staffInboxInitialTab, setStaffInboxInitialTab] = useState<'inbox' | 'breaking' | 'members'>('inbox');
  const [activeGroupFolder, setActiveGroupFolder] = useState<GroupFolderType | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isHeadOfficeOpen, setIsHeadOfficeOpen] = useState(false);
  const [isVromonFolderOpen, setIsVromonFolderOpen] = useState(false);
  const [vromonInitialTab, setVromonInitialTab] = useState<VromonTab>('folders');
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Lifted Shared Traveler Site State (Auto-synced between Traveler Site & Admin Vromon Folder)
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhotoItem[]>(loadGalleryPhotos);
  const [tourVideos, setTourVideos] = useState<TourVideoItem[]>(loadTourVideos);
  const [groupPackages, setGroupPackages] = useState<GroupPackageItem[]>(loadGroupPackages);
  const [headOffice, setHeadOffice] = useState<HeadOfficeInfo>(loadHeadOfficeInfo);
  const [siteOptions, setSiteOptions] = useState<TravelSiteOptions>(loadTravelSiteOptions);
  const [vromonSyncFeed, setVromonSyncFeed] = useState<TravelSyncActivityItem[]>(loadSyncFeed);

  const siteVersionRef = useRef<number>(0);
  const packagesRef = useRef<TourPackage[]>(packages);
  useEffect(() => {
    packagesRef.current = packages;
    try {
      localStorage.setItem(PACKAGES_STORAGE_KEY, JSON.stringify(packages));
    } catch {
      // ignore localStorage quota errors
    }
  }, [packages]);

  const galleryPhotosRef = useRef<GalleryPhotoItem[]>(galleryPhotos);
  useEffect(() => {
    galleryPhotosRef.current = galleryPhotos;
    saveGalleryPhotos(galleryPhotos);
  }, [galleryPhotos]);

  const tourVideosRef = useRef<TourVideoItem[]>(tourVideos);
  useEffect(() => {
    tourVideosRef.current = tourVideos;
    saveTourVideos(tourVideos);
  }, [tourVideos]);

  const groupPackagesRef = useRef<GroupPackageItem[]>(groupPackages);
  useEffect(() => {
    groupPackagesRef.current = groupPackages;
    saveGroupPackages(groupPackages);
  }, [groupPackages]);

  useEffect(() => {
    saveHeadOfficeInfo(headOffice);
  }, [headOffice]);

  useEffect(() => {
    saveTravelSiteOptions(siteOptions);
  }, [siteOptions]);

  const vromonSyncFeedRef = useRef<TravelSyncActivityItem[]>(vromonSyncFeed);
  useEffect(() => {
    vromonSyncFeedRef.current = vromonSyncFeed;
    saveSyncFeed(vromonSyncFeed);
  }, [vromonSyncFeed]);

  // Cross-tab live sync listener (same-browser instant fallback)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === PACKAGES_STORAGE_KEY) setPackages(loadSavedPackages());
      if (e.key === STORAGE_KEYS.GALLERY) setGalleryPhotos(loadGalleryPhotos());
      if (e.key === STORAGE_KEYS.VIDEOS) setTourVideos(loadTourVideos());
      if (e.key === STORAGE_KEYS.GROUP_PACKAGES) setGroupPackages(loadGroupPackages());
      if (e.key === STORAGE_KEYS.HEAD_OFFICE) setHeadOffice(loadHeadOfficeInfo());
      if (e.key === STORAGE_KEYS.SITE_OPTIONS) setSiteOptions(loadTravelSiteOptions());
      if (e.key === STORAGE_KEYS.SYNC_FEED) setVromonSyncFeed(loadSyncFeed());
      if (e.key === BOOKINGS_STORAGE_KEY) {
        const syncedBookings = loadSavedBookings();
        setRecentBookings(syncedBookings);
        setPackages((prev) => syncInitialPackagesWithBookings(prev, syncedBookings));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const recordVromonActivity = useCallback(
    (
      category: VromonSyncCategory,
      title: string,
      detail: string,
      source: 'traveler' | 'admin' = currentView
    ) => {
      const entry = buildSyncActivityEntry(category, title, detail, source);
      const next = [entry, ...vromonSyncFeedRef.current].slice(0, 60);
      vromonSyncFeedRef.current = next;
      setVromonSyncFeed(next);
      return entry;
    },
    [currentView]
  );

  // Breaking News & Member Directory State (Persisted on backend + localStorage synced)
  const [breakingNews, setBreakingNews] = useState<BreakingNewsItem[]>(() =>
    loadLocalBreakingNews()
  );
  const [directoryMembers, setDirectoryMembers] = useState<DirectoryMember[]>(() =>
    loadLocalDirectoryMembers()
  );

  // Private Chat State (Visitor isolated thread + Staff Inbox for Admin & Members)
  const [visitorToken, setVisitorToken] = useState<string>(() => getOrCreateVisitorToken());
  const [visitorProfile, setVisitorProfile] = useState<{ name: string; phone: string }>(() =>
    getSavedVisitorProfile()
  );
  const [myThread, setMyThread] = useState<PrivateChatThread | null>(null);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(() => getSavedStaffSession());
  const [staffThreads, setStaffThreads] = useState<PrivateChatThread[]>([]);

  const refreshBreakingNews = useCallback(async () => {
    try {
      const items = await fetchBreakingNews();
      setBreakingNews(items);
    } catch {
      // ignore transient network errors
    }
  }, []);

  const refreshDirectoryMembers = useCallback(async () => {
    try {
      const members = await fetchDirectoryMembers();
      setDirectoryMembers(members);
    } catch {
      // ignore transient network errors
    }
  }, []);

  const refreshVisitorThread = useCallback(async () => {
    try {
      const thread = await fetchMyThread(visitorToken);
      setMyThread(thread);
    } catch {
      // ignore transient network errors
    }
  }, [visitorToken]);

  const refreshStaffSessionMe = useCallback(async () => {
    if (!staffSession?.token) return;
    try {
      const fresh = await fetchStaffMe(staffSession.token);
      setStaffSession((prev) => {
        if (!prev) return prev;
        const prevPerms = JSON.stringify(prev.permissions || []);
        const nextPerms = JSON.stringify(fresh.permissions || []);
        if (
          prev.role === fresh.role &&
          prev.name === fresh.name &&
          prev.memberId === fresh.memberId &&
          prevPerms === nextPerms
        ) {
          return prev;
        }
        saveStaffSession(fresh);
        return fresh;
      });
    } catch {
      saveStaffSession(null);
      setStaffSession(null);
      setStaffThreads([]);
      setCurrentView('traveler');
    }
  }, [staffSession?.token]);

  const refreshStaffThreads = useCallback(async () => {
    if (!staffSession) {
      setStaffThreads([]);
      return;
    }
    if (staffSession.role !== 'admin' && !staffSession.permissions?.includes('visitor_chat')) {
      setStaffThreads([]);
      return;
    }
    try {
      const list = await fetchStaffThreads(staffSession.token);
      setStaffThreads(list);
    } catch {
      // Only clear session if token itself is invalid/revoked (refreshStaffSessionMe verifies)
    }
  }, [staffSession]);

  const applyRemoteSiteState = useCallback((state: RemoteSiteState) => {
    if (!state || typeof state !== 'object') return;
    if (typeof state.version === 'number') {
      if (state.version < siteVersionRef.current) return;
      siteVersionRef.current = state.version;
    }

    const nextBookings = Array.isArray(state.bookings) ? state.bookings : null;
    if (nextBookings) {
      recentBookingsRef.current = nextBookings;
      setRecentBookings(nextBookings);
    }

    if (Array.isArray(state.packages)) {
      const migrated = migrateLegacyPackagePrices(state.packages);
      packagesRef.current = migrated;
      setPackages(migrated);
    } else if (nextBookings) {
      const hydrated = syncInitialPackagesWithBookings(INITIAL_PACKAGES, nextBookings);
      packagesRef.current = hydrated;
      setPackages(hydrated);
    }

    if (Array.isArray(state.groupPackages)) {
      groupPackagesRef.current = state.groupPackages;
      setGroupPackages(state.groupPackages);
    }
    if (Array.isArray(state.galleryPhotos)) {
      galleryPhotosRef.current = state.galleryPhotos;
      setGalleryPhotos(state.galleryPhotos);
    }
    if (Array.isArray(state.tourVideos)) {
      tourVideosRef.current = state.tourVideos;
      setTourVideos(state.tourVideos);
    }
    if (state.headOffice && typeof state.headOffice === 'object') {
      setHeadOffice({ ...DEFAULT_HEAD_OFFICE_INFO, ...state.headOffice });
    }
    if (state.siteOptions && typeof state.siteOptions === 'object') {
      setSiteOptions({ ...DEFAULT_TRAVEL_SITE_OPTIONS, ...state.siteOptions });
    }
    if (Array.isArray(state.founders)) {
      foundersRef.current = state.founders;
      setFounders(state.founders);
    }
    if (Array.isArray(state.syncFeed)) {
      vromonSyncFeedRef.current = state.syncFeed;
      setVromonSyncFeed(state.syncFeed);
    }
    if (Array.isArray(state.breakingNews)) {
      saveLocalBreakingNews(state.breakingNews);
      setBreakingNews(state.breakingNews);
    }
    if (Array.isArray(state.directoryMembers)) {
      saveLocalDirectoryMembers(state.directoryMembers);
      setDirectoryMembers(state.directoryMembers);
    }
  }, []);

  const applyRemoteSitePatch = useCallback(
    (patch: { section: SiteSectionKey; data: unknown; version: number; updatedAt: string }) => {
      if (!patch || !patch.section) return;
      if (typeof patch.version === 'number') {
        if (patch.version < siteVersionRef.current) return;
        siteVersionRef.current = Math.max(siteVersionRef.current, patch.version);
      }

      const { section, data } = patch;
      if (section === 'packages' && Array.isArray(data)) {
        const next = data as TourPackage[];
        packagesRef.current = next;
        setPackages(next);
      } else if (section === 'groupPackages' && Array.isArray(data)) {
        const next = data as GroupPackageItem[];
        groupPackagesRef.current = next;
        setGroupPackages(next);
      } else if (section === 'galleryPhotos' && Array.isArray(data)) {
        const next = data as GalleryPhotoItem[];
        galleryPhotosRef.current = next;
        setGalleryPhotos(next);
      } else if (section === 'tourVideos' && Array.isArray(data)) {
        const next = data as TourVideoItem[];
        tourVideosRef.current = next;
        setTourVideos(next);
      } else if (section === 'headOffice' && data && typeof data === 'object') {
        setHeadOffice({ ...DEFAULT_HEAD_OFFICE_INFO, ...(data as Partial<HeadOfficeInfo>) });
      } else if (section === 'siteOptions' && data && typeof data === 'object') {
        setSiteOptions({
          ...DEFAULT_TRAVEL_SITE_OPTIONS,
          ...(data as Partial<TravelSiteOptions>),
        });
      } else if (section === 'founders' && Array.isArray(data)) {
        const next = data as FounderMember[];
        foundersRef.current = next;
        setFounders(next);
      } else if (section === 'bookings' && Array.isArray(data)) {
        const next = data as BookingInvoice[];
        recentBookingsRef.current = next;
        setRecentBookings(next);
      } else if (section === 'syncFeed' && Array.isArray(data)) {
        const next = data as TravelSyncActivityItem[];
        vromonSyncFeedRef.current = next;
        setVromonSyncFeed(next);
      } else if (section === 'breakingNews' && Array.isArray(data)) {
        const next = data as BreakingNewsItem[];
        saveLocalBreakingNews(next);
        setBreakingNews(next);
      } else if (section === 'directoryMembers' && Array.isArray(data)) {
        const next = data as DirectoryMember[];
        saveLocalDirectoryMembers(next);
        setDirectoryMembers(next);
      }
    },
    []
  );

  const refreshSiteState = useCallback(
    async (forceFull = false) => {
      try {
        const res = await fetchSiteState(forceFull ? undefined : siteVersionRef.current);
        if (!res.unchanged && res.state) {
          applyRemoteSiteState(res.state);
        }
      } catch {
        // ignore transient network errors
      }
    },
    [applyRemoteSiteState]
  );

  useEffect(() => {
    void refreshVisitorThread();
  }, [refreshVisitorThread]);

  useEffect(() => {
    void refreshSiteState(true);
    void refreshBreakingNews();
    void refreshDirectoryMembers();
  }, [refreshSiteState, refreshBreakingNews, refreshDirectoryMembers]);

  useEffect(() => {
    if (staffSession?.token) {
      void refreshStaffSessionMe();
      void refreshStaffThreads();
    }
  }, [staffSession?.token, refreshStaffSessionMe, refreshStaffThreads]);

  // Real-time WebSocket sync (Global live site updates + strictly isolated chat)
  useEffect(() => {
    if (staffSession?.token) {
      return connectPrivateChatSocket({
        staffToken: staffSession.token,
        onStaffThreads: (threads) => setStaffThreads(threads),
        onSiteFullState: applyRemoteSiteState,
        onSiteStatePatch: applyRemoteSitePatch,
        onAuthError: () => {
          saveStaffSession(null);
          setStaffSession(null);
          setStaffThreads([]);
          setCurrentView('traveler');
        },
      });
    }
    return connectPrivateChatSocket({
      visitorToken,
      onMyThread: (thread) => setMyThread(thread),
      onSiteFullState: applyRemoteSiteState,
      onSiteStatePatch: applyRemoteSitePatch,
    });
  }, [staffSession?.token, visitorToken, applyRemoteSiteState, applyRemoteSitePatch]);

  // Instant sync on tab focus/visibility + periodic fallback check
  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshSiteState(false);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const timer = setInterval(() => {
      void refreshSiteState(false);
      if (staffSession) {
        void refreshStaffSessionMe();
        void refreshStaffThreads();
      } else if (currentView === 'traveler') {
        void refreshVisitorThread();
      }
    }, 4000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(timer);
    };
  }, [
    currentView,
    staffSession,
    refreshSiteState,
    refreshStaffSessionMe,
    refreshStaffThreads,
    refreshVisitorThread,
  ]);

  const isAdminLoggedIn = staffSession?.role === 'admin';
  const hasPerm = useCallback(
    (key: MemberPermissionKey): boolean =>
      staffSession?.role === 'admin' || Boolean(staffSession?.permissions?.includes(key)),
    [staffSession]
  );

  const canEditGalleryVideo = currentView === 'admin' && Boolean(staffSession) && hasPerm('gallery_video');
  const canEditGroupPackages = currentView === 'admin' && Boolean(staffSession) && hasPerm('group_packages');
  const canEditPackages = currentView === 'admin' && Boolean(staffSession) && hasPerm('packages_manage');

  const handleSaveBreakingNews = async (items: BreakingNewsItem[]) => {
    const saved = await saveBreakingNewsList(items, staffSession?.token);
    setBreakingNews(saved);
    const activeTop = saved.find((b) => b.isActive);
    if (activeTop) {
      recordVromonActivity('breaking', activeTop.text.slice(0, 60), 'ব্রেকিং নিউজ আপডেট');
    }
  };

  const handleAddGalleryPhoto = (photo: GalleryPhotoItem) => {
    if (!canEditGalleryVideo || !staffSession?.token) return;
    const next = [photo, ...galleryPhotosRef.current];
    galleryPhotosRef.current = next;
    setGalleryPhotos(next);
    const syncEntry = recordVromonActivity(
      'gallery',
      photo.title || 'গ্যালারিতে নতুন ছবি যুক্ত',
      photo.location || 'ফটো গ্যালারি',
      photo.addedFrom ?? currentView
    );
    void saveSiteSection('galleryPhotos', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleUpdateGalleryPhoto = (photo: GalleryPhotoItem) => {
    if (!canEditGalleryVideo || !staffSession?.token) return;
    const next = galleryPhotosRef.current.map((p) => (p.id === photo.id ? photo : p));
    galleryPhotosRef.current = next;
    setGalleryPhotos(next);
    const syncEntry = recordVromonActivity(
      'gallery',
      photo.title ? `${photo.title} (ইডিট)` : 'গ্যালারি ছবি আপডেট',
      photo.location || 'ফটো গ্যালারি'
    );
    void saveSiteSection('galleryPhotos', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleDeleteGalleryPhoto = (id: string) => {
    if (!canEditGalleryVideo || !staffSession?.token) return;
    const next = galleryPhotosRef.current.filter((p) => p.id !== id);
    galleryPhotosRef.current = next;
    setGalleryPhotos(next);
    const syncEntry = recordVromonActivity('gallery', 'গ্যালারি থেকে ছবি ডিলিট', 'ফটো গ্যালারি');
    void saveSiteSection('galleryPhotos', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleAddTourVideo = (video: TourVideoItem) => {
    if (!canEditGalleryVideo || !staffSession?.token) return;
    const next = [video, ...tourVideosRef.current];
    tourVideosRef.current = next;
    setTourVideos(next);
    const syncEntry = recordVromonActivity(
      'video',
      video.title,
      video.location,
      video.addedFrom ?? currentView
    );
    void saveSiteSection('tourVideos', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleUpdateTourVideo = (video: TourVideoItem) => {
    if (!canEditGalleryVideo || !staffSession?.token) return;
    const next = tourVideosRef.current.map((v) => (v.id === video.id ? video : v));
    tourVideosRef.current = next;
    setTourVideos(next);
    const syncEntry = recordVromonActivity('video', `${video.title} (ইডিট)`, video.location);
    void saveSiteSection('tourVideos', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleDeleteTourVideo = (id: string) => {
    if (!canEditGalleryVideo || !staffSession?.token) return;
    const next = tourVideosRef.current.filter((v) => v.id !== id);
    tourVideosRef.current = next;
    setTourVideos(next);
    const syncEntry = recordVromonActivity('video', 'ভিডিও তালিকা থেকে ডিলিট', 'ভ্রমণ ভিডিও');
    void saveSiteSection('tourVideos', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleAddGroupPackage = (item: GroupPackageItem) => {
    if (!canEditGroupPackages || !staffSession?.token) return;
    const next = [item, ...groupPackagesRef.current];
    groupPackagesRef.current = next;
    setGroupPackages(next);
    const syncEntry = recordVromonActivity(
      item.folderType,
      item.title,
      `${item.destination} • ৳${item.pricePerPerson}`,
      item.addedFrom ?? currentView
    );
    void saveSiteSection('groupPackages', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleUpdateGroupPackage = (item: GroupPackageItem) => {
    if (!canEditGroupPackages || !staffSession?.token) return;
    const next = groupPackagesRef.current.map((p) => (p.id === item.id ? item : p));
    groupPackagesRef.current = next;
    setGroupPackages(next);
    const syncEntry = recordVromonActivity(
      item.folderType,
      `${item.title} (ইডিট)`,
      `${item.destination} • ৳${item.pricePerPerson}`
    );
    void saveSiteSection('groupPackages', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleDeleteGroupPackage = (id: string) => {
    if (!canEditGroupPackages || !staffSession?.token) return;
    const next = groupPackagesRef.current.filter((p) => p.id !== id);
    groupPackagesRef.current = next;
    setGroupPackages(next);
    const syncEntry = recordVromonActivity('school_college', 'গ্রুপ প্যাকেজ ডিলিট', id);
    void saveSiteSection('groupPackages', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleAddDirectoryMember = async (
    payload: Omit<DirectoryMember, 'id' | 'createdAt'>
  ) => {
    const created = await createDirectoryMember(payload, staffSession?.token);
    setDirectoryMembers((prev) => [created, ...prev]);
  };

  const handleUpdateDirectoryMember = async (
    id: string,
    payload: Partial<Omit<DirectoryMember, 'id' | 'createdAt'>>
  ) => {
    const updated = await updateDirectoryMember(id, payload, staffSession?.token);
    setDirectoryMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
  };

  const handleDeleteDirectoryMember = async (id: string) => {
    await deleteDirectoryMember(id, staffSession?.token);
    setDirectoryMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateVisitorProfile = (name: string, phone: string) => {
    setVisitorProfile({ name, phone });
    saveVisitorProfile(name, phone);
  };

  const handleSendVisitorMessage = async (text: string, name?: string, phone?: string) => {
    const cleanName = (name ?? visitorProfile.name).trim();
    if (!cleanName) {
      throw new Error(isBn ? 'মেসেজ পাঠাতে প্রথমে আপনার নাম লিখুন।' : 'Please enter your name first.');
    }
    const cleanPhone = (phone ?? visitorProfile.phone).trim();
    const updatedThread = await sendVisitorMessage({
      visitorToken,
      visitorName: cleanName,
      visitorPhone: cleanPhone,
      text,
    });
    setMyThread(updatedThread);
    recordVromonActivity('chat', `${cleanName} মেসেজ দিয়েছেন`, 'নতুন গোপন মেসেজ (ইনবক্স দেখুন)', 'traveler');
    if (staffSession) {
      void refreshStaffThreads();
    }
  };

  const handleResetVisitorSession = () => {
    const freshToken = rotateVisitorToken();
    clearVisitorProfile();
    setVisitorProfile({ name: '', phone: '' });
    setVisitorToken(freshToken);
    setMyThread(null);
  };

  const handlePortalLogin = async (
    mode: 'admin' | 'member',
    identifier: string,
    pin: string
  ) => {
    const session = await staffLogin({ mode, identifier, pin });
    saveStaffSession(session);
    setStaffSession(session);
    setIsPortalLoginOpen(false);
    setCurrentView('admin');
    try {
      const list = await fetchStaffThreads(session.token);
      setStaffThreads(list);
    } catch {
      setStaffThreads([]);
    }
  };

  const handleStaffLogin = async (identifier: string, pin: string) => {
    const session = await staffLogin({ identifier, pin });
    saveStaffSession(session);
    setStaffSession(session);
    const list = await fetchStaffThreads(session.token);
    setStaffThreads(list);
  };

  const handleStaffLogout = () => {
    saveStaffSession(null);
    setStaffSession(null);
    setStaffThreads([]);
    setIsMemberPermissionsModalOpen(false);
    setIsStaffInboxOpen(false);
    setIsBreakingNewsModalOpen(false);
    setIsMemberDirectoryModalOpen(false);
    setIsVromonFolderOpen(false);
    setIsTicketConfirmModalOpen(false);
    setIsPackageManagerModalOpen(false);
    setIsFounderManagerModalOpen(false);
    setCurrentView('traveler');
  };

  const handleToggleView = (nextView: 'traveler' | 'admin') => {
    if (nextView === 'traveler') {
      setCurrentView('traveler');
      return;
    }
    if (staffSession?.role === 'admin') {
      setCurrentView('admin');
      return;
    }
    setPortalLoginMode('admin');
    setIsPortalLoginOpen(true);
  };

  const handleOpenMemberPortal = () => {
    if (staffSession?.role === 'member') {
      setCurrentView('admin');
      return;
    }
    setPortalLoginMode('member');
    setIsPortalLoginOpen(true);
  };

  const handleSendStaffReply = async (threadId: string, text: string) => {
    if (!staffSession) return;
    const updated = await sendStaffReply(staffSession.token, { threadId, text });
    setStaffThreads((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    void refreshVisitorThread();
  };

  const handleMarkThreadRead = useCallback(
    (threadId: string) => {
      if (!staffSession?.token) return;
      updateThreadStatus(staffSession.token, threadId, { clearUnread: true })
        .then((updated) => {
          setStaffThreads((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        })
        .catch(() => {
          // ignore
        });
    },
    [staffSession?.token]
  );

  const unreadStaffChatCount = staffThreads.reduce((sum, t) => sum + (t.unreadByStaff || 0), 0);

  // Founders state persisted in localStorage
  const [founders, setFounders] = useState<FounderMember[]>(() => {
    try {
      const savedV5 = localStorage.getItem('tctt_founders_v5');
      if (savedV5) {
        const parsed = JSON.parse(savedV5);
        if (Array.isArray(parsed)) return parsed;
      }
      const savedPrevRaw =
        localStorage.getItem('tctt_founders_v4') ||
        localStorage.getItem('tctt_founders_v3') ||
        localStorage.getItem('tctt_founders_v2');
      if (savedPrevRaw) {
        const parsed = JSON.parse(savedPrevRaw);
        if (Array.isArray(parsed)) {
          const withoutDefaultLogoFourth = parsed.filter(
            (f: FounderMember) =>
              !(f.id === 'FND-04' && f.photo === '/assets/aistudio/Logo_1f6b561d.jpg')
          );
          const mergedCore = INITIAL_FOUNDERS.map((defaultFounder, idx) => {
            const existing =
              withoutDefaultLogoFourth.find((f: FounderMember) => f.id === defaultFounder.id) ||
              withoutDefaultLogoFourth[idx];
            return {
              ...defaultFounder,
              photo: existing?.photo || defaultFounder.photo,
              designation: existing?.designation || defaultFounder.designation,
            };
          });
          const extraFounders = withoutDefaultLogoFourth.filter(
            (f: FounderMember, idx: number) =>
              idx >= 3 && !INITIAL_FOUNDERS.some((df) => df.id === f.id)
          );
          return [...mergedCore, ...extraFounders];
        }
      }
    } catch {
      // ignore localStorage read errors
    }
    return INITIAL_FOUNDERS;
  });

  const foundersRef = useRef<FounderMember[]>(founders);
  useEffect(() => {
    foundersRef.current = founders;
    try {
      localStorage.setItem('tctt_founders_v5', JSON.stringify(founders));
    } catch {
      // ignore localStorage quota errors
    }
  }, [founders]);

  const handleAddFounder = (member: FounderMember) => {
    if (!staffSession?.token || !hasPerm('founders_manage') || currentView !== 'admin') return;
    const next = [...foundersRef.current, member];
    foundersRef.current = next;
    setFounders(next);
    const syncEntry = recordVromonActivity('founder', `${member.name} যুক্ত`, member.designation);
    void saveSiteSection('founders', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleUpdateFounder = (updated: FounderMember) => {
    if (!staffSession?.token || !hasPerm('founders_manage') || currentView !== 'admin') return;
    const next = foundersRef.current.map((f) => (f.id === updated.id ? updated : f));
    foundersRef.current = next;
    setFounders(next);
    const syncEntry = recordVromonActivity(
      'founder',
      `${updated.name} (ইডিট)`,
      updated.designation
    );
    void saveSiteSection('founders', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleDeleteFounder = (id: string) => {
    if (!staffSession?.token || !hasPerm('founders_manage') || currentView !== 'admin') return;
    const next = foundersRef.current.filter((f) => f.id !== id);
    foundersRef.current = next;
    setFounders(next);
    const syncEntry = recordVromonActivity('founder', 'প্রতিষ্ঠাতা ডিলিট', id);
    void saveSiteSection('founders', next, staffSession.token, syncEntry).catch(() => {});
  };
  
  // Invoices & Bookings history (persisted on server + localStorage mirror)
  const [recentBookings, setRecentBookings] = useState<BookingInvoice[]>(loadSavedBookings);
  const recentBookingsRef = useRef<BookingInvoice[]>(recentBookings);

  useEffect(() => {
    recentBookingsRef.current = recentBookings;
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(recentBookings));
    } catch {
      // ignore localStorage quota errors
    }
  }, [recentBookings]);

  // Package CRUD Handlers (Add, Edit, Delete — Admin & Member only, immediately broadcast to Customer site)
  const handleAddPackage = (newPkg: TourPackage) => {
    if (!canEditPackages || !staffSession?.token) return;
    const next = [newPkg, ...packagesRef.current];
    packagesRef.current = next;
    setPackages(next);
    const syncEntry = recordVromonActivity(
      'package',
      newPkg.title,
      `${newPkg.destination} • ৳${newPkg.basePriceSingle}`
    );
    void saveSiteSection('packages', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleUpdatePackage = (updatedPkg: TourPackage) => {
    if (!canEditPackages || !staffSession?.token) return;
    const next = packagesRef.current.map((p) => (p.id === updatedPkg.id ? updatedPkg : p));
    packagesRef.current = next;
    setPackages(next);
    setActiveDetailPkg((prev) => (prev?.id === updatedPkg.id ? updatedPkg : prev));
    setBookingPkg((prev) => (prev?.id === updatedPkg.id ? updatedPkg : prev));
    const syncEntry = recordVromonActivity('package', `${updatedPkg.title} (ইডিট)`, updatedPkg.destination);
    void saveSiteSection('packages', next, staffSession.token, syncEntry).catch(() => {});
  };

  const handleDeletePackage = (packageId: string) => {
    if (!canEditPackages || !staffSession?.token) return;
    try {
      const deletedIds = getDeletedPackageIds();
      deletedIds.add(packageId);
      localStorage.setItem(DELETED_PKG_IDS_KEY, JSON.stringify(Array.from(deletedIds)));
    } catch {
      // ignore storage errors
    }
    const next = packagesRef.current.filter((p) => p.id !== packageId);
    packagesRef.current = next;
    setPackages(next);
    setActiveDetailPkg((prev) => (prev?.id === packageId ? null : prev));
    setBookingPkg((prev) => (prev?.id === packageId ? null : prev));
    const syncEntry = recordVromonActivity('package', 'প্যাকেজ ডিলিট', packageId);
    void saveSiteSection('packages', next, staffSession.token, syncEntry).catch(() => {});
  };

  // Filter packages based on search query and category
  const filteredPackages = packages.filter((pkg) => {
    const matchesSearch = 
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.englishTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.englishDestination.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCategory === 'sea') {
      return pkg.destination.includes('কক্সবাজার') || pkg.englishDestination.includes('Cox');
    }
    if (selectedCategory === 'hill') {
      return pkg.destination.includes('সাজেক') || pkg.englishDestination.includes('Sajek');
    }
    if (selectedCategory === 'forest') {
      return pkg.destination.includes('সুন্দরবন') || pkg.englishDestination.includes('Sundarbans');
    }
    if (selectedCategory === 'river') {
      return pkg.destination.includes('সিলেট') || pkg.englishDestination.includes('Sylhet');
    }
    if (selectedCategory === 'sreemangal') {
      return pkg.destination.includes('শ্রীমঙ্গল') || pkg.englishDestination.includes('Sreemangal');
    }
    if (selectedCategory === 'rangamati') {
      return (
        pkg.id === 'rangamati-kaptai-lake' ||
        (!pkg.destination.includes('সাজেক') &&
          (pkg.destination.includes('রাঙ্গামাটি') || pkg.englishDestination.includes('Rangamati')))
      );
    }
    if (selectedCategory === 'bholaganj') {
      return pkg.destination.includes('ভোলাগঞ্জ') || pkg.englishDestination.includes('Bholaganj');
    }
    if (selectedCategory === 'sitakunda') {
      return pkg.destination.includes('সীতাকুন্ড') || pkg.englishDestination.includes('Sitakunda');
    }
    if (selectedCategory === 'bandarban') {
      return pkg.destination.includes('বান্দরবন') || pkg.englishDestination.includes('Bandarban');
    }
    if (selectedCategory === 'tanguar') {
      return pkg.destination.includes('টাঙ্গুয়ার') || pkg.englishDestination.includes('Tanguar');
    }
    if (selectedCategory === 'panchagarh') {
      return pkg.destination.includes('পঞ্চগড়') || pkg.englishDestination.includes('Panchagarh');
    }
    if (selectedCategory === 'dinajpur') {
      return pkg.destination.includes('দিনাজপুর') || pkg.englishDestination.includes('Dinajpur');
    }
    if (selectedCategory === 'chattogram') {
      return pkg.destination.includes('চট্টগ্রাম') || pkg.englishDestination.includes('Chattogram');
    }
    if (selectedCategory === 'mawa') {
      return pkg.destination.includes('মাওয়া') || pkg.englishDestination.includes('Mawa');
    }
    return true;
  });

  const handleOpenDetailModal = (pkg: TourPackage) => {
    setActiveDetailPkg(pkg);
  };

  const handleProceedToBooking = (pkg: TourPackage, selectedSeats: string[]) => {
    setActiveDetailPkg(null);
    setBookingPkg(pkg);
    setBookingSelectedSeats(selectedSeats);
  };

  // When a booking is confirmed:
  // - Mark all selected seats permanently as booked (Red)
  // - Persist to server so all Customer & Admin devices update immediately
  const handleConfirmBooking = (newInvoice: BookingInvoice) => {
    const basePackagesSnapshot = packagesRef.current;
    const nextBookings = [newInvoice, ...recentBookingsRef.current];
    recentBookingsRef.current = nextBookings;
    setRecentBookings(nextBookings);

    const syncEntry = recordVromonActivity(
      'booking',
      `টিকেট বুকিং: ${newInvoice.passengerName}`,
      `${newInvoice.destinationName} (${newInvoice.selectedSeats.join(', ')}) • ৳${newInvoice.totalCost}`
    );

    const nextPackages = basePackagesSnapshot.map((p) => {
      if (p.id !== newInvoice.packageId) return p;
      return {
        ...p,
        seats: p.seats.map((s) =>
          newInvoice.selectedSeats.includes(s.number)
            ? {
                ...s,
                isBooked: true,
                bookedBy: newInvoice.passengerName,
                passengerPhone: newInvoice.mobileNumber,
                invoiceId: newInvoice.invoiceId,
              }
            : s
        ),
      };
    });
    packagesRef.current = nextPackages;
    setPackages(nextPackages);

    void createBookingOnServer(newInvoice, basePackagesSnapshot, syncEntry)
      .then((res) => {
        siteVersionRef.current = Math.max(siteVersionRef.current, res.version);
        if (Array.isArray(res.bookings)) {
          recentBookingsRef.current = res.bookings;
          setRecentBookings(res.bookings);
        }
        if (Array.isArray(res.packages)) {
          packagesRef.current = res.packages;
          setPackages(res.packages);
        }
      })
      .catch(() => {
        void refreshSiteState(true);
      });
  };

  // Seat update tool: Only Admin can unlock an already-booked seat!
  const handleUpdatePackageSeats = (packageId: string, updatedSeats: Seat[]) => {
    if (!staffSession?.token || (!isAdminLoggedIn && !hasPerm('seat_control') && !hasPerm('packages_manage'))) {
      return;
    }
    const basePackagesSnapshot = packagesRef.current;
    let finalSeatsForServer: Seat[] = updatedSeats;
    const nextPackages = basePackagesSnapshot.map((p) => {
      if (p.id !== packageId) return p;
      if (!isAdminLoggedIn) {
        const safeSeats = p.seats.map((existingSeat) => {
          const nextSeat = updatedSeats.find((s) => s.number === existingSeat.number);
          if (existingSeat.isBooked && nextSeat && !nextSeat.isBooked) {
            return existingSeat;
          }
          return nextSeat || existingSeat;
        });
        finalSeatsForServer = safeSeats;
        return { ...p, seats: safeSeats };
      }
      return { ...p, seats: updatedSeats };
    });

    packagesRef.current = nextPackages;
    setPackages(nextPackages);

    void savePackageSeatsOnServer(
      packageId,
      finalSeatsForServer,
      staffSession.token,
      basePackagesSnapshot
    )
      .then((res) => {
        siteVersionRef.current = Math.max(siteVersionRef.current, res.version);
        if (Array.isArray(res.packages)) {
          packagesRef.current = res.packages;
          setPackages(res.packages);
        }
      })
      .catch(() => {
        void refreshSiteState(true);
      });
  };

  // Staff Payment Verification Tick/Untick (Admin or Member inside Admin Portal ONLY — never on Traveler site)
  const handleVerifyBookingPayment = useCallback(
    (invoiceId: string, verified: boolean) => {
      if (!staffSession || currentView !== 'admin') return;

      const verifiedAtText = new Date().toLocaleString(isBn ? 'bn-BD' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const nextBookings = recentBookingsRef.current.map((inv) =>
        inv.invoiceId === invoiceId
          ? {
              ...inv,
              paymentVerified: verified,
              verifiedBy: verified ? staffSession.name : undefined,
              verifiedAt: verified ? verifiedAtText : undefined,
            }
          : inv
      );
      recentBookingsRef.current = nextBookings;
      setRecentBookings(nextBookings);

      void verifyBookingPaymentOnServer(invoiceId, verified, staffSession.token, verifiedAtText)
        .then((res) => {
          siteVersionRef.current = Math.max(siteVersionRef.current, res.version);
          if (Array.isArray(res.bookings)) {
            recentBookingsRef.current = res.bookings;
            setRecentBookings(res.bookings);
          }
        })
        .catch(() => {});
    },
    [staffSession, currentView, isBn]
  );

  // Strict Admin-Only Ticket/Invoice Edit handler
  const handleUpdateInvoice = (updatedInvoice: BookingInvoice) => {
    if (!isAdminLoggedIn || !staffSession?.token) return;
    const nextBookings = recentBookingsRef.current.map((inv) =>
      inv.invoiceId === updatedInvoice.invoiceId ? updatedInvoice : inv
    );
    recentBookingsRef.current = nextBookings;
    setRecentBookings(nextBookings);

    void updateBookingInvoiceOnServer(updatedInvoice, staffSession.token)
      .then((res) => {
        siteVersionRef.current = Math.max(siteVersionRef.current, res.version);
        if (Array.isArray(res.bookings)) {
          recentBookingsRef.current = res.bookings;
          setRecentBookings(res.bookings);
        }
      })
      .catch(() => {});
  };

  // Persist live download/print timestamp on every download/print action
  const handleRecordDownloadTime = useCallback((invoiceId: string, downloadedAt: string) => {
    const nextBookings = recentBookingsRef.current.map((inv) =>
      inv.invoiceId === invoiceId ? { ...inv, lastDownloadedAt: downloadedAt } : inv
    );
    recentBookingsRef.current = nextBookings;
    setRecentBookings(nextBookings);

    void recordDownloadTimeOnServer(invoiceId, downloadedAt).catch(() => {});
  }, []);

  // Customer Due Payment Request submission (does not auto-edit paid/due until Admin confirms)
  const handleSubmitDuePaymentRequest = useCallback(
    (invoiceId: string, req: NonNullable<BookingInvoice['duePaymentRequest']>) => {
      const nextBookings = recentBookingsRef.current.map((inv) =>
        inv.invoiceId === invoiceId ? { ...inv, duePaymentRequest: req } : inv
      );
      recentBookingsRef.current = nextBookings;
      setRecentBookings(nextBookings);

      void submitDuePaymentRequestOnServer(invoiceId, req).catch(() => {});
    },
    []
  );

  const liveActiveDetailPkg = activeDetailPkg
    ? packages.find((p) => p.id === activeDetailPkg.id) || null
    : null;

  return (
    <div
      className={`min-h-screen text-slate-900 flex flex-col font-sans relative overflow-x-hidden ${
        currentView === 'traveler' ? 'bg-sky-50' : 'bg-slate-50'
      }`}
    >
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm no-print">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Full-Page Edge-to-Edge Ocean Watermark across the entire Traveler Site (ডান থেকে বাম পুরা পেজ জুড়ে জলছাপ) */}
      {currentView === 'traveler' && (
        <div
          className="fixed inset-0 w-full h-full z-0 pointer-events-none no-print overflow-hidden"
          aria-hidden="true"
        >
          <img
            src={oceanWatermarkImg}
            alt=""
            className="w-full h-full object-cover object-center opacity-28 select-none"
          />
          <div className="absolute inset-0 bg-linear-to-b from-sky-50/45 via-white/35 to-blue-50/45" />
        </div>
      )}
      
      {/* 1. View Switch: Protected Admin/Member Dashboard (only when logged in) or Landing Page */}
      {currentView === 'admin' && staffSession ? (
        <>
          <AdminDashboard
            onBackToTraveler={() => setCurrentView('traveler')}
            staffSession={staffSession}
            onLogout={handleStaffLogout}
            onOpenMemberPermissions={() => {
              if (isAdminLoggedIn) setIsMemberPermissionsModalOpen(true);
            }}
            recentBookings={recentBookings}
            onVerifyBookingPayment={handleVerifyBookingPayment}
            onOpenBookingModal={(pkg) => {
              if (!hasPerm('booking_invoice')) return;
              setBookingPkg(pkg);
              setBookingSelectedSeats([]);
            }}
            onOpenDuePayment={() => {
              if (hasPerm('due_payment')) setIsDuePaymentModalOpen(true);
            }}
            onOpenDocSearch={() => {
              if (hasPerm('doc_search')) setIsDocSearchModalOpen(true);
            }}
            onOpenTicketConfirm={() => {
              if (hasPerm('booking_invoice') || hasPerm('doc_search') || hasPerm('due_payment')) {
                setIsTicketConfirmModalOpen(true);
              }
            }}
            onOpenPassengerManifest={() => {
              if (hasPerm('passenger_manifest')) setIsManifestModalOpen(true);
            }}
            onOpenPackageManager={() => {
              if (hasPerm('packages_manage')) setIsPackageManagerModalOpen(true);
            }}
            onOpenFounderManager={() => {
              if (hasPerm('founders_manage')) setIsFounderManagerModalOpen(true);
            }}
            onOpenStaffInbox={() => {
              if (!hasPerm('visitor_chat') && !hasPerm('breaking_news')) return;
              setStaffInboxInitialTab(hasPerm('visitor_chat') ? 'inbox' : 'breaking');
              setIsStaffInboxOpen(true);
            }}
            onOpenBreakingNews={() => {
              if (hasPerm('breaking_news')) setIsBreakingNewsModalOpen(true);
            }}
            onOpenAddMember={() => {
              if (!isAdminLoggedIn) return;
              setMemberDirectoryInitialMode('add');
              setIsMemberDirectoryModalOpen(true);
            }}
            onOpenMemberDirectory={() => {
              if (hasPerm('member_directory')) {
                setMemberDirectoryInitialMode('list');
                setIsMemberDirectoryModalOpen(true);
              }
            }}
            onOpenVromonFolder={(tab = 'folders') => {
              if ((tab === 'siteOptions' || tab === 'headOffice') && !hasPerm('site_content_edit')) return;
              setVromonInitialTab(tab);
              setIsVromonFolderOpen(true);
            }}
            onOpenSchoolCollegeFolder={() => {
              if (hasPerm('group_packages')) setActiveGroupFolder('school_college');
            }}
            onOpenGarmentsFolder={() => {
              if (hasPerm('group_packages')) setActiveGroupFolder('garments');
            }}
            onOpenGallery={() => {
              if (hasPerm('gallery_video')) setIsGalleryOpen(true);
            }}
            onOpenVideo={() => {
              if (hasPerm('gallery_video')) setIsVideoOpen(true);
            }}
            vromonSyncCount={vromonSyncFeed.length}
            unreadChatCount={unreadStaffChatCount}
            foundersCount={founders.length}
            breakingNewsCount={breakingNews.filter((b) => b.isActive).length}
            breakingNews={breakingNews}
            directoryMembersCount={directoryMembers.length}
            packages={packages}
            onUpdatePackageSeats={handleUpdatePackageSeats}
            lang={lang}
            onToggleLang={setLang}
          />

          {/* Booking & Ticket/Invoice Modal from Admin */}
          {bookingPkg && (
            <BookingInvoiceModal
              pkg={bookingPkg}
              initialSeats={bookingSelectedSeats}
              packages={packages}
              staffSession={staffSession}
              liveInvoices={recentBookings}
              bookingSource="admin"
              hotlinePhone={headOffice.hotlinePhone}
              lang={lang}
              onClose={() => setBookingPkg(null)}
              onConfirmBooking={handleConfirmBooking}
              onRecordDownloadTime={handleRecordDownloadTime}
              onOpenDuePayment={() => setIsDuePaymentModalOpen(true)}
            />
          )}
        </>
      ) : (
        <>
          {/* Header / Navbar */}
          <Navbar
            currentView="traveler"
            onToggleView={handleToggleView}
            lang={lang}
            onToggleLang={setLang}
            headOffice={headOffice}
            staffSession={staffSession}
            onLogout={handleStaffLogout}
            onOpenDuePayment={() => setIsDuePaymentModalOpen(true)}
            onOpenDocSearch={() => setIsDocSearchModalOpen(true)}
            onOpenPassengerManifest={() => setIsManifestModalOpen(true)}
            onOpenPackageManager={() => setIsPackageManagerModalOpen(true)}
            onOpenSchoolCollegeFolder={() => setActiveGroupFolder('school_college')}
            onOpenGarmentsFolder={() => setActiveGroupFolder('garments')}
            onOpenHostMemberFolder={() => {
              setMemberDirectoryInitialMode('list');
              setIsMemberDirectoryModalOpen(true);
            }}
            hostMemberCount={directoryMembers.length}
            onOpenSupport={() => setIsFloatingChatOpen(true)}
            onOpenEmployeePortal={handleOpenMemberPortal}
          />

          {/* Hero Section (with Breaking News Bar below the white Navbar border, at upper part of watermark) */}
          <HeroSection
            lang={lang}
            siteOptions={siteOptions}
            topBanner={
              <BreakingNewsBar
                items={breakingNews}
                lang={lang}
              />
            }
            onHomeClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            onOpenGallery={() => setIsGalleryOpen(true)}
            onOpenVideo={() => setIsVideoOpen(true)}
            onOpenSchoolCollegeFolder={() => setActiveGroupFolder('school_college')}
            onOpenGarmentsFolder={() => setActiveGroupFolder('garments')}
            onOpenPackageManager={() => setIsPackageManagerModalOpen(true)}
            onOpenHostMemberFolder={() => {
              setMemberDirectoryInitialMode('list');
              setIsMemberDirectoryModalOpen(true);
            }}
            hostMemberCount={directoryMembers.length}
            onOpenHeadOffice={() => setIsHeadOfficeOpen(true)}
            onOpenDuePayment={() => setIsDuePaymentModalOpen(true)}
            onOpenDocSearch={() => setIsDocSearchModalOpen(true)}
            onExploreClick={() => {
              const el = document.getElementById('packages');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Main Packages Showcase */}
          <main id="packages" className="relative z-10 w-full px-3 sm:px-6 lg:px-8 py-14 space-y-10 flex-1 no-print">
            
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
              <div>
                <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider mb-1">
                  <Compass className="w-4 h-4" />
                  <span>{isBn ? siteOptions.packagesTagBn : siteOptions.packagesTagEn}</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  {isBn ? siteOptions.packagesHeadingBn : siteOptions.packagesHeadingEn}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {isBn ? siteOptions.packagesSubheadingBn : siteOptions.packagesSubheadingEn}
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 shadow-2xs">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'all' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? `সবগুলো (${packages.length})` : `All (${packages.length})`}
                </button>
                <button
                  onClick={() => setSelectedCategory('sea')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'sea' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'কক্সবাজার' : "Cox's Bazar"}
                </button>
                <button
                  onClick={() => setSelectedCategory('hill')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'hill' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'সাজেক ভ্যালি' : 'Sajek Valley'}
                </button>
                <button
                  onClick={() => setSelectedCategory('forest')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'forest' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'সুন্দরবন' : 'Sundarbans'}
                </button>
                <button
                  onClick={() => setSelectedCategory('river')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'river' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'সিলেট' : 'Sylhet'}
                </button>
                <button
                  onClick={() => setSelectedCategory('sreemangal')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'sreemangal' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'শ্রীমঙ্গল' : 'Sreemangal'}
                </button>
                <button
                  onClick={() => setSelectedCategory('rangamati')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'rangamati' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'রাঙ্গামাটি' : 'Rangamati'}
                </button>
                <button
                  onClick={() => setSelectedCategory('bholaganj')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'bholaganj' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'ভোলাগঞ্জ' : 'Bholaganj'}
                </button>
                <button
                  onClick={() => setSelectedCategory('sitakunda')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'sitakunda' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'সীতাকুন্ড' : 'Sitakunda'}
                </button>
                <button
                  onClick={() => setSelectedCategory('bandarban')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'bandarban' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'বান্দরবন' : 'Bandarban'}
                </button>
                <button
                  onClick={() => setSelectedCategory('tanguar')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'tanguar' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'টাঙ্গুয়ার হাওর' : 'Tanguar Haor'}
                </button>
                <button
                  onClick={() => setSelectedCategory('panchagarh')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'panchagarh' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'পঞ্চগড়' : 'Panchagarh'}
                </button>
                <button
                  onClick={() => setSelectedCategory('dinajpur')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'dinajpur' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'দিনাজপুর' : 'Dinajpur'}
                </button>
                <button
                  onClick={() => setSelectedCategory('chattogram')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'chattogram' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'চট্টগ্রাম সৈকত' : 'Chattogram Beach'}
                </button>
                <button
                  onClick={() => setSelectedCategory('mawa')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'mawa' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                  }`}
                >
                  {isBn ? 'মাওয়া ঘাট' : 'Mawa Ghat'}
                </button>
              </div>
            </div>

            {/* Packages Grid */}
            {filteredPackages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    lang={lang}
                    onSelect={handleOpenDetailModal}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8 shadow-xs">
                <p className="text-base font-bold text-slate-700">
                  {isBn ? 'কোনো ট্যুর প্যাকেজ পাওয়া যায়নি।' : 'No tour packages found.'}
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-4 px-5 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 cursor-pointer"
                >
                  {isBn ? 'সকল প্যাকেজ দেখুন' : 'Show all packages'}
                </button>
              </div>
            )}

            {/* Features Highlight */}
            <div id="features" className="pt-8">
              <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl">
                <div className="max-w-3xl space-y-2 mb-8">
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-widest block">
                    {isBn ? siteOptions.whyChooseLabelBn : siteOptions.whyChooseLabelEn}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {isBn ? siteOptions.whyChooseHeadingBn : siteOptions.whyChooseHeadingEn}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm">
                  <div className="bg-white/10 backdrop-blur-xs p-5 rounded-2xl border border-white/15 space-y-2">
                    <h4 className="font-bold text-base text-white">
                      {isBn ? siteOptions.feature1TitleBn : siteOptions.feature1TitleEn}
                    </h4>
                    <p className="text-blue-100 text-xs leading-relaxed">
                      {isBn ? siteOptions.feature1DescBn : siteOptions.feature1DescEn}
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs p-5 rounded-2xl border border-white/15 space-y-2">
                    <h4 className="font-bold text-base text-white">
                      {isBn ? siteOptions.feature2TitleBn : siteOptions.feature2TitleEn}
                    </h4>
                    <p className="text-blue-100 text-xs leading-relaxed">
                      {isBn ? siteOptions.feature2DescBn : siteOptions.feature2DescEn}
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs p-5 rounded-2xl border border-white/15 space-y-2">
                    <h4 className="font-bold text-base text-white">
                      {isBn ? siteOptions.feature3TitleBn : siteOptions.feature3TitleEn}
                    </h4>
                    <p className="text-blue-100 text-xs leading-relaxed">
                      {isBn ? siteOptions.feature3DescBn : siteOptions.feature3DescEn}
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </main>

          {/* Founder / প্রতিষ্ঠাতা Section (3 Photos + Name, Designation & Phone) */}
          <FoundersSection founders={founders} lang={lang} />

          {/* Reviews & Guides */}
          <ReviewsAndGuides />

          {/* Toto Company Birthday Countdown Section (Customer Site Only: Below Reviews & Above Footer) */}
          <BirthdayCountdownSection />

          {/* Footer */}
          <Footer headOffice={headOffice} siteOptions={siteOptions} />

          {/* Destination Details & 45-Seat Live Bus Map Modal */}
          <DestinationModal
            pkg={liveActiveDetailPkg}
            lang={lang}
            onClose={() => setActiveDetailPkg(null)}
            onProceedToBooking={handleProceedToBooking}
          />

          {/* Booking, Payment & Dual Document (Bus Ticket + Invoice) Modal */}
          {bookingPkg && (
            <BookingInvoiceModal
              pkg={bookingPkg}
              initialSeats={bookingSelectedSeats}
              packages={packages}
              liveInvoices={recentBookings}
              bookingSource="traveler"
              hotlinePhone={headOffice.hotlinePhone}
              lang={lang}
              onClose={() => setBookingPkg(null)}
              onConfirmBooking={handleConfirmBooking}
              onRecordDownloadTime={handleRecordDownloadTime}
              onOpenDuePayment={() => setIsDuePaymentModalOpen(true)}
            />
          )}

          {/* Private Floating Messenger Box */}
          <PrivateChatFloating
            isOpen={isFloatingChatOpen}
            onToggleOpen={setIsFloatingChatOpen}
            lang={lang}
            myThread={myThread}
            visitorName={visitorProfile.name}
            visitorPhone={visitorProfile.phone}
            onUpdateVisitorProfile={handleUpdateVisitorProfile}
            onSendVisitorMessage={handleSendVisitorMessage}
            onResetVisitorSession={handleResetVisitorSession}
            staffSession={staffSession}
            staffThreads={staffThreads}
            onStaffLogin={handleStaffLogin}
            onStaffLogout={handleStaffLogout}
            onSendStaffReply={handleSendStaffReply}
            onMarkThreadRead={handleMarkThreadRead}
            onRefresh={() => {
              void refreshVisitorThread();
              if (staffSession) void refreshStaffThreads();
            }}
          />
        </>
      )}

      {/* Due Balance Payment & Search Receipt Modal */}
      <DuePaymentModal
        isOpen={isDuePaymentModalOpen}
        onClose={() => setIsDuePaymentModalOpen(false)}
        invoices={recentBookings}
        onUpdateInvoice={handleUpdateInvoice}
        onSubmitDuePaymentRequest={handleSubmitDuePaymentRequest}
        onRecordDownloadTime={handleRecordDownloadTime}
        hotlinePhone={headOffice.hotlinePhone}
        isAdmin={currentView === 'admin' && isAdminLoggedIn}
        viewerContext={currentView}
        lang={lang}
      />

      {/* Ticket & Invoice Search Folder Modal (Three Dots Menu & Hero Button) */}
      <TicketInvoiceSearchModal
        isOpen={isDocSearchModalOpen}
        onClose={() => setIsDocSearchModalOpen(false)}
        invoices={recentBookings}
        staffSession={currentView === 'admin' ? staffSession : null}
        viewerContext={currentView}
        hotlinePhone={headOffice.hotlinePhone}
        onVerifyBookingPayment={currentView === 'admin' ? handleVerifyBookingPayment : undefined}
        onUpdateInvoice={handleUpdateInvoice}
        onRecordDownloadTime={handleRecordDownloadTime}
        onOpenDuePayment={() => setIsDuePaymentModalOpen(true)}
        lang={lang}
      />

      {/* Dedicated Ticket Confirmation (Tick / Checkmark) Folder Modal */}
      {currentView === 'admin' && staffSession && (
        <TicketConfirmFolderModal
          isOpen={isTicketConfirmModalOpen}
          onClose={() => setIsTicketConfirmModalOpen(false)}
          bookings={recentBookings}
          onVerifyBookingPayment={handleVerifyBookingPayment}
          onOpenDocSearch={
            hasPerm('doc_search') ? () => setIsDocSearchModalOpen(true) : undefined
          }
          lang={lang}
          canEdit={hasPerm('booking_invoice') || hasPerm('doc_search') || hasPerm('due_payment')}
        />
      )}

      {/* Tour Passenger Manifest Folder Modal (১-৪৫ জন যাত্রী তালিকা ও সার্চ) */}
      <TourPassengerManifestModal
        isOpen={isManifestModalOpen}
        onClose={() => setIsManifestModalOpen(false)}
        invoices={recentBookings}
        packages={packages}
        lang={lang}
      />

      {/* Package Management Folder Modal */}
      <PackageManagerModal
        isOpen={isPackageManagerModalOpen}
        onClose={() => setIsPackageManagerModalOpen(false)}
        packages={packages}
        onAddPackage={handleAddPackage}
        onUpdatePackage={handleUpdatePackage}
        onDeletePackage={handleDeletePackage}
        lang={lang}
        canEdit={canEditPackages}
        sourceView={currentView}
      />

      {/* Founder / প্রতিষ্ঠাতা Management Folder Modal (Add, Edit, Delete from Admin Panel) */}
      <FounderManagerModal
        isOpen={isFounderManagerModalOpen}
        onClose={() => setIsFounderManagerModalOpen(false)}
        founders={founders}
        onAddFounder={handleAddFounder}
        onUpdateFounder={handleUpdateFounder}
        onDeleteFounder={handleDeleteFounder}
        lang={lang}
      />

      {/* Breaking News Management Modal (Admin Dashboard) */}
      <BreakingNewsManagerModal
        isOpen={isBreakingNewsModalOpen}
        onClose={() => setIsBreakingNewsModalOpen(false)}
        items={breakingNews}
        onSaveItems={handleSaveBreakingNews}
        editorName={staffSession?.name || 'Admin'}
        lang={lang}
      />

      {/* Host / Member Folder Modal (হোস্ট (Host)/মেম্বার (Member)) */}
      <MemberDirectoryModal
        isOpen={isMemberDirectoryModalOpen}
        initialMode={memberDirectoryInitialMode}
        onClose={() => setIsMemberDirectoryModalOpen(false)}
        members={directoryMembers}
        onAddMember={handleAddDirectoryMember}
        onUpdateMember={handleUpdateDirectoryMember}
        onDeleteMember={handleDeleteDirectoryMember}
        lang={lang}
        isAdmin={currentView === 'admin' && isAdminLoggedIn}
        staffToken={staffSession?.token}
      />

      {/* Admin & Employee Private Message Inbox + Breaking News Editor Modal */}
      <StaffInboxModal
        isOpen={isStaffInboxOpen}
        onClose={() => setIsStaffInboxOpen(false)}
        lang={lang}
        staffSession={staffSession}
        staffThreads={staffThreads}
        onStaffLogin={handleStaffLogin}
        onStaffLogout={handleStaffLogout}
        onSendStaffReply={handleSendStaffReply}
        onRefreshThreads={refreshStaffThreads}
        breakingNews={breakingNews}
        onSaveBreakingNews={handleSaveBreakingNews}
        allowQuickAdminUnlock={false}
        initialTab={staffInboxInitialTab}
      />

      {/* School/College & Garments Group Package Folder Modal */}
      <GroupPackageFolderModal
        isOpen={activeGroupFolder !== null}
        folderType={activeGroupFolder || 'school_college'}
        onClose={() => setActiveGroupFolder(null)}
        onSelectForBooking={(pkg) => {
          setBookingPkg(pkg);
          setBookingSelectedSeats([]);
        }}
        lang={lang}
        items={groupPackages}
        onAddItem={handleAddGroupPackage}
        onUpdateItem={handleUpdateGroupPackage}
        onDeleteItem={handleDeleteGroupPackage}
        canEdit={canEditGroupPackages}
        sourceView={currentView}
        onSwitchFolder={(nextFolder) => setActiveGroupFolder(nextFolder)}
      />

      {/* Photo Gallery Modal */}
      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        lang={lang}
        photos={galleryPhotos}
        onAddPhoto={handleAddGalleryPhoto}
        onUpdatePhoto={handleUpdateGalleryPhoto}
        onDeletePhoto={handleDeleteGalleryPhoto}
        onRestoreDefaultPhotos={() => {
          if (!canEditGalleryVideo || !staffSession?.token) return;
          galleryPhotosRef.current = DEFAULT_GALLERY_PHOTOS;
          setGalleryPhotos(DEFAULT_GALLERY_PHOTOS);
          const syncEntry = recordVromonActivity(
            'gallery',
            'ডিফল্ট ফটো গ্যালারি পুনরুদ্ধার',
            `${DEFAULT_GALLERY_PHOTOS.length}টি ছবি`
          );
          void saveSiteSection(
            'galleryPhotos',
            DEFAULT_GALLERY_PHOTOS,
            staffSession.token,
            syncEntry
          ).catch(() => {});
        }}
        canEdit={canEditGalleryVideo}
        sourceView={currentView}
      />

      {/* Tour Video Modal */}
      <VideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
        lang={lang}
        videos={tourVideos}
        onAddVideo={handleAddTourVideo}
        onUpdateVideo={handleUpdateTourVideo}
        onDeleteVideo={handleDeleteTourVideo}
        canEdit={canEditGalleryVideo}
        sourceView={currentView}
      />

      {/* Head Office Address, Location & Contact Numbers Modal */}
      <HeadOfficeModal
        isOpen={isHeadOfficeOpen}
        onClose={() => setIsHeadOfficeOpen(false)}
        lang={lang}
        headOffice={headOffice}
      />

      {/* Unified Admin "ভ্রমণ" Folder Hub (All Travel Folders + Auto-Sync + Site Options Editor) */}
      <VromonFolderModal
        isOpen={isVromonFolderOpen}
        initialTab={vromonInitialTab}
        onClose={() => setIsVromonFolderOpen(false)}
        lang={lang}
        isAdmin={isAdminLoggedIn}
        allowedPermissions={staffSession?.permissions || []}
        packagesCount={packages.length}
        schoolCount={groupPackages.filter((g) => g.folderType === 'school_college').length}
        garmentsCount={groupPackages.filter((g) => g.folderType === 'garments').length}
        breakingNewsCount={breakingNews.filter((b) => b.isActive).length}
        galleryCount={galleryPhotos.length}
        videoCount={tourVideos.length}
        foundersCount={founders.length}
        bookingsCount={recentBookings.length}
        pendingConfirmCount={recentBookings.filter((b) => !b.paymentVerified).length}
        dueCount={recentBookings.filter((b) => b.dueAmount > 0).length}
        membersCount={directoryMembers.length}
        unreadChatCount={unreadStaffChatCount}
        syncFeed={vromonSyncFeed}
        onClearSyncFeed={() => {
          vromonSyncFeedRef.current = [];
          setVromonSyncFeed([]);
          if (staffSession?.token) {
            void saveSiteSection('syncFeed', [], staffSession.token).catch(() => {});
          }
        }}
        siteOptions={siteOptions}
        onSaveSiteOptions={async (next) => {
          if (!staffSession?.token) {
            throw new Error(isBn ? 'সেভ করতে এডমিন বা মেম্বার লগইন প্রয়োজন।' : 'Staff login required.');
          }
          const syncEntry = buildSyncActivityEntry(
            'site_options',
            'ভ্রমণ সাইট মেনু ও লেখা আপডেট',
            'হোম, মেনু ও ফিচার ইডিট',
            currentView
          );
          const res = await saveSiteSection('siteOptions', next, staffSession.token, syncEntry);
          siteVersionRef.current = Math.max(siteVersionRef.current, res.version);
          setSiteOptions(next);
          const nextFeed = [syncEntry, ...vromonSyncFeedRef.current].slice(0, 60);
          vromonSyncFeedRef.current = nextFeed;
          setVromonSyncFeed(nextFeed);
        }}
        headOffice={headOffice}
        onSaveHeadOffice={async (next) => {
          if (!staffSession?.token) {
            throw new Error(isBn ? 'সেভ করতে এডমিন বা মেম্বার লগইন প্রয়োজন।' : 'Staff login required.');
          }
          const syncEntry = buildSyncActivityEntry(
            'head_office',
            'হেড অফিস ঠিকানা ও নাম্বার আপডেট',
            next.hotlinePhone,
            currentView
          );
          const res = await saveSiteSection('headOffice', next, staffSession.token, syncEntry);
          siteVersionRef.current = Math.max(siteVersionRef.current, res.version);
          setHeadOffice(next);
          const nextFeed = [syncEntry, ...vromonSyncFeedRef.current].slice(0, 60);
          vromonSyncFeedRef.current = nextFeed;
          setVromonSyncFeed(nextFeed);
        }}
        onOpenPackageManager={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('packages_manage')) setIsPackageManagerModalOpen(true);
        }}
        onOpenSchoolCollegeFolder={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('group_packages')) setActiveGroupFolder('school_college');
        }}
        onOpenGarmentsFolder={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('group_packages')) setActiveGroupFolder('garments');
        }}
        onOpenBreakingNews={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('breaking_news')) setIsBreakingNewsModalOpen(true);
        }}
        onOpenGallery={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('gallery_video')) setIsGalleryOpen(true);
        }}
        onOpenVideo={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('gallery_video')) setIsVideoOpen(true);
        }}
        onOpenFounderManager={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('founders_manage')) setIsFounderManagerModalOpen(true);
        }}
        onOpenPassengerManifest={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('passenger_manifest')) setIsManifestModalOpen(true);
        }}
        onOpenDocSearch={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('doc_search')) setIsDocSearchModalOpen(true);
        }}
        onOpenTicketConfirm={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('booking_invoice') || hasPerm('doc_search') || hasPerm('due_payment')) {
            setIsTicketConfirmModalOpen(true);
          }
        }}
        onOpenDuePayment={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('due_payment')) setIsDuePaymentModalOpen(true);
        }}
        onOpenMemberDirectory={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('member_directory')) {
            setMemberDirectoryInitialMode('list');
            setIsMemberDirectoryModalOpen(true);
          }
        }}
        onOpenStaffInbox={() => {
          setIsVromonFolderOpen(false);
          if (hasPerm('visitor_chat')) {
            setStaffInboxInitialTab('inbox');
            setIsStaffInboxOpen(true);
          }
        }}
      />

      {/* Strict ID & Password Login Gate for Admin & Member Portals */}
      <PortalLoginModal
        isOpen={isPortalLoginOpen}
        initialMode={portalLoginMode}
        onClose={() => setIsPortalLoginOpen(false)}
        onLogin={handlePortalLogin}
        lang={lang}
      />

      {/* Admin-only Member ID, Password & Permission Checkboxes Manager */}
      <MemberPermissionsModal
        isOpen={isMemberPermissionsModalOpen}
        onClose={() => setIsMemberPermissionsModalOpen(false)}
        staffSession={staffSession}
        lang={lang}
        onMembersUpdated={() => {
          void refreshStaffSessionMe();
          void refreshDirectoryMembers();
        }}
      />

      {/* Global Print-Ready Fallback Modal for Sandboxed Preview Iframes */}
      <PrintFallbackModal lang={lang} />

    </div>
  );
}
