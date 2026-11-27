import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  ArrowLeft,
  CheckSquare,
  Square,
  Search,
  CheckCircle2,
  Clock,
  Ticket,
  Phone,
  MapPin,
  CreditCard,
  FolderSearch,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import { BookingInvoice, Language } from '../types/travel';

interface TicketConfirmFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: BookingInvoice[];
  onVerifyBookingPayment: (invoiceId: string, verified: boolean) => void;
  onOpenDocSearch?: () => void;
  lang: Language;
  canEdit?: boolean;
}

export const TicketConfirmFolderModal: React.FC<TicketConfirmFolderModalProps> = ({
  isOpen,
  onClose,
  bookings,
  onVerifyBookingPayment,
  onOpenDocSearch,
  lang,
  canEdit = true,
}) => {
  const isBn = lang === 'bn';
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'confirmed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setStatusFeedback(null);
      setFilterTab('all');
    }
  }, [isOpen]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => !b.paymentVerified).length,
    [bookings]
  );
  const confirmedCount = useMemo(
    () => bookings.filter((b) => Boolean(b.paymentVerified)).length,
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = bookings.filter((b) => {
      if (filterTab === 'pending' && b.paymentVerified) return false;
      if (filterTab === 'confirmed' && !b.paymentVerified) return false;
      if (!q) return true;
      return (
        b.invoiceId.toLowerCase().includes(q) ||
        b.ticketNumber.toLowerCase().includes(q) ||
        b.passengerName.toLowerCase().includes(q) ||
        b.mobileNumber.toLowerCase().includes(q) ||
        b.destinationName.toLowerCase().includes(q) ||
        (b.transactionId || '').toLowerCase().includes(q) ||
        (b.senderNumber || '').toLowerCase().includes(q) ||
        b.selectedSeats.join(',').toLowerCase().includes(q)
      );
    });

    // Show pending verification tickets at the top in "All" view
    return [...list].sort((a, b) => {
      const aVerified = Boolean(a.paymentVerified) ? 1 : 0;
      const bVerified = Boolean(b.paymentVerified) ? 1 : 0;
      return aVerified - bVerified;
    });
  }, [bookings, filterTab, searchQuery]);

  if (!isOpen) return null;

  const handleToggleConfirm = (invoice: BookingInvoice) => {
    if (!canEdit) return;
    const nextState = !Boolean(invoice.paymentVerified);
    onVerifyBookingPayment(invoice.invoiceId, nextState);
    setStatusFeedback(
      nextState
        ? isBn
          ? `✓ "${invoice.passengerName}" (${invoice.invoiceId}) এর টিকিট সফলভাবে কনফার্ম করা হয়েছে! গ্রাহকের সাইটে সাথে সাথে ডাউনলোড ও অনুমোদন চালু হয়েছে।`
          : `✓ Confirmed ticket "${invoice.invoiceId}" for ${invoice.passengerName}.`
        : isBn
          ? `"${invoice.passengerName}" (${invoice.invoiceId}) এর কনফার্ম টিক তুলে নেওয়া হয়েছে।`
          : `Unchecked confirmation for "${invoice.invoiceId}".`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[93vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-linear-to-r from-emerald-800 via-teal-800 to-slate-900 text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/30 border border-emerald-300/40 flex items-center justify-center shrink-0">
              <CheckSquare className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                {isBn
                  ? 'টিকিট কনফার্ম (টিক চিহ্ন) ফোল্ডার'
                  : 'Ticket Confirmation (Tick) Folder'}
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-100 truncate">
                {isBn
                  ? 'পেমেন্ট যাচাই করে টিক চিহ্ন (✓) দিন — সাথে সাথে গ্রাহকের টিকিট কনফার্ম ও ডাউনলোড চালু হবে'
                  : 'Tick to confirm payment & unlock instant ticket download for the customer'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Filter Tabs & Search */}
        <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterTab('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  filterTab === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isBn ? `সকল টিকিট (${bookings.length})` : `All Tickets (${bookings.length})`}
              </button>

              <button
                type="button"
                onClick={() => setFilterTab('pending')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  filterTab === 'pending'
                    ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                    : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `টিক বাকি / অপেক্ষমাণ (${pendingCount})`
                    : `Pending Tick (${pendingCount})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFilterTab('confirmed')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  filterTab === 'confirmed'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `কনফার্মড টিকিট ✓ (${confirmedCount})`
                    : `Confirmed ✓ (${confirmedCount})`}
                </span>
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'নাম, মোবাইল, ইনভয়েস বা TrxID খুঁজুন...'
                    : 'Search name, phone, invoice, TrxID...'
                }
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {statusFeedback && (
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{statusFeedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusFeedback(null)}
                className="text-emerald-700 hover:text-emerald-950 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Ticket List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 bg-slate-100/70">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((inv) => {
              const isConfirmed = Boolean(inv.paymentVerified);
              return (
                <div
                  key={inv.invoiceId}
                  className={`rounded-2xl border-2 p-4 sm:p-5 bg-white shadow-2xs transition-all ${
                    isConfirmed
                      ? 'border-emerald-300/90 bg-emerald-50/15'
                      : 'border-amber-300 bg-amber-50/20'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Passenger & Ticket Info */}
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border ${
                            isConfirmed
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              : 'bg-amber-100 text-amber-950 border-amber-300'
                          }`}
                        >
                          {isConfirmed ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{isBn ? '✓ টিকিট কনফার্মড' : '✓ Ticket Confirmed'}</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5 text-amber-700" />
                              <span>{isBn ? '⏳ কনফার্ম টিক বাকি' : '⏳ Pending Confirmation'}</span>
                            </>
                          )}
                        </span>

                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-[11px] font-mono-numbers font-bold">
                          {inv.invoiceId}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-mono-numbers font-bold inline-flex items-center gap-1">
                          <Ticket className="w-3 h-3 text-slate-500" />
                          {inv.ticketNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-mono-numbers font-extrabold">
                          {isBn ? 'সিট:' : 'Seats:'} {inv.selectedSeats.join(', ')}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <h3 className="text-base font-black text-slate-900">
                          {inv.passengerName}
                        </h3>
                        <span className="text-xs font-mono-numbers font-bold text-slate-700 inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          {inv.mobileNumber}
                        </span>
                        <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-600" />
                          {inv.destinationName}
                        </span>
                      </div>

                      {/* Financial & TrxID Summary */}
                      <div className="flex flex-wrap items-center gap-2 text-xs pt-0.5">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-mono-numbers font-bold text-slate-800">
                          {isBn ? 'মোট:' : 'Total:'} ৳{inv.totalCost.toLocaleString('en-IN')}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono-numbers font-bold text-emerald-800">
                          {isBn ? 'জমা:' : 'Paid:'} ৳{inv.paidAmount.toLocaleString('en-IN')}
                        </span>
                        {inv.dueAmount > 0 && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 font-mono-numbers font-bold text-amber-900">
                            {isBn ? 'বকেয়া:' : 'Due:'} ৳{inv.dueAmount.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 font-semibold text-indigo-900 inline-flex items-center gap-1">
                          <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                          {inv.paymentMethod}
                          {inv.transactionId ? ` · TrxID: ${inv.transactionId}` : ''}
                        </span>
                        {inv.senderNumber && (
                          <span className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 font-mono-numbers font-semibold text-teal-900">
                            {inv.senderNumber} ➔ {inv.receiverNumber || '01405-510511 / 01961-462408'}
                          </span>
                        )}
                      </div>

                      {inv.duePaymentRequest && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-bold">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>
                            {isBn ? 'গ্রাহকের বকেয়া পরিশোধ অনুরোধ:' : 'Customer due claim:'} ৳
                            {inv.duePaymentRequest.amount.toLocaleString()} (
                            {inv.duePaymentRequest.paymentMethod} ·{' '}
                            {inv.duePaymentRequest.transactionId} ·{' '}
                            {inv.duePaymentRequest.senderNumber})
                          </span>
                        </div>
                      )}

                      {isConfirmed && (inv.verifiedBy || inv.verifiedAt) && (
                        <p className="text-[11px] font-semibold text-emerald-800 inline-flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            {isBn ? 'কনফার্ম করেছেন:' : 'Confirmed by:'}{' '}
                            <strong>{inv.verifiedBy || 'Staff'}</strong>
                            {inv.verifiedAt ? ` (${inv.verifiedAt})` : ''}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Right: Prominent Confirmation Tick Box & Doc View */}
                    <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => handleToggleConfirm(inv)}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-black border-2 transition-all cursor-pointer shadow-xs min-w-[220px] ${
                          isConfirmed
                            ? 'bg-emerald-600 hover:bg-rose-600 text-white border-emerald-700 hover:border-rose-700'
                            : 'bg-amber-400 hover:bg-emerald-600 text-slate-950 hover:text-white border-amber-500 hover:border-emerald-700'
                        }`}
                      >
                        {isConfirmed ? (
                          <CheckSquare className="w-5 h-5 shrink-0" />
                        ) : (
                          <Square className="w-5 h-5 shrink-0" />
                        )}
                        <span>
                          {isConfirmed
                            ? isBn
                              ? 'কনফার্মড ✓ (টিক তুলুন)'
                              : 'Confirmed ✓ (Untick)'
                            : isBn
                              ? 'টিকিট কনফার্ম টিক দিন'
                              : 'Tick to Confirm Ticket'}
                        </span>
                      </button>

                      {onOpenDocSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenDocSearch();
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold cursor-pointer transition-colors"
                        >
                          <FolderSearch className="w-3.5 h-3.5 text-blue-700" />
                          <span>{isBn ? 'রসিদ ও টিকিট দেখুন' : 'View Ticket / Invoice'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center space-y-2">
              <CheckSquare className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-800">
                {isBn
                  ? 'এই তালিকায় কোনো টিকিট পাওয়া যায়নি'
                  : 'No tickets found in this list'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isBn
                  ? 'নতুন কোনো যাত্রী টিকিট বুকিং করলে সাথে সাথে এখানে চলে আসবে এবং আপনি এক ক্লিকে টিক চিহ্ন দিয়ে টিকিট কনফার্ম করতে পারবেন।'
                  : 'New customer bookings will appear here instantly for confirmation.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ড্যাশবোর্ডে ফিরুন' : 'Back to Dashboard'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
