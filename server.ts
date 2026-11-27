import express from 'express';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StoredMessage {
  id: string;
  threadId: string;
  senderRole: 'visitor' | 'admin' | 'member';
  senderName: string;
  senderDesignation?: string;
  text: string;
  createdAt: string;
}

interface StoredThread {
  id: string;
  visitorToken: string;
  visitorName: string;
  visitorPhone?: string;
  status: 'open' | 'replied' | 'resolved';
  createdAt: string;
  updatedAt: string;
  unreadByStaff: number;
  messages: StoredMessage[];
}

const ALL_MEMBER_PERMISSIONS = [
  'dashboard_overview',
  'booking_invoice',
  'due_payment',
  'doc_search',
  'passenger_manifest',
  'seat_control',
  'clients_ledger',
  'expenses_ledger',
  'packages_manage',
  'group_packages',
  'gallery_video',
  'breaking_news',
  'site_content_edit',
  'founders_manage',
  'visitor_chat',
  'member_directory',
] as const;

const DEFAULT_STARTER_PERMISSIONS = [
  'booking_invoice',
  'passenger_manifest',
  'breaking_news',
  'visitor_chat',
];

const sanitizePermissions = (input: unknown, fallback: string[] = []): string[] => {
  if (!Array.isArray(input)) return [...fallback];
  const validSet = new Set<string>(ALL_MEMBER_PERMISSIONS);
  const unique = new Set<string>();
  for (const item of input) {
    if (typeof item === 'string' && validSet.has(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique);
};

interface StoredMember {
  id: string;
  name: string;
  designation: string;
  phone: string;
  pin: string;
  role: 'admin' | 'member';
  active: boolean;
  permissions?: string[];
}

interface StoredBreakingNews {
  id: string;
  text: string;
  isActive: boolean;
  updatedAt: string;
  updatedBy?: string;
}

interface StoredDirectoryMember {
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

interface ChatDataStore {
  sessionSecret: string;
  adminId?: string;
  adminPin: string;
  members: StoredMember[];
  threads: StoredThread[];
  breakingNews: StoredBreakingNews[];
  directoryMembers: StoredDirectoryMember[];
}

interface VerifiedStaffPayload {
  memberId: string;
  role: 'admin' | 'member';
  name: string;
  designation: string;
  exp: number;
}

interface StoredSiteSeat {
  id: string;
  number: string;
  isBooked: boolean;
  bookedBy?: string;
  passengerPhone?: string;
  invoiceId?: string;
}

interface StoredTourPackage {
  id: string;
  seats: StoredSiteSeat[];
  [key: string]: unknown;
}

interface StoredBookingInvoice {
  invoiceId: string;
  ticketNumber: string;
  packageId: string;
  passengerName: string;
  mobileNumber: string;
  selectedSeats: string[];
  totalCost: number;
  paidAmount: number;
  dueAmount: number;
  paymentVerified?: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  lastDownloadedAt?: string;
  duePaymentRequest?: Record<string, unknown>;
  [key: string]: unknown;
}

interface SiteContentStore {
  version: number;
  updatedAt: string;
  packages: StoredTourPackage[] | null;
  groupPackages: unknown[] | null;
  galleryPhotos: unknown[] | null;
  tourVideos: unknown[] | null;
  headOffice: Record<string, unknown> | null;
  siteOptions: Record<string, unknown> | null;
  founders: unknown[] | null;
  bookings: StoredBookingInvoice[];
  syncFeed: unknown[];
}

const DATA_DIR = path.join(__dirname, '.data');
const STORE_PATH = path.join(DATA_DIR, 'private_chat_store.json');
const SITE_STORE_PATH = path.join(DATA_DIR, 'site_content_store.json');

const createDefaultBreakingNews = (): StoredBreakingNews[] => [
  {
    id: 'BN-01',
    text: 'টোটো কম্পানি ট্যুর অ্যান্ড ট্রাভেল: কক্সবাজার, সাজেক ভ্যালি ও সুন্দরবন স্পেশাল গ্রুপ ট্যুরের অগ্রিম সিট বুকিং চলছে! সবুজ সিট বেছে নিয়ে এখনই কনফার্ম করুন।',
    isActive: true,
    updatedAt: new Date().toISOString(),
    updatedBy: 'Admin',
  },
  {
    id: 'BN-02',
    text: 'সাপ্তাহিক ছুটির দিন উপলক্ষে কাপল ও ফ্যামিলি প্যাকেজে বিশেষ ছাড় ও কমপ্লিমেন্টারি বিচ বারবিকিউ ডিনার!',
    isActive: true,
    updatedAt: new Date().toISOString(),
    updatedBy: 'Admin',
  },
];

const MALE_PASSPORT_PHOTO =
  '/assets/aistudio/360_F_959217710_7tXOGV30gaUOjgGuMvnFzAwZhOOXbgvd_e935ccfc.jpg';
const FEMALE_PASSPORT_PHOTO = '/assets/aistudio/images_393344c1.jpg';

const createDefaultDirectoryMembers = (): StoredDirectoryMember[] => {
  const now = new Date().toISOString();
  return [
    // 5 Male Hosts / Members
    {
      id: 'DIR-101',
      name: 'মোঃ আরিফুল ইসলাম',
      phone: '০১৭১০-১১২২৩৩',
      nidOrBirthCert: '১৯৯২৯৮৭৬৫৪৩২১০১২',
      address: 'উত্তরা সেক্টর-১১, ঢাকা-১২৩০',
      recommenderName: 'প্রতিষ্ঠাতা প্যানেল',
      photo: MALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-102',
      name: 'মোঃ নাসির উদ্দিন নাঈম',
      phone: '০১৮২০-৩৩৪৪৫৫',
      nidOrBirthCert: '১৯৯৪৫৫৬৬৭৭৮৮৯৯০১',
      address: 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০',
      recommenderName: 'মোঃ আরিফুল ইসলাম',
      photo: MALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-103',
      name: 'মোঃ রাশেদুল হাসান',
      phone: '০১৬৪০-৭৭৮৮৯৯',
      nidOrBirthCert: '১৯৯৩২২৩৩৪৪৫৫৬৬০২',
      address: 'চন্দ্রা, কালিয়াকৈর, গাজীপুর-১৭৫০',
      recommenderName: 'মোঃ নাসির উদ্দিন নাঈম',
      photo: MALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-104',
      name: 'মোঃ তানভীর হাসান',
      phone: '০১৭৫২-৯৮৭৬৫৪',
      nidOrBirthCert: '১৯৯৫৬৬৭৭৮৮৯৯০০০৩',
      address: 'মিরপুর-১০, ঢাকা-১২১৬',
      recommenderName: 'ফারিহা তাসনিম মিম',
      photo: MALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-105',
      name: 'মোঃ সোহেল আহমেদ',
      phone: '০১৭১৩-৪৪৫৫৮৮',
      nidOrBirthCert: '১৯৯১২৩৪৫৬৭৮৯০১২৫',
      address: 'টঙ্গী স্টেশন রোড, গাজীপুর',
      recommenderName: 'মোঃ আরিফুল ইসলাম',
      photo: MALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    // 7 Female Hosts / Members
    {
      id: 'DIR-106',
      name: 'ফারিহা তাসনিম মিম',
      phone: '০১৯৩০-৫৫৬৬৭৭',
      nidOrBirthCert: '১৯৯৬১২৩৪৫৬৭৮৯০১১',
      address: 'ধানমন্ডি ২৭, ঢাকা-১২০৯',
      recommenderName: 'মোঃ আরিফুল ইসলাম',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-107',
      name: 'তাহসিনা আক্তার শিরিন',
      phone: '০১৯৬১-৪৬২৪০৮',
      nidOrBirthCert: '১৯৯৫৮৮৭৭৬৬৫৫৪৪০১',
      address: 'বাড়ইপাড়া, আশুলিয়া, সাভার, ঢাকা',
      recommenderName: 'প্রতিষ্ঠাতা প্যানেল',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-108',
      name: 'সাবরিনা আক্তার মিম',
      phone: '০১৮৪৫-৬৬৭৭৮৮',
      nidOrBirthCert: '১৯৯৭১১১২২৩৩৪৪৫০৪',
      address: 'সাভার বাসস্ট্যান্ড, ঢাকা-১৩৪০',
      recommenderName: 'তাহসিনা আক্তার শিরিন',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-109',
      name: 'নুসরাত জাহান তানহা',
      phone: '০১৭৪১-৫৫৬৬৮৮',
      nidOrBirthCert: '১৯৯৮২২৩৩৪৪৫৫৬৬০৮',
      address: 'উত্তরা সেক্টর-৭, ঢাকা-১২৩০',
      recommenderName: 'ফারিহা তাসনিম মিম',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-110',
      name: 'সুমাইয়া আক্তার হক',
      phone: '০১৯১২-৮৮৯৯০০',
      nidOrBirthCert: '১৯৯৯৩৩৪৪৫৫৬৬৭৭০৯',
      address: 'বনানী, ঢাকা-১২১৩',
      recommenderName: 'তাহসিনা আক্তার শিরিন',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-111',
      name: 'ফারজানা ইয়াসমিন',
      phone: '০১৮৩৩-৭৭৬৬৫৫',
      nidOrBirthCert: '১৯৯৬৫৫৪৪৩৩২২১১১০',
      address: 'আশুলিয়া, সাভার, ঢাকা-১৩৪৯',
      recommenderName: 'সাবরিনা আক্তার মিম',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
    {
      id: 'DIR-112',
      name: 'সাদিয়া আফরিন',
      phone: '০১৬২২-৩৩৪৪৬৬',
      nidOrBirthCert: '১৯৯৮৭৭৬৬৫৫৪৪৩৩১১',
      address: 'কোনাবাড়ী, গাজীপুর সদর',
      recommenderName: 'মোঃ রাশেদুল হাসান',
      photo: FEMALE_PASSPORT_PHOTO,
      createdAt: now,
    },
  ];
};

const createDefaultStore = (): ChatDataStore => {
  const now = new Date().toISOString();
  return {
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    adminId: process.env.ADMIN_LOGIN_ID || 'admin',
    adminPin: process.env.ADMIN_CHAT_PIN || '1234',
    members: [
      {
        id: 'MEM-01',
        name: 'মোঃ আরিফুল ইসলাম',
        designation: 'প্রতিষ্ঠাতা ও চেয়ারম্যান (Member)',
        phone: '০১৭১০-১১২২৩৩',
        pin: '1122',
        role: 'member',
        active: true,
        permissions: [...DEFAULT_STARTER_PERMISSIONS],
      },
      {
        id: 'MEM-02',
        name: 'মোঃ নাসির উদ্দিন নাঈম',
        designation: 'সহ-প্রতিষ্ঠাতা ও ব্যবস্থাপনা পরিচালক (Member)',
        phone: '০১৮২০-৩৩৪৪৫৫',
        pin: '3344',
        role: 'member',
        active: true,
        permissions: [...DEFAULT_STARTER_PERMISSIONS],
      },
      {
        id: 'MEM-03',
        name: 'ফারিহা তাসনিম মিম',
        designation: 'পরিচালক, অপারেশন (Member)',
        phone: '০১৯৩০-৫৫৬৬৭৭',
        pin: '5566',
        role: 'member',
        active: true,
        permissions: [...DEFAULT_STARTER_PERMISSIONS],
      },
    ],
    threads: [
      {
        id: 'THR-SAMPLE-01',
        visitorToken: 'sample-seed-isolated-token-do-not-share',
        visitorName: 'মেহেদী হাসান (নমুনা ভিজিটর)',
        visitorPhone: '০১৭১১-২২৩৩৪৪',
        status: 'open',
        createdAt: now,
        updatedAt: now,
        unreadByStaff: 1,
        messages: [
          {
            id: 'MSG-SAMPLE-01',
            threadId: 'THR-SAMPLE-01',
            senderRole: 'visitor',
            senderName: 'মেহেদী হাসান (নমুনা ভিজিটর)',
            text: 'আসসালামু আলাইকুম, আগামী শুক্রবার কক্সবাজার ট্যুরে ৪ জনের ফ্যামিলি সিট খালি আছে কি?',
            createdAt: now,
          },
        ],
      },
    ],
    breakingNews: createDefaultBreakingNews(),
    directoryMembers: createDefaultDirectoryMembers(),
  };
};

const loadStore = (): ChatDataStore => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<ChatDataStore>;
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.threads)) {
        return {
          sessionSecret: parsed.sessionSecret || crypto.randomBytes(32).toString('hex'),
          adminId: parsed.adminId || process.env.ADMIN_LOGIN_ID || 'admin',
          adminPin: parsed.adminPin || process.env.ADMIN_CHAT_PIN || '1234',
          members: parsed.members.map((m) => ({
            ...m,
            permissions: sanitizePermissions(m.permissions, DEFAULT_STARTER_PERMISSIONS),
          })),
          threads: parsed.threads,
          breakingNews: Array.isArray(parsed.breakingNews)
            ? parsed.breakingNews
            : createDefaultBreakingNews(),
          directoryMembers: Array.isArray(parsed.directoryMembers)
            ? parsed.directoryMembers
            : createDefaultDirectoryMembers(),
        };
      }
    }
  } catch (err) {
    console.error('Failed to read private chat store, creating fresh store:', err);
  }
  const fresh = createDefaultStore();
  saveStore(fresh);
  return fresh;
};

