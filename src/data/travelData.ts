import { TourPackage, Seat, FounderMember, ClientRecord, VendorRecord } from '../types/travel';
import coxsBazarImg from '../assets/images/tour_coxs_bazar_1794755953676.jpg';
import sajekValleyImg from '../assets/images/tour_sajek_valley_1794755954131.jpg';
import sundarbansImg from '../assets/images/tour_sundarbans_1794755955336.jpg';
import sylhetJaflongImg from '../assets/images/tour_sylhet_jaflong_1794755955540.jpg';
import sreemangalImg from '../assets/images/tour_sreemangal_tea_garden_1795100183525.jpg';
import rangamatiImg from '../assets/images/tour_rangamati_kaptai_lake_1795100183273.jpg';
import bholaganjImg from '../assets/images/tour_bholaganj_sada_pathor_1795100182442.jpg';
import sitakundaImg from '../assets/images/tour_sitakunda_hills_waterfall_1795100183394.jpg';
import bandarbanImg from '../assets/images/tour_bandarban_nilgiri_clouds_1795100182292.jpg';
import tanguarHaorImg from '../assets/images/tour_tanguar_haor_1795669806801.jpg';
import panchagarhImg from '../assets/images/tour_panchagarh_tetulia_1795669807312.jpg';
import dinajpurImg from '../assets/images/tour_dinajpur_heritage_1795669807959.jpg';
import chattogramBeachImg from '../assets/images/tour_chattogram_beach_1795669807739.jpg';
import mawaGhatImg from '../assets/images/tour_mawa_ghat_1795669808186.jpg';

// Generate exact 45-seat bus layout matching user image 536208439_762631893173570_8972685433231194547_n_13830fd3.jpg:
// Rows A to J: [Row-1, Row-2] [Aisle] [Row-3, Row-4] (40 seats)
// Row K (Back row): K-1, K-2, K-3, K-4, K-5 (5 seats)
// Total = 45 seats
export const generateDefaultSeats = (presetBooked: string[] = []): Seat[] => {
  const seats: Seat[] = [];
  const standardRows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

  // Rows A-J
  standardRows.forEach((row) => {
    for (let col = 1; col <= 4; col++) {
      const seatNum = `${row}-${col}`;
      seats.push({
        id: `seat-${row}-${col}`,
        number: seatNum,
        isBooked: presetBooked.includes(seatNum),
        bookedBy: presetBooked.includes(seatNum) ? 'পূর্বনির্ধারিত বুকিং' : undefined,
      });
    }
  });

  // Row K (Last row with 5 seats: K-1, K-2, K-3, K-4, K-5)
  for (let col = 1; col <= 5; col++) {
    const seatNum = `K-${col}`;
    seats.push({
      id: `seat-K-${col}`,
      number: seatNum,
      isBooked: presetBooked.includes(seatNum),
      bookedBy: presetBooked.includes(seatNum) ? 'পূর্বনির্ধারিত বুকিং' : undefined,
    });
  }

  return seats;
};

