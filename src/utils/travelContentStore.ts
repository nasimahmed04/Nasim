import {
  GalleryPhotoItem,
  TourVideoItem,
  GroupPackageItem,
  HeadOfficeInfo,
  TravelSiteOptions,
  TravelSyncActivityItem,
} from '../types/travel';
import coxsBazarImg from '../assets/images/tour_coxs_bazar_1794755953676.jpg';
import sajekValleyImg from '../assets/images/tour_sajek_valley_1794755954131.jpg';
import sundarbansImg from '../assets/images/tour_sundarbans_1794755955336.jpg';
import sylhetJaflongImg from '../assets/images/tour_sylhet_jaflong_1794755955540.jpg';
import { GALLERY_TOUR_PHOTOS } from '../data/galleryPhotos';

export const STORAGE_KEYS = {
  GALLERY: 'tctt_gallery_photos_v2',
  VIDEOS: 'tctt_tour_videos_v1',
  GROUP_PACKAGES: 'tctt_group_package_folders_v2',
  HEAD_OFFICE: 'tctt_head_office_v2',
  SITE_OPTIONS: 'tctt_travel_site_options_v1',
  SYNC_FEED: 'tctt_vromon_sync_feed_v1',
} as const;

export const DEFAULT_GALLERY_PHOTOS: GalleryPhotoItem[] = GALLERY_TOUR_PHOTOS;

export const DEFAULT_TOUR_VIDEOS: TourVideoItem[] = [
  {
    id: 'VID-01',
    title: 'কক্সবাজার ও মেরিন ড্রাইভ গ্রুপ ট্যুর হাইলাইটস',
    location: 'কক্সবাজার — ইনানী বিচ',
    duration: '০৩:৪৫',
    thumbnail: coxsBazarImg,
    highlights: ['লাক্সারি বাস যাত্রা', 'বিচ বারবিকিউ ডিনার', 'ইনানী সানসেট ভিউ'],
    addedFrom: 'admin',
  },
  {
    id: 'VID-02',
    title: 'সাজেক ভ্যালি ও কংলাক পাহাড়ের মেঘের রাজ্য',
    location: 'সাজেক, রাঙ্গামাটি',
    duration: '০৪:২০',
    thumbnail: sajekValleyImg,
    highlights: ['চান্দের গাড়ি রাইড', 'ভোরের মেঘ ও সূর্যোদয়', 'ক্যাম্পফায়ার নাইট'],
    addedFrom: 'admin',
  },
  {
    id: 'VID-03',
    title: 'সুন্দরবন ওয়াইল্ডলাইফ রিভার ক্রুজ',
    location: 'মংলা — করমজল — কটকা',
    duration: '০৫:১০',
    thumbnail: sundarbansImg,
    highlights: ['ক্রুজ শিপ ডেক ভিউ', 'ম্যানগ্রোভ ক্যানাল বোট', 'রাজকীয় বুফে খাবার'],
    addedFrom: 'admin',
  },
  {
    id: 'VID-04',
    title: 'সিলেট জাফলং, রাতারগুল ও সাদা পাথর ভ্রমণ',
    location: 'সিলেট গ্রীন ভ্যালি',
    duration: '০৩:৩০',
    thumbnail: sylhetJaflongImg,
    highlights: ['রাতারগুল নৌকা ভ্রমণ', 'স্বচ্ছ জলের সাদা পাথর', 'চা বাগান'],
    addedFrom: 'admin',
  },
];