const saveStore = (store: ChatDataStore): void => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist private chat store:', err);
  }
};

const createDefaultSiteStore = (): SiteContentStore => ({
  version: 1,
  updatedAt: new Date().toISOString(),
  packages: null,
  groupPackages: null,
  galleryPhotos: null,
  tourVideos: null,
  headOffice: null,
  siteOptions: null,
  founders: null,
  bookings: [],
  syncFeed: [],
});

const loadSiteStore = (): SiteContentStore => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(SITE_STORE_PATH)) {
      const raw = fs.readFileSync(SITE_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<SiteContentStore>;
      if (parsed && typeof parsed === 'object') {
        return {
          version: typeof parsed.version === 'number' && parsed.version >= 1 ? parsed.version : 1,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
          packages: Array.isArray(parsed.packages) ? (parsed.packages as StoredTourPackage[]) : null,
          groupPackages: Array.isArray(parsed.groupPackages) ? parsed.groupPackages : null,
          galleryPhotos: Array.isArray(parsed.galleryPhotos) ? parsed.galleryPhotos : null,
          tourVideos: Array.isArray(parsed.tourVideos) ? parsed.tourVideos : null,
          headOffice:
            parsed.headOffice && typeof parsed.headOffice === 'object' && !Array.isArray(parsed.headOffice)
              ? (parsed.headOffice as Record<string, unknown>)
              : null,
          siteOptions:
            parsed.siteOptions && typeof parsed.siteOptions === 'object' && !Array.isArray(parsed.siteOptions)
              ? (parsed.siteOptions as Record<string, unknown>)
              : null,
          founders: Array.isArray(parsed.founders) ? parsed.founders : null,
          bookings: Array.isArray(parsed.bookings) ? (parsed.bookings as StoredBookingInvoice[]) : [],
          syncFeed: Array.isArray(parsed.syncFeed) ? parsed.syncFeed : [],
        };
      }
    }
  } catch (err) {
    console.error('Failed to read site content store, creating fresh store:', err);
  }
  const fresh = createDefaultSiteStore();
  saveSiteStore(fresh);
  return fresh;
};

const saveSiteStore = (siteStore: SiteContentStore): void => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${SITE_STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(siteStore, null, 2), 'utf-8');
    fs.renameSync(tmpPath, SITE_STORE_PATH);
  } catch (err) {
    console.error('Failed to persist site content store:', err);
  }
};

