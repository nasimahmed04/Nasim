export type Language = 'bn' | 'en';

export interface MealPlan {
  frequency: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks?: string;
}

export interface HotelDetails {
  name: string;
  category: string;
  roomType: string;
  location: string;
  facilities: string[];
}

export interface Seat {
  id: string;
  number: string; // e.g. "A-1", "B-2", "K-5"
  isBooked: boolean;
  bookedBy?: string;
  passengerPhone?: string;
  invoiceId?: string;
}

export interface TourGuide {
  name: string;
  phone: string;
  experience: string;
  rating: number;
  photo?: string;
  bio: string;
}

export interface TourReview {
  id: string;
  userName: string;
  rating: number;
  date: string;
  comment: string;
  userLocation?: string;
}

export interface TourPackage {
  id: string;
  title: string;
  englishTitle: string;
  destination: string;
  englishDestination: string;
  duration: string;
  departureDate: string;
  returnDate: string;
  departureTime: string;
  busNumber: string;
  fromLocation: string;
  toLocation: string;
  image: string;
  badge?: string;
  
  // Dynamic Pricing Breakdown
  basePriceSingle: number;    // e.g. 500
  basePriceFriends: number;   // e.g. 500
  basePriceCouple: number;    // e.g. 1000
  basePriceFamily: number;    // e.g. 2000

  mealPlan: MealPlan;
  hotelDetails: HotelDetails;
  seats: Seat[];
  guide: TourGuide;
  rating: number;
  reviewsCount: number;
  reviews: TourReview[];
  itinerary: { day: string; title: string; activities: string[] }[];
  highlights: string[];
}

export type PassengerCategory = 'single' | 'friends' | 'couple' | 'family';
export type PaymentMethod = 'Cash' | 'bKash' | 'Nagad' | 'Rocket' | 'Card/Bank';

export interface BookingInvoice {
  invoiceId: string;
  ticketNumber: string;
  createdAt: string;
  packageId: string;
  destinationName: string;
  departureDate: string;
  returnDate: string;
  departureTime: string;
  busNumber: string;
  fromLocation: string;
  toLocation: string;
  passengerName: string;
  passengerAge: number | string;
  passengerCount: number;
  passengerCategory: PassengerCategory;
  mobileNumber: string;
  selectedSeats: string[];
  unitRate: number;
  rateFormula: string;
  totalCost: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  senderNumber?: string;
  receiverNumber?: string;
  transactionId?: string;
  paymentStatus: 'Paid' | 'Pending';
  status: 'Confirmed' | 'Pending';
  notes?: string;
  issuedByRole?: 'admin' | 'member' | 'public';
  issuedByName?: string;
  issuedByLabel?: string;
  paymentVerified?: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  lastDownloadedAt?: string;
  duePaymentRequest?: {
    amount: number;
    paymentMethod: PaymentMethod;
    senderNumber?: string;
    receiverNumber?: string;
    transactionId: string;
    requestedAt: string;
  };
}

export interface ClientRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  packageName: string;
  seats: string[];
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  bookingDate: string;
  status: 'Confirmed' | 'Partial' | 'Pending';
}

export interface VendorRecord {
  id: string;
  name: string;
  serviceType: 'Transport/Bus' | 'Hotel/Resort' | 'Restaurant/Catering' | 'Local Guide';
  contactPerson: string;
  phone: string;
  totalBills: number;
  totalPaid: number;
  balanceDue: number;
}

export interface FounderMember {
  id: string;
  name: string;
  designation: string;
  phone: string;
  photo: string;
}

export type MemberPermissionKey =
  | 'dashboard_overview'
  | 'booking_invoice'
  | 'due_payment'
  | 'doc_search'
  | 'passenger_manifest'
  | 'seat_control'
  | 'clients_ledger'
  | 'expenses_ledger'
  | 'packages_manage'
  | 'group_packages'
  | 'gallery_video'
  | 'breaking_news'
  | 'site_content_edit'
  | 'founders_manage'
  | 'visitor_chat'
  | 'member_directory';

export interface ChatReplyMember {
  id: string;
  name: string;
  designation: string;
  phone: string;
  pin?: string;
  role: 'admin' | 'member';
  active: boolean;
  permissions: MemberPermissionKey[];
}

export interface PrivateChatMessage {
  id: string;
  threadId: string;
  senderRole: 'visitor' | 'admin' | 'member';
  senderName: string;
  senderDesignation?: string;
  text: string;
  createdAt: string;
}

export interface PrivateChatThread {
  id: string;
  visitorName: string;
  visitorPhone?: string;
  status: 'open' | 'replied' | 'resolved';
  createdAt: string;
  updatedAt: string;
  unreadByStaff: number;
  messages: PrivateChatMessage[];
}