export const DEFAULT_GROUP_PACKAGES: GroupPackageItem[] = [
  {
    id: 'SCH-01',
    folderType: 'school_college',
    title: 'কক্সবাজার ও ইনানী স্টাডি ট্যুর (স্কুল-কলেজ স্পেশাল)',
    destination: 'কক্সবাজার সমুদ্র সৈকত, হিমছড়ি ও ইনানী বিচ',
    duration: '২ রাত / ৩ দিন',
    minGroupSize: '৪০-৪৫ জন (সম্পূর্ণ বাস রিজার্ভ)',
    pricePerPerson: 500,
    departureDate: 'শিক্ষাপ্রতিষ্ঠানের নির্ধারিত তারিখ অনুযায়ী',
    meals: '৩ বেলা খাবার + বিকেলে হালকা নাস্তা ও চা',
    facilities: 'নন-এসি/এসি রিজার্ভ বাস, নিরাপদ রিসোর্ট, অভিজ্ঞ গাইড ও শিক্ষকদের জন্য বিশেষ সুবিধা',
    image: coxsBazarImg,
    addedFrom: 'admin',
  },
  {
    id: 'SCH-02',
    folderType: 'school_college',
    title: 'সিলেট জাফলং ও চা-বাগান শিক্ষা সফর',
    destination: 'সিলেট, জাফলং, সাদা পাথর ও চা বাগান',
    duration: '১ রাত / ২ দিন',
    minGroupSize: '৩৫-৪৫ জন শিক্ষার্থী ও শিক্ষক',
    pricePerPerson: 500,
    departureDate: 'প্রতি বৃহস্পতিবার ও শুক্রবার রাত',
    meals: 'সকাল, দুপুর ও রাতের তাজা খাবার + পানীয় জল',
    facilities: 'রিজার্ভ কোচ বাস, নৌকা ভ্রমণ, ফার্স্ট-এইড সাপোর্ট ও গ্রুপ ফটোগ্রাফি',
    image: sylhetJaflongImg,
    addedFrom: 'admin',
  },
  {
    id: 'SCH-03',
    folderType: 'school_college',
    title: 'সাজেক ভ্যালি ও পাহাড় অভিযান (কলেজ ও বিশ্ববিদ্যালয় ব্যাচ)',
    destination: 'খাগড়াছড়ি ও সাজেক ভ্যালি (রুইলুই পাড়া)',
    duration: '২ রাত / ৩ দিন',
    minGroupSize: '৩০-৪৫ জন শিক্ষার্থী',
    pricePerPerson: 600,
    departureDate: 'ব্যাচ ও ক্লাসের সুবিধা অনুযায়ী',
    meals: '৩ বেলা পাহাড়ি ও দেশীয় খাবার + ব্যাম্বো চিকেন',
    facilities: 'বাস + রিজার্ভ চান্দের গাড়ি, কাঠের কটেজ ও ক্যাম্পফায়ার নাইট',
    image: sajekValleyImg,
    addedFrom: 'admin',
  },
  {
    id: 'SCH-04',
    folderType: 'school_college',
    title: 'সোনারগাঁও জাদুঘর ও লালবাগ ঐতিহাসিক শিক্ষা সফর (ডে-ট্যুর)',
    destination: 'পানাম নগর, সোনারগাঁও ও লালবাগ কেল্লা',
    duration: '১ দিন (সকাল-সন্ধ্যা)',
    minGroupSize: '৪৫ জন শিক্ষার্থী ও শিক্ষক',
    pricePerPerson: 350,
    departureDate: 'স্কুল-কলেজ নির্ধারিত ছুটির দিন',
    meals: 'সকালের নাস্তা, দুপুরের মোরগ পোলাও ও বিকেলের স্ন্যাকস',
    facilities: 'এসি/নন-এসি বাস রিজার্ভ, জাদুঘর প্রবেশ টিকিট ও ইতিহাস গাইড',
    image: sundarbansImg,
    addedFrom: 'admin',
  },
  {
    id: 'SCH-05',
    folderType: 'school_college',
    title: 'রাঙ্গামাটি কাপ্তাই লেক ও ঝুলন্ত ব্রিজ স্টাডি ট্যুর',
    destination: 'রাঙ্গামাটি, কাপ্তাই লেক ও শুভলং ঝর্ণা',
    duration: '২ রাত / ২ দিন',
    minGroupSize: '৪০-৪৫ জন শিক্ষার্থী',
    pricePerPerson: 550,
    departureDate: 'প্রতি শুক্রবার / প্রতিষ্ঠানের পছন্দ অনুযায়ী',
    meals: '৩ বেলা মানসম্মত খাবার + লেক ক্রুজ স্ন্যাকস',
    facilities: 'রিজার্ভ বাস ও কাপ্তাই ট্রলার বোট, রিসোর্ট স্টে ও কুইজ আয়োজন',
    image: sajekValleyImg,
    addedFrom: 'admin',
  },
  {
    id: 'SCH-06',
    folderType: 'school_college',
    title: 'কুয়াকাটা সমুদ্র সৈকত ও সূর্যোদয়-সূর্যাস্ত শিক্ষা সফর',
    destination: 'কুয়াকাটা সমুদ্র সৈকত ও ফাতরার বন',
    duration: '২ রাত / ৩ দিন',
    minGroupSize: '৪০-৪৫ জন শিক্ষার্থী',
    pricePerPerson: 600,
    departureDate: 'বৃহস্পতিবার রাত (ঢাকা থেকে রওনা)',
    meals: 'প্রতিদিন ৩ বেলা তাজা সামুদ্রিক মাছ ও দেশীয় খাবার',
    facilities: 'রিজার্ভ কোচ বাস, বিচ ফ্রন্ট হোটেল ও ইঞ্জিন বোট ট্যুর',
    image: coxsBazarImg,
    addedFrom: 'admin',
  },
  {
    id: 'GRM-01',
    folderType: 'garments',
    title: 'গার্মেন্টস কর্মী আনন্দ ভ্রমণ — কক্সবাজার পিকনিক স্পেশাল',
    destination: 'কক্সবাজার সমুদ্র সৈকত ও মেরিন ড্রাইভ',
    duration: '২ রাত / ৩ দিন',
    minGroupSize: '৪৫+ জন (ফ্যাক্টরি / লাইন / ইউনিট গ্রুপ)',
    pricePerPerson: 500,
    departureDate: 'সরকারি ও সাপ্তাহিক ছুটির দিন / ফ্যাক্টরির ছুটি',
    meals: 'সকাল, দুপুর ও রাতের খাবার + স্পেশাল পিকনিক বিরিয়ানি ও চা',
    facilities: 'সাশ্রয়ী প্যাকেজ রেট, নিজস্ব ফ্যাক্টরি গেট থেকে পিকআপ ও ড্রপ, র‍্যাফেল ড্র সহায়তা',
    image: coxsBazarImg,
    addedFrom: 'admin',
  },
  {
    id: 'GRM-02',
    folderType: 'garments',
    title: 'গার্মেন্টস টিম ডে-ট্যুর ও বার্ষিক পিকনিক — সিলেট সাদা পাথর',
    destination: 'ভোলাগঞ্জ সাদা পাথর ও জাফলং',
    duration: '১ রাত / ২ দিন',
    minGroupSize: '৪০-৪৫ জন কর্মী ও সুপারভাইজার',
    pricePerPerson: 500,
    departureDate: 'শুক্রবার বা ফ্যাক্টরির নির্ধারিত ছুটিতে',
    meals: '৩ বেলা সম্পূর্ণ খাবার + হালকা নাস্তা ও বিশুদ্ধ পানি',
    facilities: 'বাস রিজার্ভ, সাউন্ড সিস্টেম ও আনন্দ আয়োজন, গাইড ও সার্বক্ষণিক তদারকি',
    image: sylhetJaflongImg,
    addedFrom: 'admin',
  },
  {
    id: 'GRM-03',
    folderType: 'garments',
    title: 'সুন্দরবন ও নদী বিলাস গার্মেন্টস গ্রুপ পিকনিক',
    destination: 'মংলা পোর্ট ও সুন্দরবন করমজল',
    duration: '২ রাত / ৩ দিন',
    minGroupSize: '৪০+ জন ফ্যাক্টরি স্টাফ ও কর্মী',
    pricePerPerson: 800,
    departureDate: 'ছুটির মৌসুম ও ফ্যাক্টরি অনুমোদিত তারিখ',
    meals: 'জাহাজে ও বাসে ৪ বেলা মানসম্মত খাবার ও নাস্তা',
    facilities: 'নিরাপদ লঞ্চ/জাহাজ, ফ্যাক্টরি আইডি ডিসকাউন্ট, অভিজ্ঞ ট্যুর লিডার',
    image: sundarbansImg,
    addedFrom: 'admin',
  },
  {
    id: 'GRM-04',
    folderType: 'garments',
    title: 'গাজীপুর / ভাওয়াল ন্যাশনাল পার্ক ফ্যাক্টরি ডে-পিকনিক',
    destination: 'গাজীপুর রিসোর্ট ও শালবন',
    duration: '১ দিন (সকাল ৮টা – সন্ধ্যা ৬টা)',
    minGroupSize: '৪৫-১০০+ জন গার্মেন্টস কর্মী',
    pricePerPerson: 350,
    departureDate: 'যেকোনো শুক্রবার বা সরকারি ছুটির দিন',
    meals: 'সকালের নাস্তা, দুপুরের বিরিয়ানি/মোরগ পোলাও ও বিকেলে মিষ্টি-চা',
    facilities: 'ফ্যাক্টরি গেট থেকে বাস পিকআপ, পিকনিক মাঠ, খেলাধুলা ও সাংস্কৃতিক মঞ্চ',
    image: sundarbansImg,
    addedFrom: 'admin',
  },
  {
    id: 'GRM-05',
    folderType: 'garments',
    title: 'কুমিল্লা শালবন বিহার ও ময়নামতি গার্মেন্টস আনন্দ ভ্রমণ',
    destination: 'কুমিল্লা কোটবাড়ি, শালবন বিহার ও ডাইনোসর পার্ক',
    duration: '১ দিন (ডে-লং ট্রিপ)',
    minGroupSize: '৪০-৪৫ জন কর্মী',
    pricePerPerson: 400,
    departureDate: 'সাপ্তাহিক ছুটির দিন',
    meals: 'সকাল ও দুপুরের খাবার + বিকেলের রসমালাই ও নাস্তা',
    facilities: 'রিজার্ভ বাস, পার্ক এন্ট্রি টিকিট ও টিম গেমস আয়োজন',
    image: sylhetJaflongImg,
    addedFrom: 'admin',
  },
  {
    id: 'GRM-06',
    folderType: 'garments',
    title: 'সীতাকুণ্ড চন্দ্রনাথ ও গুলিয়াখালী বিচ গার্মেন্টস ভ্রমণ',
    destination: 'সীতাকুণ্ড ইকোপার্ক, ঝর্ণা ও গুলিয়াখালী সৈকত',
    duration: '১ রাত / ২ দিন',
    minGroupSize: '৪০-৪৫ জন গার্মেন্টস কর্মী',
    pricePerPerson: 500,
    departureDate: 'বৃহস্পতিবার রাত (ফ্যাক্টরি ছুটি শেষে)',
    meals: 'সকালের নাস্তা, দুপুর ও রাতের খাবার + চা',
    facilities: 'বাস রিজার্ভ, সাশ্রয়ী গ্রুপ প্যাকেজ ও স্থানীয় গাইড',
    image: sajekValleyImg,
    addedFrom: 'admin',
  },
];

