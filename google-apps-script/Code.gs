/**
 * Toto Company Tour & Travels (TCTT) - Google Apps Script Backend (Code.gs)
 * Deploy as Web App: Execute as "Me", Who has access: "Anyone"
 */

var SPREADSHEET_PROP_KEY = 'TCTT_SPREADSHEET_ID';
var SHEET_PACKAGES = 'Packages';
var SHEET_BOOKINGS = 'Bookings';
var SHEET_HOST_MEMBERS = 'HostMembers';
var SHEET_SETTINGS = 'Settings';

function doGet() {
  ensureInitialized_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Toto Company Tour & Travels (TCTT)')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getAppSpreadsheet_() {
  var active = null;
  try {
    active = SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    active = null;
  }
  if (active) return active;

  var props = PropertiesService.getScriptProperties();
  var savedId = props.getProperty(SPREADSHEET_PROP_KEY);
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {
      // Recreate if missing
    }
  }
  var ss = SpreadsheetApp.create('Toto Company Tour & Travels (TCTT) Database');
  props.setProperty(SPREADSHEET_PROP_KEY, ss.getId());
  return ss;
}

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  } else if (sheet.getLastRow() === 0 && headers && headers.length) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function defaultPackages_() {
  return [
    {
      id: 'coxs-bazar-deluxe',
      title: 'কক্সবাজার সমুদ্র বিলাস ও ইনানী লাক্সারি ট্যুর',
      destination: 'কক্সবাজার (Cox\'s Bazar)',
      duration: '৩ রাত / ৪ দিন',
      departureDate: '১৫ নভেম্বর ২০২৬',
      badge: 'সেরা অফার',
      priceSingle: 3199,
      priceFriends: 3199,
      priceCouple: 8400,
      priceFamily: 3199,
      bookedSeats: 'A1,A2',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sajek-valley-clouds',
      title: 'সাজেক ভ্যালি মেঘের রাজ্য ও কংলাক পাহাড় সাফারি',
      destination: 'সাজেক ভ্যালি, রাঙ্গামাটি',
      duration: '২ রাত / ৩ দিন',
      departureDate: '২০ নভেম্বর ২০২৬',
      badge: 'জনপ্রিয় ট্রিপ',
      priceSingle: 600,
      priceFriends: 600,
      priceCouple: 1200,
      priceFamily: 2400,
      bookedSeats: 'B1,B2',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sundarbans-cruise-wild',
      title: 'সুন্দরবন ম্যানগ্রোভ ফরেস্ট ওয়াইল্ডলাইফ ক্রুজ',
      destination: 'সুন্দরবন (Sundarbans)',
      duration: '৩ রাত / ৩ দিন',
      departureDate: '২৪ নভেম্বর ২০২৬',
      badge: 'ওয়াইল্ডলাইফ ক্রুজ',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sylhet-ratargul-jaflong',
      title: 'সিলেট জাফলং, রাতারগুল সোয়াম্প ও সাদা পাথর অভিযান',
      destination: 'সিলেট (Sylhet)',
      duration: '২ রাত / ৩ দিন',
      departureDate: '২৭ নভেম্বর ২০২৬',
      badge: 'ঝর্ণা ও নদী',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sreemangal-tea-paradise',
      title: 'শ্রীমঙ্গল সবুজ চা-বাগান, লাউয়াছড়া ও মাধবপুর লেক ট্যুর',
      destination: 'শ্রীমঙ্গল (Sreemangal)',
      duration: '২ রাত / ২ দিন',
      departureDate: '০১ ডিসেম্বর ২০২৬',
      badge: 'গ্রিন নেচার',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'rangamati-kaptai-lake',
      title: 'রাঙ্গামাটি কাপ্তাই লেক, ঝুলন্ত ব্রিজ ও শুভলং ঝর্ণা ভ্রমণ',
      destination: 'রাঙ্গামাটি (Rangamati)',
      duration: '২ রাত / ২ দিন',
      departureDate: '০৪ ডিসেম্বর ২০২৬',
      badge: 'লেক ভ্রমণ',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'bholaganj-sada-pathor',
      title: 'ভোলাগঞ্জ সাদা পাথর, উৎমাছড়া ও তুরুংছড়া স্বচ্ছ জল ভ্রমণ',
      destination: 'ভোলাগঞ্জ (Bholaganj)',
      duration: '২ রাত / ২ দিন',
      departureDate: '০৮ ডিসেম্বর ২০২৬',
      badge: 'স্পেশাল ট্রিপ',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sitakunda-chandranath-trail',
      title: 'সীতাকুন্ড চন্দ্রনাথ পাহাড়, খৈয়াছড়া ঝর্ণা ও গুলিয়াখালী বিচ',
      destination: 'সীতাকুন্ড (Sitakunda)',
      duration: '১ রাত / ২ দিন',
      departureDate: '১২ ডিসেম্বর ২০২৬',
      badge: 'অ্যাডভেঞ্চার',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'bandarban-nilgiri-clouds',
      title: 'বান্দরবন নীলগিরি, নীলাচল, চিম্বুক ও শৈলপ্রপাত মেঘের ভ্রমণ',
      destination: 'বান্দরবন (Bandarban)',
      duration: '২ রাত / ৩ দিন',
      departureDate: '১৫ ডিসেম্বর ২০২৬',
      badge: 'হিল স্টেশন',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'tanguar-haor-houseboat',
      title: 'টাঙ্গুয়ার হাওর লাক্সারি হাউসবোট, নীলাদ্রি লেক ও বারিক্কা টিলা ট্যুর',
      destination: 'টাঙ্গুয়ার হাওর (Tanguar Haor)',
      duration: '২ রাত / ২ দিন',
      departureDate: '১৮ ডিসেম্বর ২০২৬',
      badge: 'হাউসবোট',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'panchagarh-tetulia-kanchenjunga',
      title: 'পঞ্চগড়, তেঁতুলিয়া চা-বাগান ও কাঞ্চনজঙ্ঘা সূর্যোদয় ট্যুর',
      destination: 'পঞ্চগড় (Panchagarh)',
      duration: '২ রাত / ২ দিন',
      departureDate: '২১ ডিসেম্বর ২০২৬',
      badge: 'কাঞ্চনজঙ্ঘা',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'dinajpur-kantajew-swapnapuri',
      title: 'দিনাজপুর কান্তজির মন্দির, রামসাগর, স্বপ্নপুরী ও লিচু বাগান ট্যুর',
      destination: 'দিনাজপুর (Dinajpur)',
      duration: '২ রাত / ২ দিন',
      departureDate: '২৪ ডিসেম্বর ২০২৬',
      badge: 'ঐতিহ্য ট্যুর',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'chattogram-patenga-beach',
      title: 'চট্টগ্রাম পতেঙ্গা সমুদ্র সৈকত, ফয়েজ লেক ও ভাটিয়ারী হিলস ট্যুর',
      destination: 'চট্টগ্রাম সমুদ্র সৈকত',
      duration: '১ রাত / ২ দিন',
      departureDate: '২৭ ডিসেম্বর ২০২৬',
      badge: 'বিচ ও হিলস',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'mawa-ghat-padma-bridge',
      title: 'মাওয়া ঘাট পদ্মা সেতু, পদ্মা রিসোর্ট ও তাজা ইলিশ ভোজ ডে-ট্যুর',
      destination: 'মাওয়া ঘাট (Mawa Ghat)',
      duration: '১ দিন (ডে-ট্রিপ)',
      departureDate: '৩০ ডিসেম্বর ২০২৬',
      badge: 'ডে ট্রিপ',
      priceSingle: 1699,
      priceFriends: 1699,
      priceCouple: 3399,
      priceFamily: 1699,
      bookedSeats: '',
      image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80'
    }
  ];
}

