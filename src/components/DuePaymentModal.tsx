import React, { useState, useEffect, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';
import { 
  Search, CreditCard, CheckCircle2, AlertCircle, 
  Printer, Download, ArrowLeft, X, Image, Lock, PhoneCall, Copy, Check
} from 'lucide-react';
import { BookingInvoice, PaymentMethod, Language } from '../types/travel';
import {
  downloadDocumentAsPDF,
  downloadDocumentAsPNG,
  printDocument,
  formatTimeBeforeDate,
  matchesExactBookingQuery,
} from '../utils/documentExport';
import { SearchNotFoundAnimation } from './SearchNotFoundAnimation';

const OFFICIAL_MFS_NUMBERS = ['01405-510511', '01961-462408'] as const;
const isMfsMethod = (m: PaymentMethod | ''): m is 'bKash' | 'Nagad' | 'Rocket' =>
  m === 'bKash' || m === 'Nagad' || m === 'Rocket';

interface DuePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: BookingInvoice[];
  onUpdateInvoice: (updatedInvoice: BookingInvoice) => void;
  onSubmitDuePaymentRequest?: (
    invoiceId: string,
    req: NonNullable<BookingInvoice['duePaymentRequest']>
  ) => void;
  onRecordDownloadTime?: (invoiceId: string, downloadedAt: string) => void;
  hotlinePhone?: string;
  isAdmin?: boolean;
  viewerContext?: 'traveler' | 'admin';
  lang: Language;
}

