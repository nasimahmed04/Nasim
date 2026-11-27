import { toPng } from 'html-to-image';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { BookingInvoice } from '../types/travel';

export type PrintableDocType = 'invoice' | 'ticket' | 'manifest' | 'receipt';

/**
 * Strict exact match for customer search:
 * Matches ONLY exact Passenger Name, exact Mobile Number, exact Ticket Number, or exact Invoice ID.
 */
export function matchesExactBookingQuery(inv: BookingInvoice, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) return false;

  const nameNorm = (inv.passengerName || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (nameNorm && nameNorm === q) return true;

  const phoneRaw = (inv.mobileNumber || '').trim().toLowerCase();
  if (phoneRaw && phoneRaw === q) return true;

  const qDigits = q.replace(/\D/g, '');
  const phoneDigits = (inv.mobileNumber || '').replace(/\D/g, '');
  if (qDigits.length >= 6 && phoneDigits.length >= 6) {
    const stripBdPrefix = (d: string) =>
      d.startsWith('880') && d.length === 13 ? d.slice(2) : d;
    if (stripBdPrefix(phoneDigits) === stripBdPrefix(qDigits)) return true;
  }

  const ticketNorm = (inv.ticketNumber || '').trim().toLowerCase();
  if (ticketNorm && ticketNorm === q) return true;

  const invoiceNorm = (inv.invoiceId || '').trim().toLowerCase();
  if (invoiceNorm && invoiceNorm === q) return true;

  return false;
}

/**
 * Formats Time BEFORE Date (e.g. "10:45:12 AM · 17 Nov 2026").
 * Includes seconds so repeated downloads/prints always stamp the exact updated time.
 */
export function formatTimeBeforeDate(date: Date = new Date()): string {
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const dateStr = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return `${timeStr} · ${dateStr}`;
}

export interface PrintFallbackDetail {
  docType: PrintableDocType;
  pdfBlobUrl: string;
  fileName: string;
  title: string;
}

/**
 * Capture a DOM element into a crisp 2x PNG dataUrl.
 * Explicitly sets full element dimensions so narrow screens / overflow containers never clip.
 */
async function captureElementAsPng(element: HTMLElement): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  const rect = element.getBoundingClientRect();
  const width = Math.max(element.scrollWidth, element.offsetWidth, Math.round(rect.width)) || 787;
  const height = Math.max(element.scrollHeight, element.offsetHeight, Math.round(rect.height)) || 372;

  let dataUrl = '';

  try {
    dataUrl = await toPng(element, {
      quality: 1.0,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width,
      height,
      cacheBust: false,
      skipFonts: true,
      skipAutoScale: true,
      style: {
        margin: '0',
        transform: 'none',
      },
    });
  } catch (primaryErr) {
    console.warn('html-to-image export warning, attempting html2canvas fallback:', primaryErr);
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      width,
      height,
      windowWidth: width,
      windowHeight: height,
      logging: false,
    });
    dataUrl = canvas.toDataURL('image/png');
  }

  return { dataUrl, width, height };
}

/**
 * Create a jsPDF document at the exact requested dimensions.
 * - invoice: A5 (148mm × 210mm) Portrait
 * - ticket: Width 8.2in × Length/Height 3.87in Landscape
 * - manifest: A4 (210mm × 297mm) Portrait
 * - receipt: A4 (210mm × 297mm) Portrait
 */
