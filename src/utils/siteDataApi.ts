import {
  BookingInvoice,
  BreakingNewsItem,
  DirectoryMember,
  RemoteSiteState,
  Seat,
  SiteSectionKey,
  TourPackage,
  TravelSyncActivityItem,
} from '../types/travel';

const BREAKING_STORAGE_KEY = 'tctt_breaking_news_v1';
const DIRECTORY_STORAGE_KEY = 'tctt_directory_members_v1';

export const DEFAULT_BREAKING_NEWS: BreakingNewsItem[] = [
  {
    id: 'BN-01',
    text: 'টোটো কম্পানি ট্যুর অ্যান্ড ট্রাভেল: কক্সবাজার, সাজেক ভ্যালি ও সুন্দরবন স্পেশাল গ্রুপ ট্যুরের অগ্রিম সিট বুকিং চলছে! সবুজ সিট বেছে নিয়ে এখনই কনফার্ম করুন।',
    isActive: true,
    updatedAt: '2026-11-16T00:00:00.000Z',
    updatedBy: 'Admin',
  },
  {
    id: 'BN-02',
    text: 'সাপ্তাহিক ছুটির দিন উপলক্ষে কাপল ও ফ্যামিলি প্যাকেজে বিশেষ ছাড় ও কমপ্লিমেন্টারি বিচ বারবিকিউ ডিনার!',
    isActive: true,
    updatedAt: '2026-11-16T00:00:00.000Z',
    updatedBy: 'Admin',
  },
];

const MALE_PASSPORT_PHOTO =
  '/assets/aistudio/360_F_959217710_7tXOGV30gaUOjgGuMvnFzAwZhOOXbgvd_e935ccfc.jpg';
const FEMALE_PASSPORT_PHOTO = '/assets/aistudio/images_393344c1.jpg';