const buildPublicSiteSnapshot = (chatStore: ChatDataStore, siteStore: SiteContentStore) => ({
  version: siteStore.version,
  updatedAt: siteStore.updatedAt,
  packages: siteStore.packages,
  groupPackages: siteStore.groupPackages,
  galleryPhotos: siteStore.galleryPhotos,
  tourVideos: siteStore.tourVideos,
  headOffice: siteStore.headOffice,
  siteOptions: siteStore.siteOptions,
  founders: siteStore.founders,
  bookings: siteStore.bookings,
  syncFeed: siteStore.syncFeed,
  breakingNews: chatStore.breakingNews,
  directoryMembers: chatStore.directoryMembers,
});

const sanitizeThread = (t: StoredThread) => ({
  id: t.id,
  visitorName: t.visitorName,
  visitorPhone: t.visitorPhone,
  status: t.status,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
  unreadByStaff: t.unreadByStaff,
  messages: t.messages,
});

const signStaffToken = (secret: string, payload: VerifiedStaffPayload): string => {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
};

const verifyStaffToken = (secret: string, token: string): VerifiedStaffPayload | null => {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');

  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as VerifiedStaffPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    if (parsed.role !== 'admin' && parsed.role !== 'member') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const app = express();
app.use(express.json({ limit: '50mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// GOOGLE MAPS OFFICE LOCATIONS GEOCODING PROXY (Server-Side CORS-Free + Cache)
// ---------------------------------------------------------------------------
interface CachedOfficeGeo {
  id: 'office1' | 'office2';
  position: { lat: number; lng: number } | null;
  formattedAddress: string | null;
  placeId: string | null;
}

interface OfficeGeoCacheEntry {
  key: string;
  expiresAt: number;
  offices: CachedOfficeGeo[];
}

let officeGeoCache: OfficeGeoCacheEntry | null = null;
const OFFICE_GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours (well within 30-day ToS limit)

const stripBengaliOfficeLabel = (raw: string) =>
  raw.replace(/^অফিস[–-]?[১১২12]\s*[:ঃ-]?\s*/i, '').trim();

const resolveSingleOfficeLocation = async (
  apiKey: string,
  id: 'office1' | 'office2',
  queries: string[]
): Promise<{ result: CachedOfficeGeo; quotaExceeded: boolean }> => {
  for (const query of queries) {
    const cleanQuery = query.trim();
    if (!cleanQuery) continue;

    // 1. Try Places API (New) Text Search first for road/landmark precision
    try {
      const placesRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
        body: JSON.stringify({
          textQuery: cleanQuery,
          regionCode: 'BD',
          languageCode: 'en',
          maxResultCount: 1,
        }),
      });
      const placesData = (await placesRes.json().catch(() => null)) as {
        error?: { status?: string; code?: number };
        places?: Array<{
          id?: string;
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
        }>;
      } | null;

      if (
        placesRes.status === 429 ||
        placesData?.error?.status === 'RESOURCE_EXHAUSTED' ||
        placesData?.error?.status === 'OVER_QUERY_LIMIT'
      ) {
        return {
          result: { id, position: null, formattedAddress: null, placeId: null },
          quotaExceeded: true,
        };
      }

      const firstPlace = placesData?.places?.[0];
      if (
        placesRes.ok &&
        firstPlace?.location &&
        typeof firstPlace.location.latitude === 'number' &&
        typeof firstPlace.location.longitude === 'number'
      ) {
        return {
          result: {
            id,
            position: {
              lat: firstPlace.location.latitude,
              lng: firstPlace.location.longitude,
            },
            formattedAddress: firstPlace.formattedAddress || null,
            placeId: firstPlace.id || null,
          },
          quotaExceeded: false,
        };
      }
    } catch {
      // Fall through to Geocoding API v4
    }

    // 2. Fallback to Geocoding API v4
    try {
      const geoUrl = `https://geocode.googleapis.com/v4/geocode/address/${encodeURIComponent(
        cleanQuery
      )}?regionCode=BD&languageCode=en`;
      const geoRes = await fetch(geoUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'results.placeId,results.location,results.formattedAddress',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
      });
      const geoData = (await geoRes.json().catch(() => null)) as {
        error?: { status?: string; code?: number };
        results?: Array<{
          placeId?: string;
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
        }>;
      } | null;

      if (
        geoRes.status === 429 ||
        geoData?.error?.status === 'RESOURCE_EXHAUSTED' ||
        geoData?.error?.status === 'OVER_QUERY_LIMIT'
      ) {
        return {
          result: { id, position: null, formattedAddress: null, placeId: null },
          quotaExceeded: true,
        };
      }

      const first = geoData?.results?.[0];
      if (
        geoRes.ok &&
        first?.location &&
        typeof first.location.latitude === 'number' &&
        typeof first.location.longitude === 'number'
      ) {
        return {
          result: {
            id,
            position: {
              lat: first.location.latitude,
              lng: first.location.longitude,
            },
            formattedAddress: first.formattedAddress || null,
            placeId: first.placeId || null,
          },
          quotaExceeded: false,
        };
      }
    } catch {
      // Try next candidate query
    }
  }

  return {
    result: { id, position: null, formattedAddress: null, placeId: null },
    quotaExceeded: false,
  };
};

app.get('/api/maps/offices', async (_req, res) => {
  const mapsApiKey = (
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    ''
  ).trim();

  const siteStore = loadSiteStore();
  const ho = (siteStore.headOffice || {}) as {
    addressBn?: string;
    office2AddressBn?: string;
    branchNoteBn?: string;
  };

  const office1Raw =
    stripBengaliOfficeLabel(String(ho.addressBn || '')) ||
    'বাড়ইপাড়া, গার্ডিয়ান অফিসের সাথে, পলমল গেট সংলগ্ন, জালশুকা রোড, মনির মার্কেট, আশুলিয়া, সাভার, ঢাকা ।';
  const office2Raw =
    stripBengaliOfficeLabel(String(ho.office2AddressBn || ho.branchNoteBn || '')) ||
    'চন্দ্রা ওয়ালটন মাইক্রোটেক সংলগ্ন, গ্রাম বাংলা,কালিয়াকৈ, গাজীপুর–1750।';

  if (!mapsApiKey) {
    res.json({
      apiKey: '',
      offices: [
        { id: 'office1', position: null, formattedAddress: null, placeId: null },
        { id: 'office2', position: null, formattedAddress: null, placeId: null },
      ],
    });
    return;
  }

  const cacheKey = `v4||${office1Raw}||${office2Raw}`;
  if (
    officeGeoCache &&
    officeGeoCache.key === cacheKey &&
    Date.now() < officeGeoCache.expiresAt &&
    officeGeoCache.offices.some((o) => o.position !== null)
  ) {
    res.json({
      apiKey: mapsApiKey,
      offices: officeGeoCache.offices,
    });
    return;
  }

  const [o1, o2] = await Promise.all([
    resolveSingleOfficeLocation(apiKeyForRequest(mapsApiKey), 'office1', [
      'ফাতেমা ষ্টুডিও এন্ড ফটোকপি, আশুলিয়া, Bangladesh',
      'ফাতেমা স্টুডিও এন্ড ফটোকপি, জালসুকা রোড, বাড়ইপাড়া, আশুলিয়া, Bangladesh',
      'Fatema Studio & Photocopy, Baroipara, Ashulia, Savar, Bangladesh',
      'Fatema Studio & Photocopy, Ashulia, Savar, Dhaka, Bangladesh',
      'বাড়ইপাড়া চশমা ঘর, জালসুকা রোড, আশুলিয়া, Bangladesh',
    ]),
    resolveSingleOfficeLocation(apiKeyForRequest(mapsApiKey), 'office2', [
      'Walton Microtech, Chandra, Kaliakoir, Gazipur 1750, Bangladesh',
      `${office2Raw}, Bangladesh`,
      'Chandra, Kaliakoir, Gazipur 1750, Bangladesh',
    ]),
  ]);

  if (o1.quotaExceeded || o2.quotaExceeded) {
    res.status(429).json({
      apiKey: mapsApiKey,
      quotaExceeded: true,
      offices: [o1.result, o2.result],
    });
    return;
  }

  const offices = [o1.result, o2.result];
  if (offices.some((o) => o.position !== null)) {
    officeGeoCache = {
      key: cacheKey,
      expiresAt: Date.now() + OFFICE_GEO_CACHE_TTL_MS,
      offices,
    };
  }

  res.json({
    apiKey: mapsApiKey,
    offices,
  });
});

function apiKeyForRequest(key: string): string {
  return key;
}

// ---------------------------------------------------------------------------
// REAL-TIME WEBSOCKET HUB (Private Chat + Global Live Site Content Broadcasts)
// ---------------------------------------------------------------------------
const visitorSockets = new Map<WebSocket, string>();
const staffSockets = new Map<WebSocket, VerifiedStaffPayload>();
const allSiteSockets = new Set<WebSocket>();

const sendWsJson = (ws: WebSocket, payload: unknown) => {
  if (ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // ignore closed socket errors
    }
  }
};