export const INITIAL_PACKAGES: TourPackage[] = [
  {
    id: 'coxs-bazar-deluxe',
    title: 'কক্সবাজার সমুদ্র বিলাস ও ইনানী লাক্সারি ট্যুর',
    englishTitle: "Cox's Bazar & Inani Beach Deluxe Tour",
    destination: 'কক্সবাজার (Cox\'s Bazar)',
    englishDestination: "Cox's Bazar",
    duration: '৩ রাত / ৪ দিন',
    departureDate: '১৫ নভেম্বর ২০২৬',
    returnDate: '১৯ নভেম্বর ২০২৬',
    departureTime: 'রাত ১০:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (ফকিরাপুল / সায়দাবাদ টার্মিনাল)',
    toLocation: 'কক্সবাজার (কলাতলী বিচ পয়েন্ট)',
    image: coxsBazarImg,
    badge: 'সেরা অফার',
    basePriceSingle: 3199,   // 3199 * quantity
    basePriceFriends: 3199,  // 3199 * quantity
    basePriceCouple: 8400,   // 8400 * quantity
    basePriceFamily: 3199,   // 3199 * quantity
    rating: 4.9,
    reviewsCount: 38,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা উন্নতমানের খাবার + ২ বেলা হাই-টি নাস্তা',
      breakfast: 'স্পেশাল পরোটা, ডিম ভাজি, ডাল/সবজি এবং তাজা দুধের চা।',
      lunch: 'সাদা সুগন্ধি ভাত, তাজা রূপচাঁদা/কোরাল মাছ ফ্রাই, দেশি মুরগির ভুনা, ডাল ও সালাদ বার।',
      dinner: 'বিচ ভিউ লাইভ বারবিকিউ (চিকেন চাপ/কোয়ার্টার), তন্দুরি রুটি, রায়তা সালাদ ও কোল্ড ড্রিঙ্কস।',
      snacks: 'বিকেলে স্পেশাল সমুচা, নিমকি অথবা কুকিজ এবং পাহাড়ি ব্ল্যাক টি।'
    },
    hotelDetails: {
      name: 'সী পার্ল বিচ রিসোর্ট অ্যান্ড স্পা (৪-স্টার লাক্সারি)',
      category: '৪-স্টার প্রিমিয়াম ওশান ভিউ রিসোর্ট',
      roomType: 'ডিলাক্স ওশান ফেসিং এসি রুম (ব্যালকনি সহ)',
      location: 'ইনানী বিচ ও কলাতলী মেরিন ড্রাইভ, কক্সবাজার',
      facilities: ['সুইমিং পুল ও প্রাইভেট বিচ অ্যাক্সেস', '২৪ ঘণ্টা ওয়াইফাই ও গরম পানি', 'কম্প্লিমেন্টারি ব্রেকফাস্ট', 'বাচ্চাদের জন্য কিডস জোন', 'সিকিউরিটি ও সিসিটিভি ক্যামেরা']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'মোঃ তানভীর হাসান (লাইসেন্সপ্রাপ্ত ট্যুর গাইড)',
      phone: '০১৭৫২-৯৮৭৬৫৪',
      experience: '৮ বছরের অভিজ্ঞতা',
      rating: 4.9,
      bio: 'কক্সবাজার ও সেন্টমার্টিন উপকূলীয় অঞ্চলের অভিজ্ঞ ট্যুর ডিরেক্টর।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'যাত্রা ও হোটেলে চেক-ইন', activities: ['রাত ৯টায় ঢাকা থেকে এসি বাসে রওনা', 'সকালে কক্সবাজার পৌঁছে হোটেল চেক-ইন ও নাস্তা', 'দুপুরে সমুদ্র সৈকতে গোসল ও ফ্রেশ হওয়া'] },
      { day: 'দিন ০২', title: 'হিমছড়ি ও ইনানী সমুদ্র সৈকত ভ্রমণ', activities: ['সকালে হিমছড়ি ঝর্ণা দর্শন ও পাহাড়ি ভিউ পয়েন্ট', 'মেরিন ড্রাইভ রোড দিয়ে ইনানী লাল কাঁকড়ার দ্বীপে সূর্যাস্ত উপভোগ', 'রাতে বিচ পাড়ে স্পেশাল বারবিকিউ পার্টি'] },
      { day: 'দিন ০৩', title: 'মহেশখালী আদিনাথ মন্দির ও শুঁটকি পল্লী', activities: ['স্পিডবোটে মহেশখালী দ্বীপ ভ্রমণ', 'স্থানীয় বার্মিজ মার্কেট শপিং', 'রাতে ঢাকার উদ্দেশ্যে বাসে রওনা'] }
    ],
    highlights: ['লাক্সারি এসি বাস সার্ভিস', 'বিচ ফ্রন্ট ৪-স্টার রিসোর্ট', 'লাইভ বিচ বারবিকিউ পার্টি', 'ইনানী ও হিমছড়ি সাইটসিয়িং'],
    reviews: [
      { id: 'rev-1', userName: 'কাজী আরিফুল ইসলাম', rating: 5, date: '০২ নভেম্বর ২০২৬', comment: 'টোটো কম্পানির সার্ভিস অসাধারণ! সময়মতো খাবার এবং হোটেলের রুম চমৎকার ছিল।' },
      { id: 'rev-2', userName: 'শারমিন আক্তার মিম', rating: 5, date: '২৮ অক্টোবর ২০২৬', comment: 'কাপল হিসেবে আমাদের ট্রিপটি অবিস্মরণীয় ছিল।' }
    ]
  },
  {
    id: 'sajek-valley-clouds',
    title: 'সাজেক ভ্যালি মেঘের রাজ্য ও কংলাক পাহাড় সাফারি',
    englishTitle: 'Sajek Valley Cloud Kingdom & Konglak Safari',
    destination: 'সাজেক ভ্যালি, রাঙ্গামাটি (Sajek Valley)',
    englishDestination: 'Sajek Valley, Rangamati',
    duration: '২ রাত / ৩ দিন',
    departureDate: '২০ নভেম্বর ২০২৬',
    returnDate: '২৩ নভেম্বর ২০২৬',
    departureTime: 'রাত ১১:০০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (কল্যাণপুর / পান্থপথ বাস টার্মিনাল)',
    toLocation: 'খাগড়াছড়ি ও সাজেক ভ্যালি (রুইলুই পাড়া)',
    image: sajekValleyImg,
    badge: 'জনপ্রিয় ট্রিপ',
    basePriceSingle: 600,
    basePriceFriends: 600,
    basePriceCouple: 1200,
    basePriceFamily: 2400,
    rating: 4.95,
    reviewsCount: 42,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা আদিবাসী স্টাইল তাজা খাবার ও নাস্তা',
      breakfast: 'গরম খিচুড়ি, হাঁসের ডিম ভুনা, স্পেশাল বেগুন ভাজি ও পাহাড়ি চা।',
      lunch: 'পাহাড়ি ব্যাম্বো চিকেন কারি, সাদা ভাত, পাহাড়ের তাজা সবজি, ডাল ও সালাদ।',
      dinner: 'রুফটপ বারবিকিউ চিকেন, স্পেশাল পাহাড়ি সালাদ ও বনরুটি।',
      snacks: 'বিকেলে সুস্বাদু পাহাড়ি ফল ও আদা চা।'
    },
    hotelDetails: {
      name: 'মেঘ মাচাং ও রুন্ময় ইকো রিসোর্ট (কটেজ)',
      category: 'প্রিমিয়াম কাঠের মেঘ ভিউ কটেজ',
      roomType: 'ব্যালকনি মেঘ টাচ ভিআইপি কটেজ',
      location: 'রুইলুই পাড়া, সাজেক ভ্যালি',
      facilities: ['মেঘ ছোঁয়ার ব্যালকনি', '২৪ ঘণ্টা জেনারেটর ও পানি', 'প্রাইভেট সানসেট ডেক', 'স্থানীয় পাহাড়ি গাইড সার্ভিস']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'অং প্রু মারমা ও সাজিদ রহমান',
      phone: '০১৮১৮-১১২২৩৩',
      experience: '৭ বছরের সাজেক স্পেশালিস্ট',
      rating: 5.0,
      bio: 'সাজেক উপত্যকার প্রতিটি আনাচ-কানাচ ও পাহাড়ি আদিবাসী সংস্কৃতির নিবিড় অভিজ্ঞতাসম্পন্ন ট্যুর গাইড।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'দীঘিনালা থেকে চান্দের গাড়িতে সাজেক', activities: ['সকালে দীঘিনালা পৌঁছে নাস্তা ও আর্মি এসকর্টে প্রবেশ', 'দুপুরে সাজেক কটেজে চেক-ইন', 'বিকেলে হেলিপ্যাডে সূর্যাস্ত দর্শন'] },
      { day: 'দিন ০২', title: 'কংলাক পাহাড় ট্রেকিং ও মেঘের ভেলা', activities: ['ভোরবেলায় কংলাক পাড়া থেকে সূর্যোদয় দর্শন', 'সাজেকের বিখ্যাত স্টোন গার্ডেন দর্শন', 'রাতে ক্যাম্পফায়ার ও লোকসঙ্গীত'] }
    ],
    highlights: ['৪x৪ খোলা চান্দের গাড়ি ভ্রমণ', 'মেঘে ঢাকা প্রিমিয়াম কটেজ', 'ব্যাম্বো চিকেন স্পেশাল লাঞ্চ', 'কংলাক পাহাড় সূর্যোদয়'],
    reviews: [
      { id: 'rev-3', userName: 'তানিম তানভীর', rating: 5, date: '০১ নভেম্বর ২০২৬', comment: 'ব্যালকনি থেকে মেঘের ভেলা দেখার অনুভূতি দারুণ!' }
    ]
  },
  {
    id: 'sundarbans-cruise-wild',
    title: 'সুন্দরবন ম্যানগ্রোভ ফরেস্ট ওয়াইল্ডলাইফ ক্রুজ',
    englishTitle: 'Sundarbans Luxury Cruiser Wildlife Expedition',
    destination: 'সুন্দরবন (Sundarbans Mangrove)',
    englishDestination: 'Sundarbans Forest',
    duration: '৩ রাত / ৩ দিন',
    departureDate: '২৪ নভেম্বর ২০২৬',
    returnDate: '২৭ নভেম্বর ২০২৬',
    departureTime: 'রাত ১০:০০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (গাবতলী / সায়দাবাদ টার্মিনাল)',
    toLocation: 'মংলা পোর্ট ও সুন্দরবন নদীমাতৃক এলাকা',
    image: sundarbansImg,
    badge: 'ওয়াইল্ডলাইফ ক্রুজ',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.85,
    reviewsCount: 29,
    mealPlan: {
      frequency: 'জাহাজে প্রতিদিন ৪ বেলা আনলিমিটেড রাজকীয় বুফে ও স্ন্যাকস',
      breakfast: 'লুচি, আলুর দম, হালুয়া, সেদ্ধ ডিম ও খাঁটি সুন্দরবনের মধুর চা।',
      lunch: 'বাসমতী পোলাও/সাদা ভাত, গলদা চিংড়ি মালাইকারি, ভেটকি মাছ, খাসির রেজালা।',
      dinner: 'নদী তীরে ফ্রেশ বারবিকিউ ফিশ ও চিকেন, রুমালি রুটি, ফিরনি।',
      snacks: 'সকালে ও বিকেলে তাজা ফল ও দেশীয় পিঠা।'
    },
    hotelDetails: {
      name: 'এমভি ক্রাউন অফ বেঙ্গল (লাক্সারি ফ্লোটিং ক্রুজার)',
      category: 'লাক্সারি কেবিন ক্রুজ শিপ',
      roomType: 'এসি কাপল ও টুইন বেড ডিলাক্স কেবিন',
      location: 'মংলা পোর্ট হতে কটকা, জামতলী ও হিরণ পয়েন্ট',
      facilities: ['ফুল এসি কেবিন ও বাথটাব', 'সশস্ত্র বন প্রহরী গার্ড', 'কনফারেন্স ও অবজারভেশন ডেক', 'অভিজ্ঞ নেচারালিস্ট গাইড']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'ক্যাপ্টেন মোঃ মোজাম্মেল হক',
      phone: '০১৯১১-৩৩৪৪৭৭',
      experience: '১২ বছরের বন ভ্রমণ অভিজ্ঞতা',
      rating: 4.9,
      bio: 'সুন্দরবনের জীববৈচিত্র্য, রয়েল বেঙ্গল টাইগার ট্র্যাকিং এবং সুরক্ষিত ক্রুজিংয়ের পুরোধা ব্যক্তিত্ব।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'মংলা থেকে জাহাজে ওঠা ও করমজল ভ্রমণ', activities: ['সকালে মংলায় জাহাজে আরোহণ ও নাস্তা', 'করমজল কুমির ও হরিণ প্রজনন কেন্দ্র পরিদর্শন', 'গভীর জঙ্গলের দিকে জাহাজ পরিচালনা'] }
    ],
    highlights: ['৩ তারকা সমমানের এসি ফ্লোটিং হোটেল', 'সশস্ত্র বনরক্ষী নিরাপত্তা', 'গলদা চিংড়ি ও রাজকীয় ভোজ', 'ক্যানাল ক্রুজিং অভিজ্ঞতা'],
    reviews: [
      { id: 'rev-4', userName: 'প্রকৌশলী রফিকুল হাসান', rating: 5, date: '২৫ অক্টোবর ২০২৬', comment: 'নিরাপদ ও স্বাচ্ছন্দ্যময় ভ্রমণ।' }
    ]
  },
  {
    id: 'sylhet-ratargul-jaflong',
    title: 'সিলেট জাফলং, রাতারগুল সোয়াম্প ও সাদা পাথর অভিযান',
    englishTitle: 'Sylhet Jaflong, Ratargul & Sada Pathor Paradise',
    destination: 'সিলেট (Sylhet Green Valley)',
    englishDestination: 'Sylhet Valley',
    duration: '২ রাত / ৩ দিন',
    departureDate: '২৭ নভেম্বর ২০২৬',
    returnDate: '৩০ নভেম্বর ২০২৬',
    departureTime: 'রাত ১১:১৫ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (মহাখালী / সায়দাবাদ টার্মিনাল)',
    toLocation: 'সিলেট ও ভোলাগঞ্জ সাদা পাথর',
    image: sylhetJaflongImg,
    badge: 'ঝর্ণা ও নদী',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.88,
    reviewsCount: 31,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা ঐতিহ্যবাহী সিলেটের খাবার',
      breakfast: 'সিলেটি স্পেশাল আখনী পোলাও অথবা পরোটা-ভাজি ও সাতকড়া চা।',
      lunch: 'সাদা ভাত, বিখ্যাত সিলেটের সাতকড়া দিয়ে গরুর মাংস, বোয়াল মাছ, ডাল ও ভর্তা।',
      dinner: 'চিকেন বিরিয়ানি অথবা স্পেশাল কাবাব-নান ও ফিরনি।',
      snacks: 'জাফলং ডাব ও তাজা চা।'
    },
    hotelDetails: {
      name: 'গ্র্যান্ড প্যালেস হোটেল ও রিসোর্ট',
      category: '৪-স্টার প্রিমিয়াম সিটি রিসোর্ট',
      roomType: 'সুপিরিয়র ডিলাক্স রুম',
      location: 'দরগা গেট ও এয়ারপোর্ট রোড, সিলেট',
      facilities: ['হাই স্পিড ওয়াইফাই', 'জিম ও সুইমিং পুল', 'শাটল সার্ভিস', 'লাক্সারি রেস্তোরাঁ']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'মাহমুদুল করিম',
      phone: '০১৭২০-১২৩৪৫৬',
      experience: '৫ বছরের অভিজ্ঞতা',
      rating: 4.8,
      bio: 'সিলেটের ইতিহাস, মাজার সংস্কৃতি ও প্রাকৃতিক সৌন্দর্যের নিপুণ সমঝদার।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'রাতারগুল সোয়াম্প ফরেস্ট ও বিছনাকান্দি', activities: ['সকালে ফ্রেশ হয়ে রাতারগুল জলে ভাসা বনে ডিঙ্গি নৌকা ভ্রমণ', 'বিকেলে মায়াবী জলপ্রপাত ও বিছনাকান্দি পরিভ্রমণ'] }
    ],
    highlights: ['সাদা পাথরের স্ফটিক জল', 'রাতারগুল অ্যামাজন ফরেস্ট ফিল', 'সিলেটের বিখ্যাত সাতকড়া বিফ', 'হযরত শাহজালাল (রঃ) মাজার জিয়ারত'],
    reviews: [
      { id: 'rev-5', userName: 'সুমাইয়া হক', rating: 5, date: '৩০ অক্টোবর ২০২৬', comment: 'টোটো ট্রাভেলসের ব্যবস্থাপনা প্রশংসনীয়।' }
    ]
  },
  {
    id: 'sreemangal-tea-paradise',
    title: 'শ্রীমঙ্গল সবুজ চা-বাগান, লাউয়াছড়া ও মাধবপুর লেক ট্যুর',
    englishTitle: 'Sreemangal Tea Gardens, Lawachara & Madhabpur Lake Tour',
    destination: 'শ্রীমঙ্গল (Sreemangal)',
    englishDestination: 'Sreemangal',
    duration: '২ রাত / ২ দিন',
    departureDate: '০১ ডিসেম্বর ২০২৬',
    returnDate: '০৩ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১০:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (সায়দাবাদ / মহাখালী টার্মিনাল)',
    toLocation: 'শ্রীমঙ্গল ও লাউয়াছড়া জাতীয় উদ্যান',
    image: sreemangalImg,
    badge: 'চা-বাগান ট্রিপ',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.9,
    reviewsCount: 27,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা তাজা দেশীয় খাবার + ৭ রঙের চা',
      breakfast: 'পরোটা, সবজি, ডিম ও শ্রীমঙ্গলের খাঁটি চা।',
      lunch: 'সাদা ভাত, দেশি মুরগির ঝোল, হাওরের তাজা মাছ, ভর্তা ও ডাল।',
      dinner: 'রিসোর্টে লাইভ বারবিকিউ চিকেন, পরোটা ও সালাদ।',
      snacks: 'নীলকণ্ঠ কেবিনের বিখ্যাত সাত রঙের চা ও পাহাড়ি আনারস।'
    },
    hotelDetails: {
      name: 'শ্রীমঙ্গল গ্র্যান্ড টি রিসোর্ট অ্যান্ড ইকো কটেজ',
      category: 'প্রিমিয়াম চা-বাগান ভিউ ইকো রিসোর্ট',
      roomType: 'গার্ডেন ভিউ এসি কটেজ রুম',
      location: 'ভানুগাছ রোড ও রাধানগর, শ্রীমঙ্গল',
      facilities: ['সবুজ চা-বাগান ভিউ', '২৪ ঘণ্টা ওয়াইফাই ও গরম পানি', 'বাইসাইকেল রাইডিং', 'নিরাপদ পার্কিং ও গাইড']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'রাকিবুল ইসলাম',
      phone: '০১৭১১-৫৫৬৬৭৭',
      experience: '৬ বছরের অভিজ্ঞতা',
      rating: 4.9,
      bio: 'শ্রীমঙ্গলের চা-বাগান, লাউয়াছড়া রেইনফরেস্ট ও বাইক্কা বিল ইকো-ট্যুরিজম বিশেষজ্ঞ।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'লাউয়াছড়া বন, নূরজাহান চা-বাগান ও মাধবপুর লেক', activities: ['সকালে পৌঁছে নাস্তা ও লাউয়াছড়া জাতীয় উদ্যান ট্রেইল', 'দুপুরে মাধবপুর লেক ও চা-বাগান ভ্রমণ', 'বিকেলে সাত রঙের চা ও বাইক্কা বিল সূর্যাস্ত'] },
      { day: 'দিন ০২', title: 'হামহাম/সিতেশ বাবুর চিড়িয়াখানা ও ফেরার যাত্রা', activities: ['সকালে মণিপুরি পাড়া ও স্থানীয় বাজার পরিদর্শন', 'রাতে ঢাকার উদ্দেশ্যে বাসে রওনা'] }
    ],
    highlights: ['নূরজাহান ও ফিনলে চা-বাগান', 'লাউয়াছড়া রেইনফরেস্ট ট্রেক', 'মাধবপুর লেকের পদ্মফুল', 'সাত রঙের স্পেশাল চা'],
    reviews: [
      { id: 'rev-6', userName: 'মেহেদী হাসান', rating: 5, date: '০৫ নভেম্বর ২০২৬', comment: 'শ্রীমঙ্গলের সকালের চা-বাগান আর ইকো রিসোর্ট ছিল অসাধারণ।' }
    ]
  },
  {
    id: 'rangamati-kaptai-lake',
    title: 'রাঙ্গামাটি কাপ্তাই লেক, ঝুলন্ত ব্রিজ ও শুভলং ঝর্ণা ভ্রমণ',
    englishTitle: 'Rangamati Kaptai Lake, Hanging Bridge & Shuvolong Cruise',
    destination: 'রাঙ্গামাটি (Rangamati)',
    englishDestination: 'Rangamati',
    duration: '২ রাত / ২ দিন',
    departureDate: '০৪ ডিসেম্বর ২০২৬',
    returnDate: '০৬ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১০:০০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (ফকিরাপুল / সায়দাবাদ টার্মিনাল)',
    toLocation: 'রাঙ্গামাটি শহর ও কাপ্তাই লেক',
    image: rangamatiImg,
    badge: 'লেক ও পাহাড়',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.92,
    reviewsCount: 34,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা ঐতিহ্যবাহী পাহাড়ি ও লেকের তাজা মাছের খাবার',
      breakfast: 'ভুনা খিচুড়ি, ডিম ভাজি ও পাহাড়ি চা।',
      lunch: 'পেদা টিংটিংয়ে বাঁশে রান্না করা মুরগি, কাপ্তাই লেকের কাচকি ও চাপিলা মাছ ফ্রাই, ভাত ও ভর্তা।',
      dinner: 'লেকের পাড়ে চিকেন বারবিকিউ, পরোটা ও ফ্রেশ সালাদ।',
      snacks: 'নৌকা ভ্রমণে পাহাড়ি কলা, পেঁপে ও চা।'
    },
    hotelDetails: {
      name: 'অরণ্যক হলিডে রিসোর্ট ও পর্যটন মোটেল',
      category: 'লেক ভিউ প্রিমিয়াম রিসোর্ট',
      roomType: 'লেক ফেসিং ডিলাক্স এসি রুম',
      location: 'তবলছড়ি ও কাপ্তাই লেক পাড়, রাঙ্গামাটি',
      facilities: ['রিজার্ভ ট্রলার বোট সার্ভিস', 'কাপ্তাই লেক ভিউ ব্যালকনি', '২৪ ঘণ্টা নিরাপত্তা', 'হোটেল রেস্তোরাঁ']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'সুব্রত চাকমা',
      phone: '০১৮১৯-৬৬৭৭৮৮',
      experience: '৮ বছরের অভিজ্ঞতা',
      rating: 4.95,
      bio: 'রাঙ্গামাটির কাপ্তাই লেক, রাজবন বিহার ও পাহাড়ি দ্বীপসমূহের বিশ্বস্ত স্থানীয় গাইড।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'ঝুলন্ত ব্রিজ, পলওয়েল পার্ক ও কাপ্তাই লেক নৌ-ভ্রমণ', activities: ['সকালে রাঙ্গামাটি পৌঁছে হোটেল চেক-ইন', 'রিজার্ভ বোটে শুভলং ঝর্ণা, পেদা টিংটিং ও চাংপাং ভ্রমণ', 'বিকেলে ঝুলন্ত ব্রিজে সূর্যাস্ত উপভোগ'] },
      { day: 'দিন ০২', title: 'রাজবন বিহার, কাপ্তাই কায়াকিং ও প্রত্যাবর্তন', activities: ['সকালে রাজবন বিহার ও আদিবাসী মার্কেট ঘুরে দেখা', 'রাতে ঢাকার উদ্দেশ্যে রওনা'] }
    ],
    highlights: ['রাঙ্গামাটির আইকনিক ঝুলন্ত ব্রিজ', 'কাপ্তাই লেকে সারাদিন বোট ক্রুজ', 'শুভলং ঝর্ণা ও পেদা টিংটিং দ্বীপ', 'পলওয়েল পার্ক ও কাপ্তাই কায়াকিং'],
    reviews: [
      { id: 'rev-7', userName: 'নুসরাত জাহান', rating: 5, date: '০৮ নভেম্বর ২০২৬', comment: 'কাপ্তাই লেকের নৌ-ভ্রমণ ও খাবার ব্যবস্থাপনা দুর্দান্ত ছিল।' }
    ]
  },
  {
    id: 'bholaganj-sada-pathor',
    title: 'ভোলাগঞ্জ সাদা পাথর, উৎমাছড়া ও তুরুংছড়া স্বচ্ছ জল ভ্রমণ',
    englishTitle: 'Bholaganj Sada Pathor & Utmachora Crystal River Tour',
    destination: 'ভোলাগঞ্জ (Bholaganj)',
    englishDestination: 'Bholaganj',
    duration: '২ রাত / ২ দিন',
    departureDate: '০৭ ডিসেম্বর ২০২৬',
    returnDate: '০৯ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১১:০০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (মহাখালী / সায়দাবাদ টার্মিনাল)',
    toLocation: 'ভোলাগঞ্জ জিরো পয়েন্ট ও সাদা পাথর',
    image: bholaganjImg,
    badge: 'সাদা পাথর',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.91,
    reviewsCount: 36,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা ঐতিহ্যবাহী খাবার ও স্ন্যাকস',
      breakfast: 'পরোটা, ডিম ভুনা, ডাল-ভাজি ও গরম চা।',
      lunch: 'সাদা ভাত, হাওরের রুই/বোয়াল মাছ, মুরগির রোস্ট, সাতকড়া ডাল ও সালাদ।',
      dinner: 'চিকেন বিরিয়ানি অথবা গ্রিল চিকেন ও নান রুটি।',
      snacks: 'নৌকা ভ্রমণে তাজা ডাব ও হালকা নাস্তা।'
    },
    hotelDetails: {
      name: 'পাহাড়িকা ভিউ রিসোর্ট অ্যান্ড গেস্ট হাউস',
      category: 'প্রিমিয়াম স্ট্যান্ডার্ড হোটেল',
      roomType: 'কমফোর্ট এসি টুইন/কাপল রুম',
      location: 'কোম্পানীগঞ্জ – বিমানবন্দর রোড, ভোলাগঞ্জ',
      facilities: ['রিজার্ভ ইঞ্জিন নৌকা সুবিধা', '২৪ ঘণ্টা ওয়াইফাই', 'পরিচ্ছন্ন ডাইনিং', 'নিরাপদ লাগেজ স্টোরেজ']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'জুয়েল আহমেদ',
      phone: '০১৭১৪-৮৮৯৯০০',
      experience: '৬ বছরের অভিজ্ঞতা',
      rating: 4.9,
      bio: 'ভোলাগঞ্জ সাদা পাথর, ধলাই নদী ও মেঘালয় সীমান্ত অঞ্চলের অভিজ্ঞ ট্যুর কো-অর্ডিনেটর।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'ভোলাগঞ্জ জিরো পয়েন্ট ও সাদা পাথর জলে বিলাস', activities: ['সকালে পৌঁছে ধলাই নদী দিয়ে নৌকায় সাদা পাথর গমন', 'স্ফটিক স্বচ্ছ পাহাড়ি জলে গোসল ও ছবি তোলা', 'বিকেলে ভোলাগঞ্জ রোপওয়ে এলাকা দর্শন'] },
      { day: 'দিন ০২', title: 'উৎমাছড়া ও তুরুংছড়া সাইটসিয়িং', activities: ['সকালে উৎমাছড়া পাথরের নদী ভ্রমণ', 'রাতে ঢাকার উদ্দেশ্যে বাসে যাত্রা'] }
    ],
    highlights: ['ধলাই নদীর স্বচ্ছ নীল জল', 'হাজারো শুভ্র সাদা পাথরের সমারোহ', 'নৌকা ভ্রমণ ও মেঘালয় পাহাড় ভিউ', 'উৎমাছড়া ও তুরুংছড়া ভ্রমণ'],
    reviews: [
      { id: 'rev-8', userName: 'ইমরান হোসেন', rating: 5, date: '১০ নভেম্বর ২০২৬', comment: 'ভোলাগঞ্জের স্বচ্ছ জল আর সাদা পাথর চোখে না দেখলে বিশ্বাস করা যায় না!' }
    ]
  },
  {
    id: 'sitakunda-chandranath-trail',
    title: 'সীতাকুন্ড চন্দ্রনাথ পাহাড়, খৈয়াছড়া ঝর্ণা ও গুলিয়াখালী বিচ',
    englishTitle: 'Sitakunda Chandranath Hill, Khoiyachora & Guliakhali Beach',
    destination: 'সীতাকুন্ড (Sitakunda)',
    englishDestination: 'Sitakunda',
    duration: '১ রাত / ২ দিন',
    departureDate: '১১ ডিসেম্বর ২০২৬',
    returnDate: '১৩ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১১:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (সায়দাবাদ / ফকিরাপুল টার্মিনাল)',
    toLocation: 'সীতাকুন্ড বাজার ও ইকো-পার্ক এলাকা',
    image: sitakundaImg,
    badge: 'ঝর্ণা ও অ্যাডভেঞ্চার',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.89,
    reviewsCount: 33,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা সুস্বাদু চট্টগ্রামের ঐতিহ্যবাহী খাবার',
      breakfast: 'ভুনা খিচুড়ি, ডিম অমলেট ও আদা চা।',
      lunch: 'সাদা ভাত, চিংড়ি ভুনা/মুরগির ঝাল ফ্রেজি, পাহাড়ি আলু ভর্তা ও ডাল।',
      dinner: 'মোরগ পোলাও অথবা চট্টগ্রামের স্পেশাল মেজবানি ডিনারের আয়োজন।',
      snacks: 'ট্রেইল শেষে তাজা ডাব, জুস ও হালকা নাস্তা।'
    },
    hotelDetails: {
      name: 'সীতাকুন্ড হিলসাইড ইকো রেস্ট হাউস',
      category: 'হিল ভিউ কমফোর্ট লজ',
      roomType: 'এসি স্ট্যান্ডার্ড ও ফ্রেশ হওয়ার ব্যবস্থা',
      location: 'সীতাকুন্ড কলেজ রোড, চট্টগ্রাম',
      facilities: ['ট্রেকিং গাইড ও নিরাপত্তা', 'ফ্রেশ হওয়া ও লকার সুবিধা', 'ফার্স্ট-এইড বক্স', 'স্থানীয় সিএনজি/জিপ ট্রান্সফার']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'তৌহিদুল ইসলাম',
      phone: '০১৮২২-৪৪৫৫৬৬',
      experience: '৭ বছরের ট্রেকিং অভিজ্ঞতা',
      rating: 4.9,
      bio: 'সীতাকুন্ড ও মিরসরাইয়ের ঝর্ণা, চন্দ্রনাথ পাহাড় ও উপকূলীয় ট্রেইলের দক্ষ ট্রেকিং লিডার।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'চন্দ্রনাথ পাহাড় চূড়া ও গুলিয়াখালী সমুদ্র সৈকত', activities: ['ভোরে চন্দ্রনাথ পাহাড় সামিট ও মেঘ দর্শন', 'বিকেলে সবুজ ঘাসে মোড়ানো গুলিয়াখালী বিচে সূর্যাস্ত'] },
      { day: 'দিন ০২', title: 'খৈয়াছড়া ঝর্ণা ও মহামায়া লেক', activities: ['সকালে খৈয়াছড়া ঝর্ণার ধাপগুলো দর্শন ও কায়াকিং', 'রাতে ঢাকার উদ্দেশ্যে রওনা'] }
    ],
    highlights: ['চন্দ্রনাথ পাহাড়ের চূড়া থেকে মেঘ দর্শন', '৯ ধাপের খৈয়াছড়া ঝর্ণা', 'সবুজ গালিচার গুলিয়াখালী বিচ', 'মহামায়া লেক কায়াকিং'],
    reviews: [
      { id: 'rev-9', userName: 'ফারহান সাদিক', rating: 5, date: '১২ নভেম্বর ২০২৬', comment: 'বন্ধুদের নিয়ে সীতাকুন্ড ট্যুর ছিল সেরা অভিজ্ঞতা, গাইড খুবই হেল্পফুল ছিলেন।' }
    ]
  },
  {
    id: 'bandarban-nilgiri-clouds',
    title: 'বান্দরবন নীলগিরি, নীলাচল, চিম্বুক ও শৈলপ্রপাত মেঘের ভ্রমণ',
    englishTitle: 'Bandarban Nilgiri, Nilachal, Chimbuk & Meghla Expedition',
    destination: 'বান্দরবন (Bandarban)',
    englishDestination: 'Bandarban',
    duration: '২ রাত / ৩ দিন',
    departureDate: '১৪ ডিসেম্বর ২০২৬',
    returnDate: '১৭ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১০:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (ফকিরাপুল / কলাবাগান টার্মিনাল)',
    toLocation: 'বান্দরবন শহর ও নীলগিরি হিলস',
    image: bandarbanImg,
    badge: 'মেঘ ও পাহাড়',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.94,
    reviewsCount: 45,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা পাহাড়ি ও বাঙালি সুস্বাদু খাবার',
      breakfast: 'পরোটা, ডিম ভাজি/সবজি অথবা ভুনা খিচুড়ি ও চা।',
      lunch: 'সাদা ভাত, পাহাড়ি ব্যাম্বো চিকেন, কই মাছ ভুনা, সবজি ও ভর্তা।',
      dinner: 'হিলভিউ ছাদে বারবিকিউ চিকেন, লুচি/পরোটা ও সালাদ।',
      snacks: 'নীলগিরিতে পাহাড়ি ফল ও কফি।'
    },
    hotelDetails: {
      name: 'ভেনাস রিসোর্ট অ্যান্ড হিলভিউ কটেজ',
      category: 'প্রিমিয়াম মাউন্টেন ভিউ রিসোর্ট',
      roomType: 'হিল টপ ব্যালকনি ডিলাক্স এসি রুম',
      location: 'মেঘলা – চিম্বুক রোড, বান্দরবন',
      facilities: ['রিজার্ভ চান্দের গাড়ি', 'পাহাড় ও মেঘের ভিউ ব্যালকনি', '২৪ ঘণ্টা ওয়াইফাই ও বিদ্যুৎ', 'ক্যাম্পফায়ার জোন']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'মং থোয়াই মারমা',
      phone: '০১৮১৫-৭৭৮৮৯৯',
      experience: '৯ বছরের বান্দরবন অভিজ্ঞতা',
      rating: 4.95,
      bio: 'বান্দরবনের নীলগিরি, কেওক্রাডং, বগালেক ও আলীকদম রুটের অভিজ্ঞ পাহাড়ি ট্যুর গাইড।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'মেঘলা পর্যটন কেন্দ্র ও নীলাচলে সূর্যাস্ত', activities: ['সকালে বান্দরবন পৌঁছে নাস্তা ও হোটেলে বিশ্রাম', 'দুপুরে মেঘলা ঝুলন্ত সেতু ও কেবিল কার ভ্রমণ', 'বিকেলে নীলাচল থেকে মেঘ ও সূর্যাস্ত দর্শন'] },
      { day: 'দিন ০২', title: 'চান্দের গাড়িতে চিম্বুক, শৈলপ্রপাত ও নীলগিরি', activities: ['ভোরে নীলগিরির মেঘের সমুদ্র দর্শন', 'ফেরার পথে চিম্বুক পাহাড় ও শৈলপ্রপাত ঝর্ণা', 'রাতে পাহাড়ি বারবিকিউ ডিনার ও ঢাকার পথে যাত্রা'] }
    ],
    highlights: ['মেঘের রাজ্য নীলগিরি ও নীলাচল', '৪x৪ চান্দের গাড়িতে চিম্বুক রাইড', 'শৈলপ্রপাত ও স্বর্ণমন্দির দর্শন', 'মেঘলা পর্যটন ও লেক ভ্রমণ'],
    reviews: [
      { id: 'rev-10', userName: 'সাদিয়া আফরিন', rating: 5, date: '১৪ নভেম্বর ২০২৬', comment: 'নীলগিরি আর নীলাচলের মেঘের দৃশ্য সারাজীবন মনে থাকবে!' }
    ]
  },
  {
    id: 'tanguar-haor-houseboat',
    title: 'টাঙ্গুয়ার হাওর লাক্সারি হাউসবোট, নীলাদ্রি লেক ও বারিক্কা টিলা ট্যুর',
    englishTitle: 'Tanguar Haor Luxury Houseboat & Niladri Lake Tour',
    destination: 'টাঙ্গুয়ার হাওর, সুনামগঞ্জ (Tanguar Haor)',
    englishDestination: 'Tanguar Haor, Sunamganj',
    duration: '২ রাত / ২ দিন',
    departureDate: '১৮ ডিসেম্বর ২০২৬',
    returnDate: '২০ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১০:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (মহাখালী / সায়দাবাদ টার্মিনাল)',
    toLocation: 'তাহিরপুর ঘাট ও টাঙ্গুয়ার হাওর',
    image: tanguarHaorImg,
    badge: 'হাউসবোট ক্রুজ',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.95,
    reviewsCount: 39,
    mealPlan: {
      frequency: 'হাউসবোটে প্রতিদিন ৩ বেলা হাওরের তাজা মাছ ও দেশীয় খাবার',
      breakfast: 'ভুনা খিচুড়ি, হাঁসের ডিম ভুনা, বেগুন ভাজি ও গরম চা।',
      lunch: 'সুগন্ধি ভাত, হাওরের তাজা বোয়াল/আইড় মাছ ভুনা, দেশি মুরগি, ডাল ও ভর্তা।',
      dinner: 'হাউসবোটের ছাদে বারবিকিউ, পরোটা, সালাদ ও স্যুপ।',
      snacks: 'বিকেলে মুড়ি মাখা, তাজা ফল ও চা-বিস্কুট।'
    },
    hotelDetails: {
      name: 'জলপদ্ম ও মেঘদূত প্রিমিয়াম হাউসবোট',
      category: 'এসি/নন-এসি লাক্সারি হাউসবোট কেবিন',
      roomType: 'হাওর ভিউ প্রাইভেট কেবিন ও ওপেন ডেক লাউঞ্জ',
      location: 'তাহিরপুর ঘাট থেকে ওয়াচ টাওয়ার ও নীলাদ্রি লেক',
      facilities: ['প্রাইভেট লকযোগ্য কেবিন', 'সুসজ্জিত ওপেন ছাদ ও ডাইনিং', 'লাইফ জ্যাকেট ও নিরাপত্তা গার্ড', 'সোলার/জেনারেটর চার্জিং সুবিধা']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'সোহেল আহমেদ',
      phone: '০১৭১৩-৪৪৫৫৮৮',
      experience: '৭ বছরের হাওর অভিজ্ঞতা',
      rating: 4.95,
      bio: 'সুনামগঞ্জের টাঙ্গুয়ার হাওর, নীলাদ্রি লেক ও টেকেরঘাট সীমান্ত অঞ্চলের অভিজ্ঞ হাউসবোট কো-অর্ডিনেটর।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'তাহিরপুর থেকে হাউসবোটে টাঙ্গুয়ার হাওর ও ওয়াচ টাওয়ার', activities: ['সকালে তাহিরপুর পৌঁছে হাউসবোটে চেক-ইন ও নাস্তা', 'টাঙ্গুয়ার হাওরের ওয়াচ টাওয়ার ও করচ বনে জলবিলাস', 'বিকেলে নীলাদ্রি লেকে (শহীদ সিরাজ লেক) সূর্যাস্ত উপভোগ'] },
      { day: 'দিন ০২', title: 'বারিক্কা টিলা, জাদুকাটা নদী ও শিমুল বাগান', activities: ['সকালে মোটরসাইকেল/বাইকে শিমুল বাগান, বারিক্কা টিলা ও জাদুকাটা নদী দর্শন', 'সন্ধ্যায় সুনামগঞ্জ থেকে ঢাকার উদ্দেশ্যে বাসে যাত্রা'] }
    ],
    highlights: ['প্রিমিয়াম হাউসবোট রাত্রিযাপন', 'নীলাদ্রি লেকের নীল জল', 'ওয়াচ টাওয়ার ও করচ বন', 'বারিক্কা টিলা ও জাদুকাটা নদী'],
    reviews: [
      { id: 'rev-11', userName: 'নাহিদ ইসলাম', rating: 5, date: '১৫ নভেম্বর ২০২৬', comment: 'হাউসবোটের পরিবেশ আর হাওরের তাজা মাছের খাবার এককথায় অসাধারণ ছিল।' }
    ]
  },
  {
    id: 'panchagarh-tetulia-kanchenjunga',
    title: 'পঞ্চগড়, তেঁতুলিয়া চা-বাগান ও কাঞ্চনজঙ্ঘা সূর্যোদয় ট্যুর',
    englishTitle: 'Panchagarh, Tetulia Tea Gardens & Kanchenjunga View Tour',
    destination: 'পঞ্চগড় (Panchagarh)',
    englishDestination: 'Panchagarh',
    duration: '২ রাত / ২ দিন',
    departureDate: '২১ ডিসেম্বর ২০২৬',
    returnDate: '২৩ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ৯:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (কল্যাণপুর / গাবতলী টার্মিনাল)',
    toLocation: 'পঞ্চগড় শহর, বাংলাবান্ধা ও তেঁতুলিয়া',
    image: panchagarhImg,
    badge: 'কাঞ্চনজঙ্ঘা ভিউ',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.92,
    reviewsCount: 28,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা উত্তরাঞ্চলের ঐতিহ্যবাহী সুস্বাদু খাবার',
      breakfast: 'গরম পরোটা, ডিম ভুনা, সবজি ও তেঁতুলিয়ার খাঁটি চা।',
      lunch: 'সাদা ভাত, দেশি মুরগির কষা, করতোয়া নদীর মাছ ভুনা, ডাল ও আলু ভর্তা।',
      dinner: 'ডাকবাংলো চত্বরে বারবিকিউ চিকেন/রুটি অথবা চিকেন বিরিয়ানি।',
      snacks: 'বিকেলে স্থানীয় পেঁয়াজু-ছোলা ও অর্গানিক গ্রিন টি।'
    },
    hotelDetails: {
      name: 'তেঁতুলিয়া হিল ভিউ রিসোর্ট অ্যান্ড গেস্ট হাউস',
      category: 'প্রিমিয়াম স্ট্যান্ডার্ড রিসোর্ট',
      roomType: 'মাউন্টেন ভিউ এসি/নন-এসি ডিলাক্স রুম',
      location: 'তেঁতুলিয়া ডাকবাংলো ও মহানন্দা নদীর পাড়, পঞ্চগড়',
      facilities: ['মহানন্দা নদীর পাড় ভিউ', 'রিজার্ভ জিপ/মাইক্রো সাইটসিয়িং', '২৪ ঘণ্টা ওয়াইফাই ও গরম পানি', 'অভিজ্ঞ স্থানীয় গাইড']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'মাহবুব আলম',
      phone: '০১৭১৫-২২৩৩৪৪',
      experience: '৬ বছরের উত্তরবঙ্গ ট্যুর অভিজ্ঞতা',
      rating: 4.9,
      bio: 'পঞ্চগড়, তেঁতুলিয়া ও বাংলাবান্ধা সীমান্ত পর্যটন অঞ্চলের নির্ভরযোগ্য ট্যুর লিডার।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'তেঁতুলিয়া ডাকবাংলো, চা-বাগান ও কাঞ্চনজঙ্ঘা দর্শন', activities: ['ভোরে পৌঁছে ডাকবাংলো থেকে কাঞ্চনজঙ্ঘার সোনালী চূড়া দর্শন', 'তেঁতুলিয়ার সমতল চা-বাগান ও বাংলাবান্ধা জিরো পয়েন্ট ভ্রমণ', 'মহানন্দা নদীর তীরে সূর্যাস্ত'] },
      { day: 'দিন ০২', title: 'রকস মিউজিয়াম, ভিতরগড় দুর্গ ও ফেরার যাত্রা', activities: ['পঞ্চগড় রকস মিউজিয়াম ও কাজী অ্যান্ড কাজী টি এস্টেট ভ্রমণ', 'রাতে ঢাকার উদ্দেশ্যে যাত্রা'] }
    ],
    highlights: ['শুভ্র কাঞ্চনজঙ্ঘা প্যানোরামা ভিউ', 'সমতল ভূমির সবুজ চা-বাগান', 'বাংলাবান্ধা জিরো পয়েন্ট', 'মহানন্দা নদী ও ডাকবাংলো'],
    reviews: [
      { id: 'rev-12', userName: 'রাশেদুল করিম', rating: 5, date: '১৬ নভেম্বর ২০২৬', comment: 'সকালে পরিষ্কার আকাশে কাঞ্চনজঙ্ঘা দেখতে পেয়ে পুরো ট্রিপ সার্থক হয়েছে।' }
    ]
  },
  {
    id: 'dinajpur-kantajew-swapnapuri',
    title: 'দিনাজপুর কান্তজির মন্দির, রামসাগর, স্বপ্নপুরী ও লিচু বাগান ট্যুর',
    englishTitle: 'Dinajpur Kantajew Temple, Ramsagar & Swapnapuri Heritage Tour',
    destination: 'দিনাজপুর (Dinajpur)',
    englishDestination: 'Dinajpur',
    duration: '২ রাত / ২ দিন',
    departureDate: '২৫ ডিসেম্বর ২০২৬',
    returnDate: '২৭ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১০:০০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (গাবতলী / কল্যাণপুর টার্মিনাল)',
    toLocation: 'দিনাজপুর শহর, কান্তনগর ও নবাবগঞ্জ',
    image: dinajpurImg,
    badge: 'ঐতিহ্য ও ইতিহাস',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.89,
    reviewsCount: 24,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা দিনাজপুরের বিখ্যাত কাটারিভোগ চালের খাবার',
      breakfast: 'পরোটা, ডিম ভুনা, সবজি ও দিনাজপুরের স্পেশাল মিষ্টি/দই।',
      lunch: 'সুগন্ধি কাটারিভোগ চালের ভাত, হাঁসের মাংস/দেশি মুরগি ভুনা, রুই মাছ ও শাকসবজি।',
      dinner: 'কাটারিভোগ চালের স্পেশাল বিরিয়ানি, রোস্ট ও বোরহানি।',
      snacks: 'বিকেলে স্থানীয় পাপড়-ভাজা ও দুধ চা।'
    },
    hotelDetails: {
      name: 'পর্যটন মোটেল ও গ্র্যান্ড দিনাজপুর হোটেল',
      category: 'প্রিমিয়াম স্ট্যান্ডার্ড হোটেল',
      roomType: 'এসি ডিলাক্স টুইন ও কাপল রুম',
      location: 'স্টেশন রোড ও রামসাগর দিঘি রোড, দিনাজপুর',
      facilities: ['রিজার্ভ ট্রান্সপোর্ট', '২৪ ঘণ্টা ওয়াইফাই ও এসি রুম', 'নিরাপদ পার্কিং', 'হিস্ট্রি গাইড সার্ভিস']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'তানজিলুর রহমান',
      phone: '০১৭১৮-৯৯০০১১',
      experience: '৫ বছরের হেরিটেজ ট্যুর অভিজ্ঞতা',
      rating: 4.88,
      bio: 'উত্তরবঙ্গের ঐতিহাসিক স্থাপত্য, কান্তজির মন্দির ও দিনাজপুর রাজবাড়ীর ইতিহাস অভিজ্ঞ গাইড।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'কান্তজির মন্দির, নয়াবাদ মসজিদ ও রামসাগর জাতীয় উদ্যান', activities: ['সকালে পৌঁছে টেরাকোটা শিল্পসমৃদ্ধ কান্তজির মন্দির পরিদর্শন', 'দুপুরে রামসাগর দিঘি ও পাড়ে প্রকৃতির সান্নিধ্যে সময় কাটানো'] },
      { day: 'দিন ০২', title: 'দিনাজপুর রাজবাড়ী ও স্বপ্নপুরী পার্ক ভ্রমণ', activities: ['সকালে স্বপ্নপুরী পিকনিক স্পট ও লেক ভ্রমণ', 'রাতে ঢাকার উদ্দেশ্যে বাসে রওনা'] }
    ],
    highlights: ['টেরাকোটার বিখ্যাত কান্তজির মন্দির', 'ঐতিহাসিক রামসাগর দিঘি', 'স্বপ্নপুরী ও নয়াবাদ মসজিদ', 'কাটারিভোগ চালের রাজকীয় খাবার'],
    reviews: [
      { id: 'rev-13', userName: 'ফারজানা ইয়াসমিন', rating: 5, date: '১৮ নভেম্বর ২০২৬', comment: 'কান্তজির মন্দিরের কারুকাজ আর দিনাজপুরের খাবার অসাধারণ লেগেছে।' }
    ]
  },
  {
    id: 'chattogram-patenga-beach',
    title: 'চট্টগ্রাম পতেঙ্গা সমুদ্র সৈকত, ফয়েজ লেক ও ভাটিয়ারী হিলস ট্যুর',
    englishTitle: 'Chattogram Patenga Sea Beach, Foy’s Lake & Bhatiyari Tour',
    destination: 'চট্টগ্রাম সমুদ্র সৈকত (Chattogram Sea Beach)',
    englishDestination: 'Chattogram Sea Beach',
    duration: '১ রাত / ২ দিন',
    departureDate: '২৮ ডিসেম্বর ২০২৬',
    returnDate: '৩০ ডিসেম্বর ২০২৬',
    departureTime: 'রাত ১১:১৫ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (সায়দাবাদ / ফকিরাপুল টার্মিনাল)',
    toLocation: 'চট্টগ্রাম শহর, পতেঙ্গা বিচ ও ভাটিয়ারী',
    image: chattogramBeachImg,
    badge: 'সিটি ও বিচ ট্রিপ',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.9,
    reviewsCount: 30,
    mealPlan: {
      frequency: 'প্রতিদিন ৩ বেলা চট্টগ্রামের ঐতিহ্যবাহী মেজবানি ও সামুদ্রিক খাবার',
      breakfast: 'পরোটা, নেহারি/ডিম ভুনা ও স্পেশাল চা।',
      lunch: 'চট্টগ্রামের আসল মেজবানি গরুর মাংস, কালাভুনা, সাদা ভাত ও চনার ডাল।',
      dinner: 'পতেঙ্গা বিচের তাজা সামুদ্রিক মাছ/চিংড়ি ফ্রাই, নান ও গ্রিল চিকেন।',
      snacks: 'বিকেলে বিচে পেঁয়াজু, কাঁকড়া/ফিশ ফ্রাই ও ডাব।'
    },
    hotelDetails: {
      name: 'পেনিনসুলা ও অ্যাম্বিয়েন্স হোটেল চট্টগ্রাম',
      category: 'প্রিমিয়াম সিটি হোটেল',
      roomType: 'এসি ডিলাক্স ডাবল ও কাপল রুম',
      location: 'জিইসি মোড় / পতেঙ্গা লিংক রোড, চট্টগ্রাম',
      facilities: ['শহরের কেন্দ্রে অবস্থান', '২৪ ঘণ্টা ওয়াইফাই ও রুম সার্ভিস', 'এসি ট্রান্সপোর্ট', 'অভিজ্ঞ সিটি গাইড']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'সাখাওয়াত হোসেন চৌধুরী',
      phone: '০১৮১১-৭৭৬৬৫৫',
      experience: '৭ বছরের চট্টগ্রাম ট্যুর অভিজ্ঞতা',
      rating: 4.9,
      bio: 'চট্টগ্রামের পতেঙ্গা সৈকত, নেভাল বিচ, ভাটিয়ারী ও মেজবানি সংস্কৃতির দক্ষ ট্যুর গাইড।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'ফয়েজ লেক, ওয়ার সিমেট্রি ও পতেঙ্গা সমুদ্র সৈকত', activities: ['সকালে চট্টগ্রাম পৌঁছে নাস্তা ও ফয়েজ লেক ভ্রমণ', 'বিকেলে পতেঙ্গা সমুদ্র সৈকত ও নেভাল অ্যাকাডেমি রোডে সূর্যাস্ত'] },
      { day: 'দিন ০২', title: 'ভাটিয়ারী সানসেট পয়েন্ট ও পারকি বিচ', activities: ['সকালে ভাটিয়ারী লেক ও পাহাড়ি রোড ভ্রমণ', 'রাতে ঢাকার উদ্দেশ্যে যাত্রা'] }
    ],
    highlights: ['পতেঙ্গা সমুদ্র সৈকতের সূর্যাস্ত', 'ফয়েজ লেক ও পাহাড়ি সৌন্দর্য', 'ভাটিয়ারী লেক ভিউ পয়েন্ট', 'অরিজিনাল চট্টগ্রামের মেজবানি ভোজ'],
    reviews: [
      { id: 'rev-14', userName: 'আরিফুজ্জামান', rating: 5, date: '১৯ নভেম্বর ২০২৬', comment: 'খুব কম সময়ে চট্টগ্রাম ও পতেঙ্গা সৈকত দারুণভাবে ঘুরে দেখা গেল।' }
    ]
  },
  {
    id: 'mawa-ghat-padma-bridge',
    title: 'মাওয়া ঘাট পদ্মা সেতু, পদ্মা রিসোর্ট ও তাজা ইলিশ ভোজ ডে-ট্যুর',
    englishTitle: 'Mawa Ghat Padma Bridge & River Cruise Day Tour',
    destination: 'মাওয়া ঘাট (Mawa Ghat)',
    englishDestination: 'Mawa Ghat',
    duration: '১ দিন (ডে-ট্রিপ)',
    departureDate: 'প্রতি শুক্রবার ও শনিবার',
    returnDate: 'ঐ দিন রাত ৯:০০ মি.',
    departureTime: 'সকাল ০৭:৩০ মি.',
    busNumber: 'ঢাকা-মেট্রো- - ',
    fromLocation: 'ঢাকা (গুলিস্তান / যাত্রাবাড়ী / মিরপুর)',
    toLocation: 'মাওয়া ফেরিঘাট, পদ্মা সেতু ও শিমুলিয়া',
    image: mawaGhatImg,
    badge: 'ডে-আউট স্পেশাল',
    basePriceSingle: 1699,
    basePriceFriends: 1699,
    basePriceCouple: 3399,
    basePriceFamily: 1699,
    rating: 4.91,
    reviewsCount: 35,
    mealPlan: {
      frequency: 'সকালের নাস্তা, দুপুরের রাজকীয় ইলিশ ভোজ ও বিকেলের স্ন্যাকস',
      breakfast: 'হাইওয়ে রেস্টুরেন্টে গরম পরোটা, ডিম ওমলেট, ভাজি ও চা।',
      lunch: 'মাওয়া ঘাটের আসল গরম ভাত, পদ্মার তাজা ভাজা ইলিশ, ইলিশের ডিম, বেগুন ভাজি, শুকনো মরিচ ও কাঁচা পেঁয়াজ ভর্তা।',
      dinner: 'ঢাকায় ফেরার পথে হালকা রিফ্রেশমেন্ট ও কফি।',
      snacks: 'পদ্মা পাড়ে বিকেলে মুড়ি, চপ ও মালাই চা।'
    },
    hotelDetails: {
      name: 'পদ্মা রিসোর্ট ও মেঘনা-পদ্মা ভিউ লাউঞ্জ (ডে-ইউজ)',
      category: 'রিভার ফ্রন্ট ডে-আউট রিসোর্ট',
      roomType: 'গ্রুপ রেস্ট ও ফ্রেশ হওয়ার জন্য কটেজ লাউঞ্জ',
      location: 'মাওয়া ঘাট ও লৌহজং নদী তীর, মুন্সিগঞ্জ',
      facilities: ['রিজার্ভ এসি বাস ও স্পিডবোট/নৌকা', 'নদী তীরে বিশ্রাম কটেজ', 'তাজা ইলিশ মধ্যাহ্নভোজ', 'সার্বক্ষণিক ট্যুর কো-অর্ডিনেটর']
    },
    seats: generateDefaultSeats([]),
    guide: {
      name: 'রাহাত খান',
      phone: '০১৬১১-৩৩২২১১',
      experience: '৫ বছরের ডে-ট্যুর অভিজ্ঞতা',
      rating: 4.9,
      bio: 'ঢাকার কাছাকাছি পদ্মা সেতু ও মাওয়া ঘাট রিল্যাক্স ডে-ট্রিপের অভিজ্ঞ সমন্বয়কারী।'
    },
    itinerary: [
      { day: 'দিন ০১', title: 'পদ্মা সেতু ভ্রমণ, নৌকা ক্রুজ ও ইলিশ ভোজ', activities: ['সকালে এসি কোচে মাওয়া এক্সপ্রেসওয়ে ধরে পদ্মা সেতু দর্শন', 'দুপুরে মাওয়া ঘাটে পদ্মার তাজা ইলিশ দিয়ে ভোজ ও পদ্মা পাড়ে নৌকা ভ্রমণ', 'বিকেলে সূর্যাস্ত দেখে রাতে নিরাপদে ঢাকায় প্রত্যাবর্তন'] }
    ],
    highlights: ['পদ্মা বহুমুখী সেতু ভ্রমণ', 'মাওয়া ঘাটের আসল তাজা ইলিশ ভোজ', 'পদ্মা নদীতে বোট রাইড ও সূর্যাস্ত', 'পরিবার ও বন্ধুদের নিয়ে ১ দিনের রিল্যাক্স ট্রিপ'],
    reviews: [
      { id: 'rev-15', userName: 'সাবরিনা আক্তার', rating: 5, date: '২০ নভেম্বর ২০২৬', comment: '১ দিনের মধ্যে পরিবার নিয়ে পদ্মা সেতু আর মাওয়ার ইলিশ খেয়ে দারুণ সময় কাটলো।' }
    ]
  }
];