function defaultHostMembers_() {
  return [
    { id: 'DIR-101', name: 'মোঃ আরিফুল ইসলাম', gender: 'male', phone: '০১৭১০-১১২২৩৩', nid: '১৯৯২৯৮৭৬৫৪৩২১০১২', address: 'উত্তরা সেক্টর-১১, ঢাকা', recommender: 'প্রতিষ্ঠাতা প্যানেল', photo: 'preset:male', staffId: 'TCTT-HOST-101', pin: '1234' },
    { id: 'DIR-102', name: 'মোঃ নাসির উদ্দিন নাঈম', gender: 'male', phone: '০১৮২০-৩৩৪৪৫৫', nid: '১৯৯৪৫৫৬৬৭৭৮৮৯৯০১', address: 'মতিঝিল, ঢাকা-১০০০', recommender: 'মোঃ আরিফুল ইসলাম', photo: 'preset:male', staffId: 'TCTT-HOST-102', pin: '1234' },
    { id: 'DIR-103', name: 'মোঃ রাশেদুল হাসান', gender: 'male', phone: '০১৬৪০-৭৭৮৮৯৯', nid: '১৯৯৩২২৩৩৪৪৫৫৬৬০২', address: 'চন্দ্রা, গাজীপুর', recommender: 'মোঃ নাসির উদ্দিন নাঈম', photo: 'preset:male', staffId: 'TCTT-HOST-103', pin: '1234' },
    { id: 'DIR-104', name: 'মোঃ তানভীর হাসান', gender: 'male', phone: '০১৭৫২-৯৮৭৬৫৪', nid: '১৯৯৫৬৬৭৭৮৮৯৯০০০৩', address: 'মিরপুর-১০, ঢাকা', recommender: 'ফারিহা তাসনিম মিম', photo: 'preset:male', staffId: 'TCTT-HOST-104', pin: '1234' },
    { id: 'DIR-105', name: 'মোঃ সোহেল আহমেদ', gender: 'male', phone: '০১৭১৩-৪৪৫৫৮৮', nid: '১৯৯১২৩৪৫৬৭৮৯০১২৫', address: 'টঙ্গী, গাজীপুর', recommender: 'মোঃ আরিফুল ইসলাম', photo: 'preset:male', staffId: 'TCTT-HOST-105', pin: '1234' },
    { id: 'DIR-106', name: 'ফারিহা তাসনিম মিম', gender: 'female', phone: '০১৯৩০-৫৫৬৬৭৭', nid: '১৯৯৬১২৩৪৫৬৭৮৯০১১', address: 'ধানমন্ডি ২৭, ঢাকা', recommender: 'মোঃ আরিফুল ইসলাম', photo: 'preset:female', staffId: 'TCTT-HOST-106', pin: '1234' },
    { id: 'DIR-107', name: 'তাহসিনা আক্তার শিরিন', gender: 'female', phone: '০১৯৬১-৪৬২৪০৮', nid: '১৯৯৫৮৮৭৭৬৬৫৫৪৪০১', address: 'আশুলিয়া, সাভার, ঢাকা', recommender: 'প্রতিষ্ঠাতা প্যানেল', photo: 'preset:female', staffId: 'TCTT-HOST-107', pin: '1234' },
    { id: 'DIR-108', name: 'সাবরিনা আক্তার মিম', gender: 'female', phone: '০১৮৪৫-৬৬৭৭৮৮', nid: '১৯৯৭১১১২২৩৩৪৪৫০৪', address: 'সাভার, ঢাকা-১৩৪০', recommender: 'তাহসিনা আক্তার শিরিন', photo: 'preset:female', staffId: 'TCTT-HOST-108', pin: '1234' },
    { id: 'DIR-109', name: 'নুসরাত জাহান তানহা', gender: 'female', phone: '০১৭৪১-৫৫৬৬৮৮', nid: '১৯৯৮২২৩৩৪৪৫৫৬৬০৮', address: 'উত্তরা সেক্টর-৭, ঢাকা', recommender: 'ফারিহা তাসনিম মিম', photo: 'preset:female', staffId: 'TCTT-HOST-109', pin: '1234' },
    { id: 'DIR-110', name: 'সুমাইয়া আক্তার হক', gender: 'female', phone: '০১৯১২-৮৮৯৯০০', nid: '১৯৯৯৩৩৪৪৫৫৬৬৭৭০৯', address: 'বনানী, ঢাকা-১২১৩', recommender: 'তাহসিনা আক্তার শিরিন', photo: 'preset:female', staffId: 'TCTT-HOST-110', pin: '1234' },
    { id: 'DIR-111', name: 'ফারজানা ইয়াসমিন', gender: 'female', phone: '০১৮৩৩-৭৭৬৬৫৫', nid: '১৯৯৬৫৫৪৪৩৩২২১১১০', address: 'আশুলিয়া, সাভার, ঢাকা', recommender: 'সাবরিনা আক্তার মিম', photo: 'preset:female', staffId: 'TCTT-HOST-111', pin: '1234' },
    { id: 'DIR-112', name: 'সাদিয়া আফরিন', gender: 'female', phone: '০১৬২২-৩৩৪৪৬৬', nid: '১৯৯৮৭৭৬৬৫৫৪৪৩৩১১', address: 'কোনাবাড়ী, গাজীপুর', recommender: 'মোঃ রাশেদুল হাসান', photo: 'preset:female', staffId: 'TCTT-HOST-112', pin: '1234' }
  ];
}

