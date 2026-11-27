import React, { useState, useEffect, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';
import { 
  Search, FileText, Ticket, Printer, 
  Download, ArrowLeft, X, QrCode, 
  Image, Lock, CheckSquare, Square, Pencil, Save, CheckCircle2,
  PhoneCall, CreditCard
} from 'lucide-react';
import { BookingInvoice, Language, PaymentMethod, StaffSession } from '../types/travel';
import {
  downloadDocumentAsPNG,
  downloadDocumentAsPDF,
  printDocument,
  formatTimeBeforeDate,
  matchesExactBookingQuery,
} from '../utils/documentExport';
import { TCTT_LOGO_BASE64 } from '../data/logoBase64';
import { BusTicketCard } from './BusTicketCard';
import { SearchNotFoundAnimation } from './SearchNotFoundAnimation';

interface TicketInvoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: BookingInvoice[];
  lang: Language;
  staffSession?: StaffSession | null;
  viewerContext?: 'traveler' | 'admin';
  hotlinePhone?: string;
  onVerifyBookingPayment?: (invoiceId: string, verified: boolean) => void;
  onUpdateInvoice?: (updatedInvoice: BookingInvoice) => void;
  onRecordDownloadTime?: (invoiceId: string, downloadedAt: string) => void;
  onOpenDuePayment?: () => void;
}

