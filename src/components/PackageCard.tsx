import React, { useState } from 'react';
import { MapPin, Utensils, Hotel, Star, ArrowRight } from 'lucide-react';
import { TourPackage, Language } from '../types/travel';

interface PackageCardProps {
  pkg: TourPackage;
  lang: Language;
  onSelect: (pkg: TourPackage) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({ pkg, lang, onSelect }) => {
  const isBn = lang === 'bn';
  const [imgError, setImgError] = useState(false);
  const availableSeatsCount = pkg.seats.filter((s) => !s.isBooked).length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col group">
      {/* Card Image Banner */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        {!imgError && pkg.image ? (
          <img
            src={pkg.image}
            alt={isBn ? pkg.title : pkg.englishTitle}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-linear-to-br from-blue-100 via-indigo-50 to-slate-100 flex flex-col items-center justify-center text-slate-600 p-4 text-center">
            <MapPin className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-bold text-slate-800">
              {isBn ? pkg.destination : pkg.englishDestination}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 via-slate-900/20 to-transparent pointer-events-none" />

        {/* Badge */}
        {pkg.badge && (
          <div className="absolute top-3 left-3 bg-amber-400 text-slate-950 text-[11px] font-black px-3 py-1 rounded-full shadow-sm">
            {pkg.badge}
          </div>
        )}

        {/* Bottom Scrim Overlay Metadata */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-1.5 font-bold truncate">
            <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">{isBn ? pkg.destination : pkg.englishDestination}</span>
          </div>

          <div className="flex items-center gap-1 font-bold text-amber-300 shrink-0 font-mono-numbers">
            <Star className="w-3.5 h-3.5 fill-amber-300" />
            <span>{pkg.rating}</span>
            <span className="text-slate-200 font-normal">({pkg.reviewsCount})</span>
          </div>
        </div>
      </div>

      {/* Card Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-2">
            <span className="bg-slate-100 px-2.5 py-0.5 rounded-full font-bold text-slate-700">
              {pkg.duration}
            </span>
            <span>
              {isBn ? 'রওনা:' : 'Depart:'}{' '}
              <strong className="text-slate-900">
                {pkg.departureDate} ({pkg.departureTime})
              </strong>
            </span>
            <span className="ml-auto bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold font-mono-numbers">
              {availableSeatsCount} {isBn ? 'সিট খালি' : 'Seats Open'}
            </span>
          </div>

          <h3
            onClick={() => onSelect(pkg)}
            className="text-lg font-black text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 cursor-pointer"
          >
            {isBn ? pkg.title : pkg.englishTitle}
          </h3>

          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <Utensils className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span className="line-clamp-1">
                <strong className="text-slate-800">{isBn ? 'খাবার:' : 'Meals:'}</strong>{' '}
                {pkg.mealPlan.frequency}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Hotel className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
              <span className="line-clamp-1">
                <strong className="text-slate-800">{isBn ? 'হোটেল:' : 'Hotel:'}</strong>{' '}
                {pkg.hotelDetails.name}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-slate-500 font-semibold block">
              {isBn ? 'ট্রাভেল ফি:' : 'Travel Fee:'}
            </span>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl font-black text-blue-700 font-mono-numbers">
                ৳{pkg.basePriceSingle.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-slate-600 font-semibold">
                /{' '}
                {pkg.basePriceSingle === pkg.basePriceFriends &&
                pkg.basePriceSingle === pkg.basePriceFamily
                  ? isBn
                    ? 'সিংগেল · বন্ধু মহল · ফ্যামিলি'
                    : 'Single · Friends · Family'
                  : isBn
                    ? 'সিংগেল · বন্ধু মহল'
                    : 'Single · Friends'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 block font-mono-numbers">
              {isBn ? 'কাপল:' : 'Couple:'}{' '}
              <strong className="text-slate-800">৳{pkg.basePriceCouple.toLocaleString('en-IN')}</strong>
              {pkg.basePriceFamily !== pkg.basePriceSingle && (
                <>
                  {' '}· {isBn ? 'ফ্যামিলি:' : 'Family:'}{' '}
                  <strong className="text-slate-800">৳{pkg.basePriceFamily.toLocaleString('en-IN')}</strong>
                </>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(pkg)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <span>{isBn ? 'বাস সিট বুকিং' : 'Book Seats'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
