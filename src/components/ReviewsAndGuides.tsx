import React, { useState } from 'react';
import { Star, CheckCircle } from 'lucide-react';
import { TourReview } from '../types/travel';

export const ReviewsAndGuides: React.FC = () => {
  const [reviews, setReviews] = useState<TourReview[]>([
    {
      id: 'rev-01',
      userName: 'মোঃ মাহাবুবুর রহমান',
      rating: 5,
      date: '০৩ নভেম্বর ২০২৬',
      comment:
        'টোটো কম্পানির কক্সবাজার ট্যুরে আমাদের পুরো ফ্যামিলি মুগ্ধ। হোটেলের রুম এবং বিচ বারবিকিউ অসামান্য ছিল। সবচেয়ে ভালো লেগেছে ইনভয়েস সিস্টেম ও সিট নির্বাচন প্রক্রিয়া।',
      userLocation: 'উত্তরা, ঢাকা',
    },
    {
      id: 'rev-02',
      userName: 'নাবিলা তাসনিম ও ফারহান',
      rating: 5,
      date: '২৯ অক্টোবর ২০২৬',
      comment:
        'আমাদের কাপল ট্যুর ছিল সাজেক ভ্যালিতে। কাঠের মেঘমাচাং কটেজে থাকার স্মৃতি আজীবন মনে থাকবে। গাইড ভাইয়ের ব্যবহার খুবই আন্তরিক ছিল।',
      userLocation: 'চট্টগ্রাম',
    },
    {
      id: 'rev-03',
      userName: 'আসিফ ইকবাল (ফ্রেন্ডস গ্রুপ)',
      rating: 5,
      date: '২২ অক্টোবর ২০২৬',
      comment:
        'আমরা ৫ বন্ধু মিলে সুন্দরবন ট্রিপে গিয়েছিলাম। জনপ্রতি রেট অনুযায়ী আমাদের অটো ক্যালকুলেট হওয়া ইনভয়েস পেয়ে খুব সহজে বিকাশ পেমেন্ট করতে পেরেছি।',
      userLocation: 'সিলেট',
    },
  ]);

  const [newUserName, setNewUserName] = useState('');
  const [newUserLocation, setNewUserLocation] = useState('');
  const [newUserRating, setNewUserRating] = useState(5);
  const [newUserComment, setNewUserComment] = useState('');
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserComment.trim()) return;

    const newRev: TourReview = {
      id: `rev-${Date.now()}`,
      userName: newUserName,
      rating: newUserRating,
      date: 'আজকে',
      comment: newUserComment,
      userLocation: newUserLocation || 'ঢাকা, বাংলাদেশ',
    };

    setReviews((prev) => [newRev, ...prev]);
    setIsSubmittedSuccess(true);
    setNewUserName('');
    setNewUserLocation('');
    setNewUserComment('');
    setTimeout(() => setIsSubmittedSuccess(false), 4000);
  };

  return (
    <section id="reviews" className="relative z-10 w-full py-16 bg-white/35 backdrop-blur-[1px] border-t border-sky-200/70 no-print">
      <div className="w-full px-3 sm:px-6 lg:px-8 space-y-12">
        {/* Section 1: Professional Tour Guides */}
        <div id="guides" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-1">
              অভিজ্ঞ ট্যুর গাইড দল
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              দক্ষ ও লাইসেন্সপ্রাপ্ত গাইডদের সাথে ভ্রমণ
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              প্রতিটি ট্যুরে সার্বক্ষণিক দিকনির্দেশনা ও সর্বোচ্চ সুরক্ষায় আমাদের নিজস্ব ট্রেইন্ড গাইড উপস্থিত থাকেন।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center">
                    তা
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">মোঃ তানভীর হাসান</h3>
                    <p className="text-xs text-blue-700 font-semibold">কক্সবাজার ও সেন্টমার্টিন স্পেশালিস্ট</p>
                    <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold mt-0.5 font-mono-numbers">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>৪.৯ (৮ বছরের অভিজ্ঞতা)</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  সমুদ্র উপকূলীয় অঞ্চলের বিচ নেভিগেশন ও গ্রুপ ম্যানেজমেন্টে বিশেষ পারদর্শী।
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold">হেল্পলাইন</span>
                <span className="font-mono-numbers font-bold text-blue-700">০১৭৫২-৯৮৭৬৫৪</span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 font-bold text-lg flex items-center justify-center">
                    সা
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">সাজিদ রহমান ও অং প্রু</h3>
                    <p className="text-xs text-emerald-700 font-semibold">সাজেক ও পার্বত্য অঞ্চল বিশেষজ্ঞ</p>
                    <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold mt-0.5 font-mono-numbers">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>৫.০ (৭ বছরের অভিজ্ঞতা)</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  পাহাড়ি আদিবাসী সংস্কৃতি, চান্দের গাড়ি সাফারি ও রুইলুই-কংলাক পাড়ার নিখুঁত গাইড।
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold">হেল্পলাইন</span>
                <span className="font-mono-numbers font-bold text-emerald-700">০১৮১৮-১১২২৩৩</span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 font-bold text-lg flex items-center justify-center">
                    মো
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">মোঃ মোজাম্মেল হক</h3>
                    <p className="text-xs text-amber-700 font-semibold">সুন্দরবন ক্রুজ ও ওয়াইল্ডলাইফ ডিরেক্টর</p>
                    <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold mt-0.5 font-mono-numbers">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>৪.৯ (১২ বছরের অভিজ্ঞতা)</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  গভীর ম্যানগ্রোভ বনের নদীমাতৃক রুট ও সশস্ত্র নিরাপত্তা সমন্বয়ে দীর্ঘদিনের অভিজ্ঞ।
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold">হেল্পলাইন</span>
                <span className="font-mono-numbers font-bold text-amber-700">০১৯১১-৩৩৪৪৭৭</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Traveler Rating & Reviews */}
        <div className="space-y-6 pt-8 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                গ্রাহক প্রতিক্রিয়া ও রেটিং
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                ভ্রমণার্থীদের বাস্তব অভিজ্ঞতা ও রিভিউ
              </h2>
            </div>

            <div className="flex items-center gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-2xl font-black text-blue-700 font-mono-numbers">৪.৯</div>
              <div className="text-xs">
                <div className="flex text-amber-400">{'★'.repeat(5)}</div>
                <span className="text-slate-600 font-medium">১,৪০০+ ভেরিফাইড ট্রিপ রিভিউ</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Reviews List */}
            <div className="lg:col-span-7 space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{rev.userName}</h4>
                      <p className="text-[11px] text-slate-500">
                        {rev.userLocation} · {rev.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400 text-xs">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">"{rev.comment}"</p>
                </div>
              ))}
            </div>

            {/* Right Column: Submit New Review Form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">আপনার ভ্রমণ অভিজ্ঞতা শেয়ার করুন</h3>
                <p className="text-xs text-slate-500">
                  রেটিং দিন এবং অন্য ভ্রমণকারীদের সিদ্ধান্ত নিতে সাহায্য করুন
                </p>
              </div>

              {isSubmittedSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>ধন্যবাদ! আপনার রিভিউ সফলভাবে প্রকাশিত হয়েছে।</span>
                </div>
              )}

              <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">আপনার নাম *</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="উদাঃ সাকিব আল হাসান"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">শহর / ঠিকানা</label>
                  <input
                    type="text"
                    value={newUserLocation}
                    onChange={(e) => setNewUserLocation(e.target.value)}
                    placeholder="উদাঃ ধানমন্ডি, ঢাকা"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">রেটিং নির্বাচন করুন *</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewUserRating(star)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= newUserRating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">
                      ({newUserRating} স্টার)
                    </span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">আপনার রিভিউ / মন্তব্য *</label>
                  <textarea
                    required
                    rows={3}
                    value={newUserComment}
                    onChange={(e) => setNewUserComment(e.target.value)}
                    placeholder="খাবার, হোটেল, বাস সিট এবং গাইড সার্ভিস কেমন লেগেছে লিখুন..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 rounded-xl text-xs resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  রিভিউ পোস্ট করুন
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