export const TicketInvoiceSearchModal: React.FC<TicketInvoiceSearchModalProps> = ({
  isOpen,
  onClose,
  invoices,
  lang,
  staffSession = null,
  viewerContext = 'traveler',
  hotlinePhone = '01700-000000',
  onVerifyBookingPayment,
  onUpdateInvoice,
  onRecordDownloadTime,
  onOpenDuePayment,
}) => {
  const isBn = lang === 'bn';
  const isAdminPortal = viewerContext === 'admin';
  const isAdmin = isAdminPortal && staffSession?.role === 'admin';
  const isStaffInPortal = isAdminPortal && Boolean(staffSession);
  const telHref = `tel:${
    hotlinePhone
      .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
      .replace(/[^+\d]/g, '') || '01961462408'
  }`;

  // Search input & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [missCount, setMissCount] = useState(0);
  const [animRunKey, setAnimRunKey] = useState(0);
  const [notFoundQuery, setNotFoundQuery] = useState('');
  const lastFailedQueryRef = useRef('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [activeDocType, setActiveDocType] = useState<'ticket' | 'invoice'>('ticket');
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [liveDownloadTime, setLiveDownloadTime] = useState<string>('');

  // Admin-only Edit state
  const [isEditingTicket, setIsEditingTicket] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editBusNumber, setEditBusNumber] = useState('');
  const [editPaid, setEditPaid] = useState('');
  const [editMethod, setEditMethod] = useState<PaymentMethod>('Cash');
  const [editTrxId, setEditTrxId] = useState('');

  const selectedInvoice = selectedInvoiceId
    ? invoices.find((inv) => inv.invoiceId === selectedInvoiceId) || null
    : null;

  const setSelectedInvoice = (inv: BookingInvoice | null) => {
    setSelectedInvoiceId(inv ? inv.invoiceId : null);
    setIsEditingTicket(false);
    setLiveDownloadTime('');
  };

  const showFeedback = (msg: string) => {
    setExportFeedback(msg);
    setTimeout(() => setExportFeedback(null), 3500);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedInvoice) setSelectedInvoice(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, selectedInvoice, onClose]);

  const query = searchQuery.trim();
  const exactResults = useMemo(
    () => (query ? invoices.filter((inv) => matchesExactBookingQuery(inv, query)) : []),
    [invoices, query]
  );

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setSelectedInvoiceId(null);
      setMissCount(0);
      setAnimRunKey(0);
      setNotFoundQuery('');
      lastFailedQueryRef.current = '';
    }
  }, [isOpen]);

  // Clear stale miss banner when input is emptied or an exact match is found
  useEffect(() => {
    if (!query || exactResults.length > 0) {
      setNotFoundQuery('');
      if (exactResults.length > 0) {
        lastFailedQueryRef.current = '';
      }
    }
  }, [query, exactResults.length]);

  // Trigger not-found animation after user pauses typing a non-matching query
  useEffect(() => {
    if (!isOpen || selectedInvoiceId || query.length < 2 || exactResults.length > 0) return;
    if (lastFailedQueryRef.current === query) return;

    const timer = window.setTimeout(() => {
      lastFailedQueryRef.current = query;
      setMissCount((c) => c + 1);
      setAnimRunKey((k) => k + 1);
      setNotFoundQuery(query);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [isOpen, selectedInvoiceId, query, exactResults.length]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    if (exactResults.length > 0) {
      setNotFoundQuery('');
      lastFailedQueryRef.current = '';
      return;
    }
    lastFailedQueryRef.current = query;
    setMissCount((c) => c + 1);
    setAnimRunKey((k) => k + 1);
    setNotFoundQuery(query);
  };

  if (!isOpen) return null;

  // Direct clean cross-browser Print handler (guarded by paymentVerified)
  const isSelectedApproved = Boolean(selectedInvoice?.paymentVerified);
  const effectiveDownloadTimestamp =
    liveDownloadTime || selectedInvoice?.lastDownloadedAt || '';

  const stampDownloadTimestampNow = async (invoiceId: string): Promise<string> => {
    const nowTs = formatTimeBeforeDate(new Date());
    flushSync(() => {
      setLiveDownloadTime(nowTs);
    });
    onRecordDownloadTime?.(invoiceId, nowTs);
    await new Promise((resolve) => setTimeout(resolve, 90));
    return nowTs;
  };

  const handlePrint = async () => {
    if (!selectedInvoice || !isSelectedApproved) return;
    await stampDownloadTimestampNow(selectedInvoice.invoiceId);
    printDocument('search-doc-printable', activeDocType);
  };

  // Download high-resolution PNG with original colors preserved
  const handleDownloadPNG = async () => {
    if (!selectedInvoice || !isSelectedApproved) return;
    try {
      setIsExporting(true);
      await stampDownloadTimestampNow(selectedInvoice.invoiceId);
      const docName = activeDocType === 'ticket' ? 'Ticket' : 'Invoice';
      const safePassengerName = (selectedInvoice.passengerName || 'Customer').replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, '_');
      const fileName = `TCTT-${docName}-${safePassengerName}-${selectedInvoice.ticketNumber}.png`;
      const ok = await downloadDocumentAsPNG('search-doc-printable', fileName);
      if (ok) {
        showFeedback(isBn ? '✓ PNG ফাইল সফলভাবে ডাউনলোড হয়েছে!' : '✓ PNG downloaded successfully!');
      } else {
        showFeedback(isBn ? 'PNG প্রস্তুতি ব্যর্থ হয়েছে।' : 'Failed to generate PNG.');
      }
    } catch (err) {
      console.error('PNG download error:', err);
      showFeedback(isBn ? 'PNG ডাউনলোড ত্রুটি।' : 'PNG download error.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenAdminEdit = () => {
    if (!isAdmin || !selectedInvoice) return;
    setEditName(selectedInvoice.passengerName);
    setEditPhone(selectedInvoice.mobileNumber);
    setEditAge(String(selectedInvoice.passengerAge ?? ''));
    setEditBusNumber(selectedInvoice.busNumber || '');
    setEditPaid(String(selectedInvoice.paidAmount));
    setEditMethod(selectedInvoice.paymentMethod);
    setEditTrxId(selectedInvoice.transactionId || '');
    setIsEditingTicket(true);
  };

  const handleSaveAdminEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !selectedInvoice || !onUpdateInvoice) return;
    const nextPaid = Math.max(0, Math.min(selectedInvoice.totalCost, parseFloat(editPaid) || 0));
    const nextDue = Math.max(0, selectedInvoice.totalCost - nextPaid);
    onUpdateInvoice({
      ...selectedInvoice,
      passengerName: editName.trim() || selectedInvoice.passengerName,
      mobileNumber: editPhone.trim() || selectedInvoice.mobileNumber,
      passengerAge: editAge.trim() ? parseInt(editAge.trim(), 10) || editAge.trim() : selectedInvoice.passengerAge,
      busNumber: editBusNumber.trim() || selectedInvoice.busNumber,
      paidAmount: nextPaid,
      dueAmount: nextDue,
      paymentMethod: editMethod,
      transactionId: editTrxId.trim() || selectedInvoice.transactionId,
      paymentStatus: nextDue === 0 ? 'Paid' : 'Pending',
    });
    setIsEditingTicket(false);
    showFeedback(isBn ? '✓ অ্যাডমিন দ্বারা টিকিট ও ইনভয়েস আপডেট হয়েছে।' : '✓ Updated by Admin.');
  };

  // Download PDF with exact dimensional requirements:
  // - Invoice: A5 size [148mm × 210mm]
  // - Ticket: Height 3.87 inch × Width 8.2 inch [208.28mm × 98.298mm]
  const handleDownloadPDF = async () => {
    if (!selectedInvoice || !isSelectedApproved) return;
    try {
      setIsExporting(true);
      await stampDownloadTimestampNow(selectedInvoice.invoiceId);
      const docName = activeDocType === 'ticket' ? 'ticket' : 'invoice';
      const safePassengerName = (selectedInvoice.passengerName || 'Customer').replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, '_');
      const fileName = `TCTT-${docName === 'ticket' ? 'Ticket' : 'Invoice'}-${safePassengerName}-${selectedInvoice.ticketNumber}.pdf`;
      const ok = await downloadDocumentAsPDF('search-doc-printable', fileName, docName);
      if (ok) {
        showFeedback(isBn ? '✓ PDF ফাইল সঠিক মাপে ডাউনলোড হয়েছে!' : '✓ PDF downloaded successfully!');
      } else {
        showFeedback(isBn ? 'PDF তৈরিতে সমস্যা হয়েছে।' : 'Failed to generate PDF.');
      }
    } catch (err) {
      console.error('PDF download error:', err);
      showFeedback(isBn ? 'PDF ডাউনলোড ত্রুটি।' : 'PDF download error.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      id="search-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        id="search-modal-container"
        className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-300 overflow-hidden flex flex-col max-h-[96vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Top Header */}
        <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4 sm:p-5 shrink-0 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (selectedInvoice ? setSelectedInvoice(null) : onClose())}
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
                <span className="truncate">{isBn ? 'টিকিট ডাউনলোড ও ইনভয়েস সার্চ' : 'Ticket Download & Invoice Search'}</span>
                <span className="text-xs bg-blue-500/30 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-300/40 shrink-0">
                  TCTT Docs
                </span>
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-200 truncate">
                {isBn 
                  ? 'টাকা যাচাই হলে নাম, মোবাইল নাম্বার অথবা টিকিট নাম্বার দিয়ে সার্চ করে টিকিট ও ইনভয়েস ২টাই ডাউনলোড/প্রিন্ট করুন' 
                  : 'Once verified, search by Name, Mobile Number, or Ticket Number to download both Ticket & Invoice'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 bg-slate-50">
          
          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2 no-print"
          >
            <label className="text-xs font-bold text-slate-700 block">
              {isBn ? '🔍 সঠিক নাম, মোবাইল নাম্বার অথবা টিকিট নাম্বার দিয়ে সার্চ করুন:' : 'Search by exact Name, Mobile Number, or Ticket Number:'}
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setNotFoundQuery('');
                    if (selectedInvoiceId) setSelectedInvoiceId(null);
                  }}
                  placeholder={isBn ? 'সঠিক নাম, ০১৭XXXXXXXX অথবা TKT-...' : 'Exact Name, 017XXXXXXXX, or TKT-...'}
                  className="w-full pl-11 pr-16 py-3 bg-slate-50 border-2 border-blue-300 focus:border-blue-600 rounded-xl text-sm font-semibold outline-none transition-all shadow-inner"
                />
                <Search className="w-5 h-5 text-blue-600 absolute left-3.5 top-3.5" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setNotFoundQuery('');
                      lastFailedQueryRef.current = '';
                    }}
                    className="absolute right-3 top-3 text-slate-500 hover:text-slate-700 text-xs font-bold bg-slate-200 rounded-full px-2.5 py-1 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-extrabold shadow-xs transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                <span>{isBn ? 'খুঁজুন' : 'Search'}</span>
              </button>
            </div>
          </form>

          {/* MAIN VIEW: BLANK UNTIL EXACT MATCH OR NOT-FOUND ANIMATION */}
          {!selectedInvoice ? (
            exactResults.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isBn ? `ফলাফল (${exactResults.length} টি ডকুমেন্ট পাওয়া গেছে):` : `Results (${exactResults.length} found):`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {exactResults.map((inv) => (
                    <div
                      key={inv.invoiceId}
                      onClick={() => setSelectedInvoice(inv)}
                      className="p-4 rounded-2xl border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-all cursor-pointer bg-white shadow-2xs space-y-2 group"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <strong className="text-sm font-black text-slate-900 group-hover:text-blue-700 block transition-colors">
                            {inv.passengerName}
                          </strong>
                          <span className="text-xs text-slate-500 font-num">{inv.mobileNumber}</span>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                          <span className={`px-2 py-0.5 rounded-full ${
                            inv.paymentVerified
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}>
                            {inv.paymentVerified
                              ? isBn ? '✓ অনুমোদিত' : 'Approved'
                              : isBn ? '⏳ যাচাই বাকি' : 'Pending'}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full ${
                            inv.dueAmount > 0 
                              ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          }`}>
                            {inv.dueAmount > 0 ? `বকেয়া: ৳${inv.dueAmount.toLocaleString()}` : 'পরিশোধিত'}
                          </span>
                        </span>
                      </div>

                      <div className="text-xs text-slate-600">
                        <p className="truncate font-semibold text-slate-800">{inv.destinationName}</p>
                        <p className="text-[11px] text-slate-500 font-num">
                          ইনভয়েস: <strong className="text-blue-800">{inv.invoiceId}</strong> | টিকিট: <span className="text-slate-700">{inv.ticketNumber}</span>
                          {inv.transactionId ? ` | TrxID: ${inv.transactionId}` : ''}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                        <span className="font-num text-rose-700 font-bold">সিট: {inv.selectedSeats.join(', ')}</span>
                        <span className="font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          {isBn ? 'ডকুমেন্ট খুলুন ➔' : 'Open Document ➔'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : notFoundQuery ? (
              <SearchNotFoundAnimation
                missCount={missCount}
                searchQuery={notFoundQuery}
                lang={lang}
                runKey={animRunKey}
              />
            ) : null
          ) : (
            /* SELECTED DOCUMENT VIEW & EXPORT */
            <div className="space-y-5">
              
              {/* Top Navigation & Export Toolbar */}
              <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 no-print">
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isBn ? 'ফোল্ডারে ফিরে যান' : 'Back to Folder'}</span>
                </button>

                {/* Document Type Switcher: Ticket vs Invoice */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1">
                  <button
                    onClick={() => setActiveDocType('ticket')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeDocType === 'ticket' 
                        ? 'bg-amber-400 text-slate-950 shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>{isBn ? '🎫 টিকিট (8.2" × 3.87")' : 'Ticket'}</span>
                  </button>
                  <button
                    onClick={() => setActiveDocType('invoice')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeDocType === 'invoice' 
                        ? 'bg-blue-600 text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{isBn ? '🧾 ইনভয়েস (A5)' : 'Invoice'}</span>
                  </button>
                </div>

                {/* 3 Export Actions + Admin Edit */}
                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin && onUpdateInvoice && (
                    <button
                      type="button"
                      onClick={handleOpenAdminEdit}
                      className="flex items-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-300 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{isBn ? 'অ্যাডমিন ইডিট' : 'Admin Edit'}</span>
                    </button>
                  )}

                  {isSelectedApproved ? (
                    <>
                      <button
                        onClick={handleDownloadPDF}
                        disabled={isExporting}
                        className="flex items-center gap-1.5 px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                        title={isBn ? 'সঠিক মাপে PDF ডাউনলোড করুন' : 'Download PDF'}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isExporting ? '...' : (isBn ? 'PDF ডাউনলোড' : 'PDF')}</span>
                      </button>

                      <button
                        onClick={handleDownloadPNG}
                        disabled={isExporting}
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                        title={isBn ? 'রং ও ডিজাইন অক্ষুণ্ণ রেখে PNG ইমেজ ডাউনলোড করুন' : 'Download PNG'}
                      >
                        <Image className="w-3.5 h-3.5" />
                        <span>{isExporting ? '...' : (isBn ? 'PNG ডাউনলোড' : 'PNG')}</span>
                      </button>

                      <button
                        onClick={handlePrint}
                        className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
                      </button>
                    </>
                  ) : (
                    <div className="inline-flex flex-wrap items-center gap-2 px-3 py-2 bg-amber-100 border border-amber-300 text-amber-950 rounded-xl text-xs font-bold">
                      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>
                        {isBn
                          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে'
                          : 'Pending Verification'}
                      </span>
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-[11px] font-extrabold"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>{isBn ? 'কল করুন' : 'Call'}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Verification Banner & Staff Tick Control */}
              <div
                className={`p-3.5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print ${
                  isSelectedApproved
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amber-50 border-amber-400 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-2.5 text-xs">
                  {isSelectedApproved ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-black">
                      {isSelectedApproved
                        ? isBn
                          ? `✓ টাকা প্রাপ্তি অনুমোদিত (${selectedInvoice.verifiedBy || 'Staff'}) — উপরের ট্যাব থেকে টিকিট ও ইনভয়েস ২টাই ডাউনলোড/প্রিন্ট করুন`
                          : `Payment Verified (${selectedInvoice.verifiedBy || 'Staff'})`
                        : isBn
                          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                          : 'Pending Verification · Print & download unlocks once verified. Call if unable to print within 5 mins.'}
                    </p>
                    <p className="text-[11px] opacity-85 mt-0.5 font-num">
                      {isBn ? 'মাধ্যম:' : 'Method:'} <strong>{selectedInvoice.paymentMethod}</strong>
                      {selectedInvoice.senderNumber
                        ? ` (${selectedInvoice.senderNumber} ➔ ${selectedInvoice.receiverNumber || '01405-510511 / 01961-462408'})`
                        : ''} ·{' '}
                      TrxID: <strong>{selectedInvoice.transactionId || 'N/A'}</strong> ·{' '}
                      {isBn ? 'টিকিট কাটার পর অ্যাডমিন ছাড়া কেউ ইডিট করতে পারবে না।' : 'Only Admin can edit booked tickets.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!isSelectedApproved && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-xs transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{isBn ? `কল করুন: ${hotlinePhone}` : `Call: ${hotlinePhone}`}</span>
                    </a>
                  )}

                  {selectedInvoice.dueAmount > 0 && onOpenDuePayment && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDuePayment();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-extrabold shadow-xs cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>{isBn ? 'বাকি টাকা পরিশোধ' : 'Pay Due'}</span>
                    </button>
                  )}

                  {isStaffInPortal && onVerifyBookingPayment && (
                    <button
                      type="button"
                      onClick={() =>
                        onVerifyBookingPayment(selectedInvoice.invoiceId, !isSelectedApproved)
                      }
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors shrink-0 cursor-pointer ${
                        isSelectedApproved
                          ? 'bg-white border border-emerald-400 text-emerald-800 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      }`}
                    >
                      {isSelectedApproved ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                      <span>
                        {isSelectedApproved
                          ? isBn
                            ? 'টাকা প্রাপ্ত ✓ (টিক তুলে দিন)'
                            : 'Verified ✓ (Untick)'
                          : isBn
                            ? 'টাকা বুঝে পেয়েছি (টিক দিন)'
                            : 'Approve Payment Received'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Admin-Only Edit Panel */}
              {isAdmin && isEditingTicket && (
                <form
                  onSubmit={handleSaveAdminEdit}
                  className="bg-indigo-50/70 border-2 border-indigo-300 rounded-2xl p-4 space-y-3 no-print"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{isBn ? 'অ্যাডমিন টিকিট ও ইনভয়েস ইডিট' : 'Admin Edit Ticket & Invoice'}</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsEditingTicket(false)}
                      className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      {isBn ? 'বাতিল' : 'Cancel'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">{isBn ? 'নামঃ' : 'Name'}</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">{isBn ? 'মোবাইলঃ' : 'Mobile'}</label>
                      <input
                        type="text"
                        required
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-num"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">{isBn ? 'বয়সঃ' : 'Age'}</label>
                      <input
                        type="number"
                        value={editAge}
                        onChange={(e) => setEditAge(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-num"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">{isBn ? 'বাস নংঃ' : 'Bus Number'}</label>
                      <input
                        type="text"
                        value={editBusNumber}
                        onChange={(e) => setEditBusNumber(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-num"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">{isBn ? 'পরিশোধিত (৳):' : 'Paid'}</label>
                      <input
                        type="number"
                        min={0}
                        max={selectedInvoice.totalCost}
                        value={editPaid}
                        onChange={(e) => setEditPaid(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-num font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">TrxID</label>
                      <input
                        type="text"
                        value={editTrxId}
                        onChange={(e) => setEditTrxId(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono uppercase"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <select
                      value={editMethod}
                      onChange={(e) => setEditMethod(e.target.value as PaymentMethod)}
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                    >
                      <option value="Cash">Cash</option>
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Rocket">Rocket</option>
                      <option value="Card/Bank">Card/Bank</option>
                    </select>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isBn ? 'আপডেট সেভ করুন' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Export Status Feedback Banner */}
              {exportFeedback && (
                <div className="py-2 px-4 bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-bold rounded-xl border-2 border-emerald-400 text-center shadow-xs no-print animate-in fade-in">
                  {exportFeedback}
                </div>
              )}

              {/* PRINTABLE CONTAINER WITH USER'S EXACT DIMENSIONS */}
              <div className="flex justify-center p-2 bg-slate-200/50 rounded-3xl overflow-x-auto">
                {activeDocType === 'ticket' ? (
                  <BusTicketCard
                    id="search-doc-printable"
                    invoice={selectedInvoice}
                    downloadTimestamp={effectiveDownloadTimestamp}
                    extraClassName="shadow-xl"
                  />
                ) : (
                  <div
                    id="search-doc-printable"
                    className="a5-invoice-container bg-white shadow-xl rounded-2xl p-5 border border-slate-200 w-[148mm] min-w-[148mm] min-h-[205mm] flex flex-col justify-between shrink-0"
                  >
                    <div className="w-full space-y-4 text-xs font-sans text-slate-800">
                      
                      {/* Brand Header */}
                      <div className="flex items-start justify-between border-b-2 border-blue-600 pb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={TCTT_LOGO_BASE64}
                            alt="Toto Company Tour & Travels"
                            className="w-14 h-14 rounded-full border-2 border-blue-600 object-cover shadow-xs"
                          />
                          <div>
                            <h1 className="text-lg font-black text-slate-900 tracking-tight">
                              Toto Company Tour & Travels
                            </h1>
                            <p className="text-[11px] font-bold text-blue-700">
                              গভর্নমেন্ট রেজিস্টার্ড ট্রাভেল ও ট্যুর এজেন্সি · TCTT
                            </p>
                            <p className="text-[10px] text-slate-500">
                              প্রধান কার্যালয়: ঢাকা, বাংলাদেশ · হেল্পলাইন: {hotlinePhone}
                            </p>
                          </div>
                        </div>

                        <div className="text-right space-y-0.5">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                            selectedInvoice.dueAmount === 0 
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {selectedInvoice.dueAmount === 0 ? '✓ PAID IN FULL' : '⚠ PARTIAL PAID'}
                          </span>
                          <p className="text-[11px] font-num font-bold text-slate-700 mt-1">
                            ইনভয়েস: <strong className="text-blue-700">{selectedInvoice.invoiceId}</strong>
                          </p>
                          <p className="text-[9px] text-slate-600 font-num">
                            টিকিট কাটার সময় ও তারিখ: <strong className="text-slate-900">{selectedInvoice.createdAt}</strong>
                          </p>
                          <p className="text-[9px] text-blue-800 font-num">
                            ডাউনলোড/প্রিন্ট সময় ও তারিখ:{' '}
                            <strong>{effectiveDownloadTimestamp || 'প্রিন্ট/ডাউনলোডে অটো বসবে'}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Travel Tour Box */}
                      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[10px] font-bold text-blue-700 block uppercase">ভ্রমণ স্থানের নাম</span>
                          <strong className="text-slate-900 font-bold block">{selectedInvoice.destinationName}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-blue-700 block uppercase">তারিখ ও সময়</span>
                          <span className="text-slate-800 font-num block">{selectedInvoice.departureDate} ({selectedInvoice.departureTime})</span>
                        </div>
                      </div>

                      {/* Passenger Info */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] space-y-1">
                        <div className="grid grid-cols-2 gap-2">
                          <p><span className="text-slate-500">যাত্রীর নাম:</span> <strong className="text-slate-900">{selectedInvoice.passengerName}</strong></p>
                          <p><span className="text-slate-500">মোবাইল:</span> <strong className="font-num text-slate-900">{selectedInvoice.mobileNumber}</strong></p>
                          <p><span className="text-slate-500">বয়স:</span> <span className="font-num">{selectedInvoice.passengerAge}</span></p>
                          <p><span className="text-slate-500">যাত্রী সংখ্যা:</span> <span className="font-num font-bold">{selectedInvoice.passengerCount} জন</span></p>
                          <p className="col-span-2">
                            <span className="text-slate-500">সিট নম্বর:</span>{' '}
                            <strong className="text-rose-700 font-num font-bold">{selectedInvoice.selectedSeats.join(', ')}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Financial Calculation */}
                      <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
                        <div className="bg-slate-100 p-2 font-bold flex justify-between">
                          <span>বিবরণ</span>
                          <span>পরিমাণ</span>
                        </div>
                        <div className="p-3 space-y-1.5 font-num">
                          <div className="flex justify-between">
                            <span>প্যাকেজ রেট হিসাব ({selectedInvoice.rateFormula || 'নিয়মিত'}):</span>
                            <span>৳{selectedInvoice.totalCost.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-emerald-700 font-bold border-t border-slate-100 pt-1">
                            <span>পরিশোধিত টাকা (Paid):</span>
                            <span>৳{selectedInvoice.paidAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-amber-900 font-bold bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                            <span>বাকি টাকা (Due Balance):</span>
                            <span>৳{selectedInvoice.dueAmount.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Seal & Verified */}
                      <div className="pt-2 flex justify-between items-center text-[10px] text-slate-500">
                        <div className="flex items-center gap-2">
                          <QrCode className="w-10 h-10 text-slate-800" />
                          <span>TCTT ভেরিফাইড ডিজিটাল ইনভয়েস</span>
                        </div>
                        <div className="text-right">
                          <div className="w-32 border-b border-slate-400 mb-0.5 ml-auto"></div>
                          <span>অথরাইজড সিগনেচার</span>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>

              {/* Bottom export toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs no-print">
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isBn ? 'ফোল্ডারে ফিরে যান' : 'Back to Folder'}</span>
                </button>

                {isSelectedApproved ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadPDF}
                      disabled={isExporting}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                      title={isBn ? 'সঠিক মাপে PDF ডাউনলোড করুন' : 'Download PDF'}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isExporting ? '...' : (isBn ? 'PDF ডাউনলোড' : 'PDF')}</span>
                    </button>

                    <button
                      onClick={handleDownloadPNG}
                      disabled={isExporting}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                      title={isBn ? 'রং ও ডিজাইন অক্ষুণ্ণ রেখে PNG ইমেজ ডাউনলোড করুন' : 'Download PNG'}
                    >
                      <Image className="w-3.5 h-3.5" />
                      <span>{isExporting ? '...' : (isBn ? 'PNG ডাউনলোড' : 'PNG')}</span>
                    </button>

                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="inline-flex flex-wrap items-center gap-2 px-3 py-2 bg-amber-100 border border-amber-300 text-amber-900 rounded-xl text-xs font-bold">
                    <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>
                      {isBn
                        ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                        : 'Pending Verification · Unlocks once verified.'}
                    </span>
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-extrabold"
                    >
                      <PhoneCall className="w-3 h-3" />
                      <span>{isBn ? 'কল করুন' : 'Call'}</span>
                    </a>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-white border-t border-slate-200 flex flex-wrap justify-between items-center gap-2 shrink-0 text-xs no-print">
          <span className="text-slate-500 font-medium">
            Toto Company Tour & Travels · TCTT Document Management
          </span>
          <div className="flex items-center gap-2">
            {selectedInvoice && (
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'ফোল্ডারে ব্যাক' : 'Back'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