function ensureInitialized_() {
  var ss = getAppSpreadsheet_();
  var pkgSheet = getOrCreateSheet_(ss, SHEET_PACKAGES, [
    'id', 'title', 'destination', 'duration', 'departureDate', 'badge',
    'priceSingle', 'priceFriends', 'priceCouple', 'priceFamily', 'bookedSeats', 'image'
  ]);
  if (pkgSheet.getLastRow() <= 1) {
    var pkgs = defaultPackages_();
    var pkgRows = pkgs.map(function (p) {
      return [p.id, p.title, p.destination, p.duration, p.departureDate, p.badge, p.priceSingle, p.priceFriends, p.priceCouple, p.priceFamily, p.bookedSeats, p.image];
    });
    pkgSheet.getRange(2, 1, pkgRows.length, 12).setValues(pkgRows);
  }

  getOrCreateSheet_(ss, SHEET_BOOKINGS, [
    'invoiceNo', 'packageId', 'packageTitle', 'category', 'quantity', 'seats',
    'passengerName', 'phone', 'totalAmount', 'paidAmount', 'dueAmount', 'status', 'createdAt'
  ]);

  var memSheet = getOrCreateSheet_(ss, SHEET_HOST_MEMBERS, [
    'id', 'name', 'gender', 'phone', 'nid', 'address', 'recommender', 'photo', 'staffId', 'pin'
  ]);
  if (memSheet.getLastRow() <= 1) {
    var members = defaultHostMembers_();
    var memRows = members.map(function (m) {
      return [m.id, m.name, m.gender, m.phone, m.nid, m.address, m.recommender, m.photo, m.staffId, m.pin];
    });
    memSheet.getRange(2, 1, memRows.length, 10).setValues(memRows);
  }

  var setSheet = getOrCreateSheet_(ss, SHEET_SETTINGS, ['key', 'value']);
  if (setSheet.getLastRow() <= 1) {
    setSheet.getRange(2, 1, 3, 2).setValues([
      ['adminId', 'admin'],
      ['adminPin', '1234'],
      ['breakingNews', 'Toto Company Tour & Travels (TCTT) — কক্সবাজার, সাজেক ভ্যালি, সুন্দরবন, সিলেট, টাঙ্গুয়ার হাওর, পঞ্চগড়, দিনাজপুর ও মাওয়া ঘাটে বুকিং চলছে!']
    ]);
  }
}