const getSortedSanitizedThreads = (store: ChatDataStore) =>
  [...store.threads]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map(sanitizeThread);

const broadcastChatUpdate = (store: ChatDataStore, affectedVisitorToken?: string) => {
  if (affectedVisitorToken) {
    const visitorThread =
      store.threads.find((t) => t.visitorToken === affectedVisitorToken) || null;
    for (const [ws, token] of visitorSockets.entries()) {
      if (token === affectedVisitorToken) {
        sendWsJson(ws, {
          type: 'chat:my_thread',
          thread: visitorThread ? sanitizeThread(visitorThread) : null,
        });
      }
    }
  }

  if (staffSockets.size > 0) {
    const sorted = getSortedSanitizedThreads(store);
    for (const [ws, staffPayload] of staffSockets.entries()) {
      if (staffPayload.role === 'admin') {
        sendWsJson(ws, { type: 'chat:staff_threads', threads: sorted });
        continue;
      }
      const member = store.members.find((m) => m.id === staffPayload.memberId && m.active);
      const perms = member ? sanitizePermissions(member.permissions, []) : [];
      if (member && perms.includes('visitor_chat')) {
        sendWsJson(ws, { type: 'chat:staff_threads', threads: sorted });
      }
    }
  }
};

const broadcastSitePatch = (
  section: string,
  data: unknown,
  version: number,
  updatedAt: string
) => {
  if (allSiteSockets.size === 0) return;
  const payload = {
    type: 'site:state_patch',
    section,
    data,
    version,
    updatedAt,
  };
  for (const ws of allSiteSockets) {
    sendWsJson(ws, payload);
  }
};

const bumpSiteStoreVersion = (siteStore: SiteContentStore): { version: number; updatedAt: string } => {
  siteStore.version += 1;
  siteStore.updatedAt = new Date().toISOString();
  saveSiteStore(siteStore);
  return { version: siteStore.version, updatedAt: siteStore.updatedAt };
};

// ---------------------------------------------------------------------------
// VISITOR PRIVATE CHAT ENDPOINTS (Strictly isolated per visitorToken)
// ---------------------------------------------------------------------------
app.get('/api/chat/my-thread', (req, res) => {
  const token = String(req.header('x-visitor-token') || '').trim();
  if (token.length < 16) {
    res.status(400).json({ error: 'Valid visitor token required.' });
    return;
  }
  const store = loadStore();
  const thread = store.threads.find((t) => t.visitorToken === token) || null;
  res.json({ thread: thread ? sanitizeThread(thread) : null });
});

app.post('/api/chat/messages', (req, res) => {
  const body = req.body as {
    visitorToken?: string;
    visitorName?: string;
    visitorPhone?: string;
    text?: string;
  };

  const visitorToken = String(body.visitorToken || '').trim();
  const visitorName = String(body.visitorName || '').trim().slice(0, 80);
  const visitorPhone = String(body.visitorPhone || '').trim().slice(0, 30);
  const text = String(body.text || '').trim().slice(0, 2000);

  if (visitorToken.length < 16) {
    res.status(400).json({ error: 'অবৈধ ভিজিটর টোকেন।' });
    return;
  }
  if (!visitorName) {
    res.status(400).json({ error: 'মেসেজ পাঠাতে অনুগ্রহ করে আপনার নাম লিখুন।' });
    return;
  }
  if (!text) {
    res.status(400).json({ error: 'মেসেজ খালি রাখা যাবে না।' });
    return;
  }

  const store = loadStore();
  const now = new Date().toISOString();
  let thread = store.threads.find((t) => t.visitorToken === visitorToken);

  if (!thread) {
    thread = {
      id: `THR-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      visitorToken,
      visitorName,
      visitorPhone: visitorPhone || undefined,
      status: 'open',
      createdAt: now,
      updatedAt: now,
      unreadByStaff: 0,
      messages: [],
    };
    store.threads.unshift(thread);
  } else {
    if (visitorName) thread.visitorName = visitorName;
    if (visitorPhone) thread.visitorPhone = visitorPhone;
  }

  const message: StoredMessage = {
    id: `MSG-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    threadId: thread.id,
    senderRole: 'visitor',
    senderName: thread.visitorName,
    text,
    createdAt: now,
  };

  thread.messages.push(message);
  thread.updatedAt = now;
  thread.status = 'open';
  thread.unreadByStaff += 1;

  saveStore(store);
  broadcastChatUpdate(store, thread.visitorToken);
  res.status(201).json({ thread: sanitizeThread(thread), message });
});

// ---------------------------------------------------------------------------
// ADMIN & MEMBER AUTH + PROTECTED PRIVATE INBOX ENDPOINTS
// ---------------------------------------------------------------------------
app.post('/api/chat/staff/login', (req, res) => {
  const body = req.body as {
    mode?: 'admin' | 'member';
    identifier?: string;
    pin?: string;
  };
  const mode = body.mode;
  const identifier = String(body.identifier || '').trim();
  const identifierLower = identifier.toLowerCase();
  const pin = String(body.pin || '').trim();

  if (!identifier || !pin) {
    res.status(400).json({
      error: 'অনুগ্রহ করে সঠিক আইডি (ID) এবং পাসওয়ার্ড / পিন উভয়ই লিখুন।',
    });
    return;
  }

  const store = loadStore();
  const configuredAdminId = (store.adminId || 'admin').toLowerCase();
  const isAdminIdMatch =
    identifierLower === configuredAdminId ||
    identifierLower === 'admin' ||
    identifierLower === 'admin-01';

  // Explicit Admin login or auto-detected Admin login
  if (mode === 'admin' || (mode !== 'member' && isAdminIdMatch)) {
    if (!isAdminIdMatch || pin !== store.adminPin) {
      res.status(401).json({
        error: 'ভুল অ্যাডমিন আইডি অথবা পাসওয়ার্ড! প্রবেশ অনুমতি নেই।',
      });
      return;
    }

    const payload: VerifiedStaffPayload = {
      memberId: store.adminId || 'admin',
      role: 'admin',
      name: 'Admin (Toto Company)',
      designation: 'সিস্টেম অ্যাডমিন (Admin)',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    };
    const token = signStaffToken(store.sessionSecret, payload);
    res.json({
      session: {
        token,
        role: payload.role,
        name: payload.name,
        designation: payload.designation,
        memberId: payload.memberId,
        permissions: [...ALL_MEMBER_PERMISSIONS],
      },
    });
    return;
  }

  // Strict Member login: must match exact Member ID AND exact Password/PIN
  const matchedMember = store.members.find(
    (m) => m.id.toLowerCase() === identifierLower && m.pin === pin
  );

  if (!matchedMember) {
    res.status(401).json({
      error: 'ভুল মেম্বার আইডি অথবা পাসওয়ার্ড! অনুগ্রহ করে অ্যাডমিনের দেওয়া সঠিক আইডি ও পাসওয়ার্ড দিন।',
    });
    return;
  }

  if (!matchedMember.active) {
    res.status(403).json({
      error: 'এই মেম্বার আইডিটি অ্যাডমিন কর্তৃক সাময়িকভাবে নিষ্ক্রিয় (Disabled) করা হয়েছে।',
    });
    return;
  }

  const permissions = sanitizePermissions(matchedMember.permissions, []);
  const payload: VerifiedStaffPayload = {
    memberId: matchedMember.id,
    role: matchedMember.role,
    name: matchedMember.name,
    designation: matchedMember.designation,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const token = signStaffToken(store.sessionSecret, payload);
  res.json({
    session: {
      token,
      role: payload.role,
      name: payload.name,
      designation: payload.designation,
      memberId: payload.memberId,
      permissions,
    },
  });
});

const requireStaff = (
  req: express.Request,
  res: express.Response
): { staff: VerifiedStaffPayload; permissions: string[]; store: ChatDataStore } | null => {
  const token = String(req.header('x-staff-token') || '').trim();
  const store = loadStore();
  const staff = verifyStaffToken(store.sessionSecret, token);
  if (!staff) {
    res.status(401).json({ error: 'অনুমোদিত এডমিন বা মেম্বার লগইন প্রয়োজন।' });
    return null;
  }
  if (staff.role === 'admin') {
    return { staff, permissions: [...ALL_MEMBER_PERMISSIONS], store };
  }
  const member = store.members.find((m) => m.id === staff.memberId && m.active);
  if (!member) {
    res.status(403).json({ error: 'এই মেম্বারের অ্যাক্সেস নিষ্ক্রিয় বা বাতিল করা হয়েছে।' });
    return null;
  }
  return {
    staff: { ...staff, name: member.name, designation: member.designation },
    permissions: sanitizePermissions(member.permissions, []),
    store,
  };
};

app.get('/api/chat/staff/me', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  res.json({
    session: {
      token: String(req.header('x-staff-token') || '').trim(),
      role: ctx.staff.role,
      name: ctx.staff.name,
      designation: ctx.staff.designation,
      memberId: ctx.staff.memberId,
      permissions: ctx.permissions,
    },
  });
});

app.get('/api/chat/staff/threads', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin' && !ctx.permissions.includes('visitor_chat')) {
    res.status(403).json({ error: 'শুধুমাত্র অনুমোদিত এডমিন ও মেম্বাররা মেসেজ দেখতে পারবেন।' });
    return;
  }

  const sorted = getSortedSanitizedThreads(ctx.store);
  res.json({ threads: sorted, staff: ctx.staff });
});

