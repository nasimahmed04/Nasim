import React, { useEffect, useState } from 'react';
import { Printer, Download, ExternalLink, X, CheckCircle2, ArrowLeft } from 'lucide-react';
import { PrintFallbackDetail } from '../utils/documentExport';
import { Language } from '../types/travel';

interface PrintFallbackModalProps {
  lang: Language;
}

export const PrintFallbackModal: React.FC<PrintFallbackModalProps> = ({ lang }) => {
  const isBn = lang === 'bn';
  const [fallbackData, setFallbackData] = useState<PrintFallbackDetail | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<PrintFallbackDetail>;
      if (customEvent.detail) {
        setFallbackData(customEvent.detail);
      }
    };
    window.addEventListener('tctt-print-fallback', handler);
    return () => window.removeEventListener('tctt-print-fallback', handler);
  }, []);

  const handleClose = () => {
    if (fallbackData?.pdfBlobUrl) {
      URL.revokeObjectURL(fallbackData.pdfBlobUrl);
    }
    setFallbackData(null);
  };

  useEffect(() => {
    if (!fallbackData) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fallbackData.pdfBlobUrl) URL.revokeObjectURL(fallbackData.pdfBlobUrl);
        setFallbackData(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [fallbackData]);

  if (!fallbackData) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border-2 border-blue-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 hidden sm:flex items-center justify-center shadow-sm shrink-0">
              <Printer className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black tracking-tight truncate">
                {isBn ? 'প্রিন্ট ডকুমেন্ট প্রস্তুত (Print Ready)' : 'Print Document Ready'}
              </h3>
              <p className="text-[11px] text-amber-300 font-bold truncate">
                {fallbackData.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 text-slate-700 text-xs sm:text-sm">
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3.5 flex items-start gap-2.5 text-emerald-950">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block text-xs sm:text-sm">
                {isBn ? 'সঠিক মাপে প্রিন্ট-রেডি ফাইল তৈরি হয়েছে!' : 'Exact-sized Print-Ready PDF is prepared!'}
              </strong>
              <p className="text-xs text-emerald-800 leading-relaxed">
                {isBn
                  ? 'প্রিভিউ ফ্রেমের ব্রাউজার সিকিউরিটি সরাসরি প্রিন্টার পপআপ সীমিত করায় আপনার জন্য অটো-প্রিন্ট PDF প্রস্তুত করা হয়েছে। নিচের যেকোনো বাটনে ক্লিক করে সরাসরি প্রিন্ট করুন।'
                  : 'This preview frame restricts native print dialogs. Open in a new tab or download the auto-print PDF below to print immediately.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <a
              href={fallbackData.pdfBlobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 px-4 bg-[#1877f2] hover:bg-blue-700 text-white rounded-xl font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer text-center"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{isBn ? 'নতুন ট্যাবে প্রিন্ট খুলুন' : 'Open Print View'}</span>
            </a>

            <a
              href={fallbackData.pdfBlobUrl}
              download={fallbackData.fileName}
              onClick={() => {
                setTimeout(handleClose, 400);
              }}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer text-center"
            >
              <Download className="w-4 h-4" />
              <span>{isBn ? 'প্রিন্ট PDF ডাউনলোড' : 'Download Print PDF'}</span>
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