function readSheetObjects_(sheet) {
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  var headers = values[0];
  var list = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[String(headers[c])] = row[c];
    }
    list.push(obj);
  }
  return list;
}

function getInitialData() {
  ensureInitialized_();
  var ss = getAppSpreadsheet_();
  var packages = readSheetObjects_(ss.getSheetByName(SHEET_PACKAGES)).map(function (p) {
    return {
      id: String(p.id),
      title: String(p.title),
      destination: String(p.destination),
      duration: String(p.duration),
      departureDate: String(p.departureDate),
      badge: String(p.badge),
      priceSingle: Number(p.priceSingle || 0),
      priceFriends: Number(p.priceFriends || 0),
      priceCouple: Number(p.priceCouple || 0),
      priceFamily: Number(p.priceFamily || 0),
      bookedSeats: p.bookedSeats ? String(p.bookedSeats).split(',').map(function (s) { return s.trim(); }).filter(Boolean) : [],
      image: String(p.image || '')
    };
  });

  var hostMembers = readSheetObjects_(ss.getSheetByName(SHEET_HOST_MEMBERS)).map(function (m) {
    return {
      id: String(m.id),
      name: String(m.name),
      gender: String(m.gender || 'male'),
      phone: String(m.phone || ''),
      nid: String(m.nid || ''),
      address: String(m.address || ''),
      recommender: String(m.recommender || ''),
      photo: String(m.photo || 'preset:male'),
      staffId: String(m.staffId || '')
    };
  });

  var settingsRows = readSheetObjects_(ss.getSheetByName(SHEET_SETTINGS));
  var settings = {};
  settingsRows.forEach(function (s) {
    settings[String(s.key)] = String(s.value || '');
  });

  return {
    packages: packages,
    hostMembers: hostMembers,
    breakingNews: settings.breakingNews || '',
    spreadsheetUrl: ss.getUrl()
  };
}

