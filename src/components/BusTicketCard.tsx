import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { BookingInvoice } from '../types/travel';

const BUS_WATERMARK_SRC = '/assets/aistudio/file_00000000fd148208aa6f48dab765fabe_a03576c1.png';

let cachedCleanBusWatermark: string | null = null;
let watermarkProcessPromise: Promise<string> | null = null;

/**
 * Flood-fills away only the outer light-gray/white checkerboard grid baked into the PNG
 * while preserving 100% of the bus body (including white paint inside the bus silhouette).
 */
function getCleanBusWatermarkDataUrl(): Promise<string> {
  if (cachedCleanBusWatermark) {
    return Promise.resolve(cachedCleanBusWatermark);
  }
  if (watermarkProcessPromise) {
    return watermarkProcessPromise;
  }

  watermarkProcessPromise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        canvas.width = w;
        canvas.height = h;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(BUS_WATERMARK_SRC);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isCheckerboardPixel = (idx: number): boolean => {
          const p = idx * 4;
          const a = data[p + 3];
          if (a < 20) return true;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const avg = (r + g + b) / 3;
          // Neutral gray/white checkerboard squares only (never colored blue/gold pixels)
          return max - min <= 26 && avg >= 172;
        };

        const enqueue = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          if (!isCheckerboardPixel(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const p = idx * 4;
          data[p + 3] = 0;

          const x = idx % w;
          const y = (idx - x) / w;
          enqueue(x + 1, y);
          enqueue(x - 1, y);
          enqueue(x, y + 1);
          enqueue(x, y - 1);
        }

        ctx.putImageData(imageData, 0, 0);
        const cleanUrl = canvas.toDataURL('image/png');
        cachedCleanBusWatermark = cleanUrl;
        resolve(cleanUrl);
      } catch {
        resolve(BUS_WATERMARK_SRC);
      }
    };
    img.onerror = () => resolve(BUS_WATERMARK_SRC);
    img.src = BUS_WATERMARK_SRC;
  });

  return watermarkProcessPromise;
}

function getPaymentMethodBadgeText(method: BookingInvoice['paymentMethod']): string {
  switch (method) {
    case 'Cash':
      return 'Cash (ক্যাশ)';
    case 'bKash':
      return 'bKash (বিকাশ)';
    case 'Nagad':
      return 'Nagad (নগদ)';
    case 'Rocket':
      return 'Rocket (রকেট)';
    case 'Card/Bank':
      return 'Card/Bank';
    default:
      return String(method || 'N/A');
  }
}

function buildTicketQrPayload(
  invoice: BookingInvoice,
  issuerBadge: string,
  downloadTime?: string
): string {
  const seatList = invoice.selectedSeats.join(', ');
  const statusLabel = invoice.dueAmount > 0 ? 'DUE (বকেয়া)' : 'PAID (পরিশোধিত)';
  return [
    'TOTO COMPANY TOUR & TRAVELS (TCTT)',
    `Ticket No: ${invoice.ticketNumber}`,
    `Invoice ID: ${invoice.invoiceId}`,
    `Booked At: ${invoice.createdAt}`,
    ...(downloadTime ? [`Download/Print At: ${downloadTime}`] : []),
    `Passenger: ${invoice.passengerName}`,
    `Mobile: ${invoice.mobileNumber}`,
    `Route: ${invoice.destinationName}`,
    `Bus No: ${(invoice.busNumber || '').trim() || 'TCTT Coach'}`,
    `Seats (${invoice.selectedSeats.length}): ${seatList}`,
    `Departure: ${invoice.departureDate} (${invoice.departureTime})`,
    `Return: ${invoice.returnDate}`,
    `Total: BDT ${invoice.totalCost.toLocaleString()}`,
    `Paid: BDT ${invoice.paidAmount.toLocaleString()}`,
    `Due: BDT ${invoice.dueAmount.toLocaleString()}`,
    `Status: ${statusLabel}`,
    `Payment: ${invoice.paymentMethod}${invoice.transactionId ? ` (${invoice.transactionId})` : ''}`,
    `Issued: ${issuerBadge}`,
  ].join('\n');
}

interface BusTicketCardProps {
  id: string;
  invoice: BookingInvoice;
  downloadTimestamp?: string;
  extraClassName?: string;
}