export const DEFAULT_HEAD_OFFICE_INFO: HeadOfficeInfo = {
  titleBn: 'টোটো কম্পানি হেড অফিস (Head Office)',
  titleEn: 'Toto Company Head Office',
  subtitleBn: 'সরাসরি যোগাযোগের ঠিকানা, লোকেশন ও মোবাইল নাম্বার',
  subtitleEn: 'Official office address, location & phone numbers',
  addressBn: 'অফিস–১: বাড়ইপাড়া, গার্ডিয়ান অফিসের সাথে, পলমল গেট সংলগ্ন, জালশুকা রোড, মনির মার্কেট, আশুলিয়া, সাভার, ঢাকা ।',
  addressEn: 'Office-1: Baraipara, beside Guardian Office, near Palmal Gate, Jalshuka Road, Monir Market, Ashulia, Savar, Dhaka.',
  office2AddressBn: 'অফিস–২: চন্দ্রা ওয়ালটন মাইক্রোটেক সংলগ্ন, গ্রাম বাংলা,কালিয়াকৈ, গাজীপুর–১৭৫০।',
  office2AddressEn: 'Office-2: Adjacent to Chandra Walton Microtech, Gram Bangla, Kaliakoir, Gazipur-1750.',
  branchNoteBn: 'অফিস–২: চন্দ্রা ওয়ালটন মাইক্রোটেক সংলগ্ন, গ্রাম বাংলা,কালিয়াকৈ, গাজীপুর–১৭৫০।',
  branchNoteEn: 'Office-2: Adjacent to Chandra Walton Microtech, Gram Bangla, Kaliakoir, Gazipur-1750.',
  locationBn: 'অফিস–১: পলমল গেট সংলগ্ন, জালশুকা রোড, আশুলিয়া, সাভার · অফিস–২: চন্দ্রা ওয়ালটন মাইক্রোটেক সংলগ্ন, কালিয়াকৈ, গাজীপুর–১৭৫০',
  locationEn: 'Office-1: Near Palmal Gate, Ashulia, Savar · Office-2: Near Chandra Walton Microtech, Gazipur-1750',
  gps: '23.9636° N, 90.2640° E',
  officeHoursBn: 'প্রতিদিন সকাল ৯:০০ – রাত ৯:০০',
  officeHoursEn: 'Daily 9:00 AM – 9:00 PM',
  hotlinePhone: '০১৯৬১-৪৬২৪০৮',
  bookingPhone: '০১৪০৫-৫১০৫১১',
  managerPhone: '০১৬১৯-৪৭৫৭৪৪',
  whatsappNumbers: '01961-462408, 01405-510511',
  facebookPageName: 'Toto Company Tour & Travels -TCTT',
  facebookPageUrl: 'https://www.facebook.com/search/top?q=Toto%20Company%20Tour%20%26%20Travels%20-TCTT',
  email: 'totocompanytour.travels@gmail.com',
};

