import React from 'react';
import { Award, PhoneCall, Briefcase, Users } from 'lucide-react';
import { FounderMember, Language } from '../types/travel';

interface FoundersSectionProps {
  founders: FounderMember[];
  lang: Language;
}

const toBengaliDigits = (num: number): string =>
  num.toString().replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);

const formatBanglaPhoneFiveDash = (phone: string): string => {
  const asciiDigits = phone
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/\D/g, '');
  const formattedAscii =
    asciiDigits.length > 5
      ? `${asciiDigits.slice(0, 5)}-${asciiDigits.slice(5)}`
      : asciiDigits || phone;
  return formattedAscii.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

export const FoundersSection: React.FC<FoundersSectionProps> = ({ founders, lang }) => {
  const isBn = lang === 'bn';

  return (
    <section
      id="founders"
      className="relative z-10 w-full bg-white/35 backdrop-blur-[1px] border-t border-sky-200/70 py-14 no-print"
    >
      <div className="w-full px-3 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold tracking-wide">
              <Award className="w-3.5 h-3.5" />
              <span>{isBn ? 'Founder / প্রতিষ্ঠাতা' : 'Founder & Leadership'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isBn
                ? 'আমাদের প্রতিষ্ঠাতা ও পরিচালনা পর্ষদ'
                : 'Our Founders & Leadership Board'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              {isBn
                ? 'নিরাপদ, আরামদায়ক ও বিশ্বস্ত ভ্রমণ অভিজ্ঞতা প্রদানে প্রতিশ্রুতিবদ্ধ টোটো কম্পানি ট্যুর অ্যান্ড ট্রাভেলের সম্মানিত প্রতিষ্ঠাতাবৃন্দ।'
                : 'Meet the dedicated leadership behind Toto Company Tour & Travel delivering safe and memorable journeys.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs self-start md:self-auto">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>
              {isBn
                ? `মোট প্রতিষ্ঠাতা: ${toBengaliDigits(founders.length)} জন`
                : `Total Founders: ${founders.length}`}
            </span>
          </div>
        </div>

        {/* Founders Portrait Grid */}
        {founders.length > 0 ? (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              founders.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-6`}
          >
            {founders.map((member, idx) => (
              <article
                key={member.id}
                className="group bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Portrait Container */}
                <div className="relative aspect-[4/4.4] bg-linear-to-b from-slate-100 to-slate-200 overflow-hidden border-b border-slate-100">
                  <img
                    src={member.photo || '/assets/aistudio/Logo_1f6b561d.jpg'}
                    alt={member.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/assets/aistudio/Logo_1f6b561d.jpg';
                    }}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-slate-900/55 via-slate-900/15 to-transparent pointer-events-none"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs border border-slate-200 text-[11px] font-extrabold text-indigo-700 font-mono-numbers shadow-2xs">
                    {isBn
                      ? `#${toBengaliDigits(idx + 1).padStart(2, '০')}`
                      : `#${String(idx + 1).padStart(2, '0')}`}
                  </span>
                </div>

                {/* Member Details */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                      {member.name}
                    </h3>
                    <div className="flex items-start gap-1.5 text-xs font-bold text-blue-700 leading-snug">
                      <Briefcase className="w-3.5 h-3.5 mt-0.5 shrink-0 text-indigo-600" />
                      <span>{member.designation}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href={`tel:${member.phone
                        .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
                        .replace(/[^\d+]/g, '')}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-800 hover:text-white border border-indigo-200 hover:border-indigo-600 text-xs font-bold font-mono-numbers transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                      <span>{formatBanglaPhoneFiveDash(member.phone)}</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300 px-6">
            <Award className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              {isBn
                ? 'বর্তমানে কোনো প্রতিষ্ঠাতার তথ্য যুক্ত নেই।'
                : 'No founder profiles added yet.'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {isBn
                ? 'অ্যাডমিন প্যানেলের "Founder / প্রতিষ্ঠাতা" ফোল্ডার থেকে নতুন ছবি, নাম, পদবি ও নাম্বার যুক্ত করা যাবে।'
                : 'Add founders with photos, names, designations & phone numbers from the Admin Panel.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
