import React from 'react';
import { AdminSettings, AdmissionFormData } from '../types/admission';
import { formatDisplayDate } from '../utils/storage';
import { getResolvedTrade } from '../utils/validation';
import { AlJahidLogo, BtebLogo } from './InstituteLogos';

interface A4AdmissionSheetProps {
  data: AdmissionFormData;
  settings: AdminSettings;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

export const A4AdmissionSheet: React.FC<A4AdmissionSheetProps> = ({
  data,
  settings,
  sheetRef,
  className = '',
}) => {
  const spokenText = [...data.languageSkill.spoken, data.languageSkill.spokenOther.trim()]
    .filter(Boolean)
    .join(', ');
  const writtenText = [...data.languageSkill.written, data.languageSkill.writtenOther.trim()]
    .filter(Boolean)
    .join(', ');
  const resolvedTrade = getResolvedTrade(data);
  const eduDisplay = [data.educationalQualification, data.educationalDetail.trim()]
    .filter(Boolean)
    .join(' — ');

  return (
    <div
      ref={sheetRef}
      className={`bg-[#ffffff] text-[#0f172a] w-[794px] min-h-[1122px] mx-auto px-[28px] py-[22px] box-border select-text ${className}`}
      style={{ fontFamily: "'Hind Siliguri', 'Barlow', sans-serif" }}
    >
      {/* Outer Institutional Frame */}
      <div className="relative overflow-hidden border-[1.5px] border-[#0f294a] p-[16px] min-h-[1076px] flex flex-col justify-between bg-[#ffffff]">
        {/* Centered Institutional Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0"
        >
          <AlJahidLogo
            customUrl={settings.instituteLogoUrl}
            className="w-[420px] h-[420px] opacity-[0.08]"
          />
        </div>

        <div className="relative z-10">
          {/* HEADER: Strict 3-Column Alignment */}
          <header className="grid grid-cols-[100px_1fr_128px] items-center gap-3 pb-2.5 border-b-2 border-[#0f294a]">
            {/* Left: Al Jahid Logo */}
            <div className="flex items-center justify-start">
              <AlJahidLogo customUrl={settings.instituteLogoUrl} className="w-[86px] h-[86px]" />
            </div>

            {/* Center: Affiliation, Reg Code & EIIN at very top, followed by Institute Title & Address */}
            <div className="text-center px-1" style={{ fontFamily: "'Barlow', 'Hind Siliguri', sans-serif" }}>
              <p className="text-[8.8px] font-semibold tracking-[0.03em] text-[#334155] leading-[1.3] uppercase">
                AFFILIATED BY THE BANGLADESH TECHNICAL EDUCATION BOARD, THE GOVERNMENT OF THE
                PEOPLE&apos;S REPUBLIC OF BANGLADESH
              </p>
              <div className="mt-0.5 flex items-center justify-center gap-2.5 text-[10.5px] font-bold text-[#0f294a] tabular-nums">
                <span>Govt. Reg. Code: 64033</span>
                <span className="text-[#94a3b8]">|</span>
                <span>EIIN: 135557</span>
              </div>
              <h1 className="mt-1 text-[20px] font-extrabold tracking-[0.02em] text-[#0f294a] leading-tight uppercase">
                AL JAHID TECHNICAL TRAINING CENTER
              </h1>
              <p className="mt-0.5 font-bn text-[11.5px] font-semibold text-[#1e293b] leading-snug">
                নতুন ফেরিঘাট পূর্ণবাসন মার্কেট, আশুগঞ্জ, ব্রাহ্মণবাড়িয়া।
              </p>
            </div>

            {/* Right: BTEB Logo + Center Phone Number */}
            <div className="flex flex-col items-end justify-center text-right">
              <BtebLogo customUrl={settings.btebLogoUrl} className="w-[82px] h-[54px]" />
              <div className="mt-1 text-[10.5px] font-bold text-[#0f294a] tabular-nums leading-tight font-bn">
                <span className="text-[#475569] font-semibold">মোবাইলঃ </span>
                <span>{settings.centerPhone || '০১৭১১১৮৪০৯৫'}</span>
              </div>
            </div>
          </header>

          {/* FORM TITLE & SERIAL / DATE STRIP */}
          <div className="mt-2.5 mb-2.5 flex items-center justify-between border-b border-[#cbd5e1] pb-2 font-bn">
            <div className="text-[11.5px] font-semibold text-[#1e293b] tabular-nums">
              <span className="text-[#475569]">ক্রমিক / ফরম নং: </span>
              <span className="font-bold text-[#0f294a] border-b border-dotted border-[#64748b] pb-[1px] px-1">
                {data.serialNo || '—'}
              </span>
            </div>

            <div className="bg-[#0f294a] text-[#ffffff] px-5 py-1 text-[13px] font-bold tracking-wide">
              ভর্তি ফরম
            </div>

            <div className="text-[11.5px] font-semibold text-[#1e293b] tabular-nums">
              <span className="text-[#475569]">তারিখ: </span>
              <span className="font-bold text-[#0f294a] border-b border-dotted border-[#64748b] pb-[1px] px-1">
                {formatDisplayDate(data.submissionDate) || '—'}
              </span>
            </div>
          </div>

          {/* FORM BODY TOP: Fields 1-4 (Left) + Passport Photo Box (Top-Right) */}
          <div className="flex items-start gap-4 font-bn">
            <div className="flex-1 space-y-[7px]">
              <SheetRow num="১." label="ছাত্র-ছাত্রীর নাম" value={data.studentName} boldValue />
              <SheetRow num="২." label="পিতার নাম" value={data.fatherName} />
              <SheetRow num="৩." label="মাতার নাম" value={data.motherName} />
              <SheetRow
                num="৪."
                label="জন্ম তারিখ"
                value={formatDisplayDate(data.dateOfBirth)}
                tabular
              />
            </div>

            {/* Dedicated Passport-Size Photo Box */}
            <div className="w-[116px] shrink-0 flex flex-col items-center">
              <div className="w-[116px] h-[138px] border-[1.5px] border-[#0f294a] bg-[#f8fafc] flex items-center justify-center overflow-hidden">
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt="ছাত্র-ছাত্রীর ছবি"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center px-2">
                    <div className="font-bn text-[14px] font-bold text-[#64748b]">ছবি</div>
                    <div className="text-[10px] text-[#94a3b8] mt-0.5">পাসপোর্ট সাইজ</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FORM BODY FIELDS 5-11 */}
          <div className="mt-[8px] space-y-[7px] font-bn">
            {/* 5. Permanent Address */}
            <div className="border-b border-[#e2e8f0] pb-[6px]">
              <div className="flex items-baseline gap-1.5 text-[12px] font-bold text-[#0f294a]">
                <span>৫.</span>
                <span>স্থায়ী ঠিকানা:</span>
              </div>
              <div className="mt-1 pl-4 grid grid-cols-3 gap-x-3 gap-y-1 text-[11.5px]">
                <SubField label="গ্রাম:" value={data.permanentAddress.village} />
                <SubField label="ডাকঘর:" value={data.permanentAddress.postOffice} />
                <SubField label="উপজেলা:" value={data.permanentAddress.upazila} />
                <SubField label="জেলা:" value={data.permanentAddress.district} />
                <div className="col-span-2">
                  <SubField label="ফোন / মোবাইল:" value={data.permanentAddress.phone} tabular />
                </div>
              </div>
            </div>

            {/* 6. Present Address */}
            <SheetRow num="৬." label="বর্তমান ঠিকানা" value={data.presentAddress} />

            {/* 7. Passport / NID No */}
            <SheetRow
              num="৭."
              label="পাসপোর্ট / জাতীয় পরিচয়পত্র নং"
              value={data.passportOrNid}
              tabular
            />

            {/* 8. Language Skill */}
            <div className="flex items-baseline gap-2 border-b border-[#e2e8f0] pb-[5px] text-[12px]">
              <div className="w-[215px] shrink-0 font-bold text-[#0f294a]">
                <span className="mr-1">৮.</span>
                <span>ভাষাগত দক্ষতা:</span>
              </div>
              <div className="flex-1 grid grid-cols-2 gap-3 text-[#0f172a]">
                <div>
                  <span className="text-[#475569] font-medium">কথ্য: </span>
                  <span className="font-semibold">{spokenText || '—'}</span>
                </div>
                <div>
                  <span className="text-[#475569] font-medium">লেখ্য: </span>
                  <span className="font-semibold">{writtenText || '—'}</span>
                </div>
              </div>
            </div>

            {/* 9. Educational Qualification */}
            <SheetRow num="৯." label="শিক্ষাগত যোগ্যতা" value={eduDisplay} />

            {/* 10. Seeking admission to Trade */}
            <SheetRow
              num="১০."
              label="যে ট্রেডে ভর্তি হতে ইচ্ছুক"
              value={resolvedTrade}
              boldValue
            />

            {/* 11. Religion & Nationality */}
            <div className="grid grid-cols-2 gap-4 border-b border-[#e2e8f0] pb-[5px] text-[12px]">
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-[#0f294a] shrink-0">
                  <span className="mr-1">১১.</span>ধর্ম:
                </span>
                <span className="font-semibold text-[#0f172a]">{data.religion || '—'}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-[#0f294a] shrink-0">জাতীয়তা:</span>
                <span className="font-semibold text-[#0f172a]">{data.nationality || '—'}</span>
              </div>
            </div>
          </div>

          {/* DECLARATION & STUDENT SIGNATURE */}
          <div className="mt-3 pt-2 bg-[#f8fafc] border border-[#cbd5e1] px-3 py-2.5 font-bn">
            <div className="text-[12px] font-bold text-[#0f294a] mb-1">অঙ্গীকারনামা</div>
            <p className="text-[12px] leading-[1.55] text-[#1e293b]">
              আমি এই মর্মে অঙ্গীকার করছি যে, উপরে বর্ণিত সকল তথ্য সম্পূর্ণ সত্য ও সঠিক। আমি আল জাহিদ
              টেকনিক্যাল ট্রেনিং সেন্টারের সকল নিয়ম-কানুন, শৃঙ্খলা এবং প্রশিক্ষণ সংক্রান্ত নির্দেশনা
              যথাযথভাবে মেনে চলব। কোনো তথ্য অসত্য প্রমাণিত হলে প্রতিষ্ঠান কর্তৃপক্ষের যেকোনো সিদ্ধান্ত
              মেনে নিতে বাধ্য থাকব।
            </p>

            <div className="mt-3 flex items-end justify-between pt-1">
              {/* Date */}
              <div className="text-[11.5px] tabular-nums">
                <span className="text-[#475569] font-medium">তারিখ: </span>
                <span className="font-bold text-[#0f172a] border-b border-[#64748b] px-2 pb-0.5 inline-block min-w-[110px] text-center">
                  {formatDisplayDate(data.signatureDate) || '—'}
                </span>
              </div>

              {/* Student Signature */}
              <div className="flex flex-col items-center">
                <div className="h-[44px] w-[180px] flex items-end justify-center pb-0.5">
                  {data.signatureDataUrl ? (
                    <img
                      src={data.signatureDataUrl}
                      alt="ছাত্র-ছাত্রীর স্বাক্ষর"
                      className="max-h-[42px] max-w-[175px] object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-[#94a3b8]">স্বাক্ষর নেই</span>
                  )}
                </div>
                <div className="w-[190px] border-t border-[#0f294a] pt-1 text-center text-[11.5px] font-semibold text-[#0f294a]">
                  ছাত্র-ছাত্রীর স্বাক্ষর
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SEPARATED ACKNOWLEDGEMENT SECTION */}
        <section className="mt-3 pt-2.5 border-t-[1.5px] border-dashed border-[#475569] relative z-10 font-bn">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[13px] font-bold text-[#0f294a]">ভর্তি প্রাপ্তি স্বীকারপত্র</div>
              <div className="text-[10.5px] font-semibold text-[#475569]">
                AL JAHID TECHNICAL TRAINING CENTER · নতুন ফেরিঘাট পূর্ণবাসন মার্কেট, আশুগঞ্জ, ব্রাহ্মণবাড়িয়া
              </div>
            </div>
            <div className="text-[10.5px] font-semibold text-[#475569] tabular-nums">
              মোবাইলঃ {settings.centerPhone || '০১৭১১১৮৪০৯৫'}
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2 text-[11.5px] pt-1">
              <div className="border-b border-[#cbd5e1] pb-1 tabular-nums">
                <span className="text-[#475569] font-medium">ক্রমিক / ফরম নং: </span>
                <span className="font-bold text-[#0f294a]">{data.serialNo || '—'}</span>
              </div>
              <div className="border-b border-[#cbd5e1] pb-1 tabular-nums">
                <span className="text-[#475569] font-medium">ভর্তির রোল নং: </span>
                <span className="font-bold text-[#0f294a]">
                  {data.admissionRollNo.trim() || '________'}
                </span>
              </div>
              <div className="col-span-2 border-b border-[#cbd5e1] pb-1">
                <span className="text-[#475569] font-medium">ছাত্র-ছাত্রীর নাম: </span>
                <span className="font-bold text-[#0f172a]">{data.studentName || '—'}</span>
              </div>
              <div className="col-span-2 border-b border-[#cbd5e1] pb-1">
                <span className="text-[#475569] font-medium">ট্রেড: </span>
                <span className="font-bold text-[#0f294a]">{resolvedTrade || '—'}</span>
              </div>
            </div>

            {/* Acknowledgement Passport Photo Box */}
            <div className="w-[82px] h-[98px] border border-[#0f294a] bg-[#f8fafc] shrink-0 flex items-center justify-center overflow-hidden">
              {data.photoDataUrl ? (
                <img
                  src={data.photoDataUrl}
                  alt="ছাত্র-ছাত্রীর ছবি"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <div className="text-[12px] font-semibold text-[#64748b]">ছবি</div>
                </div>
              )}
            </div>
          </div>

          {/* Manager & Authorized Signature Blocks */}
          <div className="mt-7 flex items-end justify-between px-2">
            <div className="w-[175px] border-t border-[#334155] pt-1 text-center text-[11.5px] font-semibold text-[#0f294a]">
              ম্যানেজার
            </div>
            <div className="w-[195px] border-t border-[#334155] pt-1 text-center text-[11.5px] font-semibold text-[#0f294a]">
              কর্তৃপক্ষের স্বাক্ষর
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const SheetRow: React.FC<{
  num: string;
  label: string;
  value: string;
  boldValue?: boolean;
  tabular?: boolean;
}> = ({ num, label, value, boldValue, tabular }) => (
  <div className="flex items-baseline gap-2 border-b border-[#e2e8f0] pb-[5px] text-[12px]">
    <div className="w-[215px] shrink-0 font-bold text-[#0f294a]">
      <span className="mr-1">{num}</span>
      <span>{label}:</span>
    </div>
    <div
      className={`flex-1 min-w-0 break-words text-[#0f172a] ${
        boldValue ? 'font-bold' : 'font-medium'
      } ${tabular ? 'tabular-nums' : ''}`}
    >
      {value?.trim() ? value : '—'}
    </div>
  </div>
);

const SubField: React.FC<{ label: string; value: string; tabular?: boolean }> = ({
  label,
  value,
  tabular,
}) => (
  <div className="flex items-baseline gap-1 min-w-0">
    <span className="text-[#475569] font-medium shrink-0">{label}</span>
    <span className={`font-semibold text-[#0f172a] truncate ${tabular ? 'tabular-nums' : ''}`}>
      {value?.trim() ? value : '—'}
    </span>
  </div>
);
