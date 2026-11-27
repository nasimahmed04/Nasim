import { MemberPermissionKey } from '../types/travel';

export interface MemberPermissionDefinition {
  key: MemberPermissionKey;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  categoryBn: string;
}

export const MEMBER_PERMISSION_OPTIONS: MemberPermissionDefinition[] = [
  {
    key: 'dashboard_overview',
    labelBn: 'ড্যাশবোর্ড হিসাব ও চার্ট দেখা',
    labelEn: 'Dashboard Financial KPIs & Charts',
    descBn: 'মোট বিক্রি, জমা, বকেয়া, খরচ ও গ্রাফ চার্ট দেখতে পারবে',
    descEn: 'View revenue, deposits, dues, expenses & charts',
    categoryBn: 'হিসাব ও রিপোর্ট',
  },
  {
    key: 'booking_invoice',
    labelBn: 'টিকিট বুকিং ও নতুন ইনভয়েস',
    labelEn: 'Ticket Booking & Create Invoice',
    descBn: 'যাত্রীদের নতুন সিট বুকিং ও টিকেট/ইনভয়েস তৈরি করতে পারবে',
    descEn: 'Create new bookings, bus tickets and invoices',
    categoryBn: 'টিকেট ও বুকিং',
  },
  {
    key: 'due_payment',
    labelBn: 'বাকি টাকা পরিশোধ',
    labelEn: 'Due Balance Payment',
    descBn: 'গ্রাহকের বকেয়া টাকা জমা নিয়ে রসিদ আপডেট করতে পারবে',
    descEn: 'Collect due payments and update receipts',
    categoryBn: 'টিকেট ও বুকিং',
  },
  {
    key: 'doc_search',
    labelBn: 'টিকিট ও ইনভয়েস সার্চ',
    labelEn: 'Ticket & Invoice Search',
    descBn: 'পুরনো টিকেট ও ইনভয়েস খুঁজে বের করে দেখতে/প্রিন্ট করতে পারবে',
    descEn: 'Search and print tickets and invoices',
    categoryBn: 'টিকেট ও বুকিং',
  },
  {
    key: 'passenger_manifest',
    labelBn: '৪৫ জন যাত্রী তালিকা',
    labelEn: '45-Seat Passenger Manifest',
    descBn: 'বাসের ১–৪৫ জন যাত্রী তালিকা ও প্রিন্ট দেখতে পারবে',
    descEn: 'View and print the 45-seat tour passenger manifest',
    categoryBn: 'টিকেট ও বুকিং',
  },
  {
    key: 'seat_control',
    labelBn: 'বাস সিট কন্ট্রোল (লক/আনলক)',
    labelEn: 'Bus Seat Control (Lock/Unlock)',
    descBn: 'বাসের সিট লক বা আনলক করতে পারবে',
    descEn: 'Lock or unlock bus seats',
    categoryBn: 'টিকেট ও বুকিং',
  },
  {
    key: 'clients_ledger',
    labelBn: 'ক্লায়েন্ট তালিকা ও হিসাব',
    labelEn: 'Clients List & Ledger',
    descBn: 'ক্লায়েন্টদের তালিকা দেখতে ও নতুন ক্লায়েন্ট যোগ করতে পারবে',
    descEn: 'View and manage client ledger records',
    categoryBn: 'হিসাব ও রিপোর্ট',
  },
  {
    key: 'expenses_ledger',
    labelBn: 'খরচ / Expense ও স্টেটমেন্ট',
    labelEn: 'Expenses & Financial Statement',
    descBn: 'খরচের হিসাব যোগ করতে ও আর্থিক স্টেটমেন্ট দেখতে পারবে',
    descEn: 'Manage vendor expenses and view financial statements',
    categoryBn: 'হিসাব ও রিপোর্ট',
  },
  {
    key: 'packages_manage',
    labelBn: 'ট্যুর প্যাকেজ ফোল্ডার (এড/ইডিট)',
    labelEn: 'Tour Packages CRUD',
    descBn: 'ট্যুর প্যাকেজ যোগ, ইডিট ও পরিচালনা করতে পারবে',
    descEn: 'Add, edit or manage tour packages',
    categoryBn: 'ভ্রমণ ফোল্ডার',
  },
  {
    key: 'group_packages',
    labelBn: 'স্কুল/কলেজ ও গার্মেন্টস ফোল্ডার',
    labelEn: 'School/College & Garments Folders',
    descBn: 'গ্রুপ ট্যুর প্যাকেজ ফোল্ডার চালাতে পারবে',
    descEn: 'Manage School/College and Garments group folders',
    categoryBn: 'ভ্রমণ ফোল্ডার',
  },
  {
    key: 'gallery_video',
    labelBn: 'ফটো গ্যালারি ও ভ্রমণ ভিডিও',
    labelEn: 'Photo Gallery & Tour Videos',
    descBn: 'ছবি ও ভ্রমণ ভিডিও যোগ/পরিচালনা করতে পারবে',
    descEn: 'Manage photo gallery and tour video items',
    categoryBn: 'ভ্রমণ ফোল্ডার',
  },
  {
    key: 'breaking_news',
    labelBn: 'ব্রেকিং নিউজ ইডিট ও প্রকাশ',
    labelEn: 'Breaking News Editor',
    descBn: 'ভ্রমণ সাইটের ব্রেকিং লেখা যোগ, ইডিট ও চালু/বন্ধ করতে পারবে',
    descEn: 'Edit and toggle breaking news ticker messages',
    categoryBn: 'ভ্রমণ ফোল্ডার',
  },
  {
    key: 'site_content_edit',
    labelBn: 'ভ্রমণ সাইট মেনু ও হেড অফিস ইডিট',
    labelEn: 'Site Options & Head Office Editor',
    descBn: 'ল্যান্ডিং পেজের লেখা, মেনু ও হেড অফিসের ঠিকানা ইডিট করতে পারবে',
    descEn: 'Edit landing page copy, menus and head office info',
    categoryBn: 'ভ্রমণ ফোল্ডার',
  },
  {
    key: 'founders_manage',
    labelBn: 'Founder / প্রতিষ্ঠাতা ফোল্ডার',
    labelEn: 'Founders Folder Manager',
    descBn: 'প্রতিষ্ঠাতাদের ছবি, নাম ও পদবি পরিচালনা করতে পারবে',
    descEn: 'Manage founder portraits and details',
    categoryBn: 'ভ্রমণ ফোল্ডার',
  },
  {
    key: 'visitor_chat',
    labelBn: 'গ্রাহক মেসেজ ইনবক্স ও উত্তর',
    labelEn: 'Visitor Private Inbox & Reply',
    descBn: 'ভিজিটরদের গোপন মেসেজ দেখতে ও উত্তর দিতে পারবে',
    descEn: 'View and reply to private visitor chat messages',
    categoryBn: 'যোগাযোগ ও সদস্য',
  },
  {
    key: 'member_directory',
    labelBn: 'হোস্ট (Host)/মেম্বার (Member) ফোল্ডার দেখা',
    labelEn: 'View Host / Member Folder',
    descBn: 'সদস্যদের নাম, ছবি ও ঠিকানার ফোল্ডার দেখতে পারবে',
    descEn: 'View member directory cards and contact details',
    categoryBn: 'যোগাযোগ ও সদস্য',
  },
];

export const ALL_MEMBER_PERMISSIONS: MemberPermissionKey[] = MEMBER_PERMISSION_OPTIONS.map(
  (p) => p.key
);

export const DEFAULT_STARTER_MEMBER_PERMISSIONS: MemberPermissionKey[] = [
  'booking_invoice',
  'passenger_manifest',
  'breaking_news',
  'visitor_chat',
];