export const DEFAULT_TRAVEL_SITE_OPTIONS: TravelSiteOptions = {
  menuHomeBn: 'হোম',
  menuHomeEn: 'Home',
  menuGalleryBn: 'গ্যালারি',
  menuGalleryEn: 'Gallery',
  menuVideoBn: 'ভিডিও',
  menuVideoEn: 'Video',
  menuPackageBn: 'প্যাকেজ',
  menuPackageEn: 'Packages',
  menuHeadOfficeBn: 'হেড অফিস',
  menuHeadOfficeEn: 'Head Office',
  heroBrandHighlightBn: 'টোটো কম্পানি',
  heroBrandHighlightEn: 'Toto Company',
  heroTitleRestBn: 'ট্যুর অ্যান্ড ট্রাভেল',
  heroTitleRestEn: 'Tour & Travel',
  heroSubtitleBn:
    'কক্সবাজার, সাজেক ভ্যালি, সুন্দরবন ও সিলেটের আকর্ষণীয় ট্যুর প্যাকেজ। আপনার পছন্দের ট্যুর প্যাকেজ বেছে নিয়ে সহজেই বুকিং ও টিকিট নিশ্চিত করুন।',
  heroSubtitleEn:
    "Explore Cox's Bazar, Sajek Valley, Sundarbans & Sylhet. Choose your tour package and confirm your booking easily.",
  heroExploreBtnBn: 'প্যাকেজ দেখুন',
  heroExploreBtnEn: 'Explore Packages',
  packagesTagBn: 'জনপ্রিয় ভ্রমণ গন্তব্য সমূহ',
  packagesTagEn: 'Popular Tour Packages',
  packagesHeadingBn: 'জনপ্রিয় ট্যুর প্যাকেজ ও সিট বুকিং',
  packagesHeadingEn: 'Popular Tour Packages & Booking',
  packagesSubheadingBn:
    'স্থানের নামের উপর ক্লিক করে বিস্তারিত তথ্য দেখুন। সবুজ খালি সিট বেছে নিয়ে নিশ্চিত করুন টিকিট ও ইনভয়েস।',
  packagesSubheadingEn:
    'Click any tour to view itinerary, meal plans, hotel details and select your green bus seats.',
  whyChooseLabelBn: 'কেন টোটো কম্পানি সেরা?',
  whyChooseLabelEn: 'Why Choose Toto Company?',
  whyChooseHeadingBn: 'ভ্রমণার্থীদের সর্বোচ্চ স্বাচ্ছন্দ্য ও নিরাপত্তার প্রতিশ্রুতি',
  whyChooseHeadingEn: 'Uncompromised Comfort, Safety & Trust',
  feature1TitleBn: 'সহজ আসন নির্বাচন',
  feature1TitleEn: 'Easy Seat Selection',
  feature1DescBn:
    'সবুজ সিটে চাপ দিয়ে লাল করুন এবং নিশ্চিত করুন আপনার আসন। বুকিং শেষ হলে তা লকড হয়ে যায়।',
  feature1DescEn: 'Select green available seats to turn red. Once booked, seats are securely locked.',
  feature2TitleBn: 'টিকেট ও ইনভয়েস ডাউনলোড',
  feature2TitleEn: 'Print Ticket & Invoice',
  feature2DescBn:
    'ক্যাশ, বিকাশ, নগদ, রকেট বা কার্ডে পেমেন্ট করে তাৎক্ষণিক বাস টিকিট ও ইনভয়েস প্রিন্ট/সেভ করুন।',
  feature2DescEn:
    'Pay via Cash, bKash, Nagad, Rocket or Card and download PDF ticket & invoice instantly.',
  feature3TitleBn: 'হোটেল ও ৩ বেলা খাবার',
  feature3TitleEn: 'Hotel & 3 Daily Meals',
  feature3DescBn: '৪-স্টার সী পার্ল বিচ রিসোর্ট, মেঘমাচাং কটেজে থাকা এবং সুস্বাদু খাবারের নিশ্চয়তা।',
  feature3DescEn: '4-star resort accommodations and delicious fresh seafood, barbecue & local cuisine.',
  footerAboutBn: 'বাংলাদেশের প্রধান পর্যটন স্থানসমূহে বিশ্বস্ত, নিরাপদ ও প্রফেশনাল ভ্রমণ সেবা।',
  footerTaglineBn: 'নিরাপদ ও আনন্দময় ভ্রমণে আপনার পাশে',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(fallback)) {
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as T;
      } else if (parsed && typeof parsed === 'object') {
        return { ...fallback, ...(parsed as Record<string, unknown>) } as T;
      }
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const loadGalleryPhotos = (): GalleryPhotoItem[] => {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEYS.GALLERY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as unknown;
      if (Array.isArray(parsed)) {
        return (parsed as GalleryPhotoItem[]).map((item) => ({
          ...item,
          title: '',
          location: '',
        }));
      }
    }
    const rawV1 = localStorage.getItem('tctt_gallery_photos_v1');
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1) as unknown;
      if (Array.isArray(parsedV1)) {
        const customUploads = (parsedV1 as GalleryPhotoItem[])
          .filter((item) => typeof item?.url === 'string' && item.url.startsWith('data:'))
          .map((item) => ({ ...item, title: '', location: '' }));
        if (customUploads.length > 0) {
          return [...customUploads, ...DEFAULT_GALLERY_PHOTOS];
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GALLERY_PHOTOS;
};
export const saveGalleryPhotos = (items: GalleryPhotoItem[]): void =>
  saveJson(STORAGE_KEYS.GALLERY, items);

export const loadTourVideos = (): TourVideoItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VIDEOS);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as TourVideoItem[];
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TOUR_VIDEOS;
};
export const saveTourVideos = (items: TourVideoItem[]): void =>
  saveJson(STORAGE_KEYS.VIDEOS, items);