export const BusTicketCard: React.FC<BusTicketCardProps> = ({
  id,
  invoice,
  downloadTimestamp,
  extraClassName = '',
}) => {
  const [watermarkUrl, setWatermarkUrl] = useState<string>(
    cachedCleanBusWatermark || BUS_WATERMARK_SRC
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    void getCleanBusWatermarkDataUrl().then((url) => {
      if (active) setWatermarkUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const issuerBadge = useMemo(() => {
    if (invoice.issuedByLabel) return invoice.issuedByLabel;
    if (invoice.issuedByRole === 'admin') {
      return `A: ${invoice.issuedByName || 'Admin'}`;
    }
    if (invoice.issuedByRole === 'member') {
      return `M: ${invoice.issuedByName || 'Member'}`;
    }
    return 'P:';
  }, [invoice.issuedByLabel, invoice.issuedByRole, invoice.issuedByName]);

  const effectiveDownloadTime = downloadTimestamp || invoice.lastDownloadedAt || '';

  const qrPayload = useMemo(
    () => buildTicketQrPayload(invoice, issuerBadge, effectiveDownloadTime),
    [invoice, issuerBadge, effectiveDownloadTime]
  );

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 240,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrPayload]);

  const seats = invoice.selectedSeats || [];
  const seatCount = seats.length;
  const isMediumSeats = seatCount > 8 && seatCount <= 22;
  const isManySeats = seatCount > 22;
  const busNumberText = (invoice.busNumber || '').trim() || 'নির্ধারিত নয়';
  const paymentMethodLabel = getPaymentMethodBadgeText(invoice.paymentMethod);

  const getSeatTextClass = () => {
    if (seatCount <= 6) return 'text-[11px] leading-snug';
    if (seatCount <= 14) return 'text-[10px] leading-[1.2]';
    if (seatCount <= 26) return 'text-[9px] leading-[1.15]';
    return 'text-[8px] leading-[1.1] tracking-tight';
  };

  const getStubSeatClass = () => {
    if (seatCount <= 6) return 'text-[10px] leading-snug';
    if (seatCount <= 18) return 'text-[8.5px] leading-[1.18]';
    return 'text-[7.5px] leading-[1.12] tracking-tight';
  };

  return (
    <div
      id={id}
      className={`bus-ticket-container w-[8.2in] h-[3.87in] min-w-[8.2in] max-w-[8.2in] max-h-[3.87in] mx-auto rounded-3xl border-[3px] border-amber-400 bg-white overflow-hidden shadow-lg relative flex flex-row shrink-0 text-slate-900 ${extraClassName}`}
    >
      {/* ১ম অংশ: মূল বাস টিকিট (বাসের ছবি জলছাপ আকারে, সামনে কোনো ২ডি বাস লোগো নেই) */}
      <div className="flex-1 min-w-0 flex flex-col justify-between h-full relative overflow-hidden bg-[#f8fbff]">
        {/* Header */}
        <div className="bg-[#fbc02d] text-slate-900 px-4 py-1.5 flex items-center justify-between border-b-2 border-amber-400 shrink-0 relative z-10">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black tracking-widest uppercase font-mono">
              BUS TICKET
            </h2>
            <span className="text-[9px] font-extrabold bg-amber-100 text-slate-900 px-2 py-0.5 rounded-md border border-amber-500/40 font-mono">
              {invoice.ticketNumber}
            </span>
          </div>
          <span className="text-[10px] font-bold bg-slate-900 text-amber-300 px-2.5 py-0.5 rounded-full whitespace-nowrap">
            TOTO COMPANY TOUR &amp; TRAVELS (TCTT)
          </span>
        </div>

        {/* Middle Body with Real Bus Photo Watermark across 1st Part */}
        <div
          className={`relative flex-1 min-h-0 flex flex-col justify-between overflow-hidden ${
            isManySeats
              ? 'px-3.5 py-1.5 gap-1'
              : isMediumSeats
                ? 'px-4 py-1.5 gap-1'
                : 'px-4 py-2 gap-1.5'
          }`}
        >
          {/* Bus Image Watermark (১ম অংশে বাসের ছবি জলছাপ আকারে) */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0 overflow-hidden"
            aria-hidden="true"
          >
            <img
              src={watermarkUrl}
              alt=""
              className="w-[88%] max-h-[90%] object-contain opacity-[0.18]"
            />
          </div>

          {/* নাম ও মোবাইল */}
          <div className="relative z-10 grid grid-cols-2 gap-1.5 shrink-0">
            <div
              className={`bg-white/85 border border-slate-300 rounded-lg px-2.5 ${
                isManySeats ? 'py-0.5' : 'py-1'
              }`}
            >
              <span className="font-bold text-slate-500 block text-[8.5px] leading-tight">
                নামঃ
              </span>
              <strong
                className={`text-slate-900 font-bold block truncate ${
                  isManySeats ? 'text-[11px] leading-tight' : 'text-xs'
                }`}
              >
                {invoice.passengerName}
              </strong>
            </div>
            <div
              className={`bg-white/85 border border-slate-300 rounded-lg px-2.5 ${
                isManySeats ? 'py-0.5' : 'py-1'
              }`}
            >
              <span className="font-bold text-slate-500 block text-[8.5px] leading-tight">
                মোবাইলঃ
              </span>
              <strong
                className={`text-slate-900 font-num font-bold block ${
                  isManySeats ? 'text-[11px] leading-tight' : 'text-xs'
                }`}
              >
                {invoice.mobileNumber}
              </strong>
            </div>
          </div>

          {/* স্থানের নাম */}
          <div
            className={`relative z-10 bg-white/85 border border-slate-300 rounded-lg px-2.5 flex items-center justify-between gap-2 shrink-0 ${
              isManySeats ? 'py-0.5' : 'py-1'
            }`}
          >
            <span className="font-bold text-slate-500 text-[9.5px] shrink-0">স্থানের নামঃ</span>
            <strong
              className={`text-blue-700 font-bold truncate text-right ${
                isManySeats ? 'text-[11px]' : 'text-xs'
              }`}
            >
              {invoice.destinationName}
            </strong>
          </div>

          {/* যাওয়া ও আসার তারিখ */}
          <div className="relative z-10 grid grid-cols-2 gap-1.5 shrink-0">
            <div
              className={`bg-white/85 border border-slate-300 rounded-lg px-2.5 ${
                isManySeats ? 'py-0.5' : 'py-1'
              }`}
            >
              <span className="font-bold text-slate-500 block text-[8.5px] leading-tight">
                যাওয়ার তারিখঃ
              </span>
              <strong
                className={`text-slate-900 font-num font-bold block truncate ${
                  isManySeats ? 'text-[10px] leading-tight' : 'text-[11px]'
                }`}
              >
                {invoice.departureDate} ({invoice.departureTime})
              </strong>
            </div>
            <div
              className={`bg-white/85 border border-slate-300 rounded-lg px-2.5 ${
                isManySeats ? 'py-0.5' : 'py-1'
              }`}
            >
              <span className="font-bold text-slate-500 block text-[8.5px] leading-tight">
                আসার তারিখঃ
              </span>
              <strong
                className={`text-slate-900 font-num font-bold block truncate ${
                  isManySeats ? 'text-[10px] leading-tight' : 'text-[11px]'
                }`}
              >
                {invoice.returnDate}
              </strong>
            </div>
          </div>

          {/* সিট নং ও বাস নং — বর্ডার এর ভিতরে থাকবে, বাস নাম্বার কখনোই কাটবে না */}
          <div className="relative z-10 bg-rose-50/90 border-2 border-rose-500 rounded-lg px-2.5 py-1 flex-1 min-h-0 flex flex-col justify-center overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-rose-200/80 pb-0.5 mb-0.5 shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-extrabold text-rose-900 text-[9.5px] leading-none">
                  সিট নংঃ
                </span>
                <span className="text-[8.5px] font-bold bg-rose-200/80 text-rose-900 px-1.5 py-0.5 rounded font-num leading-none">
                  মোট {seatCount}টি
                </span>
              </div>
              <div className="bg-white/95 border border-slate-300 rounded px-2 py-0.5 text-[10px] font-num font-extrabold text-slate-900 shrink-0 whitespace-nowrap">
                বাস নং: {busNumberText}
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <p
                className={`text-rose-700 font-num font-black break-words ${getSeatTextClass()}`}
              >
                {seatCount <= 10
                  ? seats.map((s) => `★ ${s}`).join(', ')
                  : seats.join(', ')}
              </p>
            </div>
          </div>

          {/* টাকার পরিমান ও বাকি টাকা */}
          <div className="relative z-10 grid grid-cols-2 gap-1.5 shrink-0">
            <div
              className={`bg-blue-50/90 border border-blue-300 rounded-lg px-2.5 ${
                isManySeats ? 'py-0.5' : 'py-1'
              }`}
            >
              <span className="font-bold text-blue-900 block text-[8.5px] leading-tight">
                টাকার পরিমানঃ
              </span>
              <strong
                className={`text-blue-950 font-num font-extrabold block ${
                  isManySeats ? 'text-[11px] leading-tight' : 'text-xs'
                }`}
              >
                ৳{invoice.totalCost.toLocaleString()}
              </strong>
            </div>

            <div
              className={`rounded-lg px-2.5 border ${isManySeats ? 'py-0.5' : 'py-1'} ${
                invoice.dueAmount > 0
                  ? 'bg-amber-50/90 border-amber-400 text-amber-950'
                  : 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
              }`}
            >
              <span className="font-bold block text-[8.5px] leading-tight">বাকি টাকাঃ</span>
              <strong
                className={`font-num font-extrabold block ${
                  isManySeats ? 'text-[11px] leading-tight' : 'text-xs'
                }`}
              >
                {invoice.dueAmount > 0
                  ? `৳${invoice.dueAmount.toLocaleString()} (বকেয়া)`
                  : '৳০ (সম্পূর্ণ পরিশোধিত)'}
              </strong>
            </div>
          </div>
        </div>

        {/* Footer (১ম অংশ: পেমেন্ট মাধ্যম, ইস্যুকারী ও কাটা/ডাউনলোডের সময়-তারিখ) */}
        <div className="bg-slate-100 px-3 py-1 border-t border-slate-200 text-[8.5px] text-slate-600 font-medium shrink-0 relative z-10 space-y-0.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="shrink-0">
              হটলাইন: <strong>০১৭০০-০০০০০০</strong>
            </span>
            <span className="truncate text-slate-500">৩০ মিনিট পূর্বে টার্মিনালে উপস্থিত থাকুন</span>
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[8.5px] font-bold text-blue-900 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded font-num whitespace-nowrap">
                পেমেন্ট: {paymentMethodLabel}
              </span>
              <span className="text-[8.5px] font-bold text-slate-800 bg-white border border-slate-300 px-1.5 py-0.5 rounded font-num whitespace-nowrap">
                {issuerBadge}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-0.5 text-[7.5px] font-num text-slate-700 leading-none">
            <span className="truncate">
              টিকিট কাটা: <strong className="text-slate-900">{invoice.createdAt}</strong>
            </span>
            <span className="truncate text-right">
              ডাউনলোড/প্রিন্ট:{' '}
              <strong className="text-blue-900">
                {effectiveDownloadTime || 'ডাউনলোড/প্রিন্টে অটো বসবে'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Perforation Line */}
      <div className="border-r-2 border-dashed border-slate-400 relative shrink-0 bg-white">
        <div className="w-5 h-5 rounded-full bg-white absolute -top-2.5 -left-2.5 border border-slate-300"></div>
        <div className="w-5 h-5 rounded-full bg-white absolute -bottom-2.5 -left-2.5 border border-slate-300"></div>
      </div>

      {/* ২য় অংশ: টিকিটের প্রাপ্তি (PASSENGER STUB) + স্ক্যানযোগ্য QR বারকোড */}
      <div className="w-58 bg-[#fef9e7] px-3 py-2 flex flex-col justify-between shrink-0 overflow-hidden">
        <div className="min-h-0 flex flex-col">
          <div className="border-b border-amber-300 pb-1 mb-1 flex items-center justify-between gap-1 shrink-0">
            <div>
              <span className="text-[11px] font-black text-slate-900 tracking-wider uppercase font-mono block leading-none">
                PASSENGER STUB
              </span>
              <span className="text-[8.5px] font-bold text-amber-900 block mt-0.5 leading-none">
                টিকিটের প্রাপ্তি · TCTT
              </span>
            </div>
            <span className="text-[8px] font-mono font-extrabold bg-slate-900 text-amber-300 px-1.5 py-0.5 rounded shrink-0">
              ২য় অংশ
            </span>
          </div>

          <div className="space-y-0.5 text-[9px] font-num text-slate-700 leading-tight">
            <div className="flex justify-between gap-1">
              <span className="text-slate-500 shrink-0">নামঃ</span>
              <strong className="text-slate-900 truncate text-right">
                {invoice.passengerName}
              </strong>
            </div>
            <div className="flex justify-between gap-1">
              <span className="text-slate-500 shrink-0">মোবাইলঃ</span>
              <strong className="text-slate-900">{invoice.mobileNumber}</strong>
            </div>
            <div className="flex justify-between gap-1">
              <span className="text-slate-500 shrink-0">স্থানঃ</span>
              <strong className="text-slate-900 truncate text-right">
                {invoice.destinationName.split('(')[0]}
              </strong>
            </div>
            <div className="flex justify-between gap-1">
              <span className="text-slate-500 shrink-0">বাস নংঃ</span>
              <strong className="text-slate-900 text-right break-all leading-tight">
                {busNumberText}
              </strong>
            </div>
            <div className="flex justify-between gap-1">
              <span className="text-slate-500 shrink-0">তারিখঃ</span>
              <strong className="text-slate-900 truncate text-right">
                {invoice.departureDate.split(' ')[0]} · {invoice.departureTime}
              </strong>
            </div>

            {/* সিট নং বর্ডার এর ভিতরে */}
            <div className="bg-rose-100 border border-rose-300 px-1.5 py-0.5 rounded font-bold mt-0.5 overflow-hidden">
              <div className="flex items-center justify-between text-[8px] text-rose-800 leading-none mb-0.5">
                <span>সিট নংঃ</span>
                <span>{seatCount}টি</span>
              </div>
              <p className={`text-rose-700 font-black break-words ${getStubSeatClass()}`}>
                {seats.join(', ')}
              </p>
            </div>

            <div className="flex justify-between pt-0.5">
              <span className="text-slate-500">মোট ও বাকিঃ</span>
              <strong className="text-slate-900">
                ৳{invoice.totalCost.toLocaleString()} /{' '}
                <span className={invoice.dueAmount > 0 ? 'text-amber-800' : 'text-emerald-700'}>
                  ৳{invoice.dueAmount.toLocaleString()}
                </span>
              </strong>
            </div>

            {/* ২য় অংশে পেমেন্ট মাধ্যম ও টিকিট ইস্যুকারীর নাম */}
            <div className="flex items-center justify-between gap-1 pt-0.5">
              <span className="text-[8px] font-bold text-blue-900 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded truncate">
                পেমেন্ট: {paymentMethodLabel}
              </span>
              <span className="text-[8px] font-bold text-slate-900 bg-white border border-amber-400 px-1.5 py-0.5 rounded shrink-0 truncate max-w-[105px]">
                {issuerBadge}
              </span>
            </div>

            {/* কাটার সময় ও ডাউনলোড/প্রিন্ট সময় */}
            <div className="bg-white/80 border border-amber-200 rounded px-1.5 py-0.5 text-[7px] font-num leading-tight text-slate-700 space-y-0.5">
              <div className="flex justify-between gap-1">
                <span className="text-slate-500 shrink-0">কাটা:</span>
                <strong className="text-slate-900 truncate text-right">{invoice.createdAt}</strong>
              </div>
              <div className="flex justify-between gap-1">
                <span className="text-slate-500 shrink-0">ডাউনলোড:</span>
                <strong className="text-blue-900 truncate text-right">
                  {effectiveDownloadTime || 'প্রিন্ট/ডাউনলোডে অটো'}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Scannable Barcode / QR Code containing ALL Ticket Information */}
        <div className="mt-1 pt-1 border-t border-amber-300 shrink-0">
          <div className="bg-white border border-amber-400 rounded-xl p-1 flex items-center gap-2 shadow-2xs">
            <div className="w-[54px] h-[54px] shrink-0 bg-white rounded-md border border-slate-200 flex items-center justify-center overflow-hidden">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Ticket Barcode ${invoice.ticketNumber}`}
                  className="w-full h-full object-contain block"
                />
              ) : (
                <span className="text-[8px] font-mono text-slate-400">QR...</span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <span className="text-[8px] font-black text-blue-800 uppercase tracking-wider block leading-tight">
                টিকিট প্রাপ্তি QR
              </span>
              <span className="text-[8.5px] font-mono font-bold text-slate-900 block truncate">
                {invoice.ticketNumber}
              </span>
              <span className="text-[7.5px] font-mono text-slate-500 block truncate">
                {invoice.invoiceId}
              </span>
              <span className="text-[7.5px] font-bold text-emerald-700 block leading-tight">
                স্ক্যান করলে সব তথ্য আসবে
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