export const INITIAL_T_HISAB = {
  stats: {
    totalClient: 0,
    totalStuff: 0,
    totalSales: 0.0,
    totalDeposit: 0.0,
    totalCost: 0.0,
    totalBalance: 0.0,
    todaySales: 0.0,
    todayDeposit: 0.0,
    todayCost: 0.0,
    monthlySales: 0.0,
    monthlyDeposit: 0.0,
    monthlyCost: 0.0,
  },
  monthlySalesChart: [
    { month: 'Jun 2026', sales: 0 },
    { month: 'Jul 2026', sales: 0 },
    { month: 'Aug 2026', sales: 0 },
    { month: 'Sep 2026', sales: 0 },
    { month: 'Oct 2026', sales: 0 },
    { month: 'Nov 2026', sales: 0 },
  ],
  doughnutDistribution: {
    sales: 0,
    deposit: 0,
    expense: 0,
    balance: 0,
  },
  clients: [] as ClientRecord[],
  vendors: [] as VendorRecord[],
};

export const INITIAL_FOUNDERS: FounderMember[] = [
  {
    id: 'FND-01',
    name: 'তাহসিনা আক্তার শিরিন',
    designation: 'প্রতিষ্ঠাতা ও চেয়ারম্যান (Founder & Chairman)',
    phone: '০১৯৬১-৪৬২৪০৮',
    photo: '/assets/aistudio/Smiling_Woman_in_Lavender_Hijab_7f9836f2.png',
  },
  {
    id: 'FND-02',
    name: 'নাছির আহমেদ নাঈম',
    designation: 'সহ-প্রতিষ্ঠাতা ও ব্যবস্থাপনা পরিচালক (Co-Founder & MD)',
    phone: '০১৪০৫-৫১০৫১১',
    photo: '/assets/aistudio/Friendly_Bearded_Man_in_Burgundy_Shirt_8650e691.png',
  },
  {
    id: 'FND-03',
    name: 'উদয় মাহামুদ',
    designation: 'প্রতিষ্ঠাতা পরিচালক, অপারেশন (Director of Operations)',
    phone: '০১৬১৯-৪৭৫৭৪৪',
    photo: '/assets/aistudio/Deep_Navy_Collared_Portrait_e87b0db4.png',
  },
];

