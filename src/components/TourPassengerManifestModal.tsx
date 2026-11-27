import React, { useState, useEffect } from 'react';
import { 
  X, Search, Download, Printer, Image, ArrowLeft
} from 'lucide-react';
import { BookingInvoice, TourPackage, Language } from '../types/travel';
import { downloadDocumentAsPDF, downloadDocumentAsPNG, printDocument } from '../utils/documentExport';
import { TCTT_LOGO_BASE64 } from '../data/logoBase64';

interface TourPassengerManifestModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: BookingInvoice[];
  packages: TourPackage[];
  lang: Language;
}

export const TourPassengerManifestModal: React.FC<TourPassengerManifestModalProps> = ({
  isOpen,
  onClose,
  invoices,
  packages,
  lang,
}) => {
  const isBn = lang === 'bn';

  // Search input: e.g. "সিলেট" or "কক্সবাজার" or name/phone
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTourId, setSelectedTourId] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showFeedback = (msg: string) => {
    setExportFeedback(msg);
    setTimeout(() => setExportFeedback(null), 3500);
  };

  // 1. Calculate passenger counts per tour
  const tourCounts: Record<string, { passengerCount: number; seatCount: number; invoices: BookingInvoice[] }> = {};
  packages.forEach(pkg => {
    tourCounts[pkg.id] = { passengerCount: 0, seatCount: 0, invoices: [] };
  });

  invoices.forEach(inv => {
    if (!tourCounts[inv.packageId]) {
      tourCounts[inv.packageId] = { passengerCount: 0, seatCount: 0, invoices: [] };
    }
    tourCounts[inv.packageId].passengerCount += (inv.passengerCount || 1);
    tourCounts[inv.packageId].seatCount += (inv.selectedSeats?.length || 1);
    tourCounts[inv.packageId].invoices.push(inv);
  });

  // 2. Filter passengers based on Search Query or Selected Tour
  const query = searchQuery.trim().toLowerCase();

  const filteredInvoices = invoices.filter(inv => {
    // If specific tour tab selected
    if (selectedTourId !== 'all' && inv.packageId !== selectedTourId) {
      return false;
    }
    // If search text entered: matches destination ("সিলেট", "কক্সবাজার"), name, mobile, invoiceId
    if (query) {
      const destMatch = inv.destinationName.toLowerCase().includes(query);
      const nameMatch = inv.passengerName.toLowerCase().includes(query);
      const phoneMatch = inv.mobileNumber.toLowerCase().includes(query);
      const seatMatch = inv.selectedSeats.some(s => s.toLowerCase().includes(query));
      const fromMatch = inv.fromLocation.toLowerCase().includes(query);
      return destMatch || nameMatch || phoneMatch || seatMatch || fromMatch;
    }
    return true;
  });

  // 3. Prepare the 45-passenger rows list (১ থেকে ৪৫ জনের তালিকা)
  // Flatten invoices into individual passenger/seat rows or list by booking
  interface ManifestRow {
    sl: number;
    passengerName: string;
    addressPhone: string;
    tourDestination: string;
    seatNo: string;
    paidAmount: number | string;
    dueAmount: number | string;
    isBooked: boolean;
  }

  const manifestRows: ManifestRow[] = [];
  let currentSl = 1;

  filteredInvoices.forEach(inv => {
    manifestRows.push({
      sl: currentSl++,
      passengerName: inv.passengerName,
      addressPhone: `${inv.fromLocation || 'ঢাকা'} · ${inv.mobileNumber}`,
      tourDestination: inv.destinationName.split('(')[0].trim(),
      seatNo: inv.selectedSeats.map(s => `★ ${s}`).join(', '),
      paidAmount: inv.paidAmount,
      dueAmount: inv.dueAmount,
      isBooked: true,
    });
  });

  // Total booked passengers count in current view
  const totalBookedRows = manifestRows.length;
  const totalPaidSum = filteredInvoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
  const totalDueSum = filteredInvoices.reduce((sum, inv) => sum + (inv.dueAmount || 0), 0);

  // Generate canonical 45 bus seat labels: A-1..J-4 + K-1..K-5
  const all45BusSeats: string[] = [];
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].forEach(r => {
    for (let c = 1; c <= 4; c++) all45BusSeats.push(`${r}-${c}`);
  });
  for (let c = 1; c <= 5; c++) all45BusSeats.push(`K-${c}`);

  const usedSeatsSet = new Set<string>();
  filteredInvoices.forEach(inv => inv.selectedSeats.forEach(s => usedSeatsSet.add(s)));
  const remainingBusSeats = all45BusSeats.filter(s => !usedSeatsSet.has(s));

  // Fill up to 45 rows so the bus supervisor has the exact 45-passenger sheet
  let emptySeatIdx = 0;
  while (manifestRows.length < 45) {
    manifestRows.push({
      sl: currentSl++,
      passengerName: '— খালি সিট (Available) —',
      addressPhone: '—',
      tourDestination: selectedTourId !== 'all' 
        ? (packages.find(p => p.id === selectedTourId)?.title.split('(')[0] || '—') 
        : (query || '—'),
      seatNo: remainingBusSeats[emptySeatIdx++] || `খালি-${currentSl - 1}`,
      paidAmount: 0,
      dueAmount: 0,
      isBooked: false,
    });
  }

  // Active Tour Title for Header
  const activePackage = packages.find(p => p.id === selectedTourId);
  const activeTourTitle = activePackage 
    ? (isBn ? activePackage.title : activePackage.englishTitle)
    : (query ? `${isBn ? 'সার্চকৃত ট্যুর:' : 'Search:'} ${searchQuery}` : (isBn ? 'টোটো কম্পানি - সকল ট্যুর বুকিং তালিকা' : 'All Tours Passenger Manifest'));

  // Handlers for Export & Print
  const handlePrint = () => {
    printDocument('manifest-doc-printable', 'manifest', activeTourTitle);
  };

  const handleDownloadPDF = async () => {
    try {
      setIsExporting(true);
      const safeTitle = (activeTourTitle || 'TCTT-Tour').replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, '_');
      const fileName = `TCTT-Tour-Manifest-45Seats-${safeTitle}.pdf`;
      const ok = await downloadDocumentAsPDF('manifest-doc-printable', fileName, 'manifest');
      if (ok) {
        showFeedback(isBn ? '✓ A4 সাইজ PDF সফলভাবে ডাউনলোড হয়েছে!' : '✓ A4 PDF downloaded successfully!');
      } else {
        showFeedback(isBn ? 'PDF প্রস্তুতি ব্যর্থ হয়েছে।' : 'Failed to generate PDF.');
      }
    } catch (err) {
      console.error('PDF error:', err);
      showFeedback(isBn ? 'PDF ডাউনলোড ত্রুটি।' : 'PDF error.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPNG = async () => {
    try {
      setIsExporting(true);
      const safeTitle = (activeTourTitle || 'TCTT-Tour').replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, '_');
      const fileName = `TCTT-Tour-Manifest-45Seats-${safeTitle}.png`;
      const ok = await downloadDocumentAsPNG('manifest-doc-printable', fileName);
      if (ok) {
        showFeedback(isBn ? '✓ PNG ফাইল সফলভাবে ডাউনলোড হয়েছে!' : '✓ PNG downloaded successfully!');
      } else {
        showFeedback(isBn ? 'PNG প্রস্তুতি ব্যর্থ হয়েছে।' : 'Failed to generate PNG.');
      }
    } catch (err) {
      console.error('PNG error:', err);
      showFeedback(isBn ? 'PNG ডাউনলোড ত্রুটি।' : 'PNG error.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div 
      id="manifest-modal-backdrop" 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div 
        id="manifest-modal-container" 
        className="bg-white rounded-3xl max-w-6xl w-full shadow-2xl border border-slate-300 overflow-hidden flex flex-col max-h-[96vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Top Header */}
        <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4 sm:p-5 shrink-0 flex items-center justify-between gap-3 no-print border-b border-blue-700">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 hidden sm:flex items-center justify-center font-bold text-lg shadow-md shrink-0">
              📁
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2 truncate">
                <span className="truncate">{isBn ? 'ট্যুর বুকিং ও ৪৫ জন যাত্রী তালিকা ফোল্ডার' : 'Tour Passenger Manifest (45 Seats)'}</span>
                <span className="text-xs bg-amber-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full shrink-0">
                  A4 পেজ
                </span>
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-200 truncate">
                {isBn 
                  ? 'ট্যুর ভিত্তিক টিকিট কাটা যাত্রীদের ১-৪৫ জনের তালিকা দেখুন, নাম/ঠিকানা/টাকা হিসাব মিলান এবং A4 পেজে ডাউনলোড ও প্রিন্ট করুন' 
                  : 'View booked passengers per tour (1 to 45 seats), search destination, and export in A4'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50 text-slate-800">
          
          {/* 1. TOUR STATS BAR: যে যে ট্যুর থাকবে সেখানে কতজন টিকিট কাটছে তা দেখাবে */}
          <div className="no-print space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              {isBn ? 'ট্যুর ভিত্তিক টিকিট পরিসংখ্যান (কতজন টিকিট কাটছে):' : 'Tour Booking Stats:'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {packages.map(pkg => {
                const countInfo = tourCounts[pkg.id] || { passengerCount: 0, seatCount: 0 };
                const isSelected = selectedTourId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setSelectedTourId(isSelected ? 'all' : pkg.id);
                      setSearchQuery('');
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer shadow-2xs ${
                      isSelected 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300' 
                        : 'bg-white hover:bg-blue-50/60 border-slate-200 text-slate-800 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[11px] font-bold truncate ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                        {pkg.destination.split('(')[0]}
                      </span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        isSelected ? 'bg-amber-400 text-slate-950' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {countInfo.passengerCount} {isBn ? 'জন' : 'pax'}
                      </span>
                    </div>
                    <strong className={`block text-xs font-black truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                      {pkg.title.split(' ')[0]} {pkg.title.split(' ')[1] || ''}
                    </strong>
                    <div className={`text-[10px] mt-1 font-num flex items-center justify-between ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                      <span>সিট বুকড: {countInfo.seatCount} টি</span>
                      <span>বাস: ৪৫ সিট</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. SEARCH BAR: যেমন সার্চবারে গিয়ে যদি সিলেট বা কক্সবাজার লিখি */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2 no-print">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative flex-1 w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (selectedTourId !== 'all') setSelectedTourId('all');
                  }}
                  placeholder={isBn ? '🔍 সার্চ করুন: সিলেট, কক্সবাজার, সাজেক বা যাত্রীর নাম / মোবাইল...' : 'Search: Sylhet, Coxs Bazar, Sajek or name/phone...'}
                  className="w-full pl-11 pr-20 py-2.5 bg-slate-50 border-2 border-blue-300 focus:border-blue-600 rounded-xl text-xs sm:text-sm font-semibold outline-none transition-all shadow-inner"
                />
                <Search className="w-5 h-5 text-blue-600 absolute left-3.5 top-3" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold bg-slate-200 rounded-full px-2.5 py-0.5"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Quick Tour Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
                <button
                  onClick={() => { setSelectedTourId('all'); setSearchQuery(''); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedTourId === 'all' && !searchQuery ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isBn ? 'সব ট্যুর' : 'All Tours'}
                </button>
                <button
                  onClick={() => { setSelectedTourId('all'); setSearchQuery('সিলেট'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    searchQuery === 'সিলেট' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  📍 {isBn ? 'সিলেট ট্যুর' : 'Sylhet'}
                </button>
                <button
                  onClick={() => { setSelectedTourId('all'); setSearchQuery('কক্সবাজার'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    searchQuery === 'কক্সবাজার' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  📍 {isBn ? 'কক্সবাজার ট্যুর' : "Cox's Bazar"}
                </button>
                <button
                  onClick={() => { setSelectedTourId('all'); setSearchQuery('সাজেক'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    searchQuery === 'সাজেক' ? 'bg-amber-500 text-slate-950' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  📍 {isBn ? 'সাজেক ভ্যালি' : 'Sajek'}
                </button>
              </div>
            </div>
          </div>

          {/* 3. EXPORT TOOLBAR: A4 PDF, PNG, Print Buttons */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-num">
                {isBn ? `মোট বুকিং: ${totalBookedRows} জন` : `Booked: ${totalBookedRows} pax`}
              </span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 font-num">
                {isBn ? `জমা: ৳${totalPaidSum.toLocaleString()}` : `Paid: ৳${totalPaidSum.toLocaleString()}`}
              </span>
              <span className="text-xs font-bold text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 font-num">
                {isBn ? `বাকি: ৳${totalDueSum.toLocaleString()}` : `Due: ৳${totalDueSum.toLocaleString()}`}
              </span>
            </div>

            {/* 3 Export Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isExporting}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer hover:shadow-md disabled:opacity-50"
                title={isBn ? 'A4 পেজে PDF ডাউনলোড করুন' : 'Download A4 PDF'}
              >
                <Download className="w-4 h-4 text-rose-200" />
                <span>{isExporting ? '...' : (isBn ? 'A4 PDF ডাউনলোড' : 'A4 PDF Download')}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPNG}
                disabled={isExporting}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer hover:shadow-md disabled:opacity-50"
                title={isBn ? 'রং ও ডিজাইন অক্ষুণ্ণ রেখে PNG ইমেজ ডাউনলোড করুন' : 'Download PNG'}
              >
                <Image className="w-4 h-4 text-emerald-200" />
                <span>{isExporting ? '...' : (isBn ? 'PNG ডাউনলোড' : 'PNG Download')}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer hover:shadow-md"
                title={isBn ? 'A4 পেজে প্রিন্ট করুন' : 'Print A4'}
              >
                <Printer className="w-4 h-4 text-amber-400" />
                <span>{isBn ? '🖨️ A4 প্রিন্ট' : '🖨️ Print A4'}</span>
              </button>
            </div>
          </div>

          {/* Export Status Feedback Banner */}
          {exportFeedback && (
            <div className="py-2 px-4 bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-bold rounded-xl border-2 border-emerald-400 text-center shadow-xs no-print animate-in fade-in">
              {exportFeedback}
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. THE OFFICIAL A4 TOUR PASSENGER MANIFEST DOCUMENT (45 SEATS)  */}
          {/* ============================================================== */}
          <div className="flex justify-center p-2 bg-slate-200/50 rounded-3xl overflow-x-auto">
            <div 
              id="manifest-doc-printable"
              className="a4-manifest-container bg-white shadow-xl rounded-xl p-4 sm:p-5 border border-slate-300 w-[210mm] min-w-[210mm] min-h-[297mm] text-slate-900 flex flex-col justify-between shrink-0"
            >
              
              {/* TOP BRAND HEADER */}
              <div>
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={TCTT_LOGO_BASE64}
                      alt="TCTT Logo"
                      className="w-11 h-11 rounded-full border-2 border-blue-600 object-cover shadow-xs shrink-0"
                    />
                    <div>
                      <h1 className="text-base font-black text-slate-950 tracking-tight font-sans leading-tight">
                        Toto Company Tour & Travels
                      </h1>
                      <p className="text-[10px] font-bold text-blue-800 tracking-wider">
                        গভর্নমেন্ট রেজিস্টার্ড ট্রাভেল ও ট্যুর এজেন্সি · TCTT
                      </p>
                      <p className="text-[9px] text-slate-500 font-medium">
                        প্রধান কার্যালয়: ঢাকা, বাংলাদেশ · হেল্পলাইন: ০১৭০০-০০০০০০ · info@totocompany.com
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block bg-slate-900 text-amber-300 px-2.5 py-0.5 rounded text-[10px] font-black tracking-widest uppercase font-mono">
                      BUS MANIFEST SHEET
                    </span>
                    <span className="block text-[10px] font-bold text-slate-700 mt-0.5 font-num">
                      তারিখঃ {new Date().toLocaleDateString('bn-BD')} · ক্যাপাসিটি: ৪৫ সিট
                    </span>
                  </div>
                </div>

                {/* TRIP INFORMATION SUMMARY STRIP */}
                <div className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 mb-2 grid grid-cols-4 gap-2 text-[10px]">
                  <div>
                    <span className="text-[9px] text-slate-500 block font-semibold leading-tight">ট্যুরের স্থান ও নামঃ</span>
                    <strong className="text-slate-900 font-bold block truncate">{activeTourTitle}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block font-semibold leading-tight">যাওয়া ও আসার সময়ঃ</span>
                    <strong className="text-slate-900 font-bold block font-num">রাত ১০:৩০ মি. (রওনা)</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block font-semibold leading-tight">বাসের নম্বরঃ</span>
                    <strong className="text-blue-800 font-bold block font-num">ঢাকা-মেট্রো- - </strong>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 block font-semibold leading-tight">মোট বুকিং যাত্রীঃ</span>
                    <strong className="text-emerald-700 font-black block font-num">{totalBookedRows} জন / ৪৫ সিট</strong>
                  </div>
                </div>

                {/* 45-PASSENGER TABLE LIST (USER'S EXACT COLUMNS ORDER) */}
                {/* ১/১ম নাম হবে, এর ডন পাশে ঠিকানা, তার ডন পাশে টুরের স্থান, ডন পাশে সিট নং, ডন পাশে জামার টাকা, ডন পাশে বাকি টাকা */}
                <div className="border border-slate-300 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-[9.5px] leading-tight">
                    <thead>
                      <tr className="bg-slate-900 text-white font-bold text-[9px] uppercase tracking-wider">
                        <th className="py-1 px-1.5 border border-slate-700 text-center w-7">ক্রঃ</th>
                        <th className="py-1 px-1.5 border border-slate-700">১ম নাম (যাত্রীর পুরো নাম)</th>
                        <th className="py-1 px-1.5 border border-slate-700">ঠিকানা ও মোবাইল</th>
                        <th className="py-1 px-1.5 border border-slate-700">টুরের স্থান</th>
                        <th className="py-1 px-1.5 border border-slate-700 text-center w-20">সিট নং</th>
                        <th className="py-1 px-1.5 border border-slate-700 text-right w-18">জমার টাকা (৳)</th>
                        <th className="py-1 px-1.5 border border-slate-700 text-right w-20">বাকি টাকা (৳)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {manifestRows.map((row) => (
                        <tr 
                          key={row.sl}
                          className={`${
                            row.isBooked 
                              ? 'bg-white font-semibold' 
                              : 'bg-slate-50/60 text-slate-400'
                          }`}
                        >
                          {/* 1. ক্রঃ (১, ২, ৩ ... ৪৫) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 text-center font-bold font-num">
                            {row.sl}
                          </td>

                          {/* 2. ১ম নাম (যাত্রীর পুরো নাম) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 font-bold max-w-[125px] truncate">
                            <span className={row.isBooked ? 'text-slate-900' : 'text-slate-400 italic font-normal'}>
                              {row.passengerName}
                            </span>
                          </td>

                          {/* 3. ঠিকানা (এর ডন পাশে ঠিকানা) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 font-num max-w-[135px] truncate">
                            <span className={row.isBooked ? 'text-slate-700' : 'text-slate-400'}>
                              {row.addressPhone}
                            </span>
                          </td>

                          {/* 4. টুরের স্থান (তার ডন পাশে টুরের স্থান) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 font-semibold max-w-[135px] truncate">
                            <span className={row.isBooked ? 'text-blue-800' : 'text-slate-400 font-normal'}>
                              {row.tourDestination}
                            </span>
                          </td>

                          {/* 5. সিট নং (ডন পাশে সিট নং) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 text-center font-bold font-num">
                            {row.isBooked ? (
                              <span className="text-rose-700 bg-rose-50 px-1 rounded border border-rose-200">
                                {row.seatNo}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-[9px]">{row.seatNo}</span>
                            )}
                          </td>

                          {/* 6. জমার টাকা (ডন পাশে জামার টাকা) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 text-right font-num font-bold">
                            {row.isBooked ? (
                              <span className="text-emerald-700">
                                ৳{typeof row.paidAmount === 'number' ? row.paidAmount.toLocaleString() : row.paidAmount}
                              </span>
                            ) : (
                              <span className="text-slate-400 font-normal">৳০</span>
                            )}
                          </td>

                          {/* 7. বাকি টাকা (ডন পাশে বাকি টাকা) */}
                          <td className="py-[2.5px] px-1.5 border border-slate-200 text-right font-num font-bold">
                            {row.isBooked ? (
                              <span className={Number(row.dueAmount) > 0 ? 'text-amber-800' : 'text-slate-500'}>
                                {Number(row.dueAmount) > 0 ? `৳${Number(row.dueAmount).toLocaleString()}` : '৳০ (পরিশোধিত)'}
                              </span>
                            ) : (
                              <span className="text-slate-400 font-normal">৳০</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>

                    {/* TABLE FOOTER WITH TOTALS */}
                    <tfoot>
                      <tr className="bg-slate-100 font-black text-slate-900 border-t-2 border-slate-800 text-[10px]">
                        <td colSpan={5} className="py-1.5 px-2 border border-slate-300 text-right uppercase tracking-wider">
                          সর্বমোট হিসাব (Total {totalBookedRows} জন যাত্রী):
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 text-right text-emerald-800 font-num">
                          ৳{totalPaidSum.toLocaleString()}
                        </td>
                        <td className="py-1.5 px-2 border border-slate-300 text-right text-amber-900 font-num">
                          ৳{totalDueSum.toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* BOTTOM SIGNATURES & VERIFICATION */}
              <div className="pt-2.5 mt-2 border-t border-slate-300 flex justify-between items-end text-[10px] text-slate-700">
                <div className="text-center">
                  <div className="w-36 border-b border-slate-500 mb-0.5"></div>
                  <span className="font-bold block text-[9px]">বাস সুপারভাইজার / চালক</span>
                  <span className="text-[8px] text-slate-500 font-num">স্বাক্ষর ও তারিখ</span>
                </div>

                <div className="text-center flex items-center gap-2">
                  <span className="text-[9px] font-bold text-slate-500">TCTT অফিস সিল:</span>
                  <div className="px-2.5 py-1 rounded-full border border-dashed border-blue-600 text-[8px] text-blue-800 font-black">
                    VERIFIED
                  </div>
                </div>

                <div className="text-center">
                  <div className="w-36 border-b border-slate-500 mb-0.5"></div>
                  <span className="font-bold block text-[9px]">ট্যুর ম্যানেজার / অফিসার</span>
                  <span className="text-[8px] text-slate-500 font-num">Toto Company Tour & Travels</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Modal Bottom Footer */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex flex-wrap justify-between items-center gap-3 shrink-0 text-xs no-print">
          <span className="text-slate-500 font-medium">
            Toto Company Tour & Travels · ৪৫ সিট বাসের মাস্টার প্যাসেঞ্জার ম্যানিফেস্ট
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              <span>{isBn ? 'ফোল্ডার বন্ধ করুন' : 'Close'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