export const DEFAULT_DIRECTORY_MEMBERS: DirectoryMember[] = [
  // 5 Male Hosts / Members
  {
    id: 'DIR-101',
    name: 'মোঃ আরিফুল ইসলাম',
    phone: '০১৭১০-১১২২৩৩',
    nidOrBirthCert: '১৯৯২৯৮৭৬৫৪৩২১০১২',
    address: 'উত্তরা সেক্টর-১১, ঢাকা-১২৩০',
    recommenderName: 'প্রতিষ্ঠাতা প্যানেল',
    photo: MALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-102',
    name: 'মোঃ নাসির উদ্দিন নাঈম',
    phone: '০১৮২০-৩৩৪৪৫৫',
    nidOrBirthCert: '১৯৯৪৫৫৬৬৭৭৮৮৯৯০১',
    address: 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০',
    recommenderName: 'মোঃ আরিফুল ইসলাম',
    photo: MALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-103',
    name: 'মোঃ রাশেদুল হাসান',
    phone: '০১৬৪০-৭৭৮৮৯৯',
    nidOrBirthCert: '১৯৯৩২২৩৩৪৪৫৫৬৬০২',
    address: 'চন্দ্রা, কালিয়াকৈর, গাজীপুর-১৭৫০',
    recommenderName: 'মোঃ নাসির উদ্দিন নাঈম',
    photo: MALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-104',
    name: 'মোঃ তানভীর হাসান',
    phone: '০১৭৫২-৯৮৭৬৫৪',
    nidOrBirthCert: '১৯৯৫৬৬৭৭৮৮৯৯০০০৩',
    address: 'মিরপুর-১০, ঢাকা-১২১৬',
    recommenderName: 'ফারিহা তাসনিম মিম',
    photo: MALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-105',
    name: 'মোঃ সোহেল আহমেদ',
    phone: '০১৭১৩-৪৪৫৫৮৮',
    nidOrBirthCert: '১৯৯১২৩৪৫৬৭৮৯০১২৫',
    address: 'টঙ্গী স্টেশন রোড, গাজীপুর',
    recommenderName: 'মোঃ আরিফুল ইসলাম',
    photo: MALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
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
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-107',
    name: 'তাহসিনা আক্তার শিরিন',
    phone: '০১৯৬১-৪৬২৪০৮',
    nidOrBirthCert: '১৯৯৫৮৮৭৭৬৬৫৫৪৪০১',
    address: 'বাড়ইপাড়া, আশুলিয়া, সাভার, ঢাকা',
    recommenderName: 'প্রতিষ্ঠাতা প্যানেল',
    photo: FEMALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-108',
    name: 'সাবরিনা আক্তার মিম',
    phone: '০১৮৪৫-৬৬৭৭৮৮',
    nidOrBirthCert: '১৯৯৭১১১২২৩৩৪৪৫০৪',
    address: 'সাভার বাসস্ট্যান্ড, ঢাকা-১৩৪০',
    recommenderName: 'তাহসিনা আক্তার শিরিন',
    photo: FEMALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-109',
    name: 'নুসরাত জাহান তানহা',
    phone: '০১৭৪১-৫৫৬৬৮৮',
    nidOrBirthCert: '১৯৯৮২২৩৩৪৪৫৫৬৬০৮',
    address: 'উত্তরা সেক্টর-৭, ঢাকা-১২৩০',
    recommenderName: 'ফারিহা তাসনিম মিম',
    photo: FEMALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-110',
    name: 'সুমাইয়া আক্তার হক',
    phone: '০১৯১২-৮৮৯৯০০',
    nidOrBirthCert: '১৯৯৯৩৩৪৪৫৫৬৬৭৭০৯',
    address: 'বনানী, ঢাকা-১২১৩',
    recommenderName: 'তাহসিনা আক্তার শিরিন',
    photo: FEMALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-111',
    name: 'ফারজানা ইয়াসমিন',
    phone: '০১৮৩৩-৭৭৬৬৫৫',
    nidOrBirthCert: '১৯৯৬৫৫৪৪৩৩২২১১১০',
    address: 'আশুলিয়া, সাভার, ঢাকা-১৩৪৯',
    recommenderName: 'সাবরিনা আক্তার মিম',
    photo: FEMALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
  {
    id: 'DIR-112',
    name: 'সাদিয়া আফরিন',
    phone: '০১৬২২-৩৩৪৪৬৬',
    nidOrBirthCert: '১৯৯৮৭৭৬৬৫৫৪৪৩৩১১',
    address: 'কোনাবাড়ী, গাজীপুর সদর',
    recommenderName: 'মোঃ রাশেদুল হাসান',
    photo: FEMALE_PASSPORT_PHOTO,
    createdAt: '2026-11-26T12:45:00.000Z',
  },
];

export function loadLocalBreakingNews(): BreakingNewsItem[] {
  try {
    const raw = localStorage.getItem(BREAKING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as BreakingNewsItem[];
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_BREAKING_NEWS;
}

export function saveLocalBreakingNews(items: BreakingNewsItem[]): void {
  try {
    localStorage.setItem(BREAKING_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

export function loadLocalDirectoryMembers(): DirectoryMember[] {
  try {
    const raw = localStorage.getItem(DIRECTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const list = parsed as DirectoryMember[];
        if (
          (list.length === 3 &&
            list.every((m) => m.id === 'DIR-101' || m.id === 'DIR-102' || m.id === 'DIR-103')) ||
          (list.length === 10 &&
            list.some((m) => m.id === 'DIR-110' && m.name === 'মাহমুদুল করিম'))
        ) {
          return DEFAULT_DIRECTORY_MEMBERS;
        }
        return list;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_DIRECTORY_MEMBERS;
}

export function saveLocalDirectoryMembers(members: DirectoryMember[]): void {
  try {
    localStorage.setItem(DIRECTORY_STORAGE_KEY, JSON.stringify(members));
  } catch {
    // ignore quota errors
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Unexpected response (${res.status})`);
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchSiteState(
  sinceVersion?: number
): Promise<{ unchanged: boolean; version?: number; state?: RemoteSiteState }> {
  const qs =
    typeof sinceVersion === 'number' && sinceVersion > 0
      ? `?sinceVersion=${encodeURIComponent(String(sinceVersion))}`
      : '';
  const res = await fetch(`/api/site-state${qs}`);
  return parseJson<{ unchanged: boolean; version?: number; state?: RemoteSiteState }>(res);
}

export async function saveSiteSection<T>(
  section: Exclude<SiteSectionKey, 'bookings' | 'breakingNews' | 'directoryMembers'>,
  data: T,
  staffToken?: string,
  syncEntry?: TravelSyncActivityItem
): Promise<{ ok: boolean; version: number; updatedAt: string }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (staffToken) {
    headers['x-staff-token'] = staffToken;
  }
  const res = await fetch(`/api/site-state/${encodeURIComponent(section)}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ data, syncEntry }),
  });
  return parseJson<{ ok: boolean; version: number; updatedAt: string }>(res);
}

export async function savePackageSeatsOnServer(
  packageId: string,
  seats: Seat[],
  staffToken: string,
  basePackages: TourPackage[]
): Promise<{ ok: boolean; packages: TourPackage[]; version: number }> {
  const res = await fetch(
    `/api/site-state/packages/${encodeURIComponent(packageId)}/seats`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-staff-token': staffToken,
      },
      body: JSON.stringify({ seats, basePackages }),
    }
  );
  return parseJson<{ ok: boolean; packages: TourPackage[]; version: number }>(res);
}

export async function createBookingOnServer(
  invoice: BookingInvoice,
  basePackages: TourPackage[],
  syncEntry?: TravelSyncActivityItem
): Promise<{
  ok: boolean;
  bookings: BookingInvoice[];
  packages: TourPackage[] | null;
  version: number;
}> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ invoice, basePackages, syncEntry }),
  });
  return parseJson<{
    ok: boolean;
    bookings: BookingInvoice[];
    packages: TourPackage[] | null;
    version: number;
  }>(res);
}