async function createExactSizedPdf(
  element: HTMLElement,
  docType: PrintableDocType,
  enableAutoPrint = false
): Promise<jsPDF | null> {
  const { dataUrl, width, height } = await captureElementAsPng(element);
  if (!dataUrl) return null;

  let pdf: jsPDF;

  if (docType === 'ticket') {
    // Bus Ticket: Width 8.2 in × Height 3.87 in (Landscape)
    pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'in',
      format: [8.2, 3.87],
    });
    pdf.addImage(dataUrl, 'PNG', 0, 0, 8.2, 3.87, undefined, 'FAST');
  } else if (docType === 'invoice') {
    // Official Invoice: A5 Portrait (148mm × 210mm)
    pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5',
    });
    const pageW = 148;
    const pageH = 210;
    const ratio = height / width;
    let drawW = pageW;
    let drawH = pageW * ratio;
    if (drawH > pageH) {
      drawH = pageH;
      drawW = pageH / ratio;
    }
    const offsetX = (pageW - drawW) / 2;
    pdf.addImage(dataUrl, 'PNG', offsetX, 0, drawW, drawH, undefined, 'FAST');
  } else if (docType === 'manifest') {
    // 45-Passenger Tour Manifest: A4 Portrait (210mm × 297mm)
    pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    const pageW = 210;
    const pageH = 297;
    const ratio = height / width;
    let drawW = pageW;
    let drawH = pageW * ratio;
    if (drawH > pageH) {
      drawH = pageH;
      drawW = pageH / ratio;
    }
    const offsetX = (pageW - drawW) / 2;
    pdf.addImage(dataUrl, 'PNG', offsetX, 0, drawW, drawH, undefined, 'FAST');
  } else {
    // Payment Receipt: A4 Portrait centered with comfortable margin
    pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    const maxW = 180;
    const maxH = 267;
    const ratio = height / width;
    let drawW = maxW;
    let drawH = maxW * ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = maxH / ratio;
    }
    const offsetX = (210 - drawW) / 2;
    pdf.addImage(dataUrl, 'PNG', offsetX, 14, drawW, drawH, undefined, 'FAST');
  }

  if (enableAutoPrint) {
    pdf.autoPrint();
  }

  return pdf;
}

/**
 * High-definition PNG export.
 */
export async function downloadDocumentAsPNG(elementId: string, fileName: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Document element #${elementId} not found.`);
    return false;
  }

  const safeFileName = fileName.endsWith('.png') ? fileName : `${fileName}.png`;

  try {
    const { dataUrl } = await captureElementAsPng(element);
    if (!dataUrl) return false;

    const link = document.createElement('a');
    link.download = safeFileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (err) {
    console.error('All image export methods failed:', err);
    return false;
  }
}

/**
 * Exact dimension PDF export.
 */
export async function downloadDocumentAsPDF(
  elementId: string,
  fileName: string,
  docType: PrintableDocType
): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Document element #${elementId} not found.`);
    return false;
  }

  const safeFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;

  try {
    const pdf = await createExactSizedPdf(element, docType, false);
    if (!pdf) return false;
    pdf.save(safeFileName);
    return true;
  } catch (err) {
    console.error('PDF export failed:', err);
    return false;
  }
}

/**
 * Cross-browser Print handler with exact dimensional orientation AND iframe sandbox fallback:
 * - Bus Ticket: Width 8.2 in × Height 3.87 in (Landscape)
 * - Invoice: A5 Portrait
 * - Manifest: A4 Portrait
 * - Receipt: A4 Portrait
 *
 * If running inside a sandboxed iframe that blocks `window.print()`, automatically generates
 * a Print-Ready PDF (with `autoPrint()`) and triggers the Print Helper Modal so printing always works!
 */
