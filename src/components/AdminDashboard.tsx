import React, { useState, useEffect } from 'react';
import {
  Menu,
  Search,
  Calendar,
  Clock,
  Plus,
  FileText,
  ChevronRight,
  LogOut,
  ArrowLeft,
  X,
  CreditCard,
  Building2,
  UserPlus,
  Users,
  Unlock,
  FolderKanban,
  Trash2,
  LayoutDashboard,
  FolderSearch,
  RotateCcw,
  Wallet,
  TrendingUp,
  Armchair,
  CheckCircle2,
  AlertCircle,
  Award,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Radio,
  FolderOpen,
  Pencil,
  ShieldCheck,
  Compass,
  GraduationCap,
  Factory,
  Image as ImageIcon,
  Video,
  SlidersHorizontal,
  CheckSquare,
  Square,
  Lock,
} from 'lucide-react';
import {
  ClientRecord,
  VendorRecord,
  BookingInvoice,
  TourPackage,
  Language,
  Seat,
  BreakingNewsItem,
  StaffSession,
  MemberPermissionKey,
} from '../types/travel';
import { INITIAL_T_HISAB } from '../data/travelData';
import { AnimatedLogoutButton } from './AnimatedLogoutButton';

interface AdminDashboardProps {
  onBackToTraveler: () => void;
  staffSession?: StaffSession | null;
  onLogout?: () => void;
  onOpenMemberPermissions?: () => void;
  recentBookings: BookingInvoice[];
  onVerifyBookingPayment?: (invoiceId: string, verified: boolean) => void;
  onOpenBookingModal: (pkg: TourPackage) => void;
  onOpenDuePayment?: () => void;
  onOpenDocSearch?: () => void;
  onOpenTicketConfirm?: () => void;
  onOpenPassengerManifest?: () => void;
  onOpenPackageManager?: () => void;
  onOpenFounderManager?: () => void;
  onOpenStaffInbox?: () => void;
  onOpenBreakingNews?: () => void;
  onOpenAddMember?: () => void;
  onOpenMemberDirectory?: () => void;
  onOpenVromonFolder?: (tab?: 'folders' | 'siteOptions' | 'headOffice') => void;
  onOpenSchoolCollegeFolder?: () => void;
  onOpenGarmentsFolder?: () => void;
  onOpenGallery?: () => void;
  onOpenVideo?: () => void;
  vromonSyncCount?: number;
  unreadChatCount?: number;
  foundersCount?: number;
  breakingNewsCount?: number;
  breakingNews?: BreakingNewsItem[];
  directoryMembersCount?: number;
  packages: TourPackage[];
  onUpdatePackageSeats: (packageId: string, updatedSeats: Seat[]) => void;
  lang: Language;
  onToggleLang: (lang: Language) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onBackToTraveler,
  staffSession = null,
  onLogout,
  onOpenMemberPermissions,
  recentBookings,
  onVerifyBookingPayment,
  onOpenBookingModal,
  onOpenDuePayment,
  onOpenDocSearch,
  onOpenTicketConfirm,
  onOpenPassengerManifest,
  onOpenPackageManager,
  onOpenFounderManager,
  onOpenStaffInbox,
  onOpenBreakingNews,
  onOpenAddMember,
  onOpenMemberDirectory,
  onOpenVromonFolder,
  onOpenSchoolCollegeFolder,
  onOpenGarmentsFolder,
  onOpenGallery,
  onOpenVideo,
  vromonSyncCount = 0,
  unreadChatCount = 0,
  foundersCount = 3,
  breakingNewsCount = 0,
  breakingNews = [],
  directoryMembersCount = 0,
  packages,
  onUpdatePackageSeats,
  lang,
  onToggleLang,
}) => {
  const isBn = lang === 'bn';
  const isAdmin = staffSession?.role === 'admin';
  const memberPerms = staffSession?.permissions || [];
  const hasPerm = (key: MemberPermissionKey): boolean =>
    isAdmin || memberPerms.includes(key);
  const canConfirmTickets =
    hasPerm('booking_invoice') || hasPerm('doc_search') || hasPerm('due_payment');
  const pendingConfirmCount = recentBookings.filter((b) => !b.paymentVerified).length;

  // Live Clock & Date
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  );
  const currentDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Responsive sidebar state (open by default on desktop, closed drawer on mobile)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [activeMenu, setActiveMenu] = useState<string>('Dashboard');
  const [isVromonSidebarExpanded, setIsVromonSidebarExpanded] = useState(true);

  // Search & Filter
  const [searchCategory, setSearchCategory] = useState<'All' | 'Client' | 'Invoice' | 'Vendor'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isBookingsTableExpanded, setIsBookingsTableExpanded] = useState(false);

  // Modals
  const [activeModal, setActiveModal] = useState<
    'addClient' | 'addVendor' | 'statement' | 'clientDirectory' | 'seatManager' | null
  >(null);
  const [selectedSeatPackageId, setSelectedSeatPackageId] = useState<string>(
    packages[0]?.id || 'coxs-bazar-deluxe'
  );

  // Accounting State (Clients & Vendors CRUD)
  const [clientsList, setClientsList] = useState<ClientRecord[]>(INITIAL_T_HISAB.clients);
  const [vendorsList, setVendorsList] = useState<VendorRecord[]>(INITIAL_T_HISAB.vendors);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [confirmDeleteClientId, setConfirmDeleteClientId] = useState<string | null>(null);
  const [confirmDeleteVendorId, setConfirmDeleteVendorId] = useState<string | null>(null);

  // New Client Form
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientPackage, setNewClientPackage] = useState(
    packages[0]?.title || 'কক্সবাজার সমুদ্র বিলাস ও ইনানী লাক্সারি ট্যুর'
  );
  const [newClientAmount, setNewClientAmount] = useState('1500');
  const [newClientPaid, setNewClientPaid] = useState('1500');

  // New Vendor Form
  const [newVendorName, setNewVendorName] = useState('');
  const [newVendorService, setNewVendorService] = useState<
    'Transport/Bus' | 'Hotel/Resort' | 'Restaurant/Catering' | 'Local Guide'
  >('Transport/Bus');
  const [newVendorPhone, setNewVendorPhone] = useState('');
  const [newVendorBill, setNewVendorBill] = useState('50000');
  const [newVendorPaid, setNewVendorPaid] = useState('50000');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!activeModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeModal]);

  // Live Financial Aggregations
  const bookingSales = recentBookings.reduce((sum, b) => sum + (b.totalCost || 0), 0);
  const bookingDeposits = recentBookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0);
  const bookingDue = recentBookings.reduce((sum, b) => sum + (b.dueAmount || 0), 0);

  const clientSales = clientsList.reduce((sum, c) => sum + (c.totalAmount || 0), 0);
  const clientDeposits = clientsList.reduce((sum, c) => sum + (c.paidAmount || 0), 0);
  const clientDue = clientsList.reduce((sum, c) => sum + (c.dueAmount || 0), 0);

  const totalClientCount = recentBookings.length + clientsList.length;
  const totalSalesVal = bookingSales + clientSales;
  const totalDepositVal = bookingDeposits + clientDeposits;
  const totalDueVal = bookingDue + clientDue;
  const totalVendorExpenses = vendorsList.reduce((sum, v) => sum + (v.totalBills || 0), 0);
  const totalVendorPaid = vendorsList.reduce((sum, v) => sum + (v.totalPaid || 0), 0);
  const netBalanceVal = totalDepositVal - totalVendorPaid;

  const totalSeatsCapacity = packages.reduce((sum, p) => sum + p.seats.length, 0);
  const totalBookedSeats = packages.reduce(
    (sum, p) => sum + p.seats.filter((s) => s.isBooked).length,
    0
  );

  // Filtered Table Records
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredBookings = recentBookings.filter((b) => {
    if (searchCategory === 'Vendor') return false;
    if (!normalizedSearch) return true;
    if (searchCategory === 'Invoice') {
      return (
        b.invoiceId.toLowerCase().includes(normalizedSearch) ||
        b.ticketNumber.toLowerCase().includes(normalizedSearch)
      );
    }
    if (searchCategory === 'Client') {
      return (
        b.passengerName.toLowerCase().includes(normalizedSearch) ||
        b.mobileNumber.toLowerCase().includes(normalizedSearch)
      );
    }
    return (
      b.invoiceId.toLowerCase().includes(normalizedSearch) ||
      b.ticketNumber.toLowerCase().includes(normalizedSearch) ||
      b.passengerName.toLowerCase().includes(normalizedSearch) ||
      b.mobileNumber.toLowerCase().includes(normalizedSearch) ||
      b.destinationName.toLowerCase().includes(normalizedSearch) ||
      b.selectedSeats.join(',').toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredClients = clientsList.filter((c) => {
    if (searchCategory === 'Vendor') return false;
    if (!normalizedSearch) return true;
    if (searchCategory === 'Invoice') {
      return c.id.toLowerCase().includes(normalizedSearch);
    }
    if (searchCategory === 'Client') {
      return (
        c.name.toLowerCase().includes(normalizedSearch) ||
        c.phone.toLowerCase().includes(normalizedSearch)
      );
    }
    return (
      c.id.toLowerCase().includes(normalizedSearch) ||
      c.name.toLowerCase().includes(normalizedSearch) ||
      c.phone.toLowerCase().includes(normalizedSearch) ||
      c.packageName.toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredVendors = vendorsList.filter((v) => {
    if (!normalizedSearch) return true;
    return (
      v.name.toLowerCase().includes(normalizedSearch) ||
      v.serviceType.toLowerCase().includes(normalizedSearch) ||
      v.phone.toLowerCase().includes(normalizedSearch) ||
      v.contactPerson.toLowerCase().includes(normalizedSearch)
    );
  });

  const handleAddClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newClientPhone.trim()) return;

    const amount = Math.max(0, parseFloat(newClientAmount) || 0);
    const paid = Math.min(amount, Math.max(0, parseFloat(newClientPaid) || 0));
    const due = Math.max(0, amount - paid);

    const newRecord: ClientRecord = {
      id: `CL-${101 + clientsList.length}`,
      name: newClientName.trim(),
      phone: newClientPhone.trim(),
      packageName: newClientPackage,
      seats: ['Allocated'],
      totalAmount: amount,
      paidAmount: paid,
      dueAmount: due,
      bookingDate: currentDate,
      status: due === 0 ? 'Confirmed' : 'Partial',
    };

    setClientsList((prev) => [newRecord, ...prev]);
    setActiveModal(null);
    setNewClientName('');
    setNewClientPhone('');
    setAdminNotice(
      isBn
        ? `নতুন ক্লায়েন্ট "${newRecord.name}" সফলভাবে যুক্ত হয়েছে।`
        : `Client "${newRecord.name}" added successfully.`
    );
  };

  const handleDeleteClient = (clientId: string) => {
    const target = clientsList.find((c) => c.id === clientId);
    setClientsList((prev) => prev.filter((c) => c.id !== clientId));
    setConfirmDeleteClientId(null);
    if (target) {
      setAdminNotice(
        isBn
          ? `ক্লায়েন্ট "${target.name}" তালিকা থেকে সরানো হয়েছে।`
          : `Client "${target.name}" removed.`
      );
    }
  };

  const handleAddVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendorName.trim() || !newVendorPhone.trim()) return;

    const bill = Math.max(0, parseFloat(newVendorBill) || 0);
    const paid = Math.min(bill, Math.max(0, parseFloat(newVendorPaid) || 0));

    const newRecord: VendorRecord = {
      id: `VND-0${vendorsList.length + 1}`,
      name: newVendorName.trim(),
      serviceType: newVendorService,
      contactPerson: isBn ? 'ম্যানেজার' : 'Manager',
      phone: newVendorPhone.trim(),
      totalBills: bill,
      totalPaid: paid,
      balanceDue: Math.max(0, bill - paid),
    };

    setVendorsList((prev) => [newRecord, ...prev]);
    setActiveModal(null);
    setNewVendorName('');
    setNewVendorPhone('');
    setAdminNotice(
      isBn
        ? `খরচ / Expense "${newRecord.name}" সফলভাবে যুক্ত হয়েছে।`
        : `Expense "${newRecord.name}" added successfully.`
    );
  };

  const handleDeleteVendor = (vendorId: string) => {
    const target = vendorsList.find((v) => v.id === vendorId);
    setVendorsList((prev) => prev.filter((v) => v.id !== vendorId));
    setConfirmDeleteVendorId(null);
    if (target) {
      setAdminNotice(
        isBn
          ? `খরচ / Expense "${target.name}" তালিকা থেকে সরানো হয়েছে।`
          : `Expense "${target.name}" removed.`
      );
    }
  };

  // ADMIN-ONLY SEAT UNLOCK HANDLER (Once booked, only Admin can unlock/edit)
  const handleAdminToggleSeat = (pkgId: string, seatNumber: string) => {
    const targetPkg = packages.find((p) => p.id === pkgId);
    if (!targetPkg) return;
    const targetSeat = targetPkg.seats.find((s) => s.number === seatNumber);
    if (!targetSeat) return;

    if (targetSeat.isBooked && !isAdmin) {
      setAdminNotice(
        isBn
          ? '⚠️ টিকিট কাটার পর বুকড সিট/টিকিট অ্যাডমিন ছাড়া কেউ ইডিট বা আনলক করতে পারবেন না।'
          : '⚠️ Booked seats cannot be unlocked or edited except by Admin.'
      );
      return;
    }

    const updatedSeats = targetPkg.seats.map((s) => {
      if (s.number === seatNumber) {
        return {
          ...s,
          isBooked: !s.isBooked,
          bookedBy: !s.isBooked ? (staffSession?.name ? `${staffSession.name} (অ্যাসাইনড)` : 'অ্যাডমিন অ্যাসাইনড') : undefined,
        };
      }
      return s;
    });

    onUpdatePackageSeats(pkgId, updatedSeats);
  };

  const selectedSeatPkg = packages.find((p) => p.id === selectedSeatPackageId) || packages[0];

  const handleSafeOpenBooking = () => {
    if (packages.length > 0) {
      onOpenBookingModal(packages[0]);
    } else if (onOpenPackageManager) {
      setAdminNotice(
        isBn
          ? 'প্রথমে প্যাকেজ ফোল্ডার থেকে অন্তত একটি ট্যুর প্যাকেজ যুক্ত করুন।'
          : 'Please add at least one tour package from the Package Folder first.'
      );
      onOpenPackageManager();
    }
  };

  // Monthly Chart Data driven dynamically from current sales
  const monthlySeries = [
    { month: 'Jun', value: 0 },
    { month: 'Jul', value: 0 },
    { month: 'Aug', value: 0 },
    { month: 'Sep', value: Math.round(clientSales * 0.45) },
    { month: 'Oct', value: Math.round(clientSales * 0.55) },
    { month: 'Nov', value: bookingSales },
  ];
  const chartMaxVal = Math.max(5000, ...monthlySeries.map((m) => m.value));

  // Doughnut Ring Calculations (r = 38 => circumference = 238.76)
  const circumference = 2 * Math.PI * 38;
  const donutSegmentsRaw = [
    { label: isBn ? 'মোট বিক্রি (Sales)' : 'Sales', value: totalSalesVal, color: '#1d63dc' },
    { label: isBn ? 'জমা (Deposit)' : 'Deposit', value: totalDepositVal, color: '#15803d' },
    { label: isBn ? 'খরচ / Expense' : 'Expense', value: totalVendorExpenses, color: '#dc2626' },
    { label: isBn ? 'বকেয়া (Due/Balance)' : 'Balance/Due', value: totalDueVal, color: '#0ea5e9' },
  ];
  const donutTotal = donutSegmentsRaw.reduce((sum, seg) => sum + seg.value, 0);
  let cumulativeOffset = 0;
  const donutArcs = donutSegmentsRaw.map((seg) => {
    const length = donutTotal > 0 ? (seg.value / donutTotal) * circumference : 0;
    const arc = {
      ...seg,
      length,
      offset: -cumulativeOffset,
      pct: donutTotal > 0 ? Math.round((seg.value / donutTotal) * 100) : 0,
    };
    cumulativeOffset += length;
    return arc;
  });

  // All consolidated Traveler folders nested inside "ভ্রমণ" (permission-filtered)
  const allVromonSubFolders: Array<{
    id: string;
    perm?: MemberPermissionKey;
    anyPerm?: MemberPermissionKey[];
    adminOnly?: boolean;
    icon: typeof Compass;
    label: string;
  }> = [
    {
      id: 'VromonAll',
      icon: Compass,
      label: isBn ? 'সকল ভ্রমণ ফোল্ডার ও সিঙ্ক হাব' : 'All Vromon Hub',
    },
    {
      id: 'PackageManager',
      perm: 'packages_manage',
      icon: FolderKanban,
      label: isBn ? 'ট্যুর প্যাকেজ ফোল্ডার' : 'Package Folder',
    },
    {
      id: 'SchoolCollegeFolder',
      perm: 'group_packages',
      icon: GraduationCap,
      label: isBn ? 'স্কুল ও কলেজ প্যাকেজ ফোল্ডার' : 'School & College Folder',
    },
    {
      id: 'GarmentsFolder',
      perm: 'group_packages',
      icon: Factory,
      label: isBn ? 'গার্মেন্টস কর্মী প্যাকেজ ফোল্ডার' : 'Garments Folder',
    },
    {
      id: 'GalleryFolder',
      perm: 'gallery_video',
      icon: ImageIcon,
      label: isBn ? 'ফটো গ্যালারি ফোল্ডার' : 'Photo Gallery',
    },
    {
      id: 'VideoFolder',
      perm: 'gallery_video',
      icon: Video,
      label: isBn ? 'ভ্রমণ ভিডিও ফোল্ডার' : 'Tour Videos',
    },
    {
      id: 'BreakingNews',
      perm: 'breaking_news',
      icon: Radio,
      label: isBn ? 'ব্রেকিং নিউজ ইডিট' : 'Breaking News',
    },
    {
      id: 'SiteOptionsEditor',
      perm: 'site_content_edit',
      icon: SlidersHorizontal,
      label: isBn ? 'ভ্রমণ সাইট মেনু ও লেখা ইডিট' : 'Site Options Editor',
    },
    {
      id: 'HeadOfficeEditor',
      perm: 'site_content_edit',
      icon: Building2,
      label: isBn ? 'হেড অফিস ঠিকানা ও নাম্বার' : 'Head Office Edit',
    },
    {
      id: 'FounderManager',
      perm: 'founders_manage',
      icon: Award,
      label: isBn ? 'Founder / প্রতিষ্ঠাতা' : 'Founder Folder',
    },
    {
      id: 'Manifest',
      perm: 'passenger_manifest',
      icon: Users,
      label: isBn ? '৪৫ জন যাত্রী তালিকা' : '45 Pax Manifest',
    },
    {
      id: 'TicketConfirm',
      anyPerm: ['booking_invoice', 'doc_search', 'due_payment'],
      icon: CheckSquare,
      label:
        pendingConfirmCount > 0
          ? isBn
            ? `টিকিট কনফার্ম (টিক) (${pendingConfirmCount})`
            : `Ticket Confirm (${pendingConfirmCount})`
          : isBn
            ? 'টিকিট কনফার্ম (টিক চিহ্ন)'
            : 'Ticket Confirm Tick',
    },
    {
      id: 'DocSearch',
      perm: 'doc_search',
      icon: FolderSearch,
      label: isBn ? 'টিকিট ও ইনভয়েস' : 'Ticket & Invoice',
    },
    {
      id: 'DuePayment',
      perm: 'due_payment',
      icon: CreditCard,
      label: isBn ? 'বাকি টাকা পরিশোধ' : 'Due Payment',
    },
    {
      id: 'AddMember',
      adminOnly: true,
      icon: UserPlus,
      label: isBn ? 'এড মেম্বার (নতুন সদস্য)' : 'Add Member',
    },
    {
      id: 'MemberPermissions',
      adminOnly: true,
      icon: ShieldCheck,
      label: isBn ? 'মেম্বার আইডি ও পারমিশন (টিক দিন)' : 'Member Permissions',
    },
    {
      id: 'MemberDirectory',
      perm: 'member_directory',
      icon: FolderOpen,
      label: isBn ? 'হোস্ট (Host)/মেম্বার (Member)' : 'Host / Member Folder',
    },
    {
      id: 'StaffInbox',
      perm: 'visitor_chat',
      icon: MessageSquare,
      label: isBn ? 'গ্রাহক মেসেজ ইনবক্স' : 'Visitor Inbox',
    },
  ];

  const vromonSubFolders = allVromonSubFolders.filter((sub) => {
    if (sub.adminOnly) return isAdmin;
    if (sub.id === 'VromonAll') {
      return isAdmin || memberPerms.some((p) =>
        [
          'packages_manage',
          'group_packages',
          'gallery_video',
          'breaking_news',
          'site_content_edit',
          'founders_manage',
          'passenger_manifest',
          'doc_search',
          'due_payment',
          'member_directory',
          'visitor_chat',
        ].includes(p)
      );
    }
    if (sub.anyPerm) return sub.anyPerm.some((p) => hasPerm(p));
    return sub.perm ? hasPerm(sub.perm) : isAdmin;
  });

  const allCoreAdminItems: Array<{
    id: string;
    perm: MemberPermissionKey;
    icon: typeof Armchair;
    label: string;
  }> = [
    {
      id: 'SeatManager',
      perm: 'seat_control',
      icon: Armchair,
      label: isBn ? 'সিট কন্ট্রোল' : 'Seat Control',
    },
    {
      id: 'Client',
      perm: 'clients_ledger',
      icon: UserPlus,
      label: isBn ? 'ক্লায়েন্ট তালিকা' : 'Clients',
    },
    {
      id: 'Vendor',
      perm: 'expenses_ledger',
      icon: Building2,
      label: isBn ? 'খরচ / Expense ও স্টেটমেন্ট' : 'Expense & Ledger',
    },
    {
      id: 'Invoices',
      perm: 'booking_invoice',
      icon: FileText,
      label: isBn ? 'নতুন ইনভয়েস তৈরি' : 'Create Invoice',
    },
  ];
  const coreAdminItems = allCoreAdminItems.filter((item) => hasPerm(item.perm));

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#f4f7fb] text-slate-900 flex flex-col font-sans no-print">
      {/* 1. TOP BAR (Classic T-Hisab White-to-Soft-Pink Header Gradient) */}
      <header className="bg-linear-to-r from-white via-[#fdf2f8] to-[#f5bfe4] border-b border-pink-200/80 shadow-2xs px-2.5 sm:px-4 lg:px-6 py-2 lg:py-0 lg:h-16 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 lg:gap-4 sticky top-0 z-30">
        {/* Left: Sidebar Toggle + Brand Lockup on Mobile */}
        <div className="order-1 flex items-center gap-2 sm:gap-3 min-w-0 shrink">
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            className="p-1.5 sm:p-2 text-slate-700 hover:text-slate-950 hover:bg-white/80 rounded-lg border border-slate-200/80 transition-colors cursor-pointer shrink-0"
            title={isBn ? 'সাইডবার মেনু' : 'Toggle Sidebar'}
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 lg:hidden min-w-0">
            <img
              src="/assets/aistudio/Logo_1f6b561d.jpg"
              alt="Toto Company"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-slate-300 object-cover shrink-0"
            />
            <span className="font-bold text-xs sm:text-sm text-slate-900 tracking-tight truncate">
              Toto Company
            </span>
          </div>
        </div>

        {/* Center (Row 2 on mobile, Center on lg): White Search Bar */}
        <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-2xl flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center bg-white border border-slate-200 focus-within:border-teal-600 rounded-lg overflow-hidden flex-1 min-w-0 shadow-2xs transition-all">
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value as 'All' | 'Client' | 'Invoice' | 'Vendor')}
              className="text-[11px] sm:text-xs font-medium bg-white border-r border-slate-200 px-1.5 sm:px-3 py-1.5 sm:py-2 text-slate-700 focus:outline-none cursor-pointer shrink-0 max-w-[74px] sm:max-w-none"
              aria-label="Search filter category"
            >
              <option value="All">{isBn ? 'সবগুলো' : 'Select'}</option>
              <option value="Client">{isBn ? 'ক্লায়েন্ট' : 'Client'}</option>
              <option value="Invoice">{isBn ? 'ইনভয়েস' : 'Invoice'}</option>
              <option value="Vendor">{isBn ? 'খরচ / Expense' : 'Expense'}</option>
            </select>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isBn ? 'নাম, মোবাইল, ইনভয়েস বা সিট খুঁজুন...' : 'Search here...'
              }
              className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs text-slate-900 bg-white w-full min-w-0 focus:outline-none placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-2 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim()) {
                  setIsBookingsTableExpanded(true);
                  setAdminNotice(
                    isBn
                      ? `'${searchQuery}' অনুযায়ী ${
                          filteredBookings.length + filteredClients.length
                        }টি বুকিং/ক্লায়েন্ট পাওয়া গেছে।`
                      : `Showing ${
                          filteredBookings.length + filteredClients.length
                        } matching records for '${searchQuery}'.`
                  );
                } else {
                  setAdminNotice(null);
                }
              }}
              className="bg-[#0f172a] hover:bg-slate-800 text-white px-3 sm:px-3.5 py-2 transition-colors cursor-pointer shrink-0"
              aria-label="Run search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Language Switcher, Reset & Traveler Site Switch */}
        <div className="order-2 lg:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center bg-white/90 border border-pink-300/70 rounded-lg p-0.5 text-[10px] sm:text-xs font-semibold shadow-2xs">
            <button
              type="button"
              onClick={() => onToggleLang('bn')}
              className={`px-1.5 sm:px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                isBn ? 'bg-[#2563eb] text-white shadow-2xs' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-1.5 sm:px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                !isBn ? 'bg-[#2563eb] text-white shadow-2xs' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              ENG
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearchCategory('All');
              setAdminNotice(
                isBn ? 'সার্চ ফিল্টার ও ড্যাশবোর্ড রিসেট করা হয়েছে।' : 'Filters and view reset.'
              );
            }}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-white/90 hover:bg-white text-slate-700 px-3 py-1.5 rounded-lg border border-purple-300 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-purple-600" />
            <span>{isBn ? 'রিসেট' : 'Reset'}</span>
          </button>

          {isAdmin && onOpenMemberPermissions && (
            <button
              type="button"
              onClick={onOpenMemberPermissions}
              className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-2 sm:px-3 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title={isBn ? 'মেম্বার আইডি ও পারমিশন (টিক দিন)' : 'Member Permissions'}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {isBn ? 'মেম্বার পারমিশন' : 'Permissions'}
              </span>
            </button>
          )}

          {onOpenStaffInbox && (isAdmin || hasPerm('visitor_chat')) && (
            <button
              type="button"
              onClick={onOpenStaffInbox}
              className="relative inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-semibold bg-[#0084FF] hover:bg-blue-700 text-white px-2 sm:px-3 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title={isBn ? 'মেসেঞ্জার ইনবক্স ও ব্রেকিং নিউজ' : 'Messenger Inbox'}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isBn ? 'মেসেঞ্জার ইনবক্স' : 'Messenger'}</span>
              {unreadChatCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black font-mono-numbers leading-none">
                  {unreadChatCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onBackToTraveler}
            className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-semibold bg-[#2563eb] hover:bg-blue-700 text-white px-2.5 sm:px-3.5 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">{isBn ? 'সাইট' : 'Site'}</span>
            <span className="hidden sm:inline">{isBn ? 'ভ্রমণ সাইট' : 'Traveler Site'}</span>
          </button>

          {onLogout && (
            <AnimatedLogoutButton
              onLogout={onLogout}
              size="header"
              label="Log Out"
              title={isBn ? 'লগআউট' : 'Log Out'}
            />
          )}
        </div>
      </header>

      {/* 2. WORKSPACE BODY */}
      <div className="flex-1 flex relative min-w-0 w-full overflow-x-hidden">
        {/* Mobile Backdrop for Sidebar */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-20 lg:hidden"
          />
        )}

        {/* WARM GOLDEN-YELLOW TO PEACH GRADIENT SIDEBAR (Matching Original T-Hisab Design) */}
        <aside
          className={`${
            isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-0 lg:hidden'
          } fixed lg:static inset-y-0 left-0 z-30 bg-linear-to-b from-[#fef4a2] via-[#fbe5b8] to-[#f2cea8] border-r border-amber-300/70 flex flex-col justify-between transition-transform duration-200 shrink-0 overflow-y-auto shadow-xs lg:shadow-none`}
        >
          <div>
            {/* Brand Header with Toto Company Logo Card & Quick Icons */}
            <div className="p-4 border-b border-amber-400/35 flex flex-col items-center text-center relative">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 text-slate-600 hover:text-slate-950 lg:hidden cursor-pointer absolute top-3 right-3"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="bg-white rounded-xl px-4 py-2.5 shadow-xs border border-amber-200/80 flex items-center gap-2.5 w-full justify-center mb-2.5">
                <img
                  src="/assets/aistudio/Logo_1f6b561d.jpg"
                  alt="Toto Company Logo"
                  className="w-9 h-9 rounded-full border border-blue-200 object-cover shrink-0"
                />
                <div className="text-left min-w-0">
                  <span className="font-extrabold text-sm text-[#1d4ed8] tracking-tight block leading-tight truncate">
                    Toto Company
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 block truncate">
                    {isAdmin ? 'TCTT Admin' : 'TCTT Member'}
                  </span>
                </div>
              </div>

              <div className="text-xs font-bold text-slate-900">
                {staffSession?.name || (isAdmin ? 'Admin' : 'Member')}
              </div>
              <div className="text-[11px] text-slate-600 font-mono-numbers">
                ({staffSession?.memberId || (isAdmin ? 'admin' : 'member')})
              </div>

              {/* Quick Action Icons */}
              <div className="flex items-center justify-center gap-5 mt-3 text-slate-800">
                {hasPerm('clients_ledger') && (
                  <button
                    type="button"
                    onClick={() => setActiveModal('clientDirectory')}
                    className="p-1.5 hover:bg-black/10 rounded-lg transition-colors cursor-pointer"
                    title={isBn ? 'ক্লায়েন্ট তালিকা' : 'Clients'}
                  >
                    <Users className="w-4 h-4" />
                  </button>
                )}
                {hasPerm('packages_manage') && (
                  <button
                    type="button"
                    onClick={() => onOpenPackageManager && onOpenPackageManager()}
                    className="p-1.5 hover:bg-black/10 rounded-lg transition-colors cursor-pointer"
                    title={isBn ? 'প্যাকেজ ফোল্ডার' : 'Packages'}
                  >
                    <FolderKanban className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout || onBackToTraveler}
                  className="p-1.5 hover:bg-black/10 rounded-lg transition-colors cursor-pointer"
                  title={isBn ? 'লগআউট' : 'Logout'}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sidebar Navigation */}
            <nav className="p-3 space-y-1.5 text-xs font-semibold">
              {/* Dashboard Item */}
              <button
                type="button"
                onClick={() => {
                  setActiveMenu('Dashboard');
                  if (window.innerWidth < 1024) setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  activeMenu === 'Dashboard'
                    ? 'bg-white/75 text-slate-950 font-bold shadow-2xs border border-amber-400/50'
                    : 'text-slate-900 hover:bg-white/45 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      activeMenu === 'Dashboard'
                        ? 'bg-[#0f172a] text-white'
                        : 'bg-[#e3d492]/80 text-slate-900'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">{isBn ? 'ড্যাশবোর্ড' : 'Dashboard'}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              </button>

              {/* Consolidated "ভ্রমণ" Folder in Menu Bar */}
              {vromonSubFolders.length > 0 && (
              <div className="rounded-2xl bg-white/45 border border-amber-400/50 p-1.5 space-y-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu('VromonFolder');
                      if (onOpenVromonFolder) onOpenVromonFolder('folders');
                      if (window.innerWidth < 1024) setIsSidebarOpen(false);
                    }}
                    className={`flex-1 flex items-center justify-between px-2 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      activeMenu === 'VromonFolder' ||
                      vromonSubFolders.some((f) => f.id === activeMenu)
                        ? 'bg-[#1d4ed8] text-white font-extrabold shadow-xs'
                        : 'bg-white/80 hover:bg-white text-slate-950 font-extrabold'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Compass className="w-4 h-4 shrink-0 text-amber-300" />
                      <span className="truncate">{isBn ? 'ভ্রমণ (সকল ফোল্ডার)' : 'Vromon Folder'}</span>
                    </span>
                    {vromonSyncCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black font-mono-numbers shrink-0">
                        {vromonSyncCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsVromonSidebarExpanded((prev) => !prev)}
                    className="p-2 rounded-xl bg-white/75 hover:bg-white text-slate-800 cursor-pointer shrink-0"
                    title={isBn ? 'ভ্রমণ ফোল্ডার সমূহ দেখুন/লুকান' : 'Toggle Vromon sub-folders'}
                    aria-label="Toggle Vromon folder list"
                  >
                    {isVromonSidebarExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isVromonSidebarExpanded && (
                  <div className="pl-2 pr-0.5 pt-1 space-y-1 border-l-2 border-blue-500/40 ml-2">
                    {vromonSubFolders.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSubActive = activeMenu === sub.id;
                      return (
                        <button
                          type="button"
                          key={sub.id}
                          onClick={() => {
                            setActiveMenu(sub.id);
                            if (window.innerWidth < 1024) setIsSidebarOpen(false);
                            if (sub.id === 'VromonAll' && onOpenVromonFolder)
                              onOpenVromonFolder('folders');
                            if (sub.id === 'PackageManager' && onOpenPackageManager)
                              onOpenPackageManager();
                            if (sub.id === 'SchoolCollegeFolder' && onOpenSchoolCollegeFolder)
                              onOpenSchoolCollegeFolder();
                            if (sub.id === 'GarmentsFolder' && onOpenGarmentsFolder)
                              onOpenGarmentsFolder();
                            if (sub.id === 'GalleryFolder' && onOpenGallery) onOpenGallery();
                            if (sub.id === 'VideoFolder' && onOpenVideo) onOpenVideo();
                            if (sub.id === 'BreakingNews' && onOpenBreakingNews)
                              onOpenBreakingNews();
                            if (sub.id === 'SiteOptionsEditor' && onOpenVromonFolder)
                              onOpenVromonFolder('siteOptions');
                            if (sub.id === 'HeadOfficeEditor' && onOpenVromonFolder)
                              onOpenVromonFolder('headOffice');
                            if (sub.id === 'FounderManager' && onOpenFounderManager)
                              onOpenFounderManager();
                            if (sub.id === 'Manifest' && onOpenPassengerManifest)
                              onOpenPassengerManifest();
                            if (sub.id === 'TicketConfirm' && onOpenTicketConfirm)
                              onOpenTicketConfirm();
                            if (sub.id === 'DocSearch' && onOpenDocSearch) onOpenDocSearch();
                            if (sub.id === 'DuePayment' && onOpenDuePayment) onOpenDuePayment();
                            if (sub.id === 'AddMember' && onOpenAddMember) onOpenAddMember();
                            if (sub.id === 'MemberPermissions' && onOpenMemberPermissions)
                              onOpenMemberPermissions();
                            if (sub.id === 'MemberDirectory' && onOpenMemberDirectory)
                              onOpenMemberDirectory();
                            if (sub.id === 'StaffInbox' && onOpenStaffInbox) onOpenStaffInbox();
                          }}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] transition-colors cursor-pointer text-left ${
                            isSubActive
                              ? 'bg-white text-blue-700 font-extrabold shadow-2xs'
                              : 'text-slate-900 hover:bg-white/65 font-semibold'
                          }`}
                        >
                          <SubIcon className="w-3.5 h-3.5 shrink-0 text-blue-700" />
                          <span className="truncate">{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              )}

              {/* Core Admin Operations */}
              {coreAdminItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setActiveMenu(item.id);
                      if (window.innerWidth < 1024) setIsSidebarOpen(false);
                      if (item.id === 'SeatManager') setActiveModal('seatManager');
                      if (item.id === 'Invoices') handleSafeOpenBooking();
                      if (item.id === 'Client') setActiveModal('clientDirectory');
                      if (item.id === 'Vendor') setActiveModal('statement');
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-white/75 text-slate-950 font-bold shadow-2xs border border-amber-400/50'
                        : 'text-slate-900 hover:bg-white/45 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-[#0f172a] text-white' : 'bg-[#e3d492]/80 text-slate-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Bottom Actions */}
          <div className="p-3 border-t border-amber-400/35 space-y-1.5 text-xs font-semibold">
            {hasPerm('seat_control') && (
              <button
                type="button"
                onClick={() => setActiveModal('seatManager')}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 bg-white/70 hover:bg-white text-emerald-800 border border-emerald-500/40 rounded-xl cursor-pointer transition-colors"
              >
                <span className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Unlock className="w-3.5 h-3.5" />
                </span>
                <span>{isBn ? 'সিট আনলক প্যানেল' : 'Unlock Seats'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToTraveler}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 bg-white/60 hover:bg-white text-slate-900 border border-amber-400/50 rounded-xl cursor-pointer transition-colors"
            >
              <span className="w-6 h-6 rounded-md bg-[#e3d492] text-slate-900 flex items-center justify-center shrink-0">
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
              <span>{isBn ? 'ভ্রমণ সাইট দেখুন' : 'View Traveler Site'}</span>
            </button>
            {onLogout && (
              <div className="pt-1 flex justify-center">
                <AnimatedLogoutButton
                  onLogout={onLogout}
                  size="sidebar"
                  label="Log Out"
                  title={isBn ? 'লগআউট' : 'Log Out'}
                />
              </div>
            )}
          </div>
        </aside>

        {/* MAIN VIEWPORT */}
        <main className="flex-1 min-w-0 w-full overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 bg-[#f4f7fb]">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isAdmin
                  ? 'TOTO COMPANY · T-HISAB ADMIN'
                  : `TOTO COMPANY · ${staffSession?.memberId || 'MEMBER'}`}
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                {isAdmin
                  ? isBn
                    ? 'অ্যাডমিন ড্যাশবোর্ড ও হিসাব'
                    : 'Admin Dashboard'
                  : isBn
                    ? `মেম্বার / কর্মী ড্যাশবোর্ড (${staffSession?.name || ''})`
                    : `Member Dashboard (${staffSession?.name || ''})`}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 bg-white border border-teal-600/65 shadow-2xs rounded-lg px-3 py-2 font-mono-numbers whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>{currentTime}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-teal-600/65 shadow-2xs rounded-lg px-3 py-2 font-mono-numbers whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span>{currentDate}</span>
              </div>
            </div>
          </div>

          {/* Live Breaking News Strip with Immediate Admin/Permitted Edit Button */}
          {onOpenBreakingNews && hasPerm('breaking_news') && (
            <div className="bg-slate-900 text-white rounded-2xl px-3.5 sm:px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 shadow-xs border border-rose-500/40">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-600 text-white text-[11px] font-extrabold shrink-0">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>{isBn ? 'ব্রেকিং' : 'BREAKING'}</span>
                </span>
                <p className="text-xs font-semibold text-amber-200 truncate">
                  {breakingNews.find((b) => b.isActive)?.text ||
                    (isBn
                      ? 'এখনো কোনো চালু ব্রেকিং নিউজ নেই — ডানপাশ থেকে যোগ করুন'
                      : 'No active breaking news yet')}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBreakingNews}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্রেকিং নিউজ ইডিট / যোগ' : 'Edit Breaking News'}</span>
              </button>
            </div>
          )}

          {/* Inline Admin Feedback Banner */}
          {adminNotice && (
            <div className="px-4 py-2.5 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between gap-3 text-xs font-semibold text-emerald-800 shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="wrap-break-word">{adminNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setAdminNotice(null)}
                className="text-emerald-600 hover:text-emerald-900 px-1.5 cursor-pointer shrink-0"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Member Empty Permissions Notice */}
          {!isAdmin && memberPerms.length === 0 && (
            <div className="bg-white border-2 border-dashed border-amber-300 rounded-2xl p-8 text-center space-y-2 shadow-2xs">
              <ShieldCheck className="w-10 h-10 text-amber-500 mx-auto" />
              <h2 className="text-base font-extrabold text-slate-900">
                {isBn
                  ? 'আপনার মেম্বার আইডিতে এখনো কোনো অপশন চালু করা হয়নি'
                  : 'No options enabled for your Member ID yet'}
              </h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                {isBn
                  ? 'অ্যাডমিন আপনার মেম্বার আইডিতে যে অপশনগুলোতে টিক (✓) দেবেন, লগইন করার পর কেবল সেগুলোই এখানে দেখতে ও চালাতে পারবেন।'
                  : 'Ask the Admin to tick the options allowed for your Member ID.'}
              </p>
            </div>
          )}

          {/* Primary Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {isAdmin && onOpenMemberPermissions && (
              <button
                type="button"
                onClick={onOpenMemberPermissions}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs font-extrabold shadow-sm transition-colors cursor-pointer whitespace-nowrap border border-emerald-400/40"
              >
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>
                  {isBn
                    ? 'মেম্বার আইডি ও পারমিশন (টিক দিন)'
                    : 'Member IDs & Permissions'}
                </span>
              </button>
            )}

            {onOpenVromonFolder && vromonSubFolders.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenVromonFolder('folders')}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-linear-to-r from-indigo-700 to-blue-700 hover:from-indigo-800 hover:to-blue-800 text-white rounded-xl text-[11px] sm:text-xs font-extrabold shadow-sm transition-colors cursor-pointer max-w-full whitespace-normal sm:whitespace-nowrap text-left border border-indigo-400/40"
              >
                <Compass className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {isBn ? 'ভ্রমণ ফোল্ডার (সকল অপশন ও সিঙ্ক)' : 'Vromon Folder Hub'}
                </span>
                {vromonSyncCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black font-mono-numbers">
                    {vromonSyncCount}
                  </span>
                )}
              </button>
            )}

            {hasPerm('booking_invoice') && (
              <button
                type="button"
                onClick={handleSafeOpenBooking}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2563eb] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBn ? 'নতুন ইনভয়েস ও টিকেট' : 'Invoice Add'}</span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => (onOpenAddMember ? onOpenAddMember() : setActiveModal('addClient'))}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#15803d] hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{isBn ? 'এড মেম্বার' : 'Add Member'}</span>
              </button>
            )}

            {onOpenMemberDirectory && hasPerm('member_directory') && (
              <button
                type="button"
                onClick={onOpenMemberDirectory}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#047857] hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `হোস্ট (Host)/মেম্বার (Member) (${directoryMembersCount})`
                    : `Host / Member (${directoryMembersCount})`}
                </span>
              </button>
            )}

            {onOpenBreakingNews && hasPerm('breaking_news') && (
              <button
                type="button"
                onClick={onOpenBreakingNews}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#e11d48] hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `ব্রেকিং নিউজ (${breakingNewsCount})`
                    : `Breaking News (${breakingNewsCount})`}
                </span>
              </button>
            )}

            {onOpenPackageManager && hasPerm('packages_manage') && (
              <button
                type="button"
                onClick={onOpenPackageManager}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0ea5e9] hover:bg-sky-600 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>{isBn ? 'প্যাকেজ ফোল্ডার (Add/Edit/Del)' : 'Packages CRUD'}</span>
              </button>
            )}

            {onOpenFounderManager && hasPerm('founders_manage') && (
              <button
                type="button"
                onClick={onOpenFounderManager}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#7c3aed] hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `Founder / প্রতিষ্ঠাতা (${foundersCount})`
                    : `Founders (${foundersCount})`}
                </span>
              </button>
            )}

            {onOpenStaffInbox && hasPerm('visitor_chat') && (
              <button
                type="button"
                onClick={onOpenStaffInbox}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#be123c] hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>
                  {isBn ? 'মেসেজ ইনবক্স' : 'Private Inbox'}
                </span>
                {unreadChatCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-extrabold font-mono-numbers">
                    {unreadChatCount}
                  </span>
                )}
              </button>
            )}

            {hasPerm('expenses_ledger') && (
              <button
                type="button"
                onClick={() => setActiveModal('statement')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#64748b] hover:bg-slate-600 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isBn ? 'আর্থিক স্টেটমেন্ট' : 'Statement'}</span>
              </button>
            )}

            {onOpenPassengerManifest && hasPerm('passenger_manifest') && (
              <button
                type="button"
                onClick={onOpenPassengerManifest}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0f172a] hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5" />
                <span>{isBn ? '৪৫ জন যাত্রী তালিকা' : '45 Pax Manifest'}</span>
              </button>
            )}

            {onOpenTicketConfirm && canConfirmTickets && (
              <button
                type="button"
                onClick={onOpenTicketConfirm}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs font-extrabold shadow-sm transition-colors cursor-pointer whitespace-nowrap border border-emerald-400/50"
              >
                <CheckSquare className="w-3.5 h-3.5 text-amber-300" />
                <span>{isBn ? 'টিকিট কনফার্ম (টিক দিন)' : 'Confirm Tickets (Tick)'}</span>
                {pendingConfirmCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black font-mono-numbers">
                    {pendingConfirmCount}
                  </span>
                )}
              </button>
            )}

            {onOpenDocSearch && hasPerm('doc_search') && (
              <button
                type="button"
                onClick={onOpenDocSearch}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1d4ed8] hover:bg-blue-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderSearch className="w-3.5 h-3.5" />
                <span>{isBn ? 'টিকিট ও ইনভয়েস সার্চ' : 'Search Docs'}</span>
              </button>
            )}

            {onOpenDuePayment && hasPerm('due_payment') && (
              <button
                type="button"
                onClick={onOpenDuePayment}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#d97706] hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{isBn ? 'বাকি টাকা পরিশোধ' : 'Due Payment'}</span>
              </button>
            )}

            {hasPerm('seat_control') && (
              <button
                type="button"
                onClick={() => setActiveModal('seatManager')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0d9488] hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap lg:ml-auto"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{isBn ? 'সিট কন্ট্রোল' : 'Seat Control'}</span>
              </button>
            )}
          </div>

          {/* 6 KPI METRICS GRID (Visible if permitted) */}
          {hasPerm('dashboard_overview') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="bg-[linear-gradient(125deg,#ffffff_46%,#e8f0fe_46.5%,#dbeafe_100%)] border border-[#60a5fa] rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{isBn ? 'মোট ক্লায়েন্ট' : 'Total Clients'}</span>
                <span className="w-8 h-8 rounded-lg bg-white/90 border border-blue-100 text-blue-600 flex items-center justify-center shadow-2xs">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
                {totalClientCount}
              </div>
              <div className="text-[11px] font-medium text-slate-600">
                {recentBookings.length} {isBn ? 'বুকিং' : 'bookings'} · {clientsList.length}{' '}
                {isBn ? 'তালিকাভুক্ত' : 'clients'}
              </div>
            </div>

            <div className="bg-[linear-gradient(125deg,#ffffff_46%,#e6f9f1_46.5%,#d1fae5_100%)] border border-[#34d399] rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{isBn ? 'মোট বিক্রি (Sales)' : 'Total Sales'}</span>
                <span className="w-8 h-8 rounded-lg bg-white/90 border border-emerald-100 text-emerald-600 flex items-center justify-center shadow-2xs">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
                ৳{totalSalesVal.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-medium text-slate-600">
                {isBn ? 'সর্বমোট অর্ডার মূল্য' : 'Gross order value'}
              </div>
            </div>

            <div className="bg-[linear-gradient(125deg,#ffffff_46%,#e6f7ff_46.5%,#cfefff_100%)] border border-[#38bdf8] rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{isBn ? 'জমা (Deposit)' : 'Total Deposit'}</span>
                <span className="w-8 h-8 rounded-lg bg-white/90 border border-sky-100 text-sky-600 flex items-center justify-center shadow-2xs">
                  <Wallet className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-emerald-700 font-mono-numbers">
                ৳{totalDepositVal.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-medium text-slate-600">
                {isBn ? 'নগদ ও অনলাইন প্রাপ্ত' : 'Cash & digital paid'}
              </div>
            </div>

            <div className="bg-[linear-gradient(125deg,#ffffff_46%,#fff7e6_46.5%,#fdebc8_100%)] border border-[#f59e0b] rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{isBn ? 'বকেয়া (Due)' : 'Due Balance'}</span>
                <span className="w-8 h-8 rounded-lg bg-white/90 border border-amber-100 text-amber-600 flex items-center justify-center shadow-2xs">
                  <AlertCircle className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-amber-700 font-mono-numbers">
                ৳{totalDueVal.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-medium text-slate-600">
                {isBn ? 'আদায়যোগ্য বকেয়া' : 'Pending collection'}
              </div>
            </div>

            <div className="bg-[linear-gradient(125deg,#ffffff_46%,#eceeff_46.5%,#dfe3ff_100%)] border border-[#818cf8] rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{isBn ? 'খরচ / Expense' : 'Expense'}</span>
                <span className="w-8 h-8 rounded-lg bg-white/90 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-2xs">
                  <Building2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
                ৳{totalVendorExpenses.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-medium text-slate-600">
                {isBn ? 'নিট ব্যালেন্স:' : 'Total Balance:'}{' '}
                <span className="font-mono-numbers font-bold text-slate-800">
                  ৳{netBalanceVal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="bg-[linear-gradient(125deg,#ffffff_46%,#e6fbf7_46.5%,#ccf5ed_100%)] border border-[#14b8a6] rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>{isBn ? 'বাস সিট বুকড' : 'Booked Seats'}</span>
                <span className="w-8 h-8 rounded-lg bg-white/90 border border-teal-100 text-teal-600 flex items-center justify-center shadow-2xs">
                  <Armchair className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
                {totalBookedSeats}
                <span className="text-sm font-normal text-slate-500">/{totalSeatsCapacity}</span>
              </div>
              <div className="text-[11px] font-medium text-slate-600">
                {packages.length} {isBn ? 'টি সক্রিয় প্যাকেজ' : 'active packages'}
              </div>
            </div>
          </div>
          )}

          {/* ANALYTICS CHARTS ROW (Visible if permitted) */}
          {hasPerm('dashboard_overview') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {/* Bar Chart: Monthly Revenue Overview */}
            <div className="lg:col-span-7 min-w-0 bg-white border border-teal-600/75 rounded-2xl p-3.5 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-slate-900">
                    {isBn ? 'বিক্রির সারসংক্ষেপ (Sales overview)' : 'Sales overview'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isBn ? 'সাম্প্রতিক মাসভিত্তিক বুকিং ও ক্লায়েন্ট আয়' : 'Monthly Sales'}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                    <span className="w-5 h-2.5 rounded-xs bg-[#1d63dc]"></span>
                    <span>{isBn ? 'মাসিক বিক্রি' : 'Monthly Sales'}</span>
                  </span>
                  <span className="text-xs font-mono-numbers text-[#1d63dc] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg font-bold">
                    ৳{totalSalesVal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="h-52 sm:h-56 flex items-end justify-between gap-1.5 sm:gap-3 pt-6 pb-2 border-b border-slate-300 px-1 sm:px-2 bg-[linear-gradient(to_bottom,transparent_95%,#e2e8f0_95%)] bg-[length:100%_40px]">
                {monthlySeries.map((item) => {
                  const pct = chartMaxVal > 0 ? Math.round((item.value / chartMaxVal) * 100) : 0;
                  const heightPx = Math.max(6, Math.round((pct / 100) * 168));
                  return (
                    <div key={item.month} className="flex-1 min-w-0 flex flex-col items-center gap-2 group">
                      <span className="text-[10px] sm:text-[11px] font-mono-numbers text-slate-700 font-bold opacity-0 group-hover:opacity-100 transition-opacity truncate max-w-full">
                        ৳{item.value.toLocaleString('en-IN')}
                      </span>
                      <div
                        className={`w-full max-w-[42px] rounded-t-md transition-all ${
                          item.value > 0 ? 'bg-[#1d63dc] hover:bg-blue-700' : 'bg-slate-200'
                        }`}
                        style={{ height: `${heightPx}px` }}
                      />
                      <span className="text-[11px] sm:text-xs text-slate-600 font-semibold">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Doughnut Ring: Financial Distribution */}
            <div className="lg:col-span-5 min-w-0 bg-white border border-teal-600/75 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between space-y-4 shadow-2xs">
              <div className="text-center sm:text-left">
                <h2 className="text-sm font-bold text-slate-900">
                  {isBn ? 'বিক্রি, জমা, খরচ ও ব্যালেন্স রিপোর্ট' : 'Total Sales, Deposit, Expense, Balance Report'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isBn ? 'লাইভ হিসাব অনুযায়ী স্বয়ংক্রিয় ডোনাট চার্ট' : 'Live proportions calculated from active records'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
                <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="14" />
                    {donutArcs.map(
                      (arc) =>
                        arc.length > 0 && (
                          <circle
                            key={arc.label}
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke={arc.color}
                            strokeWidth="14"
                            strokeDasharray={`${arc.length} ${circumference}`}
                            strokeDashoffset={arc.offset}
                          />
                        )
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="text-[10px] font-semibold text-slate-500">{isBn ? 'জমা' : 'Paid'}</span>
                    <span className="text-sm font-extrabold text-slate-900 font-mono-numbers">
                      ৳{totalDepositVal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 w-full sm:w-auto text-xs">
                  {donutArcs.map((arc) => (
                    <div key={arc.label} className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-slate-700 font-semibold">
                        <span
                          className="w-3.5 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: arc.color }}
                        />
                        <span>{arc.label}</span>
                      </div>
                      <span className="font-mono-numbers font-bold text-slate-900">
                        ৳{arc.value.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          )}

          {/* LIVE BOOKINGS & CLIENT ORDERS TABLE (Visible if permitted) */}
          {(hasPerm('booking_invoice') ||
            hasPerm('clients_ledger') ||
            hasPerm('doc_search') ||
            hasPerm('due_payment')) && (
          <div className="bg-white border border-teal-600/65 rounded-2xl overflow-hidden shadow-2xs">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsBookingsTableExpanded((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsBookingsTableExpanded((prev) => !prev);
                }
              }}
              aria-expanded={isBookingsTableExpanded}
              className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/75 hover:bg-teal-50/50 transition-colors cursor-pointer select-none ${
                isBookingsTableExpanded ? 'border-b border-slate-200' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                  {isBookingsTableExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                      {isBn ? 'সাম্প্রতিক বুকিং ও ক্লায়েন্ট তালিকা' : 'Recent Bookings & Client Orders'}
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200 font-mono-numbers">
                      {filteredBookings.length + filteredClients.length}
                    </span>
                    {recentBookings.filter((b) => !b.paymentVerified).length > 0 && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                        {isBn
                          ? `অপেক্ষমাণ পেমেন্ট টিক: ${recentBookings.filter((b) => !b.paymentVerified).length}টি`
                          : `Pending Approval: ${recentBookings.filter((b) => !b.paymentVerified).length}`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {isBookingsTableExpanded
                      ? isBn
                        ? `মোট ${filteredBookings.length + filteredClients.length}টি রেকর্ড প্রদর্শিত হচ্ছে (বন্ধ করতে ক্লিক করুন)`
                        : `Showing ${filteredBookings.length + filteredClients.length} records (click to collapse)`
                      : isBn
                        ? `তালিকা দেখতে এখানে ক্লিক করুন (${filteredBookings.length + filteredClients.length}টি রেকর্ড)`
                        : `Click here to view list (${filteredBookings.length + filteredClients.length} records)`}
                  </p>
                </div>
              </div>
              <div
                className="flex flex-wrap items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setIsBookingsTableExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
                >
                  <span>
                    {isBookingsTableExpanded
                      ? isBn
                        ? 'তালিকা লুকান'
                        : 'Hide List'
                      : isBn
                        ? 'তালিকা দেখুন'
                        : 'Show List'}
                  </span>
                  {isBookingsTableExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                {hasPerm('clients_ledger') && (
                  <button
                    type="button"
                    onClick={() => setActiveModal('clientDirectory')}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {isBn ? 'ক্লায়েন্ট ম্যানেজার' : 'Manage Clients'}
                  </button>
                )}
                {hasPerm('booking_invoice') && (
                  <button
                    type="button"
                    onClick={handleSafeOpenBooking}
                    className="px-3 py-1.5 bg-[#2563eb] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
                  >
                    + {isBn ? 'নতুন বুকিং' : 'New Booking'}
                  </button>
                )}
              </div>
            </div>

            {isBookingsTableExpanded && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">{isBn ? 'ইনভয়েস / ইস্যু' : 'Invoice / Issuer'}</th>
                    <th className="py-3 px-4">{isBn ? 'নাম ও মোবাইল' : 'Customer & Phone'}</th>
                    <th className="py-3 px-4">{isBn ? 'ট্যুর প্যাকেজ ও পেমেন্ট' : 'Package & Payment'}</th>
                    <th className="py-3 px-4">{isBn ? 'সিট নম্বর' : 'Seats'}</th>
                    <th className="py-3 px-4 text-right">{isBn ? 'মোট টাকা' : 'Total'}</th>
                    <th className="py-3 px-4 text-right">{isBn ? 'জমা' : 'Paid'}</th>
                    <th className="py-3 px-4 text-center">{isBn ? 'টাকা যাচাই (টিক)' : 'Payment Tick'}</th>
                    <th className="py-3 px-4 text-right">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredBookings.map((b) => (
                    <tr
                      key={b.invoiceId}
                      className={`transition-colors ${
                        !b.paymentVerified ? 'bg-amber-50/40 hover:bg-amber-50/80' : 'hover:bg-blue-50/40'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono-numbers whitespace-nowrap">
                        <div className="font-bold text-blue-600">{b.invoiceId}</div>
                        <div className="text-[10px] font-bold text-slate-500">
                          {b.issuedByLabel || 'P:'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{b.passengerName}</div>
                        <div className="text-[11px] text-slate-500 font-mono-numbers">{b.mobileNumber}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs">
                        <div className="truncate font-medium">{b.destinationName}</div>
                        <div className="text-[10px] font-mono text-slate-500 truncate">
                          {b.paymentMethod} · TrxID: <strong className="text-slate-700">{b.transactionId || 'N/A'}</strong>
                        </div>
                        {b.senderNumber && (
                          <div className="text-[10px] font-mono text-emerald-700 truncate">
                            {b.senderNumber} ➔ {b.receiverNumber || '01405-510511 / 01961-462408'}
                          </div>
                        )}
                        {b.duePaymentRequest && (
                          <div className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded mt-0.5 truncate">
                            বকেয়া পেমেন্ট: ৳{b.duePaymentRequest.amount.toLocaleString()} ({b.duePaymentRequest.paymentMethod} · {b.duePaymentRequest.transactionId})
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono-numbers font-semibold text-rose-600 whitespace-nowrap">
                        {b.selectedSeats.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-numbers font-bold text-slate-900 whitespace-nowrap">
                        ৳{b.totalCost.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-numbers font-semibold text-emerald-600 whitespace-nowrap">
                        ৳{b.paidAmount.toLocaleString('en-IN')}
                        {b.dueAmount > 0 && (
                          <span className="block text-[10px] text-amber-700">
                            {isBn ? `বকেয়া ৳${b.dueAmount.toLocaleString('en-IN')}` : `Due ৳${b.dueAmount.toLocaleString('en-IN')}`}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {onVerifyBookingPayment ? (
                          b.paymentVerified ? (
                            <button
                              type="button"
                              onClick={() => onVerifyBookingPayment(b.invoiceId, false)}
                              title={
                                isBn
                                  ? 'টাকা প্রাপ্ত ✓ (ক্লিক করলে টিক উঠে যাবে)'
                                  : 'Verified ✓ (click to untick)'
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold bg-emerald-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 text-emerald-900 border-emerald-300 cursor-pointer transition-colors"
                            >
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{isBn ? 'টাকা পেয়েছি ✓ (টিক তুলুন)' : 'Verified ✓ (Untick)'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onVerifyBookingPayment(b.invoiceId, true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 hover:bg-emerald-600 hover:text-white text-amber-950 border border-amber-400 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors"
                            >
                              <Square className="w-3.5 h-3.5" />
                              <span>{isBn ? 'টাকা বুঝে পেলে টিক দিন' : 'Approve Tick'}</span>
                            </button>
                          )
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-500">
                            {b.paymentVerified ? '✓' : 'Pending'}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {b.dueAmount > 0 && isAdmin && onOpenDuePayment && (
                            <button
                              type="button"
                              onClick={onOpenDuePayment}
                              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[11px] font-semibold cursor-pointer"
                            >
                              {isBn ? 'বকেয়া নিন' : 'Collect'}
                            </button>
                          )}
                          {onOpenDocSearch && (
                            <button
                              type="button"
                              onClick={onOpenDocSearch}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold cursor-pointer"
                            >
                              {isBn ? 'রসিদ/টিকিট' : 'View Doc'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredClients.map((c) => (
                    <tr key={c.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="py-3 px-4 font-mono-numbers text-slate-500 font-semibold whitespace-nowrap">
                        {c.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono-numbers">{c.phone}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{c.packageName}</td>
                      <td className="py-3 px-4 font-mono-numbers text-slate-500 whitespace-nowrap">
                        {c.seats.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-numbers font-bold text-slate-900 whitespace-nowrap">
                        ৳{c.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-numbers font-semibold text-emerald-600 whitespace-nowrap">
                        ৳{c.paidAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {c.dueAmount > 0 ? (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-700">
                            {isBn ? `বকেয়া ৳${c.dueAmount.toLocaleString('en-IN')}` : `Due ৳${c.dueAmount.toLocaleString('en-IN')}`}
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                            {isBn ? 'কনফার্মড' : 'Confirmed'}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteClientId === c.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteClient(c.id)}
                              className="px-2 py-1 bg-rose-600 text-white rounded text-[11px] font-semibold cursor-pointer"
                            >
                              {isBn ? 'হ্যাঁ' : 'Yes'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteClientId(null)}
                              className="px-2 py-1 bg-slate-200 text-slate-700 rounded text-[11px] font-semibold cursor-pointer"
                            >
                              {isBn ? 'না' : 'No'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteClientId(c.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title={isBn ? 'ক্লায়েন্ট ডিলেট করুন' : 'Delete client'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredBookings.length === 0 && filteredClients.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 px-4 text-center space-y-2">
                        <p className="text-slate-500 font-medium">
                          {isBn ? 'সার্চ অনুযায়ী কোনো রেকর্ড পাওয়া যায়নি।' : 'No matching records found.'}
                        </p>
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setSearchCategory('All');
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            {isBn ? 'সার্চ রিসেট করুন' : 'Clear Search'}
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            )}
          </div>
          )}
        </main>
      </div>

      {/* MODAL: ADMIN SEAT UNLOCK & MANAGEMENT PANEL */}
      {activeModal === 'seatManager' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-4 sm:p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  aria-label={isBn ? 'ব্যাক' : 'Back'}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ব্যাক' : 'Back'}</span>
                </button>
                <div className="hidden sm:flex w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 items-center justify-center shrink-0">
                  <Unlock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {isBn ? 'এডমিন বাস সিট কন্ট্রোল প্যানেল' : 'Admin Bus Seat Control'}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                    {isAdmin
                      ? isBn
                        ? 'লাল বুকড সিটে ক্লিক করে আনলক (সবুজ) বা লক করতে পারবেন।'
                        : 'Click any seat to lock or unlock it for travelers.'
                      : isBn
                        ? 'খালি সবুজ সিট লক করা যাবে, তবে বুকড সিট শুধুমাত্র অ্যাডমিন আনলক করতে পারবেন।'
                        : 'Members can lock green seats; booked red seats require Admin to unlock.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                title={isBn ? 'বন্ধ করুন' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {packages.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0 min-w-0">
                <span className="text-xs font-semibold text-slate-700 shrink-0">
                  {isBn ? 'প্যাকেজ:' : 'Package:'}
                </span>
                <select
                  value={selectedSeatPackageId}
                  onChange={(e) => setSelectedSeatPackageId(e.target.value)}
                  className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 w-full flex-1 min-w-0 focus:outline-none focus:border-blue-500"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.seats.filter((s) => s.isBooked).length} {isBn ? 'সিট বুকড' : 'booked'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              {selectedSeatPkg ? (
                <>
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                    <span className="text-emerald-800 font-bold">
                      {isBn
                        ? `★ ২X২ লাক্সারি ননএসি চেয়ারকোচ ★ সিট ফিলাপ: ${String(selectedSeatPkg.seats.filter((s) => s.isBooked).length).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])}টি  ★মোট সিট সংখ্যা: ${String(selectedSeatPkg.seats.length).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])}টি.`
                        : `★ 2X2 Luxury Non-AC Chair Coach ★ Seats Filled: ${selectedSeatPkg.seats.filter((s) => s.isBooked).length} ★ Total Seats: ${selectedSeatPkg.seats.length}.`}
                    </span>
                    <div className="flex gap-4">
                      <span className="flex items-center gap-1.5 text-emerald-700">
                        <span className="w-3 h-3 rounded bg-[#22c55e]"></span>
                        {isBn ? 'খালি' : 'Available'} ({selectedSeatPkg.seats.filter((s) => !s.isBooked).length})
                      </span>
                      <span className="flex items-center gap-1.5 text-rose-700">
                        <span className="w-3 h-3 rounded bg-[#dc2626]"></span>
                        {isBn ? 'বুকড' : 'Booked'} ({selectedSeatPkg.seats.filter((s) => s.isBooked).length})
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
                    {selectedSeatPkg.seats.map((seat) => {
                      const lockedByAdminRule = seat.isBooked && !isAdmin;
                      return (
                        <button
                          type="button"
                          key={seat.id}
                          onClick={() => handleAdminToggleSeat(selectedSeatPkg.id, seat.number)}
                          className={`p-2 rounded-xl text-xs font-mono-numbers font-bold flex flex-col items-center justify-center transition-colors border shadow-2xs ${
                            seat.isBooked
                              ? lockedByAdminRule
                                ? 'bg-[#dc2626]/85 text-white border-rose-800 cursor-not-allowed'
                                : 'bg-[#dc2626] text-white border-rose-700 hover:bg-rose-700 cursor-pointer'
                              : 'bg-[#16a34a] text-white border-emerald-700 hover:bg-emerald-600 cursor-pointer'
                          }`}
                        >
                          <span>{seat.number}</span>
                          <span className="text-[9px] mt-0.5 opacity-90 flex items-center gap-0.5">
                            {seat.isBooked ? (
                              lockedByAdminRule ? (
                                <>
                                  <Lock className="w-2.5 h-2.5" />
                                  <span>Admin</span>
                                </>
                              ) : (
                                'Unlock'
                              )
                            ) : (
                              'Lock'
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="py-10 text-center text-xs font-semibold text-slate-500">
                  {isBn ? 'কোনো ট্যুর প্যাকেজ পাওয়া যায়নি।' : 'No tour packages available.'}
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাক' : 'Back'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1877f2] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isBn ? 'সম্পন্ন / বন্ধ করুন' : 'Done / Close'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CLIENT DIRECTORY (Create / List / Delete) */}
      {activeModal === 'clientDirectory' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-4 sm:p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  aria-label={isBn ? 'ব্যাক' : 'Back'}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ব্যাক' : 'Back'}</span>
                </button>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {isBn ? 'ক্লায়েন্ট ডিরেক্টরি (Create / List / Delete)' : 'Client Directory'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBn
                      ? `মোট ${clientsList.length} জন নিবন্ধিত ক্লায়েন্ট`
                      : `${clientsList.length} registered clients`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {onOpenMemberDirectory && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      onOpenMemberDirectory();
                    }}
                    className="px-2.5 sm:px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {isBn ? `হোস্ট (Host)/মেম্বার (Member) (${directoryMembersCount})` : `Host / Member (${directoryMembersCount})`}
                  </button>
                )}
                {onOpenAddMember && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      onOpenAddMember();
                    }}
                    className="px-2.5 sm:px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    + {isBn ? 'এড মেম্বার' : 'Add Member'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveModal('addClient')}
                  className="px-2.5 sm:px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  + {isBn ? 'নতুন ক্লায়েন্ট' : 'Add Client'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                  title={isBn ? 'বন্ধ করুন' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-auto flex-1 border border-slate-200 rounded-xl">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">{isBn ? 'নাম ও ফোন' : 'Name & Phone'}</th>
                    <th className="p-3">{isBn ? 'প্যাকেজ' : 'Package'}</th>
                    <th className="p-3 text-right">{isBn ? 'মোট' : 'Total'}</th>
                    <th className="p-3 text-right">{isBn ? 'বকেয়া' : 'Due'}</th>
                    <th className="p-3 text-right">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {clientsList.map((c) => (
                    <tr key={c.id} className="hover:bg-blue-50/40">
                      <td className="p-3 font-mono-numbers text-slate-500 font-semibold">{c.id}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono-numbers">{c.phone}</div>
                      </td>
                      <td className="p-3 text-slate-700">{c.packageName}</td>
                      <td className="p-3 text-right font-mono-numbers font-semibold text-slate-900">
                        ৳{c.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-right font-mono-numbers font-semibold text-amber-600">
                        ৳{c.dueAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteClient(c.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title={isBn ? 'ডিলেট' : 'Delete'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {clientsList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        {isBn ? 'কোনো ক্লায়েন্ট তালিকাভুক্ত নেই।' : 'No clients found.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="pt-2 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাক' : 'Back'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD CLIENT */}
      {activeModal === 'addClient' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  aria-label={isBn ? 'ব্যাক' : 'Back'}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ব্যাক' : 'Back'}</span>
                </button>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-1.5 truncate">
                  <UserPlus className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">{isBn ? 'নতুন ক্লায়েন্ট যোগ' : 'Add Client'}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                title={isBn ? 'বন্ধ করুন' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddClientSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isBn ? 'ক্লায়েন্টের নাম *' : 'Client Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="উদাঃ মোঃ নাজমুল হোসেন"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  placeholder="উদাঃ ০১৭০৯-XXXXXX"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isBn ? 'ট্যুর প্যাকেজ' : 'Tour Package'}
                </label>
                <select
                  value={newClientPackage}
                  onChange={(e) => setNewClientPackage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isBn ? 'মোট ফি (৳)' : 'Total Fee (৳)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newClientAmount}
                    onChange={(e) => setNewClientAmount(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isBn ? 'জমা (৳)' : 'Paid (৳)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newClientPaid}
                    onChange={(e) => setNewClientPaid(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer"
                >
                  {isBn ? 'সংরক্ষণ করুন' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD VENDOR */}
      {activeModal === 'addVendor' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  aria-label={isBn ? 'ব্যাক' : 'Back'}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ব্যাক' : 'Back'}</span>
                </button>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-1.5 truncate">
                  <Building2 className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="truncate">{isBn ? 'নতুন খরচ / Expense যোগ' : 'Add Expense'}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                title={isBn ? 'বন্ধ করুন' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddVendorSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isBn ? 'খরচ / পরিবহন / হোটেলের নাম *' : 'Expense / Vendor Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={newVendorName}
                  onChange={(e) => setNewVendorName(e.target.value)}
                  placeholder="উদাঃ গ্রিন লাইন পরিবহন"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isBn ? 'সেবার ধরণ' : 'Service Type'}
                </label>
                <select
                  value={newVendorService}
                  onChange={(e) =>
                    setNewVendorService(
                      e.target.value as
                        | 'Transport/Bus'
                        | 'Hotel/Resort'
                        | 'Restaurant/Catering'
                        | 'Local Guide'
                    )
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="Transport/Bus">Transport / Bus</option>
                  <option value="Hotel/Resort">Hotel / Resort</option>
                  <option value="Restaurant/Catering">Restaurant / Catering</option>
                  <option value="Local Guide">Local Guide</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isBn ? 'যোগাযোগ নম্বর *' : 'Phone *'}
                </label>
                <input
                  type="tel"
                  required
                  value={newVendorPhone}
                  onChange={(e) => setNewVendorPhone(e.target.value)}
                  placeholder="উদাঃ ০১৮১৯-XXXXXX"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isBn ? 'মোট বিল (৳)' : 'Total Bill (৳)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newVendorBill}
                    onChange={(e) => setNewVendorBill(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isBn ? 'পরিশোধ (৳)' : 'Paid (৳)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newVendorPaid}
                    onChange={(e) => setNewVendorPaid(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono-numbers text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold cursor-pointer"
                >
                  {isBn ? 'খরচ / Expense যুক্ত করুন' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FINANCIAL STATEMENT & EXPENSE LEDGER */}
      {activeModal === 'statement' && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-4 sm:p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  aria-label={isBn ? 'ব্যাক' : 'Back'}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isBn ? 'ব্যাক' : 'Back'}</span>
                </button>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                    {isBn ? 'TCTT আর্থিক স্টেটমেন্ট ও খরচ / Expense হিসাব' : 'TCTT Financial Statement & Expenses'}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">
                    Toto Company Tour & Travels
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveModal('addVendor')}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  + {isBn ? 'খরচ / Expense যোগ' : 'Add Expense'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
                  title={isBn ? 'বন্ধ করুন' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block">{isBn ? 'মোট বিক্রি' : 'Total Sales'}</span>
                  <strong className="text-sm text-slate-900 font-mono-numbers">
                    ৳{totalSalesVal.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isBn ? 'মোট জমা' : 'Total Deposit'}</span>
                  <strong className="text-sm text-emerald-600 font-mono-numbers">
                    ৳{totalDepositVal.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isBn ? 'খরচ / Expense' : 'Total Expense'}</span>
                  <strong className="text-sm text-rose-600 font-mono-numbers">
                    ৳{totalVendorExpenses.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{isBn ? 'বকেয়া আদায়যোগ্য' : 'Due Receivable'}</span>
                  <strong className="text-sm text-amber-600 font-mono-numbers">
                    ৳{totalDueVal.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">
                  {isBn ? 'খরচ / Expense ও পেমেন্ট হিস্ট্রি:' : 'Expense Bills & Payments:'}
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left">
                    <thead className="bg-slate-50 font-semibold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="p-3">{isBn ? 'খরচ / Expense' : 'Expense / Vendor'}</th>
                        <th className="p-3">{isBn ? 'সার্ভিস' : 'Service'}</th>
                        <th className="p-3 text-right">{isBn ? 'মোট বিল' : 'Total Bill'}</th>
                        <th className="p-3 text-right">{isBn ? 'পরিশোধ' : 'Paid'}</th>
                        <th className="p-3 text-right">{isBn ? 'বকেয়া' : 'Due'}</th>
                        <th className="p-3 text-right">{isBn ? 'ডিলেট' : 'Delete'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredVendors.map((v) => (
                        <tr key={v.id} className="hover:bg-blue-50/40">
                          <td className="p-3 font-semibold text-slate-900">{v.name}</td>
                          <td className="p-3 text-slate-600">{v.serviceType}</td>
                          <td className="p-3 text-right font-mono-numbers text-slate-800">
                            ৳{v.totalBills.toLocaleString('en-IN')}
                          </td>
                          <td className="p-3 text-right font-mono-numbers font-semibold text-emerald-600">
                            ৳{v.totalPaid.toLocaleString('en-IN')}
                          </td>
                          <td className="p-3 text-right font-mono-numbers font-semibold text-rose-600">
                            ৳{v.balanceDue.toLocaleString('en-IN')}
                          </td>
                          <td className="p-3 text-right">
                            {confirmDeleteVendorId === v.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteVendor(v.id)}
                                className="px-2 py-1 bg-rose-600 text-white rounded text-[11px] font-semibold cursor-pointer"
                              >
                                {isBn ? 'নিশ্চিত' : 'Confirm'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteVendorId(v.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredVendors.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-slate-500">
                            {isBn ? 'কোনো খরচ / Expense রেকর্ড নেই।' : 'No expense records found.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাক' : 'Back'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