function loginPortal(mode, identifier, pin) {
  ensureInitialized_();
  var ss = getAppSpreadsheet_();
  var idInput = String(identifier || '').trim();
  var pinInput = String(pin || '').trim();

  if (mode === 'admin') {
    var settingsRows = readSheetObjects_(ss.getSheetByName(SHEET_SETTINGS));
    var map = {};
    settingsRows.forEach(function (r) { map[String(r.key)] = String(r.value); });
    if ((idInput === (map.adminId || 'admin') || idInput === '') && pinInput === (map.adminPin || '1234')) {
      return { ok: true, role: 'admin', name: 'TCTT Admin', memberId: map.adminId || 'admin' };
    }
    return { ok: false, message: 'অ্যাডমিন আইডি বা পিন সঠিক নয়।' };
  }

  var members = readSheetObjects_(ss.getSheetByName(SHEET_HOST_MEMBERS));
  for (var i = 0; i < members.length; i++) {
    var m = members[i];
    if ((String(m.staffId) === idInput || String(m.id) === idInput) && String(m.pin) === pinInput) {
      return { ok: true, role: 'host', name: String(m.name), memberId: String(m.staffId || m.id) };
    }
  }
  return { ok: false, message: 'হোস্ট/মেম্বার আইডি বা পিন সঠিক নয়।' };
}

function createBooking(payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureInitialized_();
    var ss = getAppSpreadsheet_();
    var pkgSheet = ss.getSheetByName(SHEET_PACKAGES);
    var bookSheet = ss.getSheetByName(SHEET_BOOKINGS);

    var invoiceNo = 'TCTT-' + Math.floor(100000 + Math.random() * 900000);
    var seats = Array.isArray(payload.seats) ? payload.seats : [];
    var totalAmount = Number(payload.totalAmount || 0);
    var paidAmount = Number(payload.paidAmount || 0);
    var dueAmount = Math.max(0, totalAmount - paidAmount);
    var status = dueAmount === 0 ? 'Paid' : 'Partial';
    var createdAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Dhaka', 'yyyy-MM-dd HH:mm');

    bookSheet.appendRow([
      invoiceNo,
      payload.packageId,
      payload.packageTitle,
      payload.category,
      Number(payload.quantity || 1),
      seats.join(', '),
      payload.passengerName,
      payload.phone,
      totalAmount,
      paidAmount,
      dueAmount,
      status,
      createdAt
    ]);

    // Mark seats as booked on Packages sheet
    var pkgValues = pkgSheet.getDataRange().getValues();
    for (var i = 1; i < pkgValues.length; i++) {
      if (String(pkgValues[i][0]) === String(payload.packageId)) {
        var existing = pkgValues[i][10] ? String(pkgValues[i][10]).split(',').map(function (s) { return s.trim(); }).filter(Boolean) : [];
        seats.forEach(function (s) {
          if (existing.indexOf(s) === -1) existing.push(s);
        });
        pkgSheet.getRange(i + 1, 11).setValue(existing.join(','));
        break;
      }
    }

    return {
      ok: true,
      booking: {
        invoiceNo: invoiceNo,
        packageId: payload.packageId,
        packageTitle: payload.packageTitle,
        category: payload.category,
        quantity: Number(payload.quantity || 1),
        seats: seats.join(', '),
        passengerName: payload.passengerName,
        phone: payload.phone,
        totalAmount: totalAmount,
        paidAmount: paidAmount,
        dueAmount: dueAmount,
        status: status,
        createdAt: createdAt
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function searchBooking(query) {
  ensureInitialized_();
  var q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  var ss = getAppSpreadsheet_();
  var rows = readSheetObjects_(ss.getSheetByName(SHEET_BOOKINGS));
  return rows.filter(function (b) {
    return String(b.invoiceNo).toLowerCase().indexOf(q) !== -1 ||
      String(b.phone).toLowerCase().indexOf(q) !== -1 ||
      String(b.passengerName).toLowerCase().indexOf(q) !== -1;
  });
}

function payBookingDue(invoiceNo, amount) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureInitialized_();
    var ss = getAppSpreadsheet_();
    var sheet = ss.getSheetByName(SHEET_BOOKINGS);
    var values = sheet.getDataRange().getValues();
    var pay = Number(amount || 0);
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0]) === String(invoiceNo)) {
        var total = Number(values[i][8] || 0);
        var prevPaid = Number(values[i][9] || 0);
        var nextPaid = Math.min(total, prevPaid + pay);
        var nextDue = Math.max(0, total - nextPaid);
        var status = nextDue === 0 ? 'Paid' : 'Partial';
        sheet.getRange(i + 1, 10).setValue(nextPaid);
        sheet.getRange(i + 1, 11).setValue(nextDue);
        sheet.getRange(i + 1, 12).setValue(status);
        return { ok: true, paidAmount: nextPaid, dueAmount: nextDue, status: status };
      }
    }
    return { ok: false, message: 'ইনভয়েস পাওয়া যায়নি।' };
  } finally {
    lock.releaseLock();
  }
}