app.post('/api/chat/staff/reply', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin' && !ctx.permissions.includes('visitor_chat')) {
    res.status(403).json({ error: 'শুধুমাত্র অনুমোদিত এডমিন ও মেম্বাররা উত্তর দিতে পারবেন।' });
    return;
  }

  const body = req.body as { threadId?: string; text?: string; markResolved?: boolean };
  const threadId = String(body.threadId || '').trim();
  const text = String(body.text || '').trim().slice(0, 2000);

  if (!threadId || !text) {
    res.status(400).json({ error: 'থ্রেড আইডি এবং উত্তর টেক্সট প্রয়োজন।' });
    return;
  }

  const thread = ctx.store.threads.find((t) => t.id === threadId);
  if (!thread) {
    res.status(404).json({ error: 'মেসেজ থ্রেড পাওয়া যায়নি।' });
    return;
  }

  const now = new Date().toISOString();
  const replyMsg: StoredMessage = {
    id: `MSG-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    threadId: thread.id,
    senderRole: ctx.staff.role,
    senderName: ctx.staff.name,
    senderDesignation: ctx.staff.designation,
    text,
    createdAt: now,
  };

  thread.messages.push(replyMsg);
  thread.updatedAt = now;
  thread.unreadByStaff = 0;
  thread.status = body.markResolved ? 'resolved' : 'replied';

  saveStore(ctx.store);
  broadcastChatUpdate(ctx.store, thread.visitorToken);
  res.status(201).json({ thread: sanitizeThread(thread), message: replyMsg });
});

app.patch('/api/chat/staff/threads/:threadId/status', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin' && !ctx.permissions.includes('visitor_chat')) {
    res.status(403).json({ error: 'শুধুমাত্র অনুমোদিত এডমিন ও মেম্বাররা স্ট্যাটাস পরিবর্তন করতে পারবেন।' });
    return;
  }

  const { threadId } = req.params;
  const body = req.body as { status?: 'open' | 'replied' | 'resolved'; clearUnread?: boolean };
  const thread = ctx.store.threads.find((t) => t.id === threadId);
  if (!thread) {
    res.status(404).json({ error: 'থ্রেড পাওয়া যায়নি।' });
    return;
  }

  if (body.status && ['open', 'replied', 'resolved'].includes(body.status)) {
    thread.status = body.status;
  }
  if (body.clearUnread !== false) {
    thread.unreadByStaff = 0;
  }

  saveStore(ctx.store);
  broadcastChatUpdate(ctx.store, thread.visitorToken);
  res.json({ thread: sanitizeThread(thread) });
});

app.delete('/api/chat/staff/threads/:threadId', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন চ্যাট থ্রেড ডিলিট করতে পারবেন।' });
    return;
  }

  const { threadId } = req.params;
  const target = ctx.store.threads.find((t) => t.id === threadId);
  if (!target) {
    res.status(404).json({ error: 'থ্রেড পাওয়া যায়নি।' });
    return;
  }
  ctx.store.threads = ctx.store.threads.filter((t) => t.id !== threadId);

  saveStore(ctx.store);
  broadcastChatUpdate(ctx.store, target.visitorToken);
  res.json({ ok: true });
});

// Member Management Endpoints (Admin manages authorized Members, IDs, Passwords & Permissions)
app.get('/api/chat/staff/members', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;

  const isAdmin = ctx.staff.role === 'admin';
  const members = ctx.store.members.map((m) => ({
    id: m.id,
    name: m.name,
    designation: m.designation,
    phone: m.phone,
    pin: isAdmin ? m.pin : undefined,
    role: m.role,
    active: m.active,
    permissions: sanitizePermissions(m.permissions, []),
  }));

  res.json({
    members,
    adminId: isAdmin ? ctx.store.adminId || 'admin' : undefined,
    adminPin: isAdmin ? ctx.store.adminPin : undefined,
  });
});

app.post('/api/chat/staff/members', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন নতুন মেম্বার যুক্ত করতে পারবেন।' });
    return;
  }

  const body = req.body as {
    id?: string;
    name?: string;
    designation?: string;
    phone?: string;
    pin?: string;
    active?: boolean;
    permissions?: string[];
  };
  const requestedId = String(body.id || '').trim().slice(0, 40);
  const name = String(body.name || '').trim().slice(0, 80);
  const designation = String(body.designation || '').trim().slice(0, 80) || 'মেম্বার / কর্মী (Member)';
  const phone = String(body.phone || '').trim().slice(0, 30);
  const pin = String(body.pin || '').trim().slice(0, 40);

  if (!name || !pin) {
    res.status(400).json({ error: 'মেম্বারের নাম এবং পাসওয়ার্ড / পিন অবশ্যই দিতে হবে।' });
    return;
  }

  const finalId = requestedId || `MEM-${Date.now().toString().slice(-5)}`;
  if (
    finalId.toLowerCase() === (ctx.store.adminId || 'admin').toLowerCase() ||
    finalId.toLowerCase() === 'admin' ||
    ctx.store.members.some((m) => m.id.toLowerCase() === finalId.toLowerCase())
  ) {
    res.status(409).json({
      error: `মেম্বার আইডি "${finalId}" ইতোমধ্যে ব্যবহৃত হচ্ছে। অনুগ্রহ করে ভিন্ন একটি আইডি দিন।`,
    });
    return;
  }

  const newMember: StoredMember = {
    id: finalId,
    name,
    designation,
    phone: phone || '০১৭০০-০০০০০০',
    pin,
    role: 'member',
    active: body.active !== false,
    permissions: sanitizePermissions(body.permissions, []),
  };

  ctx.store.members.push(newMember);
  saveStore(ctx.store);
  res.status(201).json({ member: newMember });
});

app.patch('/api/chat/staff/members/:memberId', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন মেম্বার পরিবর্তন করতে পারবেন।' });
    return;
  }

  const { memberId } = req.params;
  const member = ctx.store.members.find((m) => m.id === memberId);
  if (!member) {
    res.status(404).json({ error: 'মেম্বার পাওয়া যায়নি।' });
    return;
  }

  const body = req.body as Partial<StoredMember> & { newId?: string };
  if (typeof body.newId === 'string' && body.newId.trim() && body.newId.trim() !== member.id) {
    const candidateId = body.newId.trim().slice(0, 40);
    if (
      candidateId.toLowerCase() === (ctx.store.adminId || 'admin').toLowerCase() ||
      candidateId.toLowerCase() === 'admin' ||
      ctx.store.members.some((m) => m.id !== member.id && m.id.toLowerCase() === candidateId.toLowerCase())
    ) {
      res.status(409).json({
        error: `মেম্বার আইডি "${candidateId}" ইতোমধ্যে ব্যবহৃত হচ্ছে।`,
      });
      return;
    }
    member.id = candidateId;
  }
  if (typeof body.name === 'string' && body.name.trim()) member.name = body.name.trim().slice(0, 80);
  if (typeof body.designation === 'string' && body.designation.trim())
    member.designation = body.designation.trim().slice(0, 80);
  if (typeof body.phone === 'string') member.phone = body.phone.trim().slice(0, 30);
  if (typeof body.pin === 'string' && body.pin.trim()) member.pin = body.pin.trim().slice(0, 40);
  if (typeof body.active === 'boolean') member.active = body.active;
  if (Array.isArray(body.permissions)) {
    member.permissions = sanitizePermissions(body.permissions, []);
  }

  saveStore(ctx.store);
  res.json({ member });
});

app.delete('/api/chat/staff/members/:memberId', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন মেম্বার ডিলিট করতে পারবেন।' });
    return;
  }

  const { memberId } = req.params;
  ctx.store.members = ctx.store.members.filter((m) => m.id !== memberId);
  saveStore(ctx.store);
  res.json({ ok: true });
});

app.patch('/api/chat/staff/admin-pin', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন পাসওয়ার্ড পরিবর্তন করতে পারবেন।' });
    return;
  }
  const body = req.body as { adminId?: string; adminPin?: string };
  const newPin = String(body.adminPin || '').trim();
  const newAdminId = String(body.adminId || '').trim().slice(0, 40);

  if (newPin && (newPin.length < 4 || newPin.length > 30)) {
    res.status(400).json({ error: 'অ্যাডমিন পাসওয়ার্ড ৪ থেকে ৩০ অক্ষরের হতে হবে।' });
    return;
  }
  if (newAdminId) {
    if (ctx.store.members.some((m) => m.id.toLowerCase() === newAdminId.toLowerCase())) {
      res.status(409).json({ error: 'এই আইডিটি একজন মেম্বার ব্যবহার করছেন।' });
      return;
    }
    ctx.store.adminId = newAdminId;
  }
  if (newPin) {
    ctx.store.adminPin = newPin;
  }
  saveStore(ctx.store);
  res.json({ ok: true, adminId: ctx.store.adminId || 'admin', adminPin: ctx.store.adminPin });
});

// ---------------------------------------------------------------------------
// BREAKING NEWS TICKER ENDPOINTS (Public read; Admin or permitted Member edit)
// ---------------------------------------------------------------------------
app.get('/api/breaking-news', (_req, res) => {
  const store = loadStore();
  res.json({ items: store.breakingNews });
});

app.put('/api/breaking-news', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin' && !ctx.permissions.includes('breaking_news')) {
    res.status(403).json({ error: 'আপনার ব্রেকিং নিউজ পরিবর্তনের অনুমতি নেই।' });
    return;
  }

  const body = req.body as { items?: Partial<StoredBreakingNews>[] };
  if (!Array.isArray(body.items)) {
    res.status(400).json({ error: 'ব্রেকিং নিউজ তালিকা সঠিক নয়।' });
    return;
  }

  const now = new Date().toISOString();
  const editorName = ctx.staff.name || 'Admin';
  const cleaned: StoredBreakingNews[] = body.items
    .map((item, idx) => ({
      id: String(item.id || `BN-${Date.now()}-${idx}`).slice(0, 60),
      text: String(item.text || '').trim().slice(0, 400),
      isActive: Boolean(item.isActive),
      updatedAt: item.updatedAt ? String(item.updatedAt) : now,
      updatedBy: String(item.updatedBy || editorName).slice(0, 80),
    }))
    .filter((item) => item.text.length > 0);

  ctx.store.breakingNews = cleaned;
  saveStore(ctx.store);
  const siteStore = loadSiteStore();
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('breakingNews', cleaned, version, updatedAt);
  res.json({ items: cleaned, version, updatedAt });
});

// ---------------------------------------------------------------------------
// MEMBER DIRECTORY FOLDER ENDPOINTS (Photo, Name, Phone, NID/Birth Cert, Address, Recommender)
// ---------------------------------------------------------------------------
app.get('/api/directory-members', (_req, res) => {
  const store = loadStore();
  res.json({ members: store.directoryMembers });
});

app.post('/api/directory-members', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন নতুন সদস্য যুক্ত করতে পারবেন।' });
    return;
  }

  const body = req.body as Partial<StoredDirectoryMember>;
  const name = String(body.name || '').trim().slice(0, 100);
  const phone = String(body.phone || '').trim().slice(0, 40);
  const nidOrBirthCert = String(body.nidOrBirthCert || '').trim().slice(0, 60) || 'উল্লেখ নেই';
  const address = String(body.address || '').trim().slice(0, 250) || 'উল্লেখ নেই';
  const recommenderName = String(body.recommenderName || '').trim().slice(0, 100) || 'উল্লেখ নেই';
  const photo =
    String(body.photo || '').trim() || '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png';
  const staffMemberId =
    typeof body.staffMemberId === 'string' && body.staffMemberId.trim()
      ? body.staffMemberId.trim().slice(0, 40)
      : undefined;

  if (!name || !phone) {
    res.status(400).json({
      error: 'অনুগ্রহ করে মেম্বারের নাম এবং মোবাইল নাম্বার পূরণ করুন।',
    });
    return;
  }

  const created: StoredDirectoryMember = {
    id: `DIR-${Date.now().toString().slice(-6)}`,
    name,
    phone,
    nidOrBirthCert,
    address,
    recommenderName,
    photo,
    createdAt: new Date().toISOString(),
    staffMemberId,
  };

  ctx.store.directoryMembers.unshift(created);
  saveStore(ctx.store);
  const siteStore = loadSiteStore();
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('directoryMembers', ctx.store.directoryMembers, version, updatedAt);
  res.status(201).json({ member: created, version, updatedAt });
});

app.patch('/api/directory-members/:id', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন সদস্যের তথ্য আপডেট করতে পারবেন।' });
    return;
  }

  const { id } = req.params;
  const member = ctx.store.directoryMembers.find((m) => m.id === id);
  if (!member) {
    res.status(404).json({ error: 'সদস্য পাওয়া যায়নি।' });
    return;
  }

  const body = req.body as Partial<StoredDirectoryMember>;
  if (typeof body.name === 'string' && body.name.trim()) member.name = body.name.trim().slice(0, 100);
  if (typeof body.phone === 'string' && body.phone.trim()) member.phone = body.phone.trim().slice(0, 40);
  if (typeof body.nidOrBirthCert === 'string' && body.nidOrBirthCert.trim())
    member.nidOrBirthCert = body.nidOrBirthCert.trim().slice(0, 60);
  if (typeof body.address === 'string' && body.address.trim())
    member.address = body.address.trim().slice(0, 250);
  if (typeof body.recommenderName === 'string' && body.recommenderName.trim())
    member.recommenderName = body.recommenderName.trim().slice(0, 100);
  if (typeof body.photo === 'string' && body.photo.trim()) member.photo = body.photo.trim();
  if (typeof body.staffMemberId === 'string') {
    member.staffMemberId = body.staffMemberId.trim().slice(0, 40) || undefined;
  }

  saveStore(ctx.store);
  const siteStore = loadSiteStore();
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('directoryMembers', ctx.store.directoryMembers, version, updatedAt);
  res.json({ member, version, updatedAt });
});

app.delete('/api/directory-members/:id', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন সদস্য ডিলিট করতে পারবেন।' });
    return;
  }

  const { id } = req.params;
  ctx.store.directoryMembers = ctx.store.directoryMembers.filter((m) => m.id !== id);
  saveStore(ctx.store);
  const siteStore = loadSiteStore();
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('directoryMembers', ctx.store.directoryMembers, version, updatedAt);
  res.json({ ok: true, version, updatedAt });
});

// ---------------------------------------------------------------------------
// REAL-TIME SITE CONTENT & BOOKINGS SYNC ENDPOINTS
// (Every Admin/Member update broadcasts immediately to all Customer browsers)
// ---------------------------------------------------------------------------
const SECTION_PERMISSION_MAP: Record<string, string | null> = {
  packages: 'packages_manage',
  groupPackages: 'group_packages',
  galleryPhotos: 'gallery_video',
  tourVideos: 'gallery_video',
  headOffice: 'site_content_edit',
  siteOptions: 'site_content_edit',
  founders: 'founders_manage',
  syncFeed: null,
};

app.get('/api/site-state', (req, res) => {
  const siteStore = loadSiteStore();
  const sinceRaw = req.query.sinceVersion;
  const sinceVersion = sinceRaw !== undefined ? Number(sinceRaw) : NaN;
  if (!Number.isNaN(sinceVersion) && sinceVersion === siteStore.version) {
    res.json({ unchanged: true, version: siteStore.version, updatedAt: siteStore.updatedAt });
    return;
  }
  const chatStore = loadStore();
  res.json({
    unchanged: false,
    state: buildPublicSiteSnapshot(chatStore, siteStore),
  });
});

app.put('/api/site-state/:section', (req, res) => {
  const { section } = req.params;
  if (!(section in SECTION_PERMISSION_MAP)) {
    res.status(400).json({ error: 'অবৈধ সাইট সেকশন।' });
    return;
  }
  const ctx = requireStaff(req, res);
  if (!ctx) return;

  const requiredPerm = SECTION_PERMISSION_MAP[section];
  if (ctx.staff.role !== 'admin' && requiredPerm && !ctx.permissions.includes(requiredPerm)) {
    res.status(403).json({ error: 'আপনার এই সেকশন পরিবর্তন করার অনুমতি নেই।' });
    return;
  }

  const body = req.body as { data?: unknown; syncEntry?: unknown };
  const data = body?.data;
  const isObjectSection = section === 'headOffice' || section === 'siteOptions';
  if (isObjectSection) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      res.status(400).json({ error: 'সঠিক অবজেক্ট তথ্য প্রদান করুন।' });
      return;
    }
  } else if (!Array.isArray(data)) {
    res.status(400).json({ error: 'সঠিক তালিকা তথ্য প্রদান করুন।' });
    return;
  }

  const siteStore = loadSiteStore();
  if (section === 'packages') siteStore.packages = data as StoredTourPackage[];
  else if (section === 'groupPackages') siteStore.groupPackages = data as unknown[];
  else if (section === 'galleryPhotos') siteStore.galleryPhotos = data as unknown[];
  else if (section === 'tourVideos') siteStore.tourVideos = data as unknown[];
  else if (section === 'headOffice') siteStore.headOffice = data as Record<string, unknown>;
  else if (section === 'siteOptions') siteStore.siteOptions = data as Record<string, unknown>;
  else if (section === 'founders') siteStore.founders = data as unknown[];
  else if (section === 'syncFeed') siteStore.syncFeed = (data as unknown[]).slice(0, 60);

  if (body.syncEntry && typeof body.syncEntry === 'object' && section !== 'syncFeed') {
    siteStore.syncFeed = [body.syncEntry, ...siteStore.syncFeed].slice(0, 60);
  }

  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch(section, data, version, updatedAt);
  if (body.syncEntry && section !== 'syncFeed') {
    broadcastSitePatch('syncFeed', siteStore.syncFeed, version, updatedAt);
  }

  res.json({ ok: true, data, version, updatedAt });
});

app.patch('/api/site-state/packages/:packageId/seats', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (
    ctx.staff.role !== 'admin' &&
    !ctx.permissions.includes('seat_control') &&
    !ctx.permissions.includes('packages_manage')
  ) {
    res.status(403).json({ error: 'আপনার আসন কন্ট্রোল করার অনুমতি নেই।' });
    return;
  }

  const { packageId } = req.params;
  const body = req.body as { seats?: StoredSiteSeat[]; basePackages?: StoredTourPackage[] };
  if (!Array.isArray(body.seats)) {
    res.status(400).json({ error: 'সঠিক আসন তালিকা প্রদান করুন।' });
    return;
  }

  const siteStore = loadSiteStore();
  if (!siteStore.packages && Array.isArray(body.basePackages)) {
    siteStore.packages = body.basePackages;
  }
  if (!siteStore.packages) {
    res.status(404).json({ error: 'প্যাকেজ তালিকা পাওয়া যায়নি।' });
    return;
  }

  const pkgIndex = siteStore.packages.findIndex((p) => p.id === packageId);
  if (pkgIndex === -1) {
    res.status(404).json({ error: 'প্যাকেজ পাওয়া যায়নি।' });
    return;
  }

  const existingPkg = siteStore.packages[pkgIndex];
  const updatedSeats =
    ctx.staff.role === 'admin'
      ? body.seats
      : existingPkg.seats.map((existingSeat) => {
          const nextSeat = body.seats!.find((s) => s.number === existingSeat.number);
          if (existingSeat.isBooked && nextSeat && !nextSeat.isBooked) {
            return existingSeat;
          }
          return nextSeat || existingSeat;
        });

  siteStore.packages[pkgIndex] = { ...existingPkg, seats: updatedSeats };
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('packages', siteStore.packages, version, updatedAt);
  res.json({ ok: true, packages: siteStore.packages, version, updatedAt });
});

app.post('/api/bookings', (req, res) => {
  const body = req.body as {
    invoice?: StoredBookingInvoice;
    basePackages?: StoredTourPackage[];
    syncEntry?: unknown;
  };
  const invoice = body?.invoice;
  if (
    !invoice ||
    typeof invoice !== 'object' ||
    !invoice.invoiceId ||
    !invoice.packageId ||
    !Array.isArray(invoice.selectedSeats) ||
    invoice.selectedSeats.length === 0
  ) {
    res.status(400).json({ error: 'বুকিং ও সিটের তথ্য সঠিক নয়।' });
    return;
  }

  const siteStore = loadSiteStore();
  if (!siteStore.packages && Array.isArray(body.basePackages) && body.basePackages.length > 0) {
    siteStore.packages = body.basePackages;
  }

  // Prevent duplicate invoice ID
  if (siteStore.bookings.some((b) => b.invoiceId === invoice.invoiceId)) {
    res.json({
      ok: true,
      bookings: siteStore.bookings,
      packages: siteStore.packages,
      version: siteStore.version,
      updatedAt: siteStore.updatedAt,
    });
    return;
  }

  // Check if any requested seat is already booked on server
  if (siteStore.packages) {
    const targetPkg = siteStore.packages.find((p) => p.id === invoice.packageId);
    if (targetPkg) {
      const conflictSeat = targetPkg.seats.find(
        (s) => invoice.selectedSeats.includes(s.number) && s.isBooked
      );
      if (conflictSeat) {
        res.status(409).json({
          error: `সিট ${conflictSeat.number} ইতিমধ্যে অন্য যাত্রী বুক করে ফেলেছেন! অনুগ্রহ করে অন্য সবুজ সিট বেছে নিন।`,
        });
        return;
      }
    }
  } else {
    const conflictBooking = siteStore.bookings.find(
      (b) =>
        b.packageId === invoice.packageId &&
        b.selectedSeats.some((seatNo) => invoice.selectedSeats.includes(seatNo))
    );
    if (conflictBooking) {
      res.status(409).json({
        error: 'নির্বাচিত আসনের একটি ইতিমধ্যে বুকিং হয়ে গেছে! অনুগ্রহ করে নতুন করে সবুজ সিট বেছে নিন।',
      });
      return;
    }
  }

  siteStore.bookings = [invoice, ...siteStore.bookings];

  if (siteStore.packages) {
    siteStore.packages = siteStore.packages.map((p) => {
      if (p.id !== invoice.packageId) return p;
      return {
        ...p,
        seats: p.seats.map((s) =>
          invoice.selectedSeats.includes(s.number)
            ? {
                ...s,
                isBooked: true,
                bookedBy: invoice.passengerName,
                passengerPhone: invoice.mobileNumber,
                invoiceId: invoice.invoiceId,
              }
            : s
        ),
      };
    });
  }

  if (body.syncEntry && typeof body.syncEntry === 'object') {
    siteStore.syncFeed = [body.syncEntry, ...siteStore.syncFeed].slice(0, 60);
  }

  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('bookings', siteStore.bookings, version, updatedAt);
  if (siteStore.packages) {
    broadcastSitePatch('packages', siteStore.packages, version, updatedAt);
  }
  if (body.syncEntry) {
    broadcastSitePatch('syncFeed', siteStore.syncFeed, version, updatedAt);
  }

  res.status(201).json({
    ok: true,
    bookings: siteStore.bookings,
    packages: siteStore.packages,
    version,
    updatedAt,
  });
});

app.post('/api/bookings/:invoiceId/due-request', (req, res) => {
  const { invoiceId } = req.params;
  const dueReq = (req.body as { request?: Record<string, unknown> })?.request;
  if (!dueReq || typeof dueReq !== 'object') {
    res.status(400).json({ error: 'বকেয়া পেমেন্ট অনুরোধ সঠিক নয়।' });
    return;
  }

  const siteStore = loadSiteStore();
  const idx = siteStore.bookings.findIndex((b) => b.invoiceId === invoiceId);
  if (idx === -1) {
    res.status(404).json({ error: 'ইনভয়েস পাওয়া যায়নি।' });
    return;
  }

  siteStore.bookings[idx] = { ...siteStore.bookings[idx], duePaymentRequest: dueReq };
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('bookings', siteStore.bookings, version, updatedAt);
  res.json({ ok: true, bookings: siteStore.bookings, version, updatedAt });
});

app.post('/api/bookings/:invoiceId/download-time', (req, res) => {
  const { invoiceId } = req.params;
  const downloadedAt = String((req.body as { downloadedAt?: string })?.downloadedAt || '').trim();
  if (!downloadedAt) {
    res.status(400).json({ error: 'ডাউনলোড সময় প্রয়োজন।' });
    return;
  }

  const siteStore = loadSiteStore();
  const idx = siteStore.bookings.findIndex((b) => b.invoiceId === invoiceId);
  if (idx === -1) {
    res.json({ ok: true, bookings: siteStore.bookings, version: siteStore.version });
    return;
  }

  siteStore.bookings[idx] = { ...siteStore.bookings[idx], lastDownloadedAt: downloadedAt };
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('bookings', siteStore.bookings, version, updatedAt);
  res.json({ ok: true, bookings: siteStore.bookings, version, updatedAt });
});

app.patch('/api/bookings/:invoiceId/verify', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (
    ctx.staff.role !== 'admin' &&
    !ctx.permissions.includes('booking_invoice') &&
    !ctx.permissions.includes('due_payment') &&
    !ctx.permissions.includes('doc_search')
  ) {
    res.status(403).json({ error: 'পেমেন্ট ভেরিফিকেশনের অনুমতি নেই।' });
    return;
  }

  const { invoiceId } = req.params;
  const body = req.body as { verified?: boolean; verifiedAt?: string };
  const verified = Boolean(body.verified);
  const siteStore = loadSiteStore();
  const idx = siteStore.bookings.findIndex((b) => b.invoiceId === invoiceId);
  if (idx === -1) {
    res.status(404).json({ error: 'ইনভয়েস পাওয়া যায়নি।' });
    return;
  }

  siteStore.bookings[idx] = {
    ...siteStore.bookings[idx],
    paymentVerified: verified,
    verifiedBy: verified ? ctx.staff.name : undefined,
    verifiedAt: verified ? body.verifiedAt || new Date().toISOString() : undefined,
  };

  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('bookings', siteStore.bookings, version, updatedAt);
  res.json({ ok: true, bookings: siteStore.bookings, version, updatedAt });
});

app.patch('/api/bookings/:invoiceId', (req, res) => {
  const ctx = requireStaff(req, res);
  if (!ctx) return;
  if (ctx.staff.role !== 'admin') {
    res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিন টিকিট বা ইনভয়েস আপডেট করতে পারবেন।' });
    return;
  }

  const { invoiceId } = req.params;
  const updatedInvoice = (req.body as { invoice?: StoredBookingInvoice })?.invoice;
  if (!updatedInvoice || updatedInvoice.invoiceId !== invoiceId) {
    res.status(400).json({ error: 'ইনভয়েস তথ্য সঠিক নয়।' });
    return;
  }

  const siteStore = loadSiteStore();
  const idx = siteStore.bookings.findIndex((b) => b.invoiceId === invoiceId);
  if (idx === -1) {
    res.status(404).json({ error: 'ইনভয়েস পাওয়া যায়নি।' });
    return;
  }

  siteStore.bookings[idx] = updatedInvoice;
  const { version, updatedAt } = bumpSiteStoreVersion(siteStore);
  broadcastSitePatch('bookings', siteStore.bookings, version, updatedAt);
  res.json({ ok: true, bookings: siteStore.bookings, version, updatedAt });
});

// ---------------------------------------------------------------------------
// VITE MIDDLEWARE (DEV) OR STATIC DIST SERVING (PROD)
// ---------------------------------------------------------------------------
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;
  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws) => {
    allSiteSockets.add(ws);
    try {
      const initialChat = loadStore();
      const initialSite = loadSiteStore();
      sendWsJson(ws, {
        type: 'site:full_state',
        state: buildPublicSiteSnapshot(initialChat, initialSite),
      });
    } catch {
      // ignore initial snapshot error
    }

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as {
          type?: string;
          visitorToken?: string;
          staffToken?: string;
        };
        if (msg.type === 'auth:visitor') {
          const token = String(msg.visitorToken || '').trim();
          if (token.length < 16) return;
          staffSockets.delete(ws);
          visitorSockets.set(ws, token);
          const store = loadStore();
          const thread = store.threads.find((t) => t.visitorToken === token) || null;
          sendWsJson(ws, {
            type: 'chat:my_thread',
            thread: thread ? sanitizeThread(thread) : null,
          });
        } else if (msg.type === 'auth:staff') {
          const token = String(msg.staffToken || '').trim();
          const store = loadStore();
          const payload = verifyStaffToken(store.sessionSecret, token);
          if (!payload) {
            staffSockets.delete(ws);
            sendWsJson(ws, { type: 'chat:auth_error' });
            return;
          }
          if (payload.role === 'member') {
            const member = store.members.find((m) => m.id === payload.memberId && m.active);
            if (!member) {
              staffSockets.delete(ws);
              sendWsJson(ws, { type: 'chat:auth_error' });
              return;
            }
            const perms = sanitizePermissions(member.permissions, []);
            if (!perms.includes('visitor_chat')) {
              staffSockets.delete(ws);
              visitorSockets.delete(ws);
              sendWsJson(ws, { type: 'chat:staff_threads', threads: [] });
              return;
            }
          }
          visitorSockets.delete(ws);
          staffSockets.set(ws, payload);
          sendWsJson(ws, {
            type: 'chat:staff_threads',
            threads: getSortedSanitizedThreads(store),
          });
        }
      } catch {
        // ignore invalid frames
      }
    });

    ws.on('close', () => {
      allSiteSockets.delete(ws);
      visitorSockets.delete(ws);
      staffSockets.delete(ws);
    });
  });

  httpServer.on('upgrade', (req, socket, head) => {
    const reqPath = (req.url || '').split('?')[0];
    if (reqPath === '/ws/chat') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    }
  });

  app.get('/api/download/android-project.zip', (_req, res) => {
    const zipPath = path.join(__dirname, 'TCTT-Android-Studio.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({ error: 'Android Studio archive not found.' });
      return;
    }
    res.download(zipPath, 'TCTT-Android-Studio.zip');
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Toto Company server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