export async function submitDuePaymentRequestOnServer(
  invoiceId: string,
  request: NonNullable<BookingInvoice['duePaymentRequest']>
): Promise<{ ok: boolean; bookings: BookingInvoice[]; version: number }> {
  const res = await fetch(`/api/bookings/${encodeURIComponent(invoiceId)}/due-request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request }),
  });
  return parseJson<{ ok: boolean; bookings: BookingInvoice[]; version: number }>(res);
}

export async function recordDownloadTimeOnServer(
  invoiceId: string,
  downloadedAt: string
): Promise<{ ok: boolean; bookings: BookingInvoice[]; version: number }> {
  const res = await fetch(`/api/bookings/${encodeURIComponent(invoiceId)}/download-time`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ downloadedAt }),
  });
  return parseJson<{ ok: boolean; bookings: BookingInvoice[]; version: number }>(res);
}

export async function verifyBookingPaymentOnServer(
  invoiceId: string,
  verified: boolean,
  staffToken: string,
  verifiedAt?: string
): Promise<{ ok: boolean; bookings: BookingInvoice[]; version: number }> {
  const res = await fetch(`/api/bookings/${encodeURIComponent(invoiceId)}/verify`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify({ verified, verifiedAt }),
  });
  return parseJson<{ ok: boolean; bookings: BookingInvoice[]; version: number }>(res);
}

export async function updateBookingInvoiceOnServer(
  invoice: BookingInvoice,
  staffToken: string
): Promise<{ ok: boolean; bookings: BookingInvoice[]; version: number }> {
  const res = await fetch(`/api/bookings/${encodeURIComponent(invoice.invoiceId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-staff-token': staffToken,
    },
    body: JSON.stringify({ invoice }),
  });
  return parseJson<{ ok: boolean; bookings: BookingInvoice[]; version: number }>(res);
}

export async function fetchBreakingNews(): Promise<BreakingNewsItem[]> {
  try {
    const res = await fetch('/api/breaking-news');
    const data = await parseJson<{ items: BreakingNewsItem[] }>(res);
    saveLocalBreakingNews(data.items);
    return data.items;
  } catch {
    return loadLocalBreakingNews();
  }
}

export async function saveBreakingNewsList(
  items: BreakingNewsItem[],
  staffToken?: string
): Promise<BreakingNewsItem[]> {
  saveLocalBreakingNews(items);
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (staffToken) {
      headers['x-staff-token'] = staffToken;
    }
    const res = await fetch('/api/breaking-news', {
      method: 'PUT',
      headers,
      body: JSON.stringify({ items }),
    });
    const data = await parseJson<{ items: BreakingNewsItem[] }>(res);
    saveLocalBreakingNews(data.items);
    return data.items;
  } catch (err) {
    if (err instanceof Error && (err.message.includes('অনুমতি') || err.message.includes('লগইন') || err.message.includes('401') || err.message.includes('403'))) {
      throw err;
    }
    return items;
  }
}