function getAdminBookings() {
  ensureInitialized_();
  var ss = getAppSpreadsheet_();
  return readSheetObjects_(ss.getSheetByName(SHEET_BOOKINGS)).reverse();
}

function saveHostMember(memberPayload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureInitialized_();
    var ss = getAppSpreadsheet_();
    var sheet = ss.getSheetByName(SHEET_HOST_MEMBERS);
    var values = sheet.getDataRange().getValues();

    if (memberPayload.id) {
      for (var i = 1; i < values.length; i++) {
        if (String(values[i][0]) === String(memberPayload.id)) {
          sheet.getRange(i + 1, 2, 1, 9).setValues([[
            memberPayload.name,
            memberPayload.gender || 'male',
            memberPayload.phone || '',
            memberPayload.nid || '',
            memberPayload.address || '',
            memberPayload.recommender || '',
            memberPayload.photo || (memberPayload.gender === 'female' ? 'preset:female' : 'preset:male'),
            memberPayload.staffId || values[i][8],
            memberPayload.pin || values[i][9] || '1234'
          ]]);
          return getInitialData().hostMembers;
        }
      }
    }

    var nextNum = 101 + values.length;
    var newId = 'DIR-' + nextNum;
    var staffId = memberPayload.staffId || ('TCTT-HOST-' + nextNum);
    sheet.appendRow([
      newId,
      memberPayload.name,
      memberPayload.gender || 'male',
      memberPayload.phone || '',
      memberPayload.nid || '',
      memberPayload.address || '',
      memberPayload.recommender || '',
      memberPayload.photo || (memberPayload.gender === 'female' ? 'preset:female' : 'preset:male'),
      staffId,
      memberPayload.pin || '1234'
    ]);
    return getInitialData().hostMembers;
  } finally {
    lock.releaseLock();
  }
}

function deleteHostMember(memberId) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureInitialized_();
    var ss = getAppSpreadsheet_();
    var sheet = ss.getSheetByName(SHEET_HOST_MEMBERS);
    var values = sheet.getDataRange().getValues();
    for (var i = values.length - 1; i >= 1; i--) {
      if (String(values[i][0]) === String(memberId)) {
        sheet.deleteRow(i + 1);
      }
    }
    return getInitialData().hostMembers;
  } finally {
    lock.releaseLock();
  }
}

function updatePackagePrices(pkgPayload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureInitialized_();
    var ss = getAppSpreadsheet_();
    var sheet = ss.getSheetByName(SHEET_PACKAGES);
    var values = sheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0]) === String(pkgPayload.id)) {
        sheet.getRange(i + 1, 7, 1, 4).setValues([[
          Number(pkgPayload.priceSingle),
          Number(pkgPayload.priceFriends),
          Number(pkgPayload.priceCouple),
          Number(pkgPayload.priceFamily)
        ]]);
        break;
      }
    }
    return getInitialData().packages;
  } finally {
    lock.releaseLock();
  }
}
