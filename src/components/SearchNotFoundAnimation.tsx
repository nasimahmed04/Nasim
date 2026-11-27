import React from 'react';
import { Language } from '../types/travel';

const BOY_CHARACTER_IMG =
  '/assets/aistudio/file_0000000051c08208af1982dbe8781889_3ece9a2d.png';
const GIRL_CHARACTER_IMG =
  '/assets/aistudio/file_0000000034848208aeb3c7acd839bcf7_87f6a619.png';

interface SearchNotFoundAnimationProps {
  missCount: number;
  searchQuery: string;
  lang: Language;
  runKey: number;
}

/**
 * Shown ONLY when an exact ticket/due search is NOT found:
 * - 1st / odd miss: Boy portrait shaking head left and right
 * - 2nd / even miss: Girl portrait shaking head left and right
 */
export const SearchNotFoundAnimation: React.FC<SearchNotFoundAnimationProps> = ({
  missCount,
  searchQuery,
  lang,
  runKey,
}) => {
  const isBn = lang === 'bn';
  const effectiveTurn = Math.max(1, missCount);
  const isGirl = effectiveTurn % 2 === 0;
  const charImg = isGirl ? GIRL_CHARACTER_IMG : BOY_CHARACTER_IMG;
  const charLabel = isGirl
    ? isBn
      ? 'মেয়ে চরিত্র'
      : 'Girl character'
    : isBn
      ? 'ছেলে চরিত্র'
      : 'Boy character';

  return (
    <div
      key={`miss-${effectiveTurn}-${runKey}`}
      className="bg-white rounded-3xl border-2 border-dashed border-amber-300 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-center gap-5 shadow-2xs"
    >
      {/* Uploaded Boy / Girl Portrait shaking head left & right */}
      <div className="relative w-44 h-44 sm:w-48 sm:h-48 shrink-0 bg-linear-to-b from-sky-50 to-amber-50/70 rounded-2xl border border-amber-200 flex items-center justify-center overflow-hidden p-2">
        <img
          src={charImg}
          alt={charLabel}
          className="w-full h-full object-contain tctt-char-shake-head select-none"
        />
        <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-amber-100 border border-amber-400 text-amber-800 font-black text-sm flex items-center justify-center shadow-xs">
          ?
        </span>
      </div>

      {/* Clear Message */}
      <div className="text-center sm:text-left space-y-2 max-w-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-extrabold">
          <span>
            {isGirl
              ? isBn
                ? '২য় বারও তথ্য মেলেনি!'
                : 'Second Attempt — Not Found!'
              : isBn
                ? 'কোনো টিকিট পাওয়া যায়নি!'
                : 'No Matching Ticket Found!'}
          </span>
        </div>
        <h4 className="text-base font-black text-slate-900">
          {isBn
            ? `“${searchQuery}” — সঠিক নাম, মোবাইল নাম্বার বা টিকিট নাম্বার পাওয়া যায়নি`
            : `No exact match found for "${searchQuery}"`}
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">
          {isBn
            ? 'অনুগ্রহ করে টিকিটে থাকা সঠিক পুরো নাম, ১১ ডিজিটের মোবাইল নাম্বার অথবা সঠিক টিকিট নাম্বার (যেমন: TKT-...) লিখে আবার সার্চ করুন।'
            : 'Please enter the exact passenger name, mobile number, or ticket number (e.g. TKT-...) and search again.'}
        </p>
      </div>
    </div>
  );
};