export function printDocument(
  elementId: string,
  docType: PrintableDocType,
  customTitle?: string
): void {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Printable element #${elementId} not found.`);
    return;
  }

  // 1. Clean up any existing print artifacts
  const cleanup = () => {
    document.body.classList.remove(
      'print-active-mode',
      'print-mode-ticket',
      'print-mode-invoice',
      'print-mode-manifest',
      'print-mode-receipt'
    );
    const portal = document.getElementById('active-print-portal');
    if (portal) portal.remove();
    const st = document.getElementById('dynamic-print-page-style');
    if (st) st.remove();
  };

  cleanup();

  // 2. Inject precise @page rules into <head> for browser print driver
  const pageStyle = document.createElement('style');
  pageStyle.id = 'dynamic-print-page-style';

  if (docType === 'ticket') {
    pageStyle.textContent = `
      @page {
        size: 8.2in 3.87in landscape !important;
        margin: 0 !important;
      }
      @media print {
        html, body {
          width: 8.2in !important;
          height: 3.87in !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
        }
      }
    `;
  } else if (docType === 'invoice') {
    pageStyle.textContent = `
      @page {
        size: A5 portrait !important;
        margin: 0 !important;
      }
      @media print {
        html, body {
          width: 148mm !important;
          min-height: 210mm !important;
          margin: 0 auto !important;
          padding: 0 !important;
        }
      }
    `;
  } else {
    pageStyle.textContent = `
      @page {
        size: A4 portrait !important;
        margin: ${docType === 'receipt' ? '10mm' : '4mm'} !important;
      }
      @media print {
        html, body {
          width: 210mm !important;
          margin: 0 auto !important;
          padding: 0 !important;
        }
      }
    `;
  }
  document.head.appendChild(pageStyle);

  // 3. Clone into isolated print portal (stripping duplicate id)
  const printPortal = document.createElement('div');
  printPortal.id = 'active-print-portal';
  printPortal.className = `print-portal-${docType}`;

  const clone = element.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  clone.setAttribute('data-print-clone', 'true');
  clone.style.margin = '0 auto';
  printPortal.appendChild(clone);
  document.body.appendChild(printPortal);

  // Activate print mode class
  document.body.classList.add('print-active-mode', `print-mode-${docType}`);

  let afterPrintFired = false;
  const onAfterPrint = () => {
    afterPrintFired = true;
    cleanup();
  };
  window.addEventListener('afterprint', onAfterPrint, { once: true });

  // Allow browser 120ms to compute layout and paint print portal styles
  setTimeout(async () => {
    const startTime = performance.now();
    let printThrew = false;

    try {
      window.focus();
      window.print();
    } catch (err) {
      console.warn('window.print() threw or was blocked:', err);
      printThrew = true;
    }

    const elapsed = performance.now() - startTime;
    const isInIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

    // If inside an iframe and window.print() returned instantaneously (< 40ms) without firing afterprint,
    // the browser sandbox blocked the print dialog (e.g. missing allow-modals).
    if (printThrew || (isInIframe && elapsed < 40 && !afterPrintFired)) {
      cleanup();
      try {
        const pdf = await createExactSizedPdf(element, docType, true);
        if (pdf) {
          const blob = pdf.output('blob');
          const pdfBlobUrl = URL.createObjectURL(blob);
          const defaultTitles: Record<PrintableDocType, string> = {
            ticket: 'বাস টিকিট (8.2" × 3.87" Landscape)',
            invoice: 'অফিসিয়াল ইনভয়েস (A5 পেজ)',
            manifest: 'ট্যুর ৪৫ জন যাত্রী তালিকা (A4 পেজ)',
            receipt: 'বকেয়া পরিশোধ রসিদ (A4 পেজ)',
          };
          const filePrefix =
            docType === 'ticket'
              ? 'TCTT-Bus-Ticket-Print'
              : docType === 'invoice'
              ? 'TCTT-Invoice-A5-Print'
              : docType === 'manifest'
              ? 'TCTT-Manifest-A4-Print'
              : 'TCTT-Receipt-Print';

          window.dispatchEvent(
            new CustomEvent<PrintFallbackDetail>('tctt-print-fallback', {
              detail: {
                docType,
                pdfBlobUrl,
                fileName: `${filePrefix}-${Date.now().toString().slice(-5)}.pdf`,
                title: customTitle || defaultTitles[docType],
              },
            })
          );
        }
      } catch (fallbackErr) {
        console.error('Failed to prepare print PDF fallback:', fallbackErr);
      }
    }
  }, 120);
}