export const DuePaymentModal: React.FC<DuePaymentModalProps> = ({
  isOpen,
  onClose,
  invoices,
  onUpdateInvoice,
  onSubmitDuePaymentRequest,
  onRecordDownloadTime,
  hotlinePhone = '01700-000000',
  isAdmin = false,
  viewerContext = 'traveler',
  lang,
}) => {
  const isBn = lang === 'bn';
  const isPortalAdmin = Boolean(isAdmin && viewerContext === 'admin');
  const telHref = `tel:${
    hotlinePhone
      .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
      .replace(/[^+\d]/g, '') || '01961462408'
  }`;

  // Search input: exact name, phone, ticketNumber or invoiceId
  const [searchQuery, setSearchQuery] = useState('');
  const [missCount, setMissCount] = useState(0);
  const [animRunKey, setAnimRunKey] = useState(0);
  const [notFoundQuery, setNotFoundQuery] = useState('');
  const lastFailedQueryRef = useRef('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  // Payment form state
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<PaymentMethod | ''>('');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedMfsNumber, setCopiedMfsNumber] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [justPaidAmount, setJustPaidAmount] = useState(0);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [liveDownloadTime, setLiveDownloadTime] = useState<string>('');

  const selectedInvoice = selectedInvoiceId
    ? invoices.find((inv) => inv.invoiceId === selectedInvoiceId) || null
    : null;

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedInvoice) setSelectedInvoiceId(null);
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

  // Reset search state on modal close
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

  // Clear not-found prompt on empty or exact match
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

  const handleSelectInvoice = (inv: BookingInvoice) => {
    setSelectedInvoiceId(inv.invoiceId);
    setPayAmount(
      inv.duePaymentRequest?.amount
        ? String(inv.duePaymentRequest.amount)
        : inv.dueAmount > 0
          ? inv.dueAmount.toString()
          : '0'
    );
    setPayMethod(isPortalAdmin && inv.duePaymentRequest ? inv.duePaymentRequest.paymentMethod : '');
    setSenderNumber(inv.duePaymentRequest?.senderNumber || '');
    setTrxId(isPortalAdmin && inv.duePaymentRequest ? inv.duePaymentRequest.transactionId : '');
    setPaymentSuccess(false);
    setRequestSuccess(false);
    setPaymentError(null);
    setLiveDownloadTime('');
  };

  const handleCopyNumber = (num: string) => {
    const raw = num.replace(/-/g, '');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(raw).catch(() => {});
    }
    setCopiedMfsNumber(num);
    setTimeout(() => setCopiedMfsNumber(null), 2000);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setPaymentError(null);

    const amountToPay = parseFloat(payAmount);
    if (isNaN(amountToPay) || amountToPay <= 0) {
      setPaymentError(isBn ? '⚠️ অনুগ্রহ করে সঠিক পেমেন্টের পরিমাণ দিন।' : '⚠️ Please enter a valid amount.');
      return;
    }

    if (amountToPay > selectedInvoice.dueAmount) {
      setPaymentError(isBn ? `⚠️ বকেয়া টাকার চেয়ে বেশি পেমেন্ট করা যাবে না (সর্বোচ্চ ৳${selectedInvoice.dueAmount})` : `⚠️ Amount cannot exceed due balance (max ৳${selectedInvoice.dueAmount})`);
      return;
    }

    if (!payMethod) {
      setPaymentError(isBn ? '⚠️ অনুগ্রহ করে একটি পেমেন্ট মাধ্যম সিলেক্ট করুন।' : '⚠️ Please select a payment method.');
      return;
    }

    if (!isPortalAdmin) {
      const cleanSender = senderNumber.trim();
      const cleanTrx = trxId.trim();
      if (isMfsMethod(payMethod) && (!cleanSender || cleanSender.replace(/\D/g, '').length < 6)) {
        setPaymentError(
          isBn
            ? '⚠️ অনুগ্রহ করে যে নাম্বার থেকে সেন্ডমানি করেছেন সেই পেমেন্ট নাম্বারটি লিখুন।'
            : '⚠️ Please enter your payment sender number.'
        );
        return;
      }
      if (!cleanTrx) {
        setPaymentError(
          isBn
            ? '⚠️ অনুগ্রহ করে ট্রানজেকশন নাম্বারটি লিখুন।'
            : '⚠️ Please enter the Transaction Number.'
        );
        return;
      }
      if (onSubmitDuePaymentRequest) {
        onSubmitDuePaymentRequest(selectedInvoice.invoiceId, {
          amount: amountToPay,
          paymentMethod: payMethod,
          senderNumber: cleanSender || undefined,
          receiverNumber: isMfsMethod(payMethod) ? OFFICIAL_MFS_NUMBERS.join(' / ') : undefined,
          transactionId: cleanTrx,
          requestedAt: formatTimeBeforeDate(new Date()),
        });
        setRequestSuccess(true);
      }
      return;
    }

    const newPaidAmount = selectedInvoice.paidAmount + amountToPay;
    const newDueAmount = Math.max(0, selectedInvoice.totalCost - newPaidAmount);

    const updated: BookingInvoice = {
      ...selectedInvoice,
      paidAmount: newPaidAmount,
      dueAmount: newDueAmount,
      paymentMethod: payMethod,
      transactionId: trxId || (payMethod === 'Cash' ? 'CASH-COUNTER' : `TXN${Math.floor(10000000 + Math.random() * 90000000)}`),
      paymentStatus: newDueAmount === 0 ? 'Paid' : 'Pending',
      duePaymentRequest: undefined,
    };

    onUpdateInvoice(updated);
    setJustPaidAmount(amountToPay);
    setPaymentSuccess(true);
  };

  const effectiveDownloadTime = liveDownloadTime || selectedInvoice?.lastDownloadedAt || '';

  const stampReceiptDownloadTime = async (invoiceId: string) => {
    const nowTs = formatTimeBeforeDate(new Date());
    flushSync(() => {
      setLiveDownloadTime(nowTs);
    });
    onRecordDownloadTime?.(invoiceId, nowTs);
    await new Promise((resolve) => setTimeout(resolve, 70));
  };

  const handlePrintReceipt = async () => {
    if (!selectedInvoice || !selectedInvoice.paymentVerified) return;
    await stampReceiptDownloadTime(selectedInvoice.invoiceId);
    printDocument('due-payment-receipt', 'receipt', `পেমেন্ট রসিদ - ${selectedInvoice.invoiceId}`);
  };

  const handleDownloadReceiptPDF = async () => {
    if (!selectedInvoice || !selectedInvoice.paymentVerified) return;
    setIsExporting(true);
    try {
      await stampReceiptDownloadTime(selectedInvoice.invoiceId);
      await downloadDocumentAsPDF('due-payment-receipt', `TCTT-Receipt-${selectedInvoice.invoiceId}.pdf`, 'receipt');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadReceiptPNG = async () => {
    if (!selectedInvoice || !selectedInvoice.paymentVerified) return;
    setIsExporting(true);
    try {
      await stampReceiptDownloadTime(selectedInvoice.invoiceId);
      await downloadDocumentAsPNG('due-payment-receipt', `TCTT-Receipt-${selectedInvoice.invoiceId}.png`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (selectedInvoice ? setSelectedInvoiceId(null) : onClose())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 hidden sm:flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
              💳
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black tracking-tight truncate">
                {isBn ? 'বাকি টাকা পরিশোধ ও রসিদ সংগ্রহ' : 'Due Balance Payment & Receipt'}
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-200 truncate">
                {isBn ? 'নাম, মোবাইল নাম্বার, টিকিট নাম্বার অথবা ইনভয়েস দিয়ে সার্চ করুন' : 'Search by Name, Phone, Ticket Number, or Invoice ID'}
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

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2"
          >
            <label className="text-xs font-bold text-slate-700 block">
              {isBn ? '🔍 সঠিক নাম, মোবাইল নাম্বার অথবা টিকিট নাম্বার দিয়ে খুঁজুন:' : 'Search by exact Name, Phone, or Ticket Number:'}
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
                  className="w-full pl-11 pr-16 py-3 bg-white border-2 border-blue-300 focus:border-blue-600 rounded-xl text-sm font-semibold outline-none shadow-2xs"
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
                    className="absolute right-3 top-3 text-slate-500 hover:text-slate-700 text-xs font-bold bg-slate-100 rounded-full px-2.5 py-1 cursor-pointer"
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

          {/* EXACT SEARCH RESULTS ONLY — BLANK BELOW WHEN UNSEARCHED */}
          {!selectedInvoice && (
            exactResults.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {isBn ? `অনুসন্ধানের ফলাফল (${exactResults.length} টি পাওয়া গেছে):` : `Search Results (${exactResults.length} found):`}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
                  {exactResults.map((inv) => (
                    <div
                      key={inv.invoiceId}
                      onClick={() => handleSelectInvoice(inv)}
                      className="p-4 rounded-2xl border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-all cursor-pointer bg-white shadow-2xs space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <strong className="text-sm font-black text-slate-900 block">{inv.passengerName}</strong>
                          <span className="text-xs text-slate-500 font-mono">{inv.mobileNumber}</span>
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          inv.dueAmount > 0 
                            ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}>
                          {inv.dueAmount > 0 ? `বকেয়া: ৳${inv.dueAmount.toLocaleString()}` : 'সম্পূর্ণ পরিশোধিত'}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 font-medium">
                        <p className="truncate">গন্তব্য: <strong className="text-slate-800">{inv.destinationName}</strong></p>
                        <p className="text-[11px] text-slate-500">ইনভয়েস: <span className="font-mono">{inv.invoiceId}</span> | টিকিট: <span className="font-mono">{inv.ticketNumber}</span></p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-mono">সিট: {inv.selectedSeats.join(', ')}</span>
                        <span className="font-bold text-blue-600 flex items-center gap-1">
                          {inv.dueAmount > 0 ? (isBn ? 'বাকি টাকা দিন ➔' : 'Pay Due ➔') : (isBn ? 'রসিদ দেখুন ➔' : 'View Receipt ➔')}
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
          )}

          {/* SELECTED INVOICE DETAILS & DUE PAYMENT FORM */}
          {selectedInvoice && (
            <div className="space-y-6">
              
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceId(null)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isBn ? 'তালিকায় ফিরে যান' : 'Back to list'}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedInvoice.paymentVerified ? (
                    <>
                      <button
                        type="button"
                        onClick={handleDownloadReceiptPDF}
                        disabled={isExporting}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isExporting ? '...' : 'PDF'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadReceiptPNG}
                        disabled={isExporting}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Image className="w-3.5 h-3.5" />
                        <span>{isExporting ? '...' : 'PNG'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePrintReceipt}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isBn ? 'রসিদ প্রিন্ট' : 'Print Receipt'}</span>
                      </button>
                    </>
                  ) : (
                    <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 bg-amber-100 border border-amber-300 text-amber-900 rounded-lg text-xs font-bold">
                      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>
                        {isBn
                          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                          : 'Pending Verification'}
                      </span>
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-extrabold"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>{isBn ? 'কল করুন' : 'Call'}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* SUCCESS NOTICE IF JUST PAID */}
              {paymentSuccess && (
                <div className="bg-emerald-50 border-2 border-emerald-400 p-4 rounded-2xl flex items-center justify-between gap-3 text-emerald-900">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <strong className="text-sm block">
                        {isBn ? 'বাকি টাকা সফলভাবে পরিশোধ করা হয়েছে!' : 'Payment Successful!'}
                      </strong>
                      <p className="text-xs text-emerald-700">
                        {isBn 
                          ? `৳${justPaidAmount.toLocaleString()} টাকা গৃহীত হয়েছে। বর্তমান বকেয়া: ৳${selectedInvoice.dueAmount.toLocaleString()}`
                          : `৳${justPaidAmount.toLocaleString()} received. Current Due: ৳${selectedInvoice.dueAmount.toLocaleString()}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handlePrintReceipt}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {isBn ? 'আপডেট রসিদ প্রিন্ট করুন' : 'Print Updated Receipt'}
                  </button>
                </div>
              )}

              {/* PRINTABLE RECEIPT TEMPLATE */}
              <div id="due-payment-receipt" className="bg-linear-to-br from-slate-50 to-blue-50/40 p-5 sm:p-6 rounded-3xl border-2 border-blue-200 space-y-4 shadow-sm">
                
                {/* Header */}
                <div className="flex items-start justify-between border-b-2 border-dashed border-blue-200 pb-4">
                  <div>
                    <span className="text-xs font-black text-blue-700 uppercase tracking-widest block">
                      TOTO COMPANY TOUR & TRAVELS (TCTT)
                    </span>
                    <h3 className="text-lg font-black text-slate-900">
                      {isBn ? 'ভ্রমণ পেমেন্ট রসিদ ও ভাউচার' : 'Official Payment Receipt'}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      ইনভয়েস নম্বর: <strong className="text-slate-800">{selectedInvoice.invoiceId}</strong>
                    </span>
                  </div>

                  <div className="text-right space-y-0.5">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-black ${
                      selectedInvoice.dueAmount === 0
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}>
                      {selectedInvoice.dueAmount === 0 ? '✓ সম্পূর্ণ পরিশোধিত (Paid)' : `বকেয়া রয়েছে (৳${selectedInvoice.dueAmount})`}
                    </span>
                    <span className="block text-[10px] text-slate-600 font-num mt-1">
                      টিকিট কাটার সময় ও তারিখ: <strong className="text-slate-900">{selectedInvoice.createdAt}</strong>
                    </span>
                    <span className="block text-[10px] text-blue-800 font-num">
                      ডাউনলোড/প্রিন্ট সময় ও তারিখ: <strong>{effectiveDownloadTime || 'প্রিন্ট/ডাউনলোডে অটো বসবে'}</strong>
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-400 text-[10px] uppercase block">যাত্রীর বিবরণ</span>
                    <p>নামঃ <strong className="text-slate-900 font-bold">{selectedInvoice.passengerName}</strong></p>
                    <p>মোবাইলঃ <strong className="text-slate-900 font-mono">{selectedInvoice.mobileNumber}</strong></p>
                    <p>যাত্রী সংখ্যাঃ <strong className="text-slate-900">{selectedInvoice.passengerCount} জন</strong></p>
                    <p>সিট নম্বরঃ <strong className="text-rose-700 font-mono font-bold">{selectedInvoice.selectedSeats.join(', ')}</strong></p>
                  </div>

                  <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-400 text-[10px] uppercase block">ভ্রমণের তথ্য</span>
                    <p>গন্তব্যঃ <strong className="text-slate-900 font-bold">{selectedInvoice.destinationName}</strong></p>
                    <p>যাওয়া ও আসাঃ <strong className="text-slate-800">{selectedInvoice.departureDate} থেকে {selectedInvoice.returnDate}</strong></p>
                    <p>রওনা ও বাসঃ <strong className="text-slate-800">{selectedInvoice.departureTime} · {selectedInvoice.busNumber}</strong></p>
                    <p>টিকিট নম্বরঃ <strong className="text-blue-700 font-mono">{selectedInvoice.ticketNumber}</strong></p>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                    <span>সর্বমোট খরচ (Total Package Cost):</span>
                    <strong className="font-mono text-slate-900 text-sm">৳{selectedInvoice.totalCost.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 text-emerald-700 font-bold">
                    <span>ইতিমধ্যে পরিশোধিত (Paid Amount):</span>
                    <strong className="font-mono text-sm">৳{selectedInvoice.paidAmount.toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between py-1 text-slate-800">
                    <span>সর্বশেষ পেমেন্ট মেথড:</span>
                    <strong className="font-mono font-bold text-blue-700">
                      {selectedInvoice.paymentMethod} {selectedInvoice.transactionId ? `(${selectedInvoice.transactionId})` : ''}
                    </strong>
                  </div>
                  <div className={`flex justify-between p-2.5 rounded-lg font-black text-sm ${
                    selectedInvoice.dueAmount > 0 
                      ? 'bg-amber-100 text-amber-950 border border-amber-300' 
                      : 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                  }`}>
                    <span>বাকি টাকা (Due Balance):</span>
                    <span className="font-mono text-base">
                      {selectedInvoice.dueAmount > 0 ? `৳${selectedInvoice.dueAmount.toLocaleString()}` : '৳০ (পরিশোধিত)'}
                    </span>
                  </div>
                </div>

              </div>

              {/* DUE PAYMENT FORM */}
              {selectedInvoice.dueAmount > 0 ? (
                <div className="space-y-4">
                  {/* Show pending due payment submission status if traveler already sent one */}
                  {selectedInvoice.duePaymentRequest && (
                    <div className="bg-blue-50 border-2 border-blue-300 p-4 rounded-2xl text-xs text-blue-950 space-y-1">
                      <p className="font-black">
                        {isBn
                          ? `✓ বকেয়া পরিশোধের ট্রানজেকশন জমা আছে (৳${selectedInvoice.duePaymentRequest.amount.toLocaleString()})`
                          : `Due Payment Request Submitted (৳${selectedInvoice.duePaymentRequest.amount.toLocaleString()})`}
                      </p>
                      <p className="font-num text-[11px]">
                        মাধ্যম: <strong>{selectedInvoice.duePaymentRequest.paymentMethod}</strong> · TrxID:{' '}
                        <strong>{selectedInvoice.duePaymentRequest.transactionId}</strong>
                        {selectedInvoice.duePaymentRequest.senderNumber
                          ? ` · নাম্বার: ${selectedInvoice.duePaymentRequest.senderNumber}`
                          : ''}
                      </p>
                      {!isPortalAdmin && (
                        <p className="text-[11px] text-blue-800">
                          {isBn
                            ? 'অ্যাডমিন যাচাই করে অনুমোদন দিলে বকেয়া টাকা সমন্বয় হয়ে যাবে। প্রয়োজনে কল করুন।'
                            : 'Admin will verify and update your due balance shortly.'}
                        </p>
                      )}
                    </div>
                  )}

                  {requestSuccess && !isPortalAdmin && (
                    <div className="bg-emerald-50 border-2 border-emerald-400 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-emerald-950 text-xs">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="font-bold">
                          {isBn
                            ? 'বাকি টাকা পরিশোধের তথ্য সফলভাবে জমা হয়েছে! টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                            : 'Due payment details submitted! Pending Admin verification.'}
                        </span>
                      </div>
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{isBn ? `কল করুন: ${hotlinePhone}` : `Call: ${hotlinePhone}`}</span>
                      </a>
                    </div>
                  )}

                  <form onSubmit={handleProcessPayment} className="bg-white p-5 rounded-2xl border-2 border-emerald-300 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-black text-sm text-slate-900 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        <span>
                          {isPortalAdmin
                            ? isBn
                              ? 'বাকি টাকা পরিশোধ ফর্ম (অ্যাডমিন)'
                              : 'Due Amount Payment Form (Admin)'
                            : isBn
                              ? 'বাকি টাকা পরিশোধ করুন (গ্রাহক পেমেন্ট)'
                              : 'Pay Due Balance'}
                        </span>
                      </h4>
                      {!isPortalAdmin && (
                        <a
                          href={telHref}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>{isBn ? `সাহায্যের জন্য কল: ${hotlinePhone}` : `Call: ${hotlinePhone}`}</span>
                        </a>
                      )}
                    </div>

                    {paymentError && (
                      <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs font-bold text-rose-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          {isBn ? 'পরিশোধের পরিমাণ (টাকা) *' : 'Amount to Pay (BDT) *'}
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={selectedInvoice.dueAmount}
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 focus:border-emerald-500 rounded-xl text-base font-bold font-mono text-emerald-800 outline-none"
                          required
                        />
                        <span className="text-[11px] text-slate-500 mt-1 block">
                          সর্বোচ্চ বকেয়া: ৳{selectedInvoice.dueAmount.toLocaleString()}
                        </span>
                      </div>

                      {isPortalAdmin && (
                        <div>
                          <label className="text-xs font-bold text-slate-700 block mb-1">
                            {isBn ? 'ট্রানজেকশন আইডি (ঐচ্ছিক)' : 'Transaction ID (Optional)'}
                          </label>
                          <input
                            type="text"
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value)}
                            placeholder={payMethod === 'Cash' ? 'CASH-COUNTER' : 'e.g. 9J4K2L1...'}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono uppercase outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Payment Methods */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                        <span>{isBn ? 'পেমেন্ট মাধ্যম সিলেক্ট করুন *' : 'Select Payment Method *'}</span>
                        {!payMethod && (
                          <span className="text-[11px] font-semibold text-rose-500">
                            {isBn ? '(একটি নির্বাচন করুন)' : '(Select one)'}
                          </span>
                        )}
                      </label>

                      <div className={`grid gap-2 text-xs font-bold ${isPortalAdmin ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
                        {isPortalAdmin && (
                          <button
                            type="button"
                            onClick={() => setPayMethod('Cash')}
                            className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                              payMethod === 'Cash'
                                ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-300 shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50'
                            }`}
                          >
                            💵 Cash
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setPayMethod('bKash')}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            payMethod === 'bKash'
                              ? 'bg-[#d12053] text-white border-[#d12053] ring-2 ring-rose-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-rose-500 hover:bg-rose-50/50'
                          }`}
                        >
                          bKash
                        </button>

                        <button
                          type="button"
                          onClick={() => setPayMethod('Nagad')}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            payMethod === 'Nagad'
                              ? 'bg-[#f7941d] text-white border-[#f7941d] ring-2 ring-orange-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-orange-500 hover:bg-orange-50/50'
                          }`}
                        >
                          Nagad
                        </button>

                        <button
                          type="button"
                          onClick={() => setPayMethod('Rocket')}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            payMethod === 'Rocket'
                              ? 'bg-[#8c3494] text-white border-[#8c3494] ring-2 ring-purple-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-purple-500 hover:bg-purple-50/50'
                          }`}
                        >
                          Rocket
                        </button>

                        <button
                          type="button"
                          onClick={() => setPayMethod('Card/Bank')}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            payMethod === 'Card/Bank'
                              ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-blue-500 hover:bg-blue-50/50'
                          }`}
                        >
                          Card/Bank
                        </button>
                      </div>
                    </div>

                    {/* Customer MFS Send Money Notice & Inputs (when not Admin) */}
                    {!isPortalAdmin && isMfsMethod(payMethod) && (
                      <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-3">
                        <p className="text-xs sm:text-sm font-black text-slate-900">
                          &ldquo;01405-510511 অথবা 01961-462408 এ নাম্বারে সেন্ডমানি করোন।&rdquo;
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {OFFICIAL_MFS_NUMBERS.map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => handleCopyNumber(num)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-400 rounded-xl text-xs font-mono font-black text-slate-900 cursor-pointer hover:bg-amber-100"
                            >
                              <span>{num}</span>
                              {copiedMfsNumber === num ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-slate-500" />
                              )}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">
                              {isBn ? 'প্রেমেন্ট নাম্বার টি লিখুন *' : 'Enter Payment Number *'}
                            </label>
                            <input
                              type="tel"
                              value={senderNumber}
                              onChange={(e) => setSenderNumber(e.target.value)}
                              placeholder="01XXXXXXXXX"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono outline-none focus:border-blue-500"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">
                              {isBn ? 'টান্জেকশন নাম্বারটি লিখুন *' : 'Enter Transaction Number *'}
                            </label>
                            <input
                              type="text"
                              value={trxId}
                              onChange={(e) => setTrxId(e.target.value)}
                              placeholder="e.g. 9J4K2L1..."
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono uppercase outline-none focus:border-blue-500"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {!isPortalAdmin && payMethod === 'Card/Bank' && (
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          {isBn ? 'টান্জেকশন নাম্বারটি লিখুন *' : 'Enter Transaction Number *'}
                        </label>
                        <input
                          type="text"
                          value={trxId}
                          onChange={(e) => setTrxId(e.target.value)}
                          placeholder="Bank / Card Reference ID"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono uppercase outline-none"
                          required
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>
                        {isPortalAdmin
                          ? isBn
                            ? `৳${parseFloat(payAmount || '0').toLocaleString()} টাকা বাকি পরিশোধ সম্পন্ন করুন`
                            : `Confirm Due Payment of ৳${parseFloat(payAmount || '0').toLocaleString()}`
                          : isBn
                            ? `৳${parseFloat(payAmount || '0').toLocaleString()} টাকা বাকি পরিশোধের তথ্য জমা দিন`
                            : `Submit Due Payment Request (৳${parseFloat(payAmount || '0').toLocaleString()})`}
                      </span>
                    </button>
                  </form>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-2xl text-center text-xs font-bold text-emerald-800">
                  {isBn ? 'এই ইনভয়েসের কোনো বকেয়া নেই। সম্পূর্ণ টাকা পরিশোধিত রয়েছে।' : 'No due balance on this invoice. Fully paid.'}
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2 shrink-0 text-xs">
          <span className="text-slate-500 font-medium">
            Toto Company Tour & Travels · TCTT
          </span>
          <div className="flex items-center gap-2">
            {selectedInvoice && (
              <button
                type="button"
                onClick={() => setSelectedInvoiceId(null)}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isBn ? 'তালিকায় ব্যাক' : 'Back to List'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5"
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