export interface StaffSession {
  token: string;
  role: 'admin' | 'member';
  name: string;
  designation: string;
  memberId: string;
  permissions: MemberPermissionKey[];
}

export interface BreakingNewsItem {
  id: string;
  text: string;
  isActive: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export interface DirectoryMember {
  id: string;
  name: string;
  phone: string;
  nidOrBirthCert: string;
  address: string;
  recommenderName: string;
  photo: string;
  createdAt: string;
  staffMemberId?: string;
}

export interface GalleryPhotoItem {
  id: string;
  title: string;
  location: string;
  url: string;
  addedFrom?: 'traveler' | 'admin';
  createdAt?: string;
}

export interface TourVideoItem {
  id: string;
  title: string;
  location: string;
  duration: string;
  thumbnail: string;
  videoUrl?: string;
  highlights: string[];
  addedFrom?: 'traveler' | 'admin';
  createdAt?: string;
}

export type GroupFolderType = 'school_college' | 'garments';

export interface GroupPackageItem {
  id: string;
  folderType: GroupFolderType;
  title: string;
  destination: string;
  duration: string;
  minGroupSize: string;
  pricePerPerson: number;
  departureDate: string;
  meals: string;
  facilities: string;
  image: string;
  addedFrom?: 'traveler' | 'admin';
}

export interface HeadOfficeInfo {
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  addressBn: string;
  addressEn: string;
  office2AddressBn?: string;
  office2AddressEn?: string;
  branchNoteBn: string;
  branchNoteEn: string;
  locationBn: string;
  locationEn: string;
  gps: string;
  officeHoursBn: string;
  officeHoursEn: string;
  hotlinePhone: string;
  bookingPhone: string;
  managerPhone: string;
  whatsappNumbers?: string;
  facebookPageName?: string;
  facebookPageUrl?: string;
  email: string;
}

export interface TravelSiteOptions {
  menuHomeBn: string;
  menuHomeEn: string;
  menuGalleryBn: string;
  menuGalleryEn: string;
  menuVideoBn: string;
  menuVideoEn: string;
  menuPackageBn: string;
  menuPackageEn: string;
  menuHeadOfficeBn: string;
  menuHeadOfficeEn: string;
  heroBrandHighlightBn: string;
  heroBrandHighlightEn: string;
  heroTitleRestBn: string;
  heroTitleRestEn: string;
  heroSubtitleBn: string;
  heroSubtitleEn: string;
  heroExploreBtnBn: string;
  heroExploreBtnEn: string;
  packagesTagBn: string;
  packagesTagEn: string;
  packagesHeadingBn: string;
  packagesHeadingEn: string;
  packagesSubheadingBn: string;
  packagesSubheadingEn: string;
  whyChooseLabelBn: string;
  whyChooseLabelEn: string;
  whyChooseHeadingBn: string;
  whyChooseHeadingEn: string;
  feature1TitleBn: string;
  feature1TitleEn: string;
  feature1DescBn: string;
  feature1DescEn: string;
  feature2TitleBn: string;
  feature2TitleEn: string;
  feature2DescBn: string;
  feature2DescEn: string;
  feature3TitleBn: string;
  feature3TitleEn: string;
  feature3DescBn: string;
  feature3DescEn: string;
  footerAboutBn: string;
  footerTaglineBn: string;
}

export type VromonSyncCategory =
  | 'package'
  | 'school_college'
  | 'garments'
  | 'gallery'
  | 'video'
  | 'booking'
  | 'breaking'
  | 'founder'
  | 'site_options'
  | 'head_office'
  | 'chat';

export interface TravelSyncActivityItem {
  id: string;
  category: VromonSyncCategory;
  title: string;
  detail: string;
  source: 'traveler' | 'admin';
  timestamp: string;
}

export type SiteSectionKey =
  | 'packages'
  | 'groupPackages'
  | 'galleryPhotos'
  | 'tourVideos'
  | 'headOffice'
  | 'siteOptions'
  | 'founders'
  | 'bookings'
  | 'syncFeed'
  | 'breakingNews'
  | 'directoryMembers';

export interface RemoteSiteState {
  version: number;
  updatedAt: string;
  packages: TourPackage[] | null;
  groupPackages: GroupPackageItem[] | null;
  galleryPhotos: GalleryPhotoItem[] | null;
  tourVideos: TourVideoItem[] | null;
  headOffice: HeadOfficeInfo | null;
  siteOptions: TravelSiteOptions | null;
  founders: FounderMember[] | null;
  bookings: BookingInvoice[];
  syncFeed: TravelSyncActivityItem[];
  breakingNews: BreakingNewsItem[];
  directoryMembers: DirectoryMember[];
}

