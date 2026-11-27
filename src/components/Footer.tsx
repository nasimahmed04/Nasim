import React, { useState } from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { HeadOfficeInfo, TravelSiteOptions } from '../types/travel';
import { DEFAULT_HEAD_OFFICE_INFO, DEFAULT_TRAVEL_SITE_OPTIONS } from '../utils/travelContentStore';
import { OfficeId, OfficeLocationMapCard } from './OfficeLocationMapCard';

interface FooterProps {
  headOffice?: HeadOfficeInfo;
  siteOptions?: TravelSiteOptions;
}

const toEnglishDigits = (value: string) =>
  value.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

export const Footer: React.FC<FooterProps> = ({
  headOffice = DEFAULT_HEAD_OFFICE_INFO,
  siteOptions = DEFAULT_TRAVEL_SITE_OPTIONS,
}) => {
  const [selectedOfficeId, setSelectedOfficeId] = useState<OfficeId>('office1');

  return (
    <footer className="relative z-10 w-full bg-slate-900/95 backdrop-blur-xs text-slate-300 text-xs border-t border-slate-800 no-print">
      <div className="w-full px-3 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
          {/* Left 2 Columns: Brand + Quick Links on top, Interactive Google Map Card directly underneath (red-bordered area) */}
          <div className="md:col-span-2 flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Brand Info */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Logo_1f6b561d.jpg"
                    alt="Toto Company Tour & Travels"
                    className="w-11 h-11 rounded-full border border-slate-700 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="font-bold text-white text-base block">Toto Company</span>
                    <span className="text-amber-300 font-semibold text-[11px]">Tour & Travels (TCTT)</span>
                  </div>
                </div>
                <p className="text-slate-400 leading-relaxed text-xs">
                  {siteOptions.footerAboutBn}
                </p>
              </div>

              {/* Quick Links */}
              <div className="space-y-2">
                <h4 className="font-bold text-white text-sm">ট্যুর গন্তব্যসমূহ</h4>
                <ul className="space-y-1.5 text-xs text-slate-400">
                  <li>
                    <a href="#packages" className="hover:text-amber-300 transition-colors">
                      কক্সবাজার সমুদ্র সৈকত ও ইনানী
                    </a>
                  </li>
                  <li>
                    <a href="#packages" className="hover:text-amber-300 transition-colors">
                      সাজেক ভ্যালি ও কংলাক পাহাড়
                    </a>
                  </li>
                  <li>
                    <a href="#packages" className="hover:text-amber-300 transition-colors">
                      সুন্দরবন ম্যানগ্রোভ ক্রুজ
                    </a>
                  </li>
                  <li>
                    <a href="#packages" className="hover:text-amber-300 transition-colors">
                      সিলেট জাফলং ও সাদা পাথর
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Interactive Google Maps Office Locations Card inside the red-bordered area */}
            <OfficeLocationMapCard
              headOffice={headOffice}
              selectedOfficeId={selectedOfficeId}
              onSelectOfficeChange={setSelectedOfficeId}
            />
          </div>

          {/* Right Column: Customer Care & Both Marked Addresses */}
          <div className="md:col-span-1 space-y-2.5 font-bold">
            <h4 className="font-extrabold text-white text-sm">যোগাযোগ ও হেল্পলাইন</h4>
            <ul className="space-y-2 text-xs leading-relaxed font-bold text-slate-100">
              <li className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span className="font-mono-numbers font-bold text-white">
                  <strong className="text-white font-bold font-sans">মোবাইলঃ</strong>{' '}
                  {[headOffice.hotlinePhone, headOffice.bookingPhone, headOffice.managerPhone]
                    .filter(Boolean)
                    .map((raw, idx, arr) => {
                      const engPhone = toEnglishDigits(raw);
                      const dialDigits = engPhone.replace(/[^\d+]/g, '');
                      return (
                        <React.Fragment key={`${raw}-${idx}`}>
                          <a
                            href={`tel:${dialDigits}`}
                            className="font-bold hover:text-amber-300 transition-colors"
                          >
                            {engPhone}
                          </a>
                          {idx < arr.length - 1 ? ', ' : ''}
                        </React.Fragment>
                      );
                    })}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 leading-none mt-0.5" aria-hidden="true">📞</span>
                <span className="font-mono-numbers font-bold text-emerald-300">
                  <strong className="text-white font-bold font-sans">WhatsApp:</strong>{' '}
                  {(headOffice.whatsappNumbers || '01961-462408,01405-510511')
                    .split(',')
                    .map((raw) => toEnglishDigits(raw.trim()))
                    .filter(Boolean)
                    .map((engNum, idx, arr) => {
                      const clean = engNum.replace(/\D/g, '');
                      const waNum = clean.startsWith('88') ? clean : `88${clean}`;
                      return (
                        <React.Fragment key={`${engNum}-${idx}`}>
                          <a
                            href={`https://wa.me/${waNum}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold hover:text-amber-300 underline decoration-emerald-500/40 underline-offset-2 transition-colors"
                          >
                            {engNum}
                          </a>
                          {idx < arr.length - 1 ? ', ' : ''}
                        </React.Fragment>
                      );
                    })}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className="w-4 h-4 rounded-sm bg-[#1877F2] text-white inline-flex items-center justify-center shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </span>
                <a
                  href={
                    headOffice.facebookPageUrl ||
                    'https://www.facebook.com/search/top?q=Toto%20Company%20Tour%20%26%20Travels%20-TCTT'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-white hover:text-amber-300 transition-colors"
                >
                  <strong className="text-white font-bold">Facebook Page:</strong>{' '}
                  <span className="text-sky-300 font-bold underline decoration-sky-400/40 underline-offset-2">
                    {headOffice.facebookPageName || 'Toto Company Tour & Travels -TCTT'}
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <a
                  href={`mailto:${headOffice.email}`}
                  className="font-bold hover:text-amber-300 transition-colors break-all text-white"
                >
                  <strong className="text-white font-bold">Email:</strong> {headOffice.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5 font-bold text-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedOfficeId('office1')}
                    className={`w-full text-left rounded-lg px-2 py-1.5 transition-all cursor-pointer border ${
                      selectedOfficeId === 'office1'
                        ? 'bg-red-500/15 border-red-400/60 text-white'
                        : 'border-transparent hover:bg-slate-800/70 text-slate-200'
                    }`}
                  >
                    <span aria-hidden="true">🏢 </span>
                    {toEnglishDigits(headOffice.addressBn)}
                  </button>
                  {(headOffice.office2AddressBn || headOffice.branchNoteBn) && (
                    <button
                      type="button"
                      onClick={() => setSelectedOfficeId('office2')}
                      className={`w-full text-left rounded-lg px-2 py-1.5 transition-all cursor-pointer border ${
                        selectedOfficeId === 'office2'
                          ? 'bg-red-500/15 border-red-400/60 text-white'
                          : 'border-transparent hover:bg-slate-800/70 text-slate-200'
                      }`}
                    >
                      <span aria-hidden="true">🏢 </span>
                      {toEnglishDigits(headOffice.office2AddressBn || headOffice.branchNoteBn)}
                    </button>
                  )}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© 2022 Toto Company Tour & Travels - TCTT. সর্বস্বত্ব সংরক্ষিত।</p>
          <p>{siteOptions.footerTaglineBn}</p>
        </div>
      </div>
    </footer>
  );
};
