import React, { useState, useEffect } from 'react';
import { 
  X, Calendar, Utensils, Hotel, Users, Phone, Star, 
  MapPin, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft
} from 'lucide-react';
import { TourPackage, Language } from '../types/travel';
import { SteeringWheel3D } from './SteeringWheel3D';

interface DestinationModalProps {
  pkg: TourPackage | null;
  lang: Language;
  onClose: () => void;
  onProceedToBooking: (pkg: TourPackage, selectedSeats: string[]) => void;
}

export const DestinationModal: React.FC<DestinationModalProps> = ({
  pkg,
  lang,
  onClose,
  onProceedToBooking,
}) => {
  const [selectedSeatNumbers, setSelectedSeatNumbers] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'seats' | 'meals' | 'hotel' | 'itinerary' | 'guide'>('seats');
  const [seatWarning, setSeatWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!pkg) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [pkg, onClose]);

  if (!pkg) return null;

  const isBn = lang === 'bn';

  // Seat toggle handler:
  // - Available seats are GREEN (#16a34a).
  // - Already booked seats are RED (#dc2626) and locked.
  // - When a user taps an available green seat, it turns RED (selected) and is included in the ticket/invoice!
  const toggleSeat = (seatNumber: string, isBooked: boolean) => {
    if (isBooked) {
      setSeatWarning(
        isBn
          ? `সিট ${seatNumber} ইতিমধ্যে বুক করা হয়েছে। অ্যাডমিন ছাড়া এই সিট কেউ পরিবর্তন করতে পারবে না!`
          : `Seat ${seatNumber} is already booked! Only an Admin can unlock this seat.`
      );
      return;
    }
    setSeatWarning(null);
    if (selectedSeatNumbers.includes(seatNumber)) {
      setSelectedSeatNumbers(prev => prev.filter(s => s !== seatNumber));
    } else {
      setSelectedSeatNumbers(prev => [...prev, seatNumber]);
    }
  };

  const bookedCount = pkg.seats.filter(s => s.isBooked).length;
  const availableCount = pkg.seats.length - bookedCount;

  // Group seats by rows for the layout matching image 536208439_762631893173570_8972685433231194547_n_13830fd3.jpg
  const standardRows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 no-print"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4 sm:p-6 shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-600 text-white text-xs font-bold transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
              <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2 text-blue-200 text-xs sm:text-sm font-semibold mb-1">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>{isBn ? pkg.destination : pkg.englishDestination}</span>
              <span>·</span>
              <span>{pkg.duration}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
              {isBn ? pkg.title : pkg.englishTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-200">
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg">
                <Calendar className="w-4 h-4 text-amber-300" />
                <span>{isBn ? 'রওনা:' : 'Depart:'} <strong>{pkg.departureDate} ({pkg.departureTime})</strong></span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg">
                <Calendar className="w-4 h-4 text-emerald-300" />
                <span>{isBn ? 'আসার তারিখ:' : 'Return:'} <strong>{pkg.returnDate}</strong></span>
              </div>
              <div className="flex items-center gap-1 text-amber-300 font-bold ml-auto">
                <Star className="w-4 h-4 fill-amber-300" />
                <span>{pkg.rating} ({pkg.reviewsCount} {isBn ? 'রিভিউ' : 'reviews'})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-2 bg-slate-100 border-b border-slate-200 overflow-x-auto text-xs sm:text-sm font-semibold shrink-0">
          <button
            onClick={() => setActiveTab('seats')}
            className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'seats' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{isBn ? `বাস সিট নির্বাচন (${selectedSeatNumbers.length} সিলেক্টেড)` : `Bus Seat Selection (${selectedSeatNumbers.length} selected)`}</span>
          </button>
          <button
            onClick={() => setActiveTab('meals')}
            className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'meals' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>{isBn ? 'খাবারের মেনু ও বেলা' : 'Meal Plan & Menu'}</span>
          </button>
          <button
            onClick={() => setActiveTab('hotel')}
            className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'hotel' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Hotel className="w-4 h-4" />
            <span>{isBn ? 'হোটেল ও রাত্রি যাপন' : 'Hotel Details'}</span>
          </button>
          <button
            onClick={() => setActiveTab('itinerary')}
            className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'itinerary' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isBn ? 'ভ্রমণ পরিকল্পনা' : 'Itinerary'}</span>
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'guide' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>{isBn ? 'ট্যুর গাইড' : 'Tour Guide'}</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">

          {/* TAB 1: EXACT BUS SEAT LAYOUT MATCHING USER'S IMAGE */}
          {activeTab === 'seats' && (
            <div className="space-y-5">
              
              {/* Instructions and Legend */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/80 p-4 rounded-xl border border-emerald-200">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isBn ? 'বাস সিট প্ল্যান (Toto Company Express)' : 'Bus Seat Plan (Toto Company Express)'}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isBn 
                      ? 'খালি সিটগুলো সবুজ থাকবে। আপনি যে সিটগুলোতে চাপ দিবেন সেগুলো লাল হবে এবং টিকেট ও ইনভয়েসে উঠবে।'
                      : 'Available seats are Green. Tapped seats turn Red and will be booked on your ticket/invoice.'}
                  </p>
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-md bg-[#22c55e] inline-block shadow-xs"></span>
                    <span>{isBn ? `খালি সিট (${availableCount})` : `Available (${availableCount})`}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-md bg-[#dc2626] inline-block shadow-xs"></span>
                    <span>{isBn ? `বুকড / নির্বাচিত (${bookedCount + selectedSeatNumbers.length})` : `Booked / Selected`}</span>
                  </div>
                </div>
              </div>

              {seatWarning && (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center justify-between gap-2 text-xs text-rose-800 font-bold">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{seatWarning}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeatWarning(null)}
                    className="text-rose-600 hover:text-rose-900 font-black px-1.5 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Exact Bus Interior Layout from 536208439_762631893173570_8972685433231194547_n_13830fd3.jpg */}
              <div className="max-w-md mx-auto bg-[#fafcd6] p-6 rounded-3xl border-2 border-[#bbf7d0] shadow-md relative">
                
                {/* Top: দরজা (Door) on left, ড্রাইভার (Driver) on right with steering wheel */}
                <div className="flex justify-between items-center pb-4 mb-4 border-b-2 border-dashed border-emerald-300 text-xs font-bold text-slate-700">
                  <div className="bg-white border-2 border-indigo-400 text-indigo-800 px-3.5 py-1.5 rounded-lg shadow-2xs font-extrabold flex items-center gap-1">
                    <span>🚪</span>
                    <span>{isBn ? 'দরজা' : 'DOOR'}</span>
                  </div>

                  <div className="bg-white border-2 border-emerald-400 text-emerald-800 px-3.5 py-1.5 rounded-xl shadow-xs font-extrabold flex items-center gap-2">
                    {/* Round 3D Steering Wheel Logo in front of ড্রাইভার */}
                    <SteeringWheel3D className="w-7 h-7" />
                    <span>{isBn ? 'ড্রাইভার' : 'DRIVER'}</span>
                  </div>
                </div>

                {/* Rows A to J: [Seat-1, Seat-2] [Aisle] [Seat-3, Seat-4] */}
                <div className="space-y-2.5">
                  {standardRows.map((rowLetter) => {
                    const seat1 = `${rowLetter}-1`;
                    const seat2 = `${rowLetter}-2`;
                    const seat3 = `${rowLetter}-3`;
                    const seat4 = `${rowLetter}-4`;

                    const renderSeatButton = (seatNum: string) => {
                      const seatObj = pkg.seats.find(s => s.number === seatNum);
                      const isAlreadyBooked = seatObj?.isBooked || false;
                      const isSelectedByMe = selectedSeatNumbers.includes(seatNum);
                      const isCurrentlyRed = isAlreadyBooked || isSelectedByMe;

                      return (
                        <button
                          key={seatNum}
                          type="button"
                          onClick={() => toggleSeat(seatNum, isAlreadyBooked)}
                          className={`w-12 h-10 rounded-xl text-xs font-black flex items-center justify-center gap-0.5 transition-all cursor-pointer shadow-xs border ${
                            isCurrentlyRed
                              ? 'bg-[#d32f2f] hover:bg-rose-700 text-white border-rose-800 scale-102 ring-2 ring-rose-300'
                              : 'bg-[#2e7d32] hover:bg-emerald-700 text-white border-emerald-800 hover:scale-105'
                          }`}
                          title={
                            isAlreadyBooked 
                              ? `সিট ${seatNum}: কনফার্মড বুকিং (লকড)` 
                              : isSelectedByMe 
                              ? `সিট ${seatNum}: নির্বাচিত (লাল চিহ্নিত)` 
                              : `সিট ${seatNum}: খালি (সবুজ)`
                          }
                        >
                          <span className="text-[10px] text-amber-300 font-normal">★</span>
                          <span className="font-mono">{seatNum}</span>
                        </button>
                      );
                    };

                    return (
                      <div key={rowLetter} className="flex items-center justify-between gap-1">
                        {/* Left Side (Col 1 & 2) */}
                        <div className="flex items-center gap-2">
                          {renderSeatButton(seat1)}
                          {renderSeatButton(seat2)}
                        </div>

                        {/* Walking Aisle (গলি) */}
                        <div className="text-[10px] text-emerald-600 font-mono font-bold px-1 select-none opacity-50">
                          ||
                        </div>

                        {/* Right Side (Col 3 & 4) */}
                        <div className="flex items-center gap-2">
                          {renderSeatButton(seat3)}
                          {renderSeatButton(seat4)}
                        </div>
                      </div>
                    );
                  })}

                  {/* Row K: 5 Seats across the back (K-1, K-2, K-3, K-4, K-5) */}
                  <div className="pt-2 border-t-2 border-emerald-300">
                    <div className="flex items-center justify-between gap-1">
                      {['K-1', 'K-2', 'K-3', 'K-4', 'K-5'].map((seatNum) => {
                        const seatObj = pkg.seats.find(s => s.number === seatNum);
                        const isAlreadyBooked = seatObj?.isBooked || false;
                        const isSelectedByMe = selectedSeatNumbers.includes(seatNum);
                        const isCurrentlyRed = isAlreadyBooked || isSelectedByMe;

                        return (
                          <button
                            key={seatNum}
                            type="button"
                            onClick={() => toggleSeat(seatNum, isAlreadyBooked)}
                            className={`w-11 h-10 rounded-xl text-xs font-black flex items-center justify-center gap-0.5 transition-all cursor-pointer shadow-xs border ${
                              isCurrentlyRed
                                ? 'bg-[#d32f2f] hover:bg-rose-700 text-white border-rose-800 ring-2 ring-rose-300'
                                : 'bg-[#2e7d32] hover:bg-emerald-700 text-white border-emerald-800 hover:scale-105'
                            }`}
                          >
                            <span className="text-[9px] text-amber-300 font-normal">★</span>
                            <span className="font-mono text-[11px]">{seatNum}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bus bottom note with live seat fill count */}
                <div className="text-center text-xs text-emerald-900 font-extrabold mt-4 pt-2.5 border-t border-emerald-200 bg-emerald-100/70 rounded-xl py-2 px-3">
                  {isBn
                    ? `★ ২X২ লাক্সারি ননএসি চেয়ারকোচ ★ সিট ফিলাপ: ${String(bookedCount + selectedSeatNumbers.length).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])}টি  ★মোট সিট সংখ্যা: ${String(pkg.seats.length).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])}টি.`
                    : `★ 2X2 Luxury Non-AC Chair Coach ★ Seats Filled: ${bookedCount + selectedSeatNumbers.length} ★ Total Seats: ${pkg.seats.length}.`}
                </div>

              </div>

              {/* Selected Seats Feedback */}
              <div className="p-3 bg-slate-100 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-600 font-medium">
                    {isBn ? 'আপনার নির্বাচিত লাল সিটসমূহ:' : 'Selected Red Seats:'}{' '}
                  </span>
                  <span className="font-black text-rose-700 font-mono text-sm">
                    {selectedSeatNumbers.length > 0 ? selectedSeatNumbers.join(', ') : (isBn ? 'কোনো সিট নির্বাচিত হয়নি' : 'None selected')}
                  </span>
                </div>
                <div className="text-slate-700 font-semibold">
                  {isBn ? 'মোট সিট সংখ্যা:' : 'Total Seats:'}{' '}
                  <strong className="text-slate-900 font-mono text-base">{selectedSeatNumbers.length}</strong>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: MEALS */}
          {activeTab === 'meals' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
                <span className="text-xs font-bold text-amber-800 block mb-1">
                  {isBn ? 'দৈনিক খাবার বণ্টন ও সময়সূচী:' : 'Daily Meal Schedule:'}
                </span>
                <p className="text-sm text-amber-900 font-bold">{pkg.mealPlan.frequency}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-emerald-700 uppercase">
                    {isBn ? 'সকালের নাস্তা (Breakfast)' : 'Breakfast'}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {pkg.mealPlan.breakfast}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-blue-700 uppercase">
                    {isBn ? 'দুপুরের খাবার (Lunch)' : 'Lunch'}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {pkg.mealPlan.lunch}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-purple-700 uppercase">
                    {isBn ? 'রাতের খাবার (Dinner)' : 'Dinner'}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {pkg.mealPlan.dinner}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HOTEL */}
          {activeTab === 'hotel' && (
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <span className="text-xs font-bold text-blue-600 uppercase">
                    {isBn ? 'রাত্রি যাপনের হোটেল' : 'Hotel Accommodation'}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{pkg.hotelDetails.name}</h3>
                  <p className="text-xs text-slate-500">{pkg.hotelDetails.location}</p>
                </div>
                <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg shrink-0">
                  {pkg.hotelDetails.category}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-600 mb-1">
                  {isBn ? 'রুমের ধরন:' : 'Room Category:'}
                </h4>
                <p className="text-sm font-semibold text-slate-800">{pkg.hotelDetails.roomType}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-600 mb-2">
                  {isBn ? 'সুযোগ-সুবিধাসমূহ:' : 'Facilities:'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {pkg.hotelDetails.facilities.map((fac, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ITINERARY */}
          {activeTab === 'itinerary' && (
            <div className="space-y-4">
              {pkg.itinerary.map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md">
                      {item.day}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                  </div>
                  <ul className="space-y-1 pl-4 text-xs text-slate-600 list-disc">
                    {item.activities.map((act, aIdx) => (
                      <li key={aIdx}>{act}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: GUIDE */}
          {activeTab === 'guide' && (
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-700 text-white font-bold text-xl flex items-center justify-center shrink-0">
                  {pkg.guide.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">{pkg.guide.name}</h3>
                  <p className="text-xs text-slate-500">{pkg.guide.experience} · ⭐ {pkg.guide.rating}</p>
                  <p className="text-xs font-bold text-blue-700 mt-0.5">{pkg.guide.phone}</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200">
                {pkg.guide.bio}
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-xs text-slate-500 block">
              {isBn ? 'ট্রাভেল ফি রেট:' : 'Travel Fee Rate:'}
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-blue-800 font-mono-numbers">
                ৳{pkg.basePriceSingle.toLocaleString()}
              </span>
              <span className="text-xs text-slate-600 font-semibold">
                /{' '}
                {pkg.basePriceSingle === pkg.basePriceFriends &&
                pkg.basePriceSingle === pkg.basePriceFamily
                  ? isBn
                    ? 'সিংগেল · বন্ধু মহল · ফ্যামিলি'
                    : 'Single · Friends · Family'
                  : isBn
                    ? 'সিংগেল (জনপ্রতি)'
                    : 'Single (Per person)'}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-600">
                {isBn ? 'কাপল:' : 'Couple:'} <strong>৳{pkg.basePriceCouple.toLocaleString()}</strong>
              </span>
              {pkg.basePriceFamily !== pkg.basePriceSingle && (
                <>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-600">
                    {isBn ? 'ফ্যামিলি:' : 'Family:'}{' '}
                    <strong>৳{pkg.basePriceFamily.toLocaleString()}</strong>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="w-full sm:w-auto flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক / বন্ধ করুন' : 'Back / Close'}</span>
            </button>

            <button
              type="button"
              onClick={() => onProceedToBooking(pkg, selectedSeatNumbers)}
              className="px-6 py-3 bg-[#1877f2] hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:shadow-lg"
            >
              <span>{isBn ? 'বুকিং ও টিকেট / ইনভয়েস তৈরি করুন' : 'Proceed to Booking & Ticket / Invoice'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