export async function fetchDirectoryMembers(): Promise<DirectoryMember[]> {
  try {
    const res = await fetch('/api/directory-members');
    const data = await parseJson<{ members: DirectoryMember[] }>(res);
    saveLocalDirectoryMembers(data.members);
    return data.members;
  } catch {
    return loadLocalDirectoryMembers();
  }
}

export async function createDirectoryMember(
  payload: Omit<DirectoryMember, 'id' | 'createdAt'>,
  staffToken?: string
): Promise<DirectoryMember> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (staffToken) headers['x-staff-token'] = staffToken;
    const res = await fetch('/api/directory-members', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await parseJson<{ member: DirectoryMember }>(res);
    const current = loadLocalDirectoryMembers();
    saveLocalDirectoryMembers([data.member, ...current.filter((m) => m.id !== data.member.id)]);
    return data.member;
  } catch (err) {
    if (err instanceof Error && (err.message.includes('401') || err.message.includes('403') || err.message.includes('অ্যাডমিন'))) {
      throw err;
    }
    const localMember: DirectoryMember = {
      id: `DIR-${Date.now().toString().slice(-6)}`,
      name: payload.name,
      phone: payload.phone,
      nidOrBirthCert: payload.nidOrBirthCert || 'উল্লেখ নেই',
      address: payload.address || 'উল্লেখ নেই',
      recommenderName: payload.recommenderName || 'উল্লেখ নেই',
      photo: payload.photo || '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
      createdAt: new Date().toISOString(),
      staffMemberId: payload.staffMemberId,
    };
    const current = loadLocalDirectoryMembers();
    saveLocalDirectoryMembers([localMember, ...current]);
    return localMember;
  }
}

export async function updateDirectoryMember(
  id: string,
  payload: Partial<Omit<DirectoryMember, 'id' | 'createdAt'>>,
  staffToken?: string
): Promise<DirectoryMember> {
  const current = loadLocalDirectoryMembers();
  const existing = current.find((m) => m.id === id);
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (staffToken) headers['x-staff-token'] = staffToken;
    const res = await fetch(`/api/directory-members/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await parseJson<{ member: DirectoryMember }>(res);
    saveLocalDirectoryMembers(current.map((m) => (m.id === id ? data.member : m)));
    return data.member;
  } catch (err) {
    if (err instanceof Error && (err.message.includes('401') || err.message.includes('403') || err.message.includes('অ্যাডমিন'))) {
      throw err;
    }
    const updated: DirectoryMember = {
      id,
      name: payload.name ?? existing?.name ?? '',
      phone: payload.phone ?? existing?.phone ?? '',
      nidOrBirthCert: payload.nidOrBirthCert ?? existing?.nidOrBirthCert ?? 'উল্লেখ নেই',
      address: payload.address ?? existing?.address ?? 'উল্লেখ নেই',
      recommenderName: payload.recommenderName ?? existing?.recommenderName ?? 'উল্লেখ নেই',
      photo: payload.photo ?? existing?.photo ?? '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      staffMemberId: payload.staffMemberId ?? existing?.staffMemberId,
    };
    saveLocalDirectoryMembers(current.map((m) => (m.id === id ? updated : m)));
    return updated;
  }
}

export async function deleteDirectoryMember(id: string, staffToken?: string): Promise<void> {
  const current = loadLocalDirectoryMembers();
  try {
    const headers: Record<string, string> = {};
    if (staffToken) headers['x-staff-token'] = staffToken;
    const res = await fetch(`/api/directory-members/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });
    await parseJson<{ ok: boolean }>(res);
    saveLocalDirectoryMembers(current.filter((m) => m.id !== id));
  } catch (err) {
    if (err instanceof Error && (err.message.includes('401') || err.message.includes('403') || err.message.includes('অ্যাডমিন'))) {
      throw err;
    }
    saveLocalDirectoryMembers(current.filter((m) => m.id !== id));
  }
}

