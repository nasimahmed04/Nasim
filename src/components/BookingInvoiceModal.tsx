import React, { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { 
  X, CheckCircle, Shield, CreditCard, 
  Check, ArrowRight, Printer, Ticket as TicketIcon, 
  FileText, Bus, QrCode, Lock, AlertCircle, ArrowLeft, Star, Download,
  Smartphone, Copy, PhoneCall
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  downloadDocumentAsPNG,
  downloadDocumentAsPDF,
  printDocument,
  formatTimeBeforeDate,
} from '../utils/documentExport';
import { TCTT_LOGO_BASE64 } from '../data/logoBase64';
import { TourPackage, PassengerCategory, PaymentMethod, BookingInvoice, Language, StaffSession } from '../types/travel';
import { INITIAL_PACKAGES } from '../data/travelData';
import { SteeringWheel3D } from './SteeringWheel3D';
import { BusTicketCard } from './BusTicketCard';

const OFFICIAL_MFS_NUMBERS = ['01405-510511', '01961-462408'] as const;
type MfsMethod = 'bKash' | 'Nagad' | 'Rocket';
const isMfsPaymentMethod = (m: PaymentMethod | ''): m is MfsMethod =>
  m === 'bKash' || m === 'Nagad' || m === 'Rocket';

interface BookingInvoiceModalProps {
  pkg: TourPackage | null;
  initialSeats: string[];
  lang: Language;
  packages?: TourPackage[];
  liveInvoices?: BookingInvoice[];
  staffSession?: StaffSession | null;
  bookingSource?: 'traveler' | 'admin';
  hotlinePhone?: string;
  onClose: () => void;
  onConfirmBooking: (invoice: BookingInvoice) => void;
  onRecordDownloadTime?: (invoiceId: string, downloadedAt: string) => void;
  onOpenDuePayment?: () => void;
}

export const BookingInvoiceModal: React.FC<BookingInvoiceModalProps> = ({
  pkg: initialPkg,
  initialSeats,
  lang,
  packages = INITIAL_PACKAGES,
  liveInvoices = [],
  staffSession = null,
  bookingSource = 'traveler',
  hotlinePhone = '01700-000000',
  onClose,
  onConfirmBooking,
  onRecordDownloadTime,
  onOpenDuePayment,
}) => {
  const isBn = lang === 'bn';

  // Listen for Escape key to close modal reliably
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Selected tour package inside Invoice Add
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    initialPkg?.id || packages[0]?.id || 'coxs-bazar-deluxe'
  );

  // Form State - Empty by default as requested
  const [passengerName, setPassengerName] = useState('');
  const [passengerAge, setPassengerAge] = useState<string>('');
  const [passengerCategory, setPassengerCategory] = useState<PassengerCategory | ''>('');
  const [mobileNumber, setMobileNumber] = useState('');
  
  // Selected seats inside Invoice Add (Tapped green seats turn RED)
  const [selectedSeats, setSelectedSeats] = useState<string[]>(
    initialSeats.length > 0 ? initialSeats : []
  );

  // Passenger count starts completely blank ('') like name and age
  const [passengerCountInput, setPassengerCountInput] = useState<string>(
    initialSeats.length > 0 ? initialSeats.length.toString() : ''
  );

  // Partial or full payment & due amount handling:
  // "পরিশোধিত টাকা (Paid)/ : সব সময় ০ থাকবে যে পরযন্ত সংখা না বসাবো"
  const [customPaidAmount, setCustomPaidAmount] = useState<string>('');
  
  // Payment Method: Cash is in front of bKash, nothing is auto-selected until user taps
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [trxId, setTrxId] = useState('');

  // Customer MFS sender payment number (when traveler chooses bKash / Nagad / Rocket)
  const [senderMfsNumber, setSenderMfsNumber] = useState('');
  const [copiedMfsNumber, setCopiedMfsNumber] = useState<string | null>(null);

  // Post-booking view state: 'ticket' or 'invoice'
  const [isBookedSuccess, setIsBookedSuccess] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<BookingInvoice | null>(null);
  const [activeDocumentView, setActiveDocumentView] = useState<'ticket' | 'invoice'>('ticket');
  const [formValidationError, setFormValidationError] = useState<string | null>(null);
  const [liveDownloadTime, setLiveDownloadTime] = useState<string>('');

  // Sync state whenever modal opens with a new initialPkg or initialSeats
  useEffect(() => {
    if (initialPkg) {
      setSelectedPkgId(initialPkg.id);
      setSelectedSeats(initialSeats.length > 0 ? initialSeats : []);
      setPassengerCountInput(initialSeats.length > 0 ? initialSeats.length.toString() : '');
      setPassengerName('');
      setPassengerAge('');
      setPassengerCategory('');
      setMobileNumber('');
      setCustomPaidAmount('');
      setTrxId('');
      setPaymentMethod('');
      setSenderMfsNumber('');
      setCopiedMfsNumber(null);
      setIsBookedSuccess(false);
      setGeneratedInvoice(null);
      setFormValidationError(null);
      setLiveDownloadTime('');
    }
  }, [initialPkg, initialSeats]);

  if (!initialPkg) return null;

  const currentPkg = packages.find(p => p.id === selectedPkgId) || initialPkg || packages[0];

  // Values
  const destinationName = isBn ? currentPkg.destination : currentPkg.englishDestination;
  const travelDate = `${currentPkg.departureDate} ${isBn ? 'থেকে' : 'to'} ${currentPkg.returnDate}`;
  const currentDate = formatTimeBeforeDate(new Date());

  // Dynamic calculation strictly per user rules:
  // - সিংগেল (Single) & বন্ধু মহল (Friends Group): base rate × count
  // - কাপল (Couple): couple rate × count
  // - ফ্যামিলি (Family): family rate × count
  const getUnitRateAndTotal = () => {
    let unitRate = currentPkg.basePriceSingle;
    let categoryLabel = isBn ? 'ক্যাটাগরি নির্বাচন করুন' : 'Select Category';

    if (passengerCategory === 'single') {
      unitRate = currentPkg.basePriceSingle;
      categoryLabel = isBn ? 'সিংগেল (জনপ্রতি)' : 'Single (Per person)';
    } else if (passengerCategory === 'friends') {
      unitRate = currentPkg.basePriceFriends;
      categoryLabel = isBn ? 'বন্ধু মহল (জনপ্রতি)' : 'Friends Group (Per person)';
    } else if (passengerCategory === 'couple') {
      unitRate = currentPkg.basePriceCouple;
      categoryLabel = isBn ? 'কাপল প্যাকেজ' : 'Couple Package';
    } else if (passengerCategory === 'family') {
      unitRate = currentPkg.basePriceFamily;
      categoryLabel = isBn ? 'ফ্যামিলি প্যাকেজ' : 'Family Package';
    }

    const countParsed = parseInt(passengerCountInput);
    const count = !isNaN(countParsed) && countParsed > 0 ? countParsed : (selectedSeats.length > 0 ? selectedSeats.length : 0);
    const total = passengerCategory ? unitRate * (count > 0 ? count : 1) : 0;
    const formulaDisplay = passengerCategory && count > 0 
      ? `৳${unitRate.toLocaleString()} × ${count} = ৳${total.toLocaleString()}`
      : (passengerCategory ? `৳${unitRate.toLocaleString()} × ১ = ৳${unitRate.toLocaleString()}` : (isBn ? 'ক্যাটাগরি ও সংখ্যা নির্বাচন করুন' : 'Select category & count'));

    return { unitRate, count, total, formulaDisplay, categoryLabel };
  };

  const { unitRate, count: passengerCount, total, formulaDisplay, categoryLabel } = getUnitRateAndTotal();

  // Calculate paid & due:
  // "পরিশোধিত টাকা (Paid)/ : সব সময় ০ থাকবে যে পরযন্ত সংখা না বসাবো"
  // "বাকি টাকা (Due Balance): এখানে সিলেট কিত টাকা প্রেমেন্ট করার আগ পরযন্ত দেখাবে"
  const paidVal = customPaidAmount !== '' ? parseFloat(customPaidAmount) || 0 : 0;
  const dueVal = Math.max(0, total - paidVal);

  // Seat toggle logic directly on the bus seat map:
  // - All available seats are Green (#2e7d32) with STAR icon ★!
  // - When tapped: turns RED (#d32f2f) and its seat number is added to selectedSeats!
  // - If clicked again: unselects back to green.
  const handleSeatClick = (seatNumber: string, isAlreadyBooked: boolean) => {
    if (isAlreadyBooked) {
      setFormValidationError(isBn 
        ? `সিট ${seatNumber} ইতিমধ্যে বুকিং সম্পন্ন হয়েছে! এডমিন ছাড়া কেউ এই সিট আনলক করতে পারবে না।` 
        : `Seat ${seatNumber} is already booked! Only an Admin can unlock this seat.`);
      return;
    }
    setFormValidationError(null);

    const isPerPersonCategory =
      passengerCategory === 'single' ||
      passengerCategory === 'friends' ||
      (passengerCategory === 'family' && currentPkg.basePriceFamily === currentPkg.basePriceSingle) ||
      !passengerCategory;

    if (selectedSeats.includes(seatNumber)) {
      const nextSeats = selectedSeats.filter(s => s !== seatNumber);
      setSelectedSeats(nextSeats);
      if (isPerPersonCategory) {
        setPassengerCountInput(nextSeats.length > 0 ? nextSeats.length.toString() : '');
      }
    } else {
      const nextSeats = [...selectedSeats, seatNumber];
      setSelectedSeats(nextSeats);
      if (isPerPersonCategory) {
        setPassengerCountInput(nextSeats.length.toString());
      }
    }
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidationError(null);

    // 1. Check Passenger Name
    if (!passengerName.trim()) {
      setFormValidationError(isBn ? '⚠️ অনুগ্রহ করে যাত্রীর পুরো নাম লিখুন।' : '⚠️ Please enter passenger full name.');
      return;
    }

    // 2. Check Age (বাধ্যতামূলক)
    const parsedAge = parseInt(passengerAge.trim(), 10);
    if (!passengerAge.trim() || isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setFormValidationError(isBn ? '⚠️ অনুগ্রহ করে যাত্রীর সঠিক বয়স লিখুন।' : '⚠️ Please enter passenger valid age.');
      return;
    }

    // 3. Check Mobile Number (বাধ্যতামূলক)
    const cleanMobile = mobileNumber.trim();
    if (!cleanMobile || cleanMobile.replace(/\D/g, '').length < 6) {
      setFormValidationError(isBn ? '⚠️ অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।' : '⚠️ Please enter a valid mobile number.');
      return;
    }

    // 4. Check Passenger Category
    if (!passengerCategory) {
      setFormValidationError(isBn ? '⚠️ অনুগ্রহ করে যাত্রীর ধরন (ক্যাটাগরি ড্রপ ডাউন) সিলেক্ট করুন।' : '⚠️ Please select passenger category.');
      return;
    }

    // 5. Check Seats
    if (selectedSeats.length === 0) {
      setFormValidationError(isBn ? '⚠️ বাসের সিট ম্যাপ থেকে অন্তত একটি সবুজ সিট সিলেক্ট করুন (ক্লিক করলে লাল হবে)।' : '⚠️ Please select at least one seat from the map.');
      return;
    }

    // 6. Check Payment Method (বাধ্যতামূলক)
    if (!paymentMethod) {
      setFormValidationError(
        isBn
          ? '⚠️ অনুগ্রহ করে একটি পেমেন্ট করার মাধ্যম (Payment Method) সিলেক্ট করুন।'
          : '⚠️ Please select a payment method.'
      );
      return;
    }

    // 7. Customer online booking validation
    const cleanSenderMfs = senderMfsNumber.trim();
    if (bookingSource === 'traveler' && isMfsPaymentMethod(paymentMethod)) {
      if (!cleanSenderMfs || cleanSenderMfs.replace(/\D/g, '').length < 6) {
        setFormValidationError(
          isBn
            ? '⚠️ অনুগ্রহ করে যে নাম্বার থেকে সেন্ডমানি করেছেন সেই পেমেন্ট নাম্বারটি লিখুন।'
            : '⚠️ Please enter the mobile payment number you sent money from.'
        );
        return;
      }
    }

    const cleanTrxId = trxId.trim();
    if (bookingSource === 'traveler' && !cleanTrxId) {
      setFormValidationError(
        isMfsPaymentMethod(paymentMethod)
          ? isBn
            ? '⚠️ অনুগ্রহ করে ট্রানজেকশন নাম্বারটি লিখুন (এটি ছাড়া টিকিট কাটা যাবে না)।'
            : '⚠️ Please enter the Transaction Number (required to book ticket).'
          : isBn
            ? '⚠️ গ্রাহক ওয়েবসাইট থেকে টিকিট কাটতে হলে অবশ্যই পেমেন্ট ট্রানজেকশন আইডি (Transaction ID) দিতে হবে!'
            : '⚠️ Transaction ID is required to book a ticket from the website.'
      );
      return;
    }

    // 8. Compute authoritative values
    const activeCategory = passengerCategory;
    const countNum = parseInt(passengerCountInput) || (selectedSeats.length > 0 ? selectedSeats.length : 1);
    const activePayment = paymentMethod;
    const activeMobile = cleanMobile;
    const activeAge = parsedAge;

    const uniqueTimestamp = Date.now().toString().slice(-6);
    const uniqueRand = Math.floor(1000 + Math.random() * 9000);
    const invoiceId = `TCTT-${new Date().getFullYear()}-${uniqueTimestamp}-${uniqueRand}`;
    const ticketNumber = `TKT-${Date.now().toString().slice(-7)}-${Math.floor(100 + Math.random() * 900)}`;

    const issuedByRole: 'admin' | 'member' | 'public' =
      bookingSource === 'admin' && staffSession
        ? staffSession.role === 'admin'
          ? 'admin'
          : 'member'
        : 'public';
    const issuedByName =
      issuedByRole === 'public' ? undefined : staffSession?.name || (issuedByRole === 'admin' ? 'Admin' : 'Member');
    const issuedByLabel =
      issuedByRole === 'admin'
        ? `A: ${issuedByName}`
        : issuedByRole === 'member'
          ? `M: ${issuedByName}`
          : 'P:';

    const isInstantVerified = bookingSource === 'admin' && Boolean(staffSession);
    const bookedAtTimestamp = formatTimeBeforeDate(new Date());

    const newInvoice: BookingInvoice = {
      invoiceId,
      ticketNumber,
      createdAt: bookedAtTimestamp,
      packageId: currentPkg.id,
      destinationName,
      departureDate: currentPkg.departureDate,
      returnDate: currentPkg.returnDate,
      departureTime: currentPkg.departureTime,
      busNumber: currentPkg.busNumber,
      fromLocation: currentPkg.fromLocation,
      toLocation: currentPkg.toLocation,
      passengerName: passengerName.trim(),
      passengerAge: activeAge,
      passengerCount: countNum,
      passengerCategory: activeCategory,
      mobileNumber: activeMobile,
      selectedSeats,
      unitRate,
      rateFormula: formulaDisplay,
      totalCost: total,
      paidAmount: paidVal,
      dueAmount: dueVal,
      paymentMethod: activePayment,
      senderNumber:
        bookingSource === 'traveler' && isMfsPaymentMethod(activePayment)
          ? cleanSenderMfs || undefined
          : undefined,
      receiverNumber:
        bookingSource === 'traveler' && isMfsPaymentMethod(activePayment)
          ? OFFICIAL_MFS_NUMBERS.join(' / ')
          : undefined,
      transactionId:
        cleanTrxId ||
        (activePayment === 'Cash'
          ? 'CASH-COUNTER'
          : `TXN${Math.floor(10000000 + Math.random() * 90000000)}`),
      paymentStatus: dueVal === 0 ? 'Paid' : 'Pending',
      status: 'Confirmed',
      issuedByRole,
      issuedByName,
      issuedByLabel,
      paymentVerified: isInstantVerified,
      verifiedBy: isInstantVerified ? staffSession?.name : undefined,
      verifiedAt: isInstantVerified ? bookedAtTimestamp : undefined,
    };

    setGeneratedInvoice(newInvoice);
    setLiveDownloadTime('');
    setIsBookedSuccess(true);
    onConfirmBooking(newInvoice);

    // Scroll to top of modal container so ticket & invoice are immediately in view
    setTimeout(() => {
      const modalScroll = document.querySelector('#booking-modal-container > div.overflow-y-auto');
      if (modalScroll) {
        modalScroll.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);

    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // safe fallback
    }
  };

  // Exporting state and feedback
  const [isExportingDoc, setIsExportingDoc] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setExportFeedback(msg);
    setTimeout(() => setExportFeedback(null), 3500);
  };

  const isActiveInvoiceApproved = (() => {
    if (!generatedInvoice) return false;
    const active =
      liveInvoices.find((inv) => inv.invoiceId === generatedInvoice.invoiceId) ||
      generatedInvoice;
    return Boolean(active.paymentVerified) || bookingSource === 'admin';
  })();

  const stampDownloadTimestampNow = async (invoiceId: string): Promise<string> => {
    const nowTs = formatTimeBeforeDate(new Date());
    flushSync(() => {
      setLiveDownloadTime(nowTs);
    });
    onRecordDownloadTime?.(invoiceId, nowTs);
    // Allow QR canvas/image and print DOM one short frame to repaint with exact new timestamp
    await new Promise((resolve) => setTimeout(resolve, 90));
    return nowTs;
  };

  // Direct clean cross-browser Print handler
  const handlePrint = async () => {
    if (!generatedInvoice) return;
    if (!isActiveInvoiceApproved) {
      showFeedback(
        isBn
          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
          : 'Pending verification · Print & download unlocks once verified. Call if unable to print within 5 mins.'
      );
      return;
    }
    await stampDownloadTimestampNow(generatedInvoice.invoiceId);
    printDocument('printable-document', activeDocumentView);
  };

  // High-fidelity PNG download with exact colors preserved
  const handleDownloadPNG = async () => {
    if (!generatedInvoice) return;
    if (!isActiveInvoiceApproved) {
      showFeedback(
        isBn
          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
          : 'Pending verification · Print & download unlocks once verified. Call if unable to print within 5 mins.'
      );
      return;
    }
    try {
      setIsExportingDoc(true);
      await stampDownloadTimestampNow(generatedInvoice.invoiceId);
      const docType = activeDocumentView === 'ticket' ? 'Ticket' : 'Invoice';
      const safePassengerName = (generatedInvoice.passengerName || 'Customer').replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, '_');
      const fileName = `TCTT-${docType}-${safePassengerName}-${generatedInvoice.ticketNumber}.png`;
      const ok = await downloadDocumentAsPNG('printable-document', fileName);
      if (ok) {
        showFeedback(isBn ? '✓ PNG ফাইল সফলভাবে ডাউনলোড হয়েছে!' : '✓ PNG downloaded successfully!');
      } else {
        showFeedback(isBn ? 'PNG প্রস্তুতি ব্যর্থ হয়েছে।' : 'Failed to generate PNG.');
      }
    } catch (err) {
      console.error('PNG error:', err);
      showFeedback(isBn ? 'PNG ডাউনলোড ত্রুটি।' : 'PNG download error.');
    } finally {
      setIsExportingDoc(false);
    }
  };

  // PDF download with exact dimensions requested by user:
  // - Invoice: A5 size [148mm × 210mm]
  // - Ticket: Height 3.87 inch × Width 8.2 inch [208.28mm × 98.298mm]
  const handleDownloadPDF = async () => {
    if (!generatedInvoice) return;
    if (!isActiveInvoiceApproved) {
      showFeedback(
        isBn
          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
          : 'Pending verification · Print & download unlocks once verified. Call if unable to print within 5 mins.'
      );
      return;
    }
    try {
      setIsExportingDoc(true);
      await stampDownloadTimestampNow(generatedInvoice.invoiceId);
      const docType = activeDocumentView === 'ticket' ? 'ticket' : 'invoice';
      const safePassengerName = (generatedInvoice.passengerName || 'Customer').replace(/[^a-zA-Z0-9_\u0980-\u09FF]/g, '_');
      const fileName = `TCTT-${docType === 'ticket' ? 'Ticket' : 'Invoice'}-${safePassengerName}-${generatedInvoice.ticketNumber}.pdf`;
      const ok = await downloadDocumentAsPDF('printable-document', fileName, docType);
      if (ok) {
        showFeedback(isBn ? '✓ PDF ফাইল সঠিক মাপে ডাউনলোড হয়েছে!' : '✓ PDF downloaded successfully!');
      } else {
        showFeedback(isBn ? 'PDF প্রস্তুতি ব্যর্থ হয়েছে।' : 'Failed to generate PDF.');
      }
    } catch (err) {
      console.error('PDF generation error:', err);
      showFeedback(isBn ? 'PDF ডাউনলোড ত্রুটি।' : 'PDF download error.');
    } finally {
      setIsExportingDoc(false);
    }
  };

  const handleSelectPaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setFormValidationError(null);
  };

  const handleCopyMfsNumber = (num: string) => {
    const rawDigits = num.replace(/-/g, '');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(rawDigits).catch(() => {});
    }
    setCopiedMfsNumber(num);
    setTimeout(() => setCopiedMfsNumber(null), 2000);
  };

  const standardRows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

  return (
    <div 
      id="booking-modal-backdrop"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      
      {/* Modal Container */}
      <div 
        id="booking-modal-container"
        className="bg-white rounded-2xl max-w-6xl w-full shadow-2xl border border-slate-300 overflow-hidden flex flex-col max-h-[96vh] animate-in fade-in zoom-in-95 duration-150"
      >
        
        {/* Top Header - with prominent Back / Cancel button */}
        <div className="bg-[#1877f2] text-white p-3.5 sm:p-4 shrink-0 flex items-center justify-between no-print border-b border-blue-600 shadow-xs">
          
          <div className="flex items-center gap-3">
            {/* Explicit Back / Cancel Button */}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer border border-white/30"
              title={isBn ? 'ফিরে যান / বাতিল করুন' : 'Go Back / Cancel'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক / বাতিল' : 'Back'}</span>
            </button>

            <img
              src="/assets/aistudio/Logo_1f6b561d.jpg"
              alt="TCTT Logo"
              className="w-9 h-9 rounded-full border-2 border-white/80 object-cover"
            />
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span>{isBookedSuccess ? (isBn ? 'টিকেট ও ইনভয়েস প্রস্তুত' : 'Ticket & Invoice Ready') : '+ Invoice Add (টিকেট ও ইনভয়েস তৈরি)'}</span>
                <span className="text-xs bg-white text-blue-700 font-bold px-2 py-0.5 rounded-full">TCTT</span>
              </h2>
            </div>
          </div>

          {/* Close X Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/90 hover:text-white rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 bg-slate-50/50">
          
          {/* ============================================================== */}
          {/* POST-BOOKING SUCCESS VIEW (WITH TICKET & INVOICE PRINTS)       */}
          {/* ============================================================== */}
          {isBookedSuccess && generatedInvoice ? (() => {
            const activeInvoice =
              liveInvoices.find((inv) => inv.invoiceId === generatedInvoice.invoiceId) ||
              generatedInvoice;
            const isTicketApproved =
              Boolean(activeInvoice.paymentVerified) || bookingSource === 'admin';
            const effectiveDownloadTimestamp =
              liveDownloadTime || activeInvoice.lastDownloadedAt || '';
            const telHref = `tel:${
              hotlinePhone
                .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
                .replace(/[^+\d]/g, '') || '01961462408'
            }`;

            return (
            <div className="space-y-6">
              
              {/* Success / Approval Alert Banner */}
              <div
                className={`border-2 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print ${
                  isTicketApproved
                    ? 'bg-emerald-50 border-emerald-400'
                    : 'bg-amber-50 border-amber-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  {isTicketApproved ? (
                    <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <h4
                      className={`font-bold text-sm ${
                        isTicketApproved ? 'text-emerald-950' : 'text-amber-950'
                      }`}
                    >
                      {isTicketApproved
                        ? isBn
                          ? 'বুকিং ও পেমেন্ট সফলভাবে অনুমোদিত হয়েছে!'
                          : 'Booking & Payment Verified!'
                        : isBn
                          ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                          : 'Pending Verification · Print & download will unlock once verified. Please call if unable to print within 5 minutes.'}
                    </h4>
                    <p
                      className={`text-xs ${
                        isTicketApproved ? 'text-emerald-800' : 'text-amber-900'
                      }`}
                    >
                      {isTicketApproved
                        ? isBn
                          ? 'সিটগুলো স্থায়ীভাবে লাল চিহ্নিত হয়েছে। নিচে থেকে বাসের টিকিট ও ইনভয়েস ডাউনলোড বা প্রিন্ট করুন।'
                          : 'Seats are locked Red. You can download or print your Ticket and Invoice below.'
                        : isBn
                          ? `আপনার ট্রানজেকশন আইডি (${activeInvoice.transactionId}) জমা হয়েছে। যাচাই হয়ে গেলে এখান থেকে অথবা "টিকিট ডাউনলোড" অপশনে নাম, নাম্বার ও টিকিট নাম্বার দিয়ে সার্চ করে টিকিট ও ইনভয়েস ২টাই নামাতে পারবেন।`
                          : `Transaction ID (${activeInvoice.transactionId}) submitted. Once verified, you can search by Name, Number, or Ticket Number in Ticket Download to download both Ticket & Invoice.`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-col items-end gap-1.5 shrink-0">
                  <span className="text-xs font-mono font-bold bg-white text-slate-900 px-3 py-1.5 rounded-lg border border-slate-300 block">
                    {activeInvoice.ticketNumber}
                  </span>
                  {!isTicketApproved && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{isBn ? `কল করুন: ${hotlinePhone}` : `Call: ${hotlinePhone}`}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* View Switcher Tabs: Bus Ticket vs Invoice */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2 no-print">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveDocumentView('ticket')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeDocumentView === 'ticket'
                        ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <TicketIcon className="w-4 h-4" />
                    <span>{isBn ? '🎫 বাসের টিকিট (Bus Ticket Pass)' : '🎫 Bus Ticket Pass'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveDocumentView('invoice')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeDocumentView === 'invoice'
                        ? 'bg-[#1877f2] text-white shadow-md ring-2 ring-blue-300'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>{isBn ? '🧾 অফিসিয়াল ইনভয়েস (Invoice)' : '🧾 Official Invoice'}</span>
                  </button>
                </div>

                {/* 3 Export Actions: Only enabled once Admin/Member ticks payment verified! */}
                {isTicketApproved ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      disabled={isExportingDoc}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer hover:shadow-lg disabled:opacity-50"
                      title={isBn ? 'সঠিক মাপে PDF ডাউনলোড করুন' : 'Download PDF'}
                    >
                      <Download className="w-4 h-4 text-rose-200" />
                      <span>{isExportingDoc ? '...' : (isBn ? 'PDF ডাউনলোড' : 'PDF Download')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPNG}
                      disabled={isExportingDoc}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer hover:shadow-lg disabled:opacity-50"
                      title={isBn ? 'রং ও ডিজাইন অক্ষুণ্ণ রেখে PNG ইমেজ ডাউনলোড করুন' : 'Download PNG'}
                    >
                      <Download className="w-4 h-4 text-emerald-200" />
                      <span>{isExportingDoc ? '...' : (isBn ? 'PNG ডাউনলোড' : 'PNG Download')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer hover:shadow-lg"
                      title={isBn ? 'প্রিন্ট করুন' : 'Print'}
                    >
                      <Printer className="w-4 h-4 text-amber-400" />
                      <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 bg-amber-100 border border-amber-400 text-amber-950 rounded-xl text-xs font-extrabold">
                    <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      {isBn
                        ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                        : 'Pending verification · Print & download unlocks once verified.'}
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

              {/* Export Status Feedback Banner */}
              {exportFeedback && (
                <div className="py-2 px-4 bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-bold rounded-xl border-2 border-emerald-400 text-center shadow-xs no-print animate-in fade-in">
                  {exportFeedback}
                </div>
              )}

              {/* PRINTABLE DOCUMENT WRAPPER */}
              <div className="w-full overflow-x-auto bg-slate-200/50 rounded-3xl p-2 sm:p-4 flex justify-center relative">
                {!isTicketApproved && (
                  <div className="absolute inset-x-4 top-3 z-20 flex justify-center pointer-events-none no-print">
                    <div className="bg-amber-950/90 text-amber-200 text-[11px] font-bold px-3.5 py-1.5 rounded-full shadow-lg border border-amber-400/50 text-center">
                      {isBn
                        ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                        : 'Pending Verification · Unlocks once verified'}
                    </div>
                  </div>
                )}
                {/* ----------------------------------------------------------- */}
                {/* DOCUMENT 1: STYLIZED BUS BOARDING TICKET PASS (8.2in × 3.87in) */}
                {activeDocumentView === 'ticket' && (
                  <BusTicketCard
                    id="printable-document"
                    invoice={activeInvoice}
                    downloadTimestamp={effectiveDownloadTimestamp}
                  />
                )}

                {/* DOCUMENT 2: OFFICIAL INVOICE (A5: 148mm × 210mm) */}
                {activeDocumentView === 'invoice' && (
                  <div
                    id="printable-document"
                    className="a5-invoice-container bg-white border-2 border-slate-200 rounded-2xl p-5 space-y-3.5 shadow-sm w-[148mm] min-w-[148mm] min-h-[205mm] flex flex-col justify-between shrink-0"
                  >
                    <div className="space-y-3.5">
                      {/* Top Company Header */}
                      <div className="flex items-start justify-between gap-3 border-b-2 border-slate-200 pb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={TCTT_LOGO_BASE64}
                            alt="Toto Company Tour & Travels"
                            className="w-12 h-12 rounded-full border-2 border-blue-600 object-cover shadow-xs shrink-0"
                          />
                          <div>
                            <h1 className="text-base font-black text-slate-900 tracking-tight">
                              Toto Company Tour & Travels
                            </h1>
                            <p className="text-[10px] font-bold text-blue-700 tracking-wider">
                              গভর্নমেন্ট রেজিস্টার্ড ট্রাভেল ও ট্যুর এজেন্সি · TCTT
                            </p>
                            <p className="text-[9px] text-slate-500">
                              প্রধান কার্যালয়: ঢাকা, বাংলাদেশ · হেল্পলাইন: {hotlinePhone}
                            </p>
                          </div>
                        </div>

                        <div className="text-right space-y-0.5 shrink-0">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide border ${
                            activeInvoice.dueAmount === 0 
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}>
                            {activeInvoice.dueAmount === 0 ? '✓ PAID IN FULL' : '⚠ PARTIAL PAID'}
                          </span>
                          <p className="text-[10px] font-num font-bold text-slate-700">
                            ইনভয়েস: <strong className="text-blue-700">{activeInvoice.invoiceId}</strong>
                          </p>
                          <p className="text-[8.5px] text-slate-600 font-num">
                            টিকিট কাটার সময় ও তারিখ: <strong className="text-slate-900">{activeInvoice.createdAt}</strong>
                          </p>
                          <p className="text-[8.5px] text-blue-800 font-num">
                            ডাউনলোড/প্রিন্ট সময় ও তারিখ:{' '}
                            <strong>{effectiveDownloadTimestamp || 'প্রিন্ট/ডাউনলোডে অটো বসবে'}</strong>
                          </p>
                        </div>
                      </div>

                      {/* ১. ভ্রমণ স্থানের নাম ও তারিখ */}
                      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 grid grid-cols-3 gap-2.5 text-[10px]">
                        <div>
                          <span className="text-[9px] font-bold text-blue-700 block uppercase">ভ্রমণ স্থানের নাম</span>
                          <strong className="text-xs font-black text-slate-900 block mt-0.5 leading-snug">
                            {activeInvoice.destinationName}
                          </strong>
                        </div>

                        <div>
                          <span className="text-[9px] font-bold text-blue-700 block uppercase">ভ্রমণের তারিখ ও সময়</span>
                          <div className="mt-0.5 space-y-0.5 font-bold text-slate-800 font-num">
                            <p>যাওয়া: <strong className="text-blue-900">{activeInvoice.departureDate} ({activeInvoice.departureTime})</strong></p>
                            <p>আসা: <strong className="text-emerald-800">{activeInvoice.returnDate}</strong></p>
                          </div>
                        </div>

                        <div>
                          <span className="text-[9px] font-bold text-blue-700 block uppercase">বাস ও রুট বিবরণ</span>
                          <div className="mt-0.5 space-y-0.5 font-bold text-slate-800">
                            <p>বাস: <strong className="text-slate-900 font-num">{activeInvoice.busNumber}</strong></p>
                            <p className="text-[9px]">{activeInvoice.fromLocation} ➔ {activeInvoice.toLocation}</p>
                          </div>
                        </div>
                      </div>

                      {/* ২. যাত্রীর তথ্য */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                        <h3 className="text-[10px] font-black text-slate-700 uppercase tracking-wider border-b border-slate-200 pb-1">
                          যাত্রী ও বুকিং তথ্য (Passenger & Booking Information)
                        </h3>
                        <div className="grid grid-cols-3 gap-2 text-[10px]">
                          <div className="bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-slate-400 block text-[9px] font-bold">নামঃ</span>
                            <strong className="text-slate-900 font-bold block truncate">{activeInvoice.passengerName}</strong>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-slate-400 block text-[9px] font-bold">বয়সঃ</span>
                            <strong className="text-slate-900 font-num font-bold block">{activeInvoice.passengerAge} বছর</strong>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-slate-400 block text-[9px] font-bold">যাত্রী সংখ্যাঃ</span>
                            <strong className="text-blue-700 font-num font-bold block">{activeInvoice.passengerCount} জন</strong>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-slate-400 block text-[9px] font-bold">ক্যাটাগরিঃ</span>
                            <strong className="text-slate-900 font-bold block uppercase">{activeInvoice.passengerCategory}</strong>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-slate-400 block text-[9px] font-bold">মোবাইল নম্বরঃ</span>
                            <strong className="text-slate-900 font-num font-bold block">{activeInvoice.mobileNumber}</strong>
                          </div>
                          <div className="bg-rose-50 p-2 rounded-lg border border-rose-300">
                            <span className="text-rose-700 block text-[9px] font-bold">সিট নং (লাল চিহ্নিত):</span>
                            <strong className="text-rose-700 font-num font-black text-xs block">
                              {activeInvoice.selectedSeats.map(s => `★ ${s}`).join(', ')}
                            </strong>
                          </div>
                        </div>
                      </div>

                      {/* ৩. মোট খরচ ও হিসাবের টেবিল */}
                      <table className="w-full text-left text-[10px] border border-slate-200 rounded-xl overflow-hidden">
                        <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-2">বিবরণ</th>
                            <th className="p-2">রেট</th>
                            <th className="p-2 text-center">সংখ্যা</th>
                            <th className="p-2">হিসাবের সূত্র</th>
                            <th className="p-2 text-right">মোট টাকা</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          <tr>
                            <td className="p-2">
                              <strong className="text-slate-900 block">{activeInvoice.destinationName}</strong>
                              <span className="text-slate-500 text-[9px]">প্যাকেজ ফি · {activeInvoice.passengerCategory}</span>
                            </td>
                            <td className="p-2 font-num font-bold text-slate-700">৳{activeInvoice.unitRate.toLocaleString()}</td>
                            <td className="p-2 text-center font-num font-bold text-slate-800">{activeInvoice.passengerCount}</td>
                            <td className="p-2 font-num font-bold text-blue-700">{activeInvoice.rateFormula}</td>
                            <td className="p-2 text-right font-num font-black text-slate-900">৳{activeInvoice.totalCost.toLocaleString()}</td>
                          </tr>
                          <tr>
                            <td className="p-2">
                              <strong className="text-slate-900 block">বাসের সংরক্ষিত আসন</strong>
                              <span className="text-rose-700 font-num font-bold text-[9px]">সিট: {activeInvoice.selectedSeats.map(s => `★ ${s}`).join(', ')}</span>
                            </td>
                            <td className="p-2 text-slate-500">অন্তর্ভুক্ত</td>
                            <td className="p-2 text-center font-num font-bold text-slate-800">{activeInvoice.selectedSeats.length} টি</td>
                            <td className="p-2 text-slate-500">কনফার্মড সিট</td>
                            <td className="p-2 text-right font-num font-bold text-slate-600">৳০</td>
                          </tr>
                        </tbody>
                      </table>

                      {/* ৪. পেমেন্ট ও বকেয়া সারাংশ */}
                      <div className="grid grid-cols-2 gap-3 items-start">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[10px] space-y-1.5">
                          <span className="font-bold text-slate-700 block border-b border-slate-200 pb-1">
                            পেমেন্ট লেনদেনের বিবরণ
                          </span>
                          <div className="flex justify-between">
                            <span className="text-slate-500">পেমেন্ট মেথড:</span>
                            <strong className="text-slate-900 font-bold">{activeInvoice.paymentMethod}</strong>
                          </div>
                          <div className="flex justify-between border-t border-slate-100 pt-1">
                            <span className="text-slate-500">ট্রানজেকশন আইডি:</span>
                            <strong className="text-blue-700 font-num font-bold">{activeInvoice.transactionId}</strong>
                          </div>
                          <div className="flex justify-between border-t border-slate-100 pt-1">
                            <span className="text-slate-500">পেমেন্ট স্ট্যাটাস:</span>
                            <strong className={activeInvoice.dueAmount === 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                              {activeInvoice.paymentStatus === 'Paid' ? 'সম্পূর্ণ পরিশোধিত' : 'আংশিক / বকেয়া'}
                            </strong>
                          </div>
                        </div>

                        <div className="bg-linear-to-br from-slate-50 to-blue-50/40 border border-blue-200 rounded-xl p-3 text-[10px] space-y-1.5">
                          <div className="flex justify-between items-center text-slate-700">
                            <span className="font-bold">সর্বমোট খরচ:</span>
                            <strong className="font-num text-xs font-black text-slate-900">৳{activeInvoice.totalCost.toLocaleString()}</strong>
                          </div>
                          <div className="flex justify-between items-center text-emerald-800 border-t border-blue-100 pt-1">
                            <span className="font-bold">পরিশোধিত (Paid):</span>
                            <strong className="font-num text-xs font-black text-emerald-700">৳{activeInvoice.paidAmount.toLocaleString()}</strong>
                          </div>
                          <div className={`flex justify-between items-center p-2 rounded-lg border ${
                            activeInvoice.dueAmount > 0 
                              ? 'bg-amber-100 border-amber-300 text-amber-950' 
                              : 'bg-emerald-100 border-emerald-300 text-emerald-950'
                          }`}>
                            <span className="font-black text-[11px]">বাকি টাকা (Due):</span>
                            <strong className="font-num text-xs font-black">
                              {activeInvoice.dueAmount > 0 
                                ? `৳${activeInvoice.dueAmount.toLocaleString()} (বকেয়া)` 
                                : '৳০ (পরিশোধিত)'}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ৫. সিগনেচার ও অথেনটিকেশন */}
                    <div className="border-t-2 border-slate-200 pt-3 flex items-center justify-between gap-4 text-[10px] text-slate-600">
                      <div className="flex items-center gap-2.5">
                        <QrCode className="w-11 h-11 text-slate-800 border border-slate-300 p-1 rounded-lg bg-white" />
                        <div>
                          <span className="font-bold text-slate-800 block">TCTT ভেরিফাইড ইনভয়েস</span>
                          <span className="font-num text-[9px] text-slate-500">ID: {activeInvoice.invoiceId}</span>
                          <span className="block text-[9px] text-emerald-700 font-semibold">✓ সিস্টেম জেনারেটেড ডিজিটাল কপি</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="w-36 border-b border-slate-400 mb-1 ml-auto"></div>
                        <span className="font-bold text-slate-800 text-[10px] block">অথরাইজড সিগনেচার ও সিল</span>
                        <span className="text-[9px] text-slate-500 block">Toto Company Tour & Travels (TCTT)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Action buttons for post-booking */}
              <div className="pt-2 flex flex-wrap justify-between items-center gap-3 no-print">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="py-2.5 px-6 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{isBn ? 'ফিরে যান / বন্ধ করুন' : 'Back / Close'}</span>
                  </button>

                  {bookingSource === 'admin' && staffSession?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setIsBookedSuccess(false)}
                      className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                    >
                      <span>{isBn ? '✏️ অ্যাডমিন এডিট' : 'Admin Edit'}</span>
                    </button>
                  )}

                  {activeInvoice.dueAmount > 0 && onOpenDuePayment && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDuePayment();
                      }}
                      className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-extrabold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>{isBn ? 'বাকি টাকা পরিশোধ করুন' : 'Pay Due Balance'}</span>
                    </button>
                  )}
                </div>

                {/* 3 Export Actions: PDF, PNG, Print — Locked until Admin/Member ticks approval */}
                {isTicketApproved ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      disabled={isExportingDoc}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer hover:shadow-md disabled:opacity-50"
                      title={isBn ? 'সঠিক মাপে PDF ডাউনলোড করুন' : 'Download PDF'}
                    >
                      <Download className="w-4 h-4 text-rose-200" />
                      <span>{isExportingDoc ? '...' : (isBn ? 'PDF ডাউনলোড' : 'PDF Download')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPNG}
                      disabled={isExportingDoc}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer hover:shadow-md disabled:opacity-50"
                      title={isBn ? 'রং ও ডিজাইন অক্ষুণ্ণ রেখে PNG ইমেজ ডাউনলোড করুন' : 'Download PNG'}
                    >
                      <Download className="w-4 h-4 text-emerald-200" />
                      <span>{isExportingDoc ? '...' : (isBn ? 'PNG ডাউনলোড' : 'PNG Download')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer hover:shadow-md"
                      title={isBn ? 'প্রিন্ট করুন' : 'Print'}
                    >
                      <Printer className="w-4 h-4 text-amber-400" />
                      <span>{isBn ? 'প্রিন্ট' : 'Print'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 bg-amber-100 border border-amber-300 text-amber-900 rounded-xl text-xs font-bold">
                    <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>
                      {isBn
                        ? 'টাকা যাচাই অপেক্ষমাণ · যাচাই হয়ে গেলে প্রিন্ট ও ডাউনলোড আনলক হবে, ৫ মিনিটে প্রিন্ট করতে না পারলে কল করুন।'
                        : 'Pending verification · Print/Download unlocks once verified.'}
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
            );
          })() : (
            /* ============================================================== */
            /* ALL-IN-ONE + INVOICE ADD FORM (SEATS + DETAILS IN ONE PLACE!)  */
            /* ============================================================== */
            <form onSubmit={handleSubmitBooking} noValidate className="space-y-6">
              
              {/* TOP: SELECT PACKAGE & AUTO-FILLED TRIP DETAILS */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                      {isBn ? '১. ট্যুর গন্তব্য নির্বাচন করুন:' : '1. Select Tour Destination:'}
                    </span>
                  </div>
                  
                  {/* Tour selector dropdown */}
                  <select
                    value={selectedPkgId}
                    onChange={(e) => {
                      setSelectedPkgId(e.target.value);
                      setSelectedSeats([]);
                    }}
                    className="text-xs font-bold bg-blue-50 border border-blue-300 text-blue-900 rounded-lg px-3 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {packages.map(p => (
                      <option key={p.id} value={p.id}>
                        {isBn ? p.title : p.englishTitle} (সিংগেল ৳{p.basePriceSingle})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Values banner */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[11px] font-semibold">{isBn ? 'ভ্রমণ স্থান:' : 'Destination:'}</span>
                    <strong className="text-slate-900 font-bold text-sm block truncate">{destinationName}</strong>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[11px] font-semibold">{isBn ? 'যাওয়া ও আসার তারিখ:' : 'Travel Dates:'}</span>
                    <strong className="text-slate-900 font-bold block">{travelDate}</strong>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[11px] font-semibold">{isBn ? 'রওনা সময় ও বাস নং:' : 'Departure & Bus:'}</span>
                    <strong className="text-blue-800 font-bold block truncate">{currentPkg.departureTime} · {currentPkg.busNumber.trim()}</strong>
                  </div>
                </div>
              </div>

              {/* TWO COLUMN GRID: LEFT = PASSENGER & COST, RIGHT = EXACT BUS SEAT MAP */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* ----------------------------------------------------------- */}
                {/* LEFT COLUMN: PASSENGER DETAILS, CATEGORY & COST CALCULATION */}
                {/* ----------------------------------------------------------- */}
                <div className="lg:col-span-6 space-y-4">
                  
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                    <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                      {isBn ? '২. যাত্রীর তথ্য ও হিসাব' : '2. Passenger Information & Calculation'}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      
                      {/* নাম */}
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {isBn ? 'নাম (যাত্রীর পুরো নাম) *' : 'Passenger Full Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={passengerName}
                          onChange={(e) => setPassengerName(e.target.value)}
                          placeholder={isBn ? 'উদাঃ মোঃ নাজমুল হোসেন' : 'e.g. John Doe'}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                        />
                      </div>

                      {/* বয়স */}
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {isBn ? 'বয়স *' : 'Age *'}
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={100}
                          value={passengerAge}
                          onChange={(e) => setPassengerAge(e.target.value)}
                          placeholder={isBn ? 'উদাঃ ২৮' : 'e.g. 28'}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* ড্রপ ডাউন: সিংগেল, বন্ধু মহল, কাপল, ফ্যামিলি - খালি থাকবে সিলেক্ট করার আগে */}
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {isBn ? 'যাত্রীর ধরন (ক্যাটাগরি ড্রপ ডাউন) *' : 'Passenger Category *'}
                        </label>
                        <select
                          value={passengerCategory}
                          onChange={(e) => setPassengerCategory(e.target.value as PassengerCategory)}
                          required
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 font-num"
                        >
                          <option value="" disabled>
                            {isBn ? '-- সিলেক্ট করুন (বাছাই করুন) --' : '-- Select Category --'}
                          </option>
                          <option value="single">
                            {isBn ? `সিংগেল (Single) - ৳${currentPkg.basePriceSingle}` : `Single - ৳${currentPkg.basePriceSingle}`}
                          </option>
                          <option value="friends">
                            {isBn ? `বন্ধু মহল (Friends) - ৳${currentPkg.basePriceFriends}` : `Friends - ৳${currentPkg.basePriceFriends}`}
                          </option>
                          <option value="couple">
                            {isBn ? `কাপল (Couple) - ৳${currentPkg.basePriceCouple}` : `Couple - ৳${currentPkg.basePriceCouple}`}
                          </option>
                          <option value="family">
                            {isBn ? `ফ্যামিলি (Family) - ৳${currentPkg.basePriceFamily}` : `Family - ৳${currentPkg.basePriceFamily}`}
                          </option>
                        </select>
                      </div>

                      {/* যাত্রী সংখ্যা - নাম ও বয়সের মতো খালি থাকবে */}
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          {passengerCategory === 'couple'
                            ? (isBn ? 'কাপল ইউনিট (১ কাপল = ২ জন)' : 'Couple Units')
                            : passengerCategory === 'family'
                            ? (currentPkg.basePriceFamily === currentPkg.basePriceSingle
                                ? (isBn ? 'ফ্যামিলি যাত্রী/সিট সংখ্যা (জনপ্রতি)' : 'Family Passenger Count')
                                : (isBn ? 'ফ্যামিলি ইউনিট সংখ্যা' : 'Family Units'))
                            : (isBn ? 'যাত্রী সংখ্যা' : 'Passenger Count')} *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          max={45}
                          value={passengerCountInput}
                          onChange={(e) => setPassengerCountInput(e.target.value)}
                          placeholder={isBn ? 'উদাঃ ১' : 'e.g. 1'}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-num font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* মোবাইল নম্বর */}
                      <div className="sm:col-span-2">
                        <label className="font-bold text-slate-700 block mb-1">
                          {isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                        </label>
                        <input
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          placeholder="01711-XXXXXX"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-num focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                    </div>

                    {/* DYNAMIC COST FORMULA & DUE AMOUNT CALCULATION */}
                    <div className="bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-200 p-4 rounded-xl space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-blue-900 block">
                            {isBn ? 'টাকার পরিমান:' : 'Total Cost Formula:'}
                          </span>
                          <span className="text-xs text-slate-500">
                            {categoryLabel} {isBn ? 'অনুযায়ী গুণফল' : 'multiplication'}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="text-base font-black text-blue-800 font-num block">
                            {formulaDisplay}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 font-num">
                            {isBn ? 'মোট টাকা: ৳' : 'Total Amount: ৳'}{total.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* PAID & DUE AMOUNT BREAKDOWN */}
                      {/* পরিশোধিত টাকা (Paid)/ : সব সময় ০ থাকবে যে পরযন্ত সংখা না বসাবো */}
                      {/* বাকি টাকা (Due Balance): এখানে সিলেট কিত টাকা প্রেমেন্ট করার আগ পরযন্ত দেখাবে */}
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-blue-200/60 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">
                            {isBn ? 'পরিশোধিত টাকা (Paid):' : 'Paid Amount:'}
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={total > 0 ? total : undefined}
                            value={customPaidAmount}
                            onChange={(e) => setCustomPaidAmount(e.target.value)}
                            placeholder="0"
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-num font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          <span className="text-[10px] text-slate-400 mt-0.5 block font-num">
                            {isBn ? 'ডিফল্ট: ৳০ (টাকা বসালে আপডেট হবে)' : 'Default: ৳0'}
                          </span>
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">
                            {isBn ? 'বাকি টাকা (Due Balance):' : 'Due Amount:'}
                          </label>
                          <div className={`px-2.5 py-1.5 rounded-lg border font-num font-bold text-xs ${
                            dueVal > 0 
                              ? 'bg-amber-100/70 border-amber-300 text-amber-900' 
                              : 'bg-emerald-100/70 border-emerald-300 text-emerald-900'
                          }`}>
                            ৳{dueVal.toLocaleString()} {dueVal === 0 && total > 0 ? (isBn ? '(পরিশোধিত)' : '(Paid)') : (isBn ? '(বকেয়া)' : '(Due)')}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5 block">
                            {isBn ? 'পেমেন্ট করার আগ পর্যন্ত মোট টাকা দেখাবে' : 'Shows total until paid'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 5 PAYMENT METHODS: Cash FIRST in front of bKash, no auto select */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                        <span>{isBn ? '৩. পেমেন্ট মেথড নির্বাচন করুন *' : '3. Select Payment Method *'}</span>
                        {!paymentMethod && (
                          <span className="text-[11px] font-semibold text-rose-500">
                            {isBn ? '(একটি মাধ্যম সিলেক্ট করুন)' : '(Select one)'}
                          </span>
                        )}
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-xs font-bold">
                        
                        {/* 1. Cash (Cash FIRST, in front of bKash) */}
                        <button
                          type="button"
                          onClick={() => handleSelectPaymentMethod('Cash')}
                          className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                            paymentMethod === 'Cash'
                              ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50'
                          }`}
                        >
                          💵 Cash
                        </button>

                        {/* 2. bKash */}
                        <button
                          type="button"
                          onClick={() => handleSelectPaymentMethod('bKash')}
                          className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                            paymentMethod === 'bKash'
                              ? 'bg-[#d12053] text-white border-[#d12053] ring-2 ring-rose-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-rose-500 hover:bg-rose-50/50'
                          }`}
                        >
                          bKash
                        </button>

                        {/* 3. Nagad */}
                        <button
                          type="button"
                          onClick={() => handleSelectPaymentMethod('Nagad')}
                          className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                            paymentMethod === 'Nagad'
                              ? 'bg-[#f7941d] text-white border-[#f7941d] ring-2 ring-orange-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-orange-500 hover:bg-orange-50/50'
                          }`}
                        >
                          Nagad
                        </button>

                        {/* 4. Rocket */}
                        <button
                          type="button"
                          onClick={() => handleSelectPaymentMethod('Rocket')}
                          className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                            paymentMethod === 'Rocket'
                              ? 'bg-[#8c3494] text-white border-[#8c3494] ring-2 ring-purple-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-purple-500 hover:bg-purple-50/50'
                          }`}
                        >
                          Rocket
                        </button>

                        {/* 5. Card / Bank */}
                        <button
                          type="button"
                          onClick={() => handleSelectPaymentMethod('Card/Bank')}
                          className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                            paymentMethod === 'Card/Bank'
                              ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 shadow-xs'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-blue-500 hover:bg-blue-50/50'
                          }`}
                        >
                          Card/Bank
                        </button>

                      </div>

                      {/* TRAVELER ONLY: bKash / Nagad / Rocket Send Money Instruction Box */}
                      {bookingSource === 'traveler' && isMfsPaymentMethod(paymentMethod) ? (() => {
                        const mfsTheme =
                          paymentMethod === 'bKash'
                            ? {
                                header: 'bg-[#d12053] text-white',
                                border: 'border-[#d12053]',
                                bg: 'bg-rose-50/70',
                                accent: 'text-[#d12053]',
                                labelBn: 'বিকাশ (bKash)',
                              }
                            : paymentMethod === 'Nagad'
                              ? {
                                  header: 'bg-[#f7941d] text-white',
                                  border: 'border-[#f7941d]',
                                  bg: 'bg-orange-50/70',
                                  accent: 'text-[#c26a08]',
                                  labelBn: 'নগদ (Nagad)',
                                }
                              : {
                                  header: 'bg-[#8c3494] text-white',
                                  border: 'border-[#8c3494]',
                                  bg: 'bg-purple-50/70',
                                  accent: 'text-[#8c3494]',
                                  labelBn: 'রকেট (Rocket)',
                                };

                        return (
                          <div className={`mt-3 rounded-xl border-2 ${mfsTheme.border} ${mfsTheme.bg} overflow-hidden shadow-xs animate-in fade-in`}>
                            <div className={`${mfsTheme.header} px-3.5 py-2 flex items-center justify-between gap-2`}>
                              <div className="flex items-center gap-2">
                                <Smartphone className="w-4 h-4 shrink-0" />
                                <span className="text-xs font-black tracking-wide">
                                  {isBn
                                    ? `${mfsTheme.labelBn} সেন্ডমানি তথ্য`
                                    : `${paymentMethod} Send Money Info`}
                                </span>
                              </div>
                            </div>

                            <div className="p-3.5 space-y-3 text-xs">
                              {/* Exact Send Money Instruction Text */}
                              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                                <p className={`text-xs sm:text-sm font-black ${mfsTheme.accent}`}>
                                  01405-510511 অথবা 01961-462408 এ নাম্বারে সেন্ডমানি করোন।
                                </p>
                                <div className="flex flex-wrap items-center gap-2">
                                  {OFFICIAL_MFS_NUMBERS.map((num) => (
                                    <button
                                      key={num}
                                      type="button"
                                      onClick={() => handleCopyMfsNumber(num)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 border border-slate-300 text-slate-900 font-mono text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <span>{num}</span>
                                      <Copy className="w-3 h-3 text-slate-600" />
                                      <span className="text-[10px] font-sans text-emerald-700">
                                        {copiedMfsNumber === num ? (isBn ? 'কপিড ✓' : 'Copied') : (isBn ? 'কপি' : 'Copy')}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Payment Number Input */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-800 block">
                                  {isBn ? 'প্রেমেন্ট নাম্বার টি লিখুন *' : 'Enter Payment Number *'}
                                </label>
                                <input
                                  type="tel"
                                  required
                                  value={senderMfsNumber}
                                  onChange={(e) => setSenderMfsNumber(e.target.value)}
                                  placeholder={isBn ? 'যে নাম্বার থেকে টাকা পাঠিয়েছেন (যেমন: 017XXXXXXXX)' : 'Sender mobile number'}
                                  maxLength={15}
                                  className={`w-full px-3 py-2 text-xs rounded-lg font-mono font-bold focus:outline-none focus:ring-2 ${
                                    !senderMfsNumber.trim()
                                      ? 'bg-white border-2 border-rose-300 focus:ring-rose-500'
                                      : 'bg-white border border-slate-300 focus:ring-blue-500'
                                  }`}
                                />
                              </div>

                              {/* Transaction Number Input */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-800 flex items-center justify-between">
                                  <span>{isBn ? 'টান্জেকশন নাম্বারটি লিখুন *' : 'Enter Transaction Number *'}</span>
                                  {!trxId.trim() && (
                                    <span className="text-[10px] font-bold text-rose-600">
                                      {isBn ? 'এটি ছাড়া টিকিট কাটা যাবে না' : 'Required'}
                                    </span>
                                  )}
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={trxId}
                                  onChange={(e) => setTrxId(e.target.value)}
                                  placeholder={isBn ? 'টান্জেকশন নাম্বারটি লিখুন (যেমন: 9J4K2L8P) *' : 'Enter Transaction ID *'}
                                  className={`w-full px-3 py-2 text-xs rounded-lg font-mono uppercase focus:outline-none focus:ring-2 ${
                                    !trxId.trim()
                                      ? 'bg-white border-2 border-rose-300 focus:ring-rose-500'
                                      : 'bg-white border border-slate-300 focus:ring-blue-500'
                                  }`}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })() : (
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                            <span>
                              {bookingSource === 'traveler'
                                ? isBn
                                  ? 'ট্রানজেকশন আইডি (Transaction ID) * (বাধ্যতামূলক)'
                                  : 'Transaction ID * (Required)'
                                : isBn
                                  ? 'ট্রানজেকশন আইডি (TrxID)'
                                  : 'Transaction ID (TrxID)'}
                            </span>
                            {bookingSource === 'traveler' && !trxId.trim() && (
                              <span className="text-[10px] font-bold text-rose-600">
                                {isBn ? 'এটি ছাড়া টিকিট কাটা যাবে না' : 'Required'}
                              </span>
                            )}
                          </label>
                          <input
                            type="text"
                            required={bookingSource === 'traveler'}
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value)}
                            placeholder={
                              bookingSource === 'traveler'
                                ? isBn
                                  ? 'টাকা পাঠানোর Transaction ID লিখুন *'
                                  : 'Enter payment Transaction ID *'
                                : !paymentMethod
                                  ? isBn
                                    ? 'আগে পেমেন্ট মেথড সিলেক্ট করুন'
                                    : 'Select payment method first'
                                  : paymentMethod === 'Cash'
                                    ? 'CASH-PAYMENT'
                                    : 'Transaction ID / TrxID'
                            }
                            className={`w-full px-3 py-2 text-xs rounded-lg font-mono uppercase focus:outline-none focus:ring-2 ${
                              bookingSource === 'traveler' && !trxId.trim()
                                ? 'bg-rose-50/50 border-2 border-rose-300 focus:ring-rose-500'
                                : 'bg-slate-50 border border-slate-300 focus:ring-blue-500'
                            }`}
                          />
                        </div>
                      )}
                    </div>

                  </div>

                </div>

                {/* ----------------------------------------------------------- */}
                {/* RIGHT COLUMN: BUS SEAT MAP                                 */}
                {/* ----------------------------------------------------------- */}
                <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                  
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <Bus className="w-5 h-5 text-blue-600" />
                      <h3 className="font-bold text-sm text-slate-900">
                        {isBn ? 'বাসের সিট ম্যাপ' : 'Bus Seat Map'}
                      </h3>
                      <span className="text-[11px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-md font-mono-numbers">
                        {isBn
                          ? `সিট ফিলাপ: ${currentPkg.seats.filter(s => s.isBooked).length + selectedSeats.filter(num => !currentPkg.seats.find(s => s.number === num)?.isBooked).length}/${currentPkg.seats.length}`
                          : `Filled: ${currentPkg.seats.filter(s => s.isBooked).length + selectedSeats.filter(num => !currentPkg.seats.find(s => s.number === num)?.isBooked).length}/${currentPkg.seats.length}`}
                      </span>
                    </div>

                    {/* Selected seats badge */}
                    <span className="text-xs font-mono font-bold bg-rose-50 border border-rose-300 text-rose-700 px-2.5 py-1 rounded-lg">
                      {selectedSeats.length > 0 ? selectedSeats.map(s => `★ ${s}`).join(', ') : (isBn ? 'সিট নির্বাচন করুন' : 'Select Seat')}
                    </span>
                  </div>

                  {/* EXACT BUS CONTAINER MATCHING USER PHOTO */}
                  <div className="max-w-[340px] mx-auto bg-[#fafcd6] p-4 sm:p-5 rounded-3xl border-2 border-[#bbf7d0] shadow-inner relative">
                    
                    {/* Top Row: দরজা on left, ড্রাইভার on right */}
                    <div className="flex justify-between items-center pb-3 mb-3 border-b-2 border-dashed border-emerald-300 text-xs font-bold text-slate-700">
                      {/* দরজা (Door) Box */}
                      <div className="bg-white border-2 border-indigo-400 text-indigo-800 px-3 py-1 rounded-md shadow-2xs font-black">
                        দরজা
                      </div>

                      {/* Round 3D Steering Wheel Logo in front of ড্রাইভার (Driver) */}
                      <div className="bg-white border-2 border-emerald-400 text-emerald-800 px-3 py-1 rounded-xl shadow-xs font-extrabold flex items-center gap-2">
                        <SteeringWheel3D className="w-7 h-7" />
                        <span>{isBn ? 'ড্রাইভার' : 'Driver'}</span>
                      </div>
                    </div>

                    {/* Rows A to J: [Seat-1, Seat-2] [Aisle] [Seat-3, Seat-4] */}
                    <div className="space-y-2">
                      {standardRows.map((rowLetter) => {
                        const seat1 = `${rowLetter}-1`;
                        const seat2 = `${rowLetter}-2`;
                        const seat3 = `${rowLetter}-3`;
                        const seat4 = `${rowLetter}-4`;

                        const renderSeatBtn = (seatNum: string) => {
                          const seatObj = currentPkg.seats.find(s => s.number === seatNum);
                          const isBookedInPkg = seatObj?.isBooked || false;
                          const isSelectedByMe = selectedSeats.includes(seatNum);
                          const isRed = isBookedInPkg || isSelectedByMe;

                          return (
                            <button
                              key={seatNum}
                              type="button"
                              onClick={() => handleSeatClick(seatNum, isBookedInPkg)}
                              className={`w-11 h-9 rounded-lg text-xs font-black flex items-center justify-center gap-0.5 transition-all cursor-pointer shadow-xs border ${
                                isRed
                                  ? 'bg-[#d32f2f] hover:bg-rose-700 text-white border-rose-800 ring-2 ring-rose-300 scale-102'
                                  : 'bg-[#2e7d32] hover:bg-emerald-700 text-white border-emerald-800 hover:scale-105'
                              }`}
                              title={
                                isBookedInPkg 
                                  ? `সিট ${seatNum}: কনফার্মড বুকিং (লকড)` 
                                  : isSelectedByMe 
                                  ? `সিট ${seatNum}: নির্বাচিত (লাল)` 
                                  : `সিট ${seatNum}: খালি (সবুজ)`
                              }
                            >
                              <span className="text-[10px] text-amber-300 font-normal">★</span>
                              <span className="font-mono text-[10px]">{seatNum}</span>
                            </button>
                          );
                        };

                        return (
                          <div key={rowLetter} className="flex items-center justify-between gap-1">
                            {/* Left Side (Col 1 & 2) */}
                            <div className="flex items-center gap-1.5">
                              {renderSeatBtn(seat1)}
                              {renderSeatBtn(seat2)}
                            </div>

                            {/* Walking Aisle */}
                            <div className="text-[10px] text-emerald-500 font-mono font-bold px-1 select-none opacity-40">
                              |
                            </div>

                            {/* Right Side (Col 3 & 4) */}
                            <div className="flex items-center gap-1.5">
                              {renderSeatBtn(seat3)}
                              {renderSeatBtn(seat4)}
                            </div>
                          </div>
                        );
                      })}

                      {/* Row K: 5 Seats across the back (K-1, K-2, K-3, K-4, K-5) with Star ★ */}
                      <div className="pt-2 border-t-2 border-emerald-300">
                        <div className="flex items-center justify-between gap-1">
                          {['K-1', 'K-2', 'K-3', 'K-4', 'K-5'].map((seatNum) => {
                            const seatObj = currentPkg.seats.find(s => s.number === seatNum);
                            const isBookedInPkg = seatObj?.isBooked || false;
                            const isSelectedByMe = selectedSeats.includes(seatNum);
                            const isRed = isBookedInPkg || isSelectedByMe;

                            return (
                              <button
                                key={seatNum}
                                type="button"
                                onClick={() => handleSeatClick(seatNum, isBookedInPkg)}
                                className={`w-10 h-9 rounded-lg text-xs font-black flex items-center justify-center gap-0.5 transition-all cursor-pointer shadow-xs border ${
                                  isRed
                                    ? 'bg-[#d32f2f] hover:bg-rose-700 text-white border-rose-800 ring-2 ring-rose-300 scale-102'
                                    : 'bg-[#2e7d32] hover:bg-emerald-700 text-white border-emerald-800 hover:scale-105'
                                }`}
                              >
                                <span className="text-[9px] text-amber-300 font-normal">★</span>
                                <span className="font-mono text-[10px]">{seatNum}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                    </div>

                    {/* ★ ২X২ লাক্সারি ননএসি চেয়ারকোচ Live Seat Fill Status */}
                    <div className="text-center text-[11px] text-emerald-900 font-extrabold mt-3 bg-emerald-100/80 border border-emerald-300 rounded-xl py-1.5 px-2.5">
                      {isBn
                        ? `★ ২X২ লাক্সারি ননএসি চেয়ারকোচ ★ সিট ফিলাপ: ${String(currentPkg.seats.filter(s => s.isBooked).length + selectedSeats.filter(num => !currentPkg.seats.find(s => s.number === num)?.isBooked).length).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])}টি  ★মোট সিট সংখ্যা: ${String(currentPkg.seats.length).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])}টি.`
                        : `★ 2X2 Luxury Non-AC Chair Coach ★ Seats Filled: ${currentPkg.seats.filter(s => s.isBooked).length + selectedSeats.filter(num => !currentPkg.seats.find(s => s.number === num)?.isBooked).length} ★ Total Seats: ${currentPkg.seats.length}.`}
                    </div>

                    {/* Bottom Legend */}
                    <div className="flex items-center justify-around gap-2 text-[11px] font-bold mt-2.5 pt-2 border-t border-emerald-200">
                      <span className="flex items-center gap-1 text-emerald-800">
                        <span className="w-3.5 h-3.5 rounded bg-[#2e7d32]"></span> খালি সিট (সবুজ ★)
                      </span>
                      <span className="flex items-center gap-1 text-rose-800">
                        <span className="w-3.5 h-3.5 rounded bg-[#d32f2f]"></span> সিলেক্টেড সিট (লাল ★)
                      </span>
                    </div>

                  </div>

                </div>

              </div>

              {/* ============================================================== */}
              {/* BOTTOM ACTION BAR - UNDER SEATS & AT VERY BOTTOM OF MODAL      */}
              {/* "বাতিল/ব্যাক ও ইনভয়েস সম্পন্ন করুন ও টিকিট সংগ্রহ করুন - সবার নিচে" */}
              {/* ============================================================== */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-slate-200 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                
                {/* 1. বাতিল / ব্যাক বাটন */}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-3.5 px-6 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 rounded-xl font-black text-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-300 shadow-2xs hover:shadow-xs"
                >
                  <ArrowLeft className="w-5 h-5 text-slate-600" />
                  <span>{isBn ? 'বাতিল / ব্যাক' : 'Cancel / Back'}</span>
                </button>

                {/* Live selected seats badge & formula */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
                  <span className="text-slate-500">{isBn ? 'সিট:' : 'Seats:'}</span>
                  <span className="font-num text-rose-700 font-extrabold text-sm">
                    {selectedSeats.length > 0 ? selectedSeats.map(s => `★ ${s}`).join(', ') : (isBn ? 'সিট নির্বাচন করুন' : 'None')}
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-500">{isBn ? 'হিসাব:' : 'Formula:'}</span>
                  <span className="font-num text-blue-800 font-extrabold">{formulaDisplay}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-emerald-700 font-black text-sm font-num">৳{total.toLocaleString()}</span>
                </div>

                {/* 2. ইনভয়েস সেভ/প্রিন্ট বাটন */}
                <button
                  type="submit"
                  id="invoice-save-print-submit-btn"
                  className="w-full sm:w-auto py-3.5 px-8 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl font-black text-sm sm:text-base shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer ring-2 ring-emerald-400/40"
                >
                  <Printer className="w-5 h-5 text-amber-300 stroke-[2.5]" />
                  <span>
                    {isBn 
                      ? '💾 ইনভয়েস সেভ/প্রিন্ট (রসিদ ও টিকেট)' 
                      : 'Save / Print Invoice (Ticket & Invoice)'}
                  </span>
                  <ArrowRight className="w-5 h-5 text-white/80" />
                </button>

              </div>

              {/* Inline Validation Warning Alert */}
              {formValidationError && (
                <div className="bg-rose-50 border-2 border-rose-400 p-3.5 rounded-xl flex items-center gap-2.5 text-rose-800 text-xs sm:text-sm font-bold shadow-xs animate-in fade-in">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{formValidationError}</span>
                </div>
              )}

            </form>
          )}

        </div>

      </div>

    </div>
  );
};