export const loadGroupPackages = (): GroupPackageItem[] =>
  loadJson<GroupPackageItem[]>(STORAGE_KEYS.GROUP_PACKAGES, DEFAULT_GROUP_PACKAGES);
export const saveGroupPackages = (items: GroupPackageItem[]): void =>
  saveJson(STORAGE_KEYS.GROUP_PACKAGES, items);

export const loadHeadOfficeInfo = (): HeadOfficeInfo =>
  loadJson<HeadOfficeInfo>(STORAGE_KEYS.HEAD_OFFICE, DEFAULT_HEAD_OFFICE_INFO);
export const saveHeadOfficeInfo = (info: HeadOfficeInfo): void =>
  saveJson(STORAGE_KEYS.HEAD_OFFICE, info);

export const loadTravelSiteOptions = (): TravelSiteOptions =>
  loadJson<TravelSiteOptions>(STORAGE_KEYS.SITE_OPTIONS, DEFAULT_TRAVEL_SITE_OPTIONS);
export const saveTravelSiteOptions = (opts: TravelSiteOptions): void =>
  saveJson(STORAGE_KEYS.SITE_OPTIONS, opts);

export const loadSyncFeed = (): TravelSyncActivityItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SYNC_FEED);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as TravelSyncActivityItem[];
    }
  } catch {
    // ignore
  }
  return [];
};

export const saveSyncFeed = (items: TravelSyncActivityItem[]): void =>
  saveJson(STORAGE_KEYS.SYNC_FEED, items.slice(0, 60));
