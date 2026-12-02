import React, { useState } from 'react';
import {
  Camera,
  Check,
  Download,
  Eye,
  Pencil,
  RefreshCw,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AdminSettings,
  AdmissionFormData,
  CUSTOM_TRADE_OPTION,
  EDUCATION_OPTIONS,
  LANGUAGE_CHOICES,
  RELIGION_OPTIONS,
  TRADE_OPTIONS,
  ValidationErrors,
} from '../types/admission';
import { formatDisplayDate, validateAndReadImage } from '../utils/storage';
import { getResolvedTrade } from '../utils/validation';
import { AlJahidLogo, BtebLogo } from './InstituteLogos';
import { SignaturePad } from './SignaturePad';

interface InteractiveAdmissionFormProps {
  data: AdmissionFormData;
  onChange: (updater: (prev: AdmissionFormData) => AdmissionFormData) => void;
  settings: AdminSettings;
  onUpdateSettings: (next: AdminSettings) => void;
  errors: ValidationErrors;
  onClearError: (key: string) => void;
  onPreview: () => void;
  onDownloadPdf: () => void;
  onFinalSubmit: () => void;
  isProcessing: boolean;
  isAdminMode: boolean;
}

export const InteractiveAdmissionForm: React.FC<InteractiveAdmissionFormProps> = ({
  data,
  onChange,
  settings,
  onUpdateSettings,
  errors,
  onClearError,
  onPreview,
  onDownloadPdf,
  onFinalSubmit,
  isProcessing,
  isAdminMode,
}) => {
  const [photoError, setPhotoError] = useState('');
  const [logoError, setLogoError] = useState('');
  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState(settings.centerPhone);

  const handleLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    key: 'instituteLogoUrl' | 'btebLogoUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await validateAndReadImage(file, 2);
    if (!res.ok) {
      setLogoError(res.error);
      return;
    }
    setLogoError('');
    onUpdateSettings({ ...settings, [key]: res.dataUrl });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await validateAndReadImage(file, 2);
    if (!res.ok) {
      setPhotoError(res.error);
      return;
    }
    setPhotoError('');
    onClearError('photoDataUrl');
    onChange((prev) => ({ ...prev, photoDataUrl: res.dataUrl }));
  };

  const buildPermanentAddressString = (perm = data.permanentAddress) => {
    return [
      perm.village ? `গ্রাম: ${perm.village}` : '',
      perm.postOffice ? `ডাকঘর: ${perm.postOffice}` : '',
      perm.upazila ? `উপজেলা: ${perm.upazila}` : '',
      perm.district ? `জেলা: ${perm.district}` : '',
    ]
      .filter(Boolean)
      .join(', ');
  };

  const handlePermanentChange = (
    field: keyof AdmissionFormData['permanentAddress'],
    val: string
  ) => {
    onClearError(`permanentAddress.${field}`);
    onChange((prev) => {
      const nextPerm = { ...prev.permanentAddress, [field]: val };
      const nextPresent = prev.sameAsPermanent
        ? buildPermanentAddressString(nextPerm)
        : prev.presentAddress;
      if (prev.sameAsPermanent) {
        onClearError('presentAddress');
      }
      return {
        ...prev,
        permanentAddress: nextPerm,
        presentAddress: nextPresent,
      };
    });
  };

  const handleToggleSameAsPermanent = (checked: boolean) => {
    onClearError('presentAddress');
    onChange((prev) => ({
      ...prev,
      sameAsPermanent: checked,
      presentAddress: checked ? buildPermanentAddressString(prev.permanentAddress) : prev.presentAddress,
    }));
  };

  const toggleLanguage = (kind: 'spoken' | 'written', lang: string) => {
    onClearError(`languageSkill.${kind}`);
    onChange((prev) => {
      const current = prev.languageSkill[kind];
      const next = current.includes(lang)
        ? current.filter((item) => item !== lang)
        : [...current, lang];
      return {
        ...prev,
        languageSkill: {
          ...prev.languageSkill,
          [kind]: next,
        },
      };
    });
  };

  const saveInlinePhone = () => {
    onUpdateSettings({ ...settings, centerPhone: phoneDraft.trim() || '০১৭১১১৮৪০৯৫' });
    setEditingPhone(false);
  };

  const errorCount = Object.keys(errors).length;
  const resolvedTrade = getResolvedTrade(data);

  return (
    <div className="w-full max-w-[920px] mx-auto bg-white border-0 sm:border border-[#cbd5e1] sm:shadow-sm rounded-none sm:rounded-sm overflow-hidden font-bn">
      <div className="relative px-4 py-4 sm:p-7 md:p-9 space-y-5 sm:space-y-6">
        {/* Centered Institutional Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0"
        >
          <AlJahidLogo
            customUrl={settings.instituteLogoUrl}
            className="w-[260px] h-[260px] sm:w-[400px] sm:h-[400px] opacity-[0.055]"
          />
        </div>

        {/* 1. HEADER: Clean & compact on mobile, strict 3-column aligned on md+ */}
        <header className="relative z-10 grid grid-cols-[52px_1fr_68px] sm:grid-cols-[120px_1fr_120px] md:grid-cols-[156px_1fr_156px] items-center gap-x-2 sm:gap-x-3 pb-3.5 sm:pb-4 border-b-2 border-[#0f294a]">
          {/* Left: AL JAHID Logo */}
          <div className="flex flex-col items-start justify-center gap-1.5">
            <AlJahidLogo
              customUrl={settings.instituteLogoUrl}
              className="w-[52px] h-[52px] sm:w-[80px] sm:h-[80px] md:w-[88px] md:h-[88px] shrink-0 select-none"
            />
            {isAdminMode && (
              <div className="hidden sm:flex items-center gap-1.5 font-en">
                <label className="cursor-pointer inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#334155] hover:bg-[#e2e8f0] transition-colors">
                  <Upload className="w-3 h-3" />
                  <span>{settings.instituteLogoUrl ? 'পরিবর্তন' : 'লোগো'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleLogoUpload(e, 'instituteLogoUrl')}
                    className="hidden"
                  />
                </label>
                {settings.instituteLogoUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, instituteLogoUrl: '' })}
                    title="ডিফল্ট লোগো ফিরিয়ে আনুন"
                    className="rounded border border-[#cbd5e1] p-1 text-[#64748b] hover:text-[#dc2626]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Center: Affiliation & Reg/EIIN at very top, followed by Institute Name & Address */}
          <div className="min-w-0 text-center px-0.5 sm:px-1 font-en">
            <p className="max-w-[520px] mx-auto text-[6.8px] sm:text-[9.5px] md:text-[11px] font-semibold tracking-[0.02em] sm:tracking-[0.04em] text-[#334155] leading-[1.25] sm:leading-[1.35] uppercase">
              AFFILIATED BY THE BANGLADESH TECHNICAL EDUCATION BOARD, THE GOVERNMENT OF THE
              PEOPLE&apos;S REPUBLIC OF BANGLADESH
            </p>
            <div className="mt-1 sm:mt-1.5 inline-flex flex-wrap items-center justify-center gap-x-1.5 sm:gap-x-2.5 gap-y-0.5 rounded-sm border border-[#cbd5e1] bg-[#f8fafc] px-1.5 sm:px-2.5 py-0.5 text-[7.8px] sm:text-[11px] md:text-[12px] font-bold text-[#0f294a] tabular-nums">
              <span>Govt. Reg. Code: 64033</span>
              <span aria-hidden="true" className="text-[#94a3b8]">
                |
              </span>
              <span>EIIN: 135557</span>
            </div>
            <h1 className="mt-1 sm:mt-1.5 text-[11.5px] sm:text-[19px] md:text-[24px] font-extrabold tracking-[0.01em] sm:tracking-[0.015em] text-[#0f294a] leading-[1.15] uppercase text-balance">
              AL JAHID TECHNICAL TRAINING CENTER
            </h1>
            <p className="mt-0.5 sm:mt-1 font-bn text-[9.5px] sm:text-[13px] md:text-[14px] font-semibold text-[#1e293b] leading-snug">
              নতুন ফেরিঘাট পূর্ণবাসন মার্কেট, আশুগঞ্জ, ব্রাহ্মণবাড়িয়া।
            </p>
          </div>

          {/* Right: BTEB Logo + Center Mobile */}
          <div className="flex flex-col items-end justify-center gap-1 sm:gap-1.5">
            <BtebLogo
              customUrl={settings.btebLogoUrl}
              className="w-[62px] h-[42px] sm:w-[92px] sm:h-[62px] md:w-[100px] md:h-[68px] shrink-0 select-none"
            />
            {isAdminMode && (
              <div className="hidden sm:flex items-center gap-1.5 font-en">
                <label className="cursor-pointer inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#334155] hover:bg-[#e2e8f0] transition-colors">
                  <Upload className="w-3 h-3" />
                  <span>{settings.btebLogoUrl ? 'পরিবর্তন' : 'বিটিইবি লোগো'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleLogoUpload(e, 'btebLogoUrl')}
                    className="hidden"
                  />
                </label>
                {settings.btebLogoUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, btebLogoUrl: '' })}
                    title="ডিফল্ট লোগো ফিরিয়ে আনুন"
                    className="rounded border border-[#cbd5e1] p-1 text-[#64748b] hover:text-[#dc2626]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Center Phone Number */}
            <div className="flex items-center justify-end gap-1 text-[8.5px] sm:text-[11px] md:text-xs font-bold text-[#0f294a] tabular-nums text-right leading-[1.2]">
              {isAdminMode && editingPhone ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={phoneDraft}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), saveInlinePhone())}
                    className="w-24 sm:w-28 rounded border border-[#0f294a] px-1.5 py-0.5 text-xs font-semibold text-[#0f172a] focus:outline-none"
                    aria-label="কেন্দ্রের মোবাইল নম্বর"
                  />
                  <button
                    type="button"
                    onClick={saveInlinePhone}
                    className="rounded bg-[#0f294a] p-1 text-white hover:bg-[#173b69]"
                    title="সংরক্ষণ করুন"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="sm:rounded-sm sm:border sm:border-[#e2e8f0] sm:bg-[#f8fafc] sm:px-2 sm:py-0.5 sm:whitespace-nowrap">
                    <span className="block sm:inline">মোবাইলঃ</span>{' '}
                    <span>{settings.centerPhone}</span>
                  </span>
                  {isAdminMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneDraft(settings.centerPhone);
                        setEditingPhone(true);
                      }}
                      title="মোবাইল নম্বর পরিবর্তন করুন"
                      className="hidden sm:inline-flex rounded p-1 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f294a]"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </header>

        {logoError && (
          <div className="rounded border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs font-medium text-[#dc2626]">
            {logoError}
          </div>
        )}

        {/* 2. FORM TITLE, SERIAL NO. & SUBMISSION DATE */}
        <div className="relative z-10 space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between gap-3 sm:border-b sm:border-[#cbd5e1] pb-1 sm:pb-4">
          <div className="sm:hidden bg-[#0f294a] text-white px-4 py-1.5 text-center text-sm font-bold tracking-wide rounded-sm">
            ভর্তি ফরম
          </div>

          <div
            className={`${
              isAdminMode
                ? 'grid grid-cols-2 gap-2'
                : 'flex items-center justify-between rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 sm:border-0 sm:bg-transparent sm:p-0'
            } sm:flex sm:items-center sm:gap-4 w-full sm:w-auto sm:flex-1 sm:justify-between`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm tabular-nums">
              <span className="font-semibold text-[#475569] shrink-0">ফরম নং:</span>
              {isAdminMode ? (
                <div className="flex items-center gap-1">
                  <input
                    id="serialNo"
                    type="text"
                    value={data.serialNo}
                    onChange={(e) => onChange((prev) => ({ ...prev, serialNo: e.target.value }))}
                    className="w-full sm:w-36 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2 py-1.5 text-xs sm:text-sm font-bold text-[#0f294a] focus:border-[#0f294a] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        serialNo: `AJTTC-${new Date().getFullYear()}-${String(
                          Math.floor(1000 + Math.random() * 9000)
                        )}`,
                      }))
                    }
                    title="নতুন ক্রমিক নং তৈরি করুন"
                    className="rounded border border-[#cbd5e1] p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f294a] shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <span className="font-bold text-[#0f294a]">{data.serialNo}</span>
              )}
            </div>

            <div className="hidden sm:block bg-[#0f294a] text-white px-6 py-1.5 text-sm font-bold tracking-wide whitespace-nowrap">
              ভর্তি ফরম
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm tabular-nums">
              <span className="font-semibold text-[#475569] shrink-0">তারিখ:</span>
              {isAdminMode ? (
                <input
                  id="submissionDate"
                  type="date"
                  value={data.submissionDate}
                  onChange={(e) => onChange((prev) => ({ ...prev, submissionDate: e.target.value }))}
                  className="w-full sm:w-auto rounded border border-[#cbd5e1] bg-[#f8fafc] px-2 py-1.5 text-xs sm:text-sm font-semibold text-[#0f294a] focus:border-[#0f294a] focus:bg-white focus:outline-none"
                />
              ) : (
                <span className="font-bold text-[#0f294a]">
                  {formatDisplayDate(data.submissionDate)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Validation Error Summary */}
        {errorCount > 0 && (
          <div
            role="alert"
            className="rounded-md border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2.5 text-xs sm:text-sm text-[#991b1b]"
          >
            <p className="font-bold">
              অনুগ্রহ করে লাল চিহ্নিত {errorCount}টি আবশ্যিক তথ্য সঠিকভাবে পূরণ করুন।
            </p>
          </div>
        )}

        {/* 3. TOP BODY: Fields 1-4 + Passport Photo (Horizontal compact card on mobile, Top-Right box on desktop) */}
        <div className="relative z-10 flex flex-col-reverse md:flex-row items-stretch md:items-start gap-5 sm:gap-6">
          <div className="flex-1 w-full space-y-4">
            {/* 1. Student Name */}
            <FieldBlock
              id="field-studentName"
              num="১."
              label="ছাত্র-ছাত্রীর নাম"
              required
              error={errors.studentName}
            >
              <input
                id="input-studentName"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                value={data.studentName}
                onChange={(e) => {
                  onClearError('studentName');
                  onChange((prev) => ({ ...prev, studentName: e.target.value }));
                }}
                placeholder="ছাত্র-ছাত্রীর পূর্ণ নাম লিখুন"
                className={inputClass(!!errors.studentName)}
              />
            </FieldBlock>

            {/* 2. Father's Name */}
            <FieldBlock
              id="field-fatherName"
              num="২."
              label="পিতার নাম"
              required
              error={errors.fatherName}
            >
              <input
                id="input-fatherName"
                type="text"
                enterKeyHint="next"
                value={data.fatherName}
                onChange={(e) => {
                  onClearError('fatherName');
                  onChange((prev) => ({ ...prev, fatherName: e.target.value }));
                }}
                placeholder="পিতার পূর্ণ নাম লিখুন"
                className={inputClass(!!errors.fatherName)}
              />
            </FieldBlock>

            {/* 3. Mother's Name */}
            <FieldBlock
              id="field-motherName"
              num="৩."
              label="মাতার নাম"
              required
              error={errors.motherName}
            >
              <input
                id="input-motherName"
                type="text"
                enterKeyHint="next"
                value={data.motherName}
                onChange={(e) => {
                  onClearError('motherName');
                  onChange((prev) => ({ ...prev, motherName: e.target.value }));
                }}
                placeholder="মাতার পূর্ণ নাম লিখুন"
                className={inputClass(!!errors.motherName)}
              />
            </FieldBlock>

            {/* 4. Date of Birth */}
            <FieldBlock
              id="field-dateOfBirth"
              num="৪."
              label="জন্ম তারিখ"
              required
              error={errors.dateOfBirth}
            >
              <input
                id="input-dateOfBirth"
                type="date"
                value={data.dateOfBirth}
                onChange={(e) => {
                  onClearError('dateOfBirth');
                  onChange((prev) => ({ ...prev, dateOfBirth: e.target.value }));
                }}
                className={`${inputClass(!!errors.dateOfBirth)} sm:max-w-xs tabular-nums`}
              />
            </FieldBlock>
          </div>

          {/* Dedicated Passport-Size Photo Box: Clean compact row on mobile, classic top-right box on desktop */}
          <div id="field-photoDataUrl" className="w-full md:w-[164px] shrink-0">
            {/* Mobile Compact Photo Upload Card */}
            <div
              className={`md:hidden flex items-center gap-3.5 rounded-md border p-3 bg-[#f8fafc] ${
                errors.photoDataUrl || photoError ? 'border-[#dc2626]' : 'border-[#cbd5e1]'
              }`}
            >
              <div className="w-[78px] h-[96px] rounded border border-[#0f294a] bg-white shrink-0 flex items-center justify-center overflow-hidden">
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt="ছাত্র-ছাত্রীর ছবি"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center px-1">
                    <Camera className="w-5 h-5 text-[#64748b] mx-auto mb-0.5" />
                    <span className="text-[11px] font-semibold text-[#64748b]">ছবি</span>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <div className="text-sm font-bold text-[#0f294a]">
                    পাসপোর্ট সাইজের ছবি <span className="text-[#dc2626]">*</span>
                  </div>
                  <p className="text-[11px] text-[#64748b]">
                    সর্বোচ্চ ২ মেগাবাইট (JPG / PNG)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 rounded bg-[#0f294a] px-3.5 min-h-[40px] py-1.5 text-xs font-semibold text-white hover:bg-[#173b69]">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{data.photoDataUrl ? 'ছবি পরিবর্তন' : 'ছবি নির্বাচন করুন'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {data.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, photoDataUrl: '' }))}
                      className="inline-flex items-center justify-center rounded border border-[#fca5a5] bg-white px-3 min-h-[40px] py-1.5 text-xs font-semibold text-[#dc2626]"
                    >
                      মুছুন
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop Top-Right Photo Box */}
            <div className="hidden md:flex flex-col items-center">
              <div
                className={`w-[152px] h-[184px] rounded border-2 border-dashed flex flex-col items-center justify-center overflow-hidden bg-[#f8fafc] relative ${
                  errors.photoDataUrl || photoError ? 'border-[#dc2626]' : 'border-[#0f294a]'
                }`}
              >
                {data.photoDataUrl ? (
                  <>
                    <img
                      src={data.photoDataUrl}
                      alt="ছাত্র-ছাত্রীর ছবি"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-[#0f172a]/75 py-1.5">
                      <label className="cursor-pointer rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0f294a]">
                        পরিবর্তন
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, photoDataUrl: '' }))}
                        className="rounded bg-[#dc2626] px-2 py-0.5 text-[11px] font-semibold text-white"
                      >
                        মুছুন
                      </button>
                    </div>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-3 text-center hover:bg-[#f1f5f9] transition-colors">
                    <Camera className="w-7 h-7 text-[#0f294a] mb-1" />
                    <span className="text-sm font-bold text-[#0f294a]">ছবি *</span>
                    <span className="text-[11px] font-medium text-[#475569]">পাসপোর্ট সাইজ</span>
                    <span className="mt-1 text-[10px] text-[#64748b] leading-tight">
                      ছবি আপলোড (সর্বোচ্চ ২ MB)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {(photoError || errors.photoDataUrl) && (
              <p className="mt-1.5 text-left md:text-center text-xs font-medium text-[#dc2626]">
                {photoError || errors.photoDataUrl}
              </p>
            )}
          </div>
        </div>

        {/* 4. REMAINING FIELDS 5-11 */}
        <div className="relative z-10 space-y-4 sm:space-y-5 pt-2 border-t border-[#e2e8f0]">
          {/* 5. Permanent Address (Full-width single column on mobile for comfortable Bengali typing) */}
          <div className="space-y-2.5">
            <div className="text-sm font-bold text-[#0f294a]">
              <span className="mr-1.5">৫.</span>
              <span>স্থায়ী ঠিকানা</span>
              <span className="text-[#dc2626] ml-0.5">*</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pl-0 sm:pl-4">
              <div id="field-permanentAddress.village">
                <label className="block text-xs font-semibold text-[#475569] mb-1">গ্রাম *</label>
                <input
                  type="text"
                  enterKeyHint="next"
                  value={data.permanentAddress.village}
                  onChange={(e) => handlePermanentChange('village', e.target.value)}
                  placeholder="গ্রামের নাম"
                  className={inputClass(!!errors['permanentAddress.village'])}
                />
                {errors['permanentAddress.village'] && (
                  <ErrorText text={errors['permanentAddress.village']} />
                )}
              </div>

              <div id="field-permanentAddress.postOffice">
                <label className="block text-xs font-semibold text-[#475569] mb-1">ডাকঘর *</label>
                <input
                  type="text"
                  enterKeyHint="next"
                  value={data.permanentAddress.postOffice}
                  onChange={(e) => handlePermanentChange('postOffice', e.target.value)}
                  placeholder="ডাকঘরের নাম"
                  className={inputClass(!!errors['permanentAddress.postOffice'])}
                />
                {errors['permanentAddress.postOffice'] && (
                  <ErrorText text={errors['permanentAddress.postOffice']} />
                )}
              </div>

              <div id="field-permanentAddress.upazila">
                <label className="block text-xs font-semibold text-[#475569] mb-1">উপজেলা *</label>
                <input
                  type="text"
                  enterKeyHint="next"
                  value={data.permanentAddress.upazila}
                  onChange={(e) => handlePermanentChange('upazila', e.target.value)}
                  placeholder="উপজেলা / থানা"
                  className={inputClass(!!errors['permanentAddress.upazila'])}
                />
                {errors['permanentAddress.upazila'] && (
                  <ErrorText text={errors['permanentAddress.upazila']} />
                )}
              </div>

              <div id="field-permanentAddress.district">
                <label className="block text-xs font-semibold text-[#475569] mb-1">জেলা *</label>
                <input
                  type="text"
                  enterKeyHint="next"
                  value={data.permanentAddress.district}
                  onChange={(e) => handlePermanentChange('district', e.target.value)}
                  placeholder="জেলার নাম"
                  className={inputClass(!!errors['permanentAddress.district'])}
                />
                {errors['permanentAddress.district'] && (
                  <ErrorText text={errors['permanentAddress.district']} />
                )}
              </div>

              <div id="field-permanentAddress.phone" className="sm:col-span-2 lg:col-span-2">
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  ফোন / মোবাইল নং *
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={data.permanentAddress.phone}
                  onChange={(e) => handlePermanentChange('phone', e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className={`${inputClass(!!errors['permanentAddress.phone'])} tabular-nums`}
                />
                {errors['permanentAddress.phone'] && (
                  <ErrorText text={errors['permanentAddress.phone']} />
                )}
              </div>
            </div>
          </div>

          {/* 6. Present Address */}
          <FieldBlock
            id="field-presentAddress"
            num="৬."
            label="বর্তমান ঠিকানা"
            required
            error={errors.presentAddress}
            rightAction={
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#0f294a] select-none py-1">
                <input
                  type="checkbox"
                  checked={data.sameAsPermanent}
                  onChange={(e) => handleToggleSameAsPermanent(e.target.checked)}
                  className="h-4 w-4 rounded border-[#94a3b8] text-[#0f294a]"
                />
                <span>স্থায়ী ঠিকানার অনুরূপ</span>
              </label>
            }
          >
            <input
              type="text"
              enterKeyHint="next"
              value={data.presentAddress}
              onChange={(e) => {
                onClearError('presentAddress');
                onChange((prev) => ({
                  ...prev,
                  sameAsPermanent: false,
                  presentAddress: e.target.value,
                }));
              }}
              placeholder="বর্তমান সম্পূর্ণ ঠিকানা লিখুন"
              className={inputClass(!!errors.presentAddress)}
            />
          </FieldBlock>

          {/* 7. Passport / NID No */}
          <FieldBlock
            id="field-passportOrNid"
            num="৭."
            label="পাসপোর্ট / জাতীয় পরিচয়পত্র নং"
            required
            error={errors.passportOrNid}
          >
            <input
              type="text"
              enterKeyHint="next"
              value={data.passportOrNid}
              onChange={(e) => {
                onClearError('passportOrNid');
                onChange((prev) => ({ ...prev, passportOrNid: e.target.value }));
              }}
              placeholder="জাতীয় পরিচয়পত্র / জন্ম নিবন্ধন / পাসপোর্ট নম্বর"
              className={`${inputClass(!!errors.passportOrNid)} tabular-nums`}
            />
          </FieldBlock>

          {/* 8. Language Skill */}
          <div className="space-y-2">
            <div className="text-sm font-bold text-[#0f294a]">
              <span className="mr-1.5">৮.</span>
              <span>ভাষাগত দক্ষতা</span>
              <span className="text-[#dc2626] ml-0.5">*</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-0 sm:pl-4">
              {/* Spoken */}
              <div
                id="field-languageSkill.spoken"
                className={`rounded-md border p-3 bg-[#f8fafc] ${
                  errors['languageSkill.spoken'] ? 'border-[#dc2626]' : 'border-[#cbd5e1]'
                }`}
              >
                <div className="text-xs font-bold text-[#0f294a] mb-2">কথ্য *</div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {LANGUAGE_CHOICES.map((lang) => {
                    const checked = data.languageSkill.spoken.includes(lang.id);
                    return (
                      <label
                        key={`spoken-${lang.id}`}
                        className={`inline-flex items-center gap-2 rounded border px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 text-sm sm:text-xs font-medium cursor-pointer select-none transition-colors ${
                          checked
                            ? 'border-[#0f294a] bg-white text-[#0f294a]'
                            : 'border-[#cbd5e1] bg-white text-[#334155]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLanguage('spoken', lang.id)}
                          className="h-4 w-4 rounded border-[#94a3b8] text-[#0f294a]"
                        />
                        <span>{lang.label}</span>
                      </label>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={data.languageSkill.spokenOther}
                  onChange={(e) => {
                    onClearError('languageSkill.spoken');
                    onChange((prev) => ({
                      ...prev,
                      languageSkill: { ...prev.languageSkill, spokenOther: e.target.value },
                    }));
                  }}
                  placeholder="অন্যান্য কথ্য ভাষা (ঐচ্ছিক)"
                  className="mt-2.5 w-full rounded-md border border-[#cbd5e1] bg-white px-3 min-h-[42px] sm:min-h-0 py-2 sm:py-1.5 text-base sm:text-xs text-[#0f172a] focus:border-[#0f294a] focus:outline-none"
                />
                {errors['languageSkill.spoken'] && (
                  <ErrorText text={errors['languageSkill.spoken']} />
                )}
              </div>

              {/* Written */}
              <div
                id="field-languageSkill.written"
                className={`rounded-md border p-3 bg-[#f8fafc] ${
                  errors['languageSkill.written'] ? 'border-[#dc2626]' : 'border-[#cbd5e1]'
                }`}
              >
                <div className="text-xs font-bold text-[#0f294a] mb-2">লেখ্য *</div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {LANGUAGE_CHOICES.map((lang) => {
                    const checked = data.languageSkill.written.includes(lang.id);
                    return (
                      <label
                        key={`written-${lang.id}`}
                        className={`inline-flex items-center gap-2 rounded border px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 text-sm sm:text-xs font-medium cursor-pointer select-none transition-colors ${
                          checked
                            ? 'border-[#0f294a] bg-white text-[#0f294a]'
                            : 'border-[#cbd5e1] bg-white text-[#334155]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLanguage('written', lang.id)}
                          className="h-4 w-4 rounded border-[#94a3b8] text-[#0f294a]"
                        />
                        <span>{lang.label}</span>
                      </label>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={data.languageSkill.writtenOther}
                  onChange={(e) => {
                    onClearError('languageSkill.written');
                    onChange((prev) => ({
                      ...prev,
                      languageSkill: { ...prev.languageSkill, writtenOther: e.target.value },
                    }));
                  }}
                  placeholder="অন্যান্য লেখ্য ভাষা (ঐচ্ছিক)"
                  className="mt-2.5 w-full rounded-md border border-[#cbd5e1] bg-white px-3 min-h-[42px] sm:min-h-0 py-2 sm:py-1.5 text-base sm:text-xs text-[#0f172a] focus:border-[#0f294a] focus:outline-none"
                />
                {errors['languageSkill.written'] && (
                  <ErrorText text={errors['languageSkill.written']} />
                )}
              </div>
            </div>
          </div>

          {/* 9. Educational Qualification */}
          <FieldBlock
            id="field-educationalQualification"
            num="৯."
            label="শিক্ষাগত যোগ্যতা"
            required
            error={errors.educationalQualification}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <select
                value={data.educationalQualification}
                onChange={(e) => {
                  onClearError('educationalQualification');
                  onChange((prev) => ({ ...prev, educationalQualification: e.target.value }));
                }}
                className={inputClass(!!errors.educationalQualification)}
              >
                <option value="">-- শিক্ষাগত যোগ্যতা নির্বাচন করুন --</option>
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={data.educationalDetail}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, educationalDetail: e.target.value }))
                }
                placeholder="বোর্ড / পাসের সন / জিপিএ (ঐচ্ছিক)"
                className={inputClass(false)}
              />
            </div>
          </FieldBlock>

          {/* 10. Seeking admission to Trade */}
          <FieldBlock
            id="field-trade"
            num="১০."
            label="যে ট্রেডে ভর্তি হতে ইচ্ছুক"
            required
            error={errors.trade || errors.customTrade}
          >
            <div className="space-y-2.5">
              <select
                value={data.trade}
                onChange={(e) => {
                  onClearError('trade');
                  onClearError('customTrade');
                  onChange((prev) => ({ ...prev, trade: e.target.value }));
                }}
                className={inputClass(!!errors.trade)}
              >
                <option value="">-- ট্রেড নির্বাচন করুন --</option>
                {TRADE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              {data.trade === CUSTOM_TRADE_OPTION && (
                <div id="field-customTrade">
                  <input
                    type="text"
                    value={data.customTrade}
                    onChange={(e) => {
                      onClearError('customTrade');
                      onChange((prev) => ({ ...prev, customTrade: e.target.value }));
                    }}
                    placeholder="ট্রেডের নাম লিখুন *"
                    className={inputClass(!!errors.customTrade)}
                  />
                </div>
              )}
            </div>
          </FieldBlock>

          {/* 11. Religion & Nationality (Full width on small mobile) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <FieldBlock
              id="field-religion"
              num="১১."
              label="ধর্ম"
              required
              error={errors.religion}
            >
              <select
                value={data.religion}
                onChange={(e) => {
                  onClearError('religion');
                  onChange((prev) => ({ ...prev, religion: e.target.value }));
                }}
                className={inputClass(!!errors.religion)}
              >
                <option value="">-- ধর্ম নির্বাচন --</option>
                {RELIGION_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </FieldBlock>

            <FieldBlock
              id="field-nationality"
              num=""
              label="জাতীয়তা"
              required
              error={errors.nationality}
            >
              <input
                type="text"
                value={data.nationality}
                onChange={(e) => {
                  onClearError('nationality');
                  onChange((prev) => ({ ...prev, nationality: e.target.value }));
                }}
                placeholder="বাংলাদেশী"
                className={inputClass(!!errors.nationality)}
              />
            </FieldBlock>
          </div>
        </div>

        {/* 5. DECLARATION & STUDENT SIGNATURE */}
        <section className="relative z-10 rounded-md border border-[#cbd5e1] bg-[#f8fafc] p-3.5 sm:p-5 space-y-4">
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#0f294a] mb-1">অঙ্গীকারনামা</h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#1e293b]">
              আমি এই মর্মে অঙ্গীকার করছি যে, উপরে বর্ণিত সকল তথ্য সম্পূর্ণ সত্য ও সঠিক। আমি আল জাহিদ
              টেকনিক্যাল ট্রেনিং সেন্টারের সকল নিয়ম-কানুন, শৃঙ্খলা এবং প্রশিক্ষণ সংক্রান্ত নির্দেশনা
              যথাযথভাবে মেনে চলব। কোনো তথ্য অসত্য প্রমাণিত হলে প্রতিষ্ঠান কর্তৃপক্ষের যেকোনো সিদ্ধান্ত
              মেনে নিতে বাধ্য থাকব।
            </p>
            <div id="field-declarationAccepted" className="mt-3">
              <label
                className={`flex items-start gap-2.5 rounded-md border bg-white p-3 cursor-pointer select-none transition-colors ${
                  errors.declarationAccepted
                    ? 'border-[#dc2626]'
                    : data.declarationAccepted
                    ? 'border-[#0f294a]'
                    : 'border-[#cbd5e1]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={data.declarationAccepted}
                  onChange={(e) => {
                    onClearError('declarationAccepted');
                    onChange((prev) => ({ ...prev, declarationAccepted: e.target.checked }));
                  }}
                  className="mt-0.5 h-5 w-5 sm:h-4 sm:w-4 rounded border-[#94a3b8] text-[#0f294a] shrink-0"
                />
                <span className="text-xs sm:text-sm font-semibold text-[#0f294a] leading-snug">
                  আমি উপরের অঙ্গীকারনামায় সম্মতি প্রদান করছি এবং প্রদত্ত সকল তথ্য সঠিক বলে ঘোষণা করছি *
                </span>
              </label>
              {errors.declarationAccepted && <ErrorText text={errors.declarationAccepted} />}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 sm:gap-5 pt-3 border-t border-[#e2e8f0] items-end">
            <div id="field-signatureDate">
              <label className="block text-xs font-bold text-[#0f294a] mb-1.5">তারিখ *</label>
              {isAdminMode ? (
                <input
                  type="date"
                  value={data.signatureDate}
                  onChange={(e) => {
                    onClearError('signatureDate');
                    onChange((prev) => ({ ...prev, signatureDate: e.target.value }));
                  }}
                  className={`${inputClass(!!errors.signatureDate)} tabular-nums`}
                />
              ) : (
                <div className="rounded-md border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm font-semibold text-[#0f294a] tabular-nums">
                  {formatDisplayDate(data.signatureDate)}
                </div>
              )}
              {errors.signatureDate && <ErrorText text={errors.signatureDate} />}
            </div>

            <div id="field-signatureDataUrl">
              <div className="text-xs font-bold text-[#0f294a] mb-1.5">ছাত্র-ছাত্রীর স্বাক্ষর *</div>
              <SignaturePad
                value={data.signatureDataUrl}
                onChange={(val) => {
                  onClearError('signatureDataUrl');
                  onChange((prev) => ({ ...prev, signatureDataUrl: val }));
                }}
                error={errors.signatureDataUrl}
              />
            </div>
          </div>
        </section>

        {/* 6. BOTTOM SEPARATED ACKNOWLEDGEMENT SECTION */}
        <section className="relative z-10 pt-4 sm:pt-5 border-t-2 border-dashed border-[#64748b] space-y-3">
          <div>
            <h2 className="text-sm font-bold text-[#0f294a]">ভর্তি প্রাপ্তি স্বীকারপত্র</h2>
            <p className="text-[11px] sm:text-xs text-[#64748b]">
              আবেদনের সাথে স্বয়ংক্রিয়ভাবে যুক্ত প্রাপ্তি স্বীকারপত্র (পিডিএফ-এর নিচে সংযুক্ত থাকবে)
            </p>
          </div>

          <div className="flex items-start gap-3.5 sm:gap-4 rounded-md border border-[#cbd5e1] bg-[#f8fafc] p-3 sm:p-4">
            <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
              <div className="tabular-nums">
                <span className="block text-[11px] font-semibold text-[#64748b]">
                  ক্রমিক / ফরম নং
                </span>
                <span className="font-bold text-[#0f294a]">{data.serialNo || '—'}</span>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#64748b] mb-0.5">
                  ভর্তির রোল নং
                </span>
                {isAdminMode ? (
                  <input
                    type="text"
                    value={data.admissionRollNo}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, admissionRollNo: e.target.value }))
                    }
                    placeholder="অফিসের ব্যবহারের জন্য"
                    className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0f294a] tabular-nums focus:border-[#0f294a] focus:outline-none"
                  />
                ) : (
                  <span className="font-semibold text-[#64748b]">অফিস কর্তৃক পূরণীয়</span>
                )}
              </div>

              <div className="sm:col-span-2">
                <span className="block text-[11px] font-semibold text-[#64748b]">
                  ছাত্র-ছাত্রীর নাম
                </span>
                <span className="font-bold text-[#0f172a] break-words">
                  {data.studentName || '—'}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="block text-[11px] font-semibold text-[#64748b]">ট্রেড</span>
                <span className="font-bold text-[#0f294a] break-words">
                  {resolvedTrade || '—'}
                </span>
              </div>
            </div>

            {/* Synced Photo Box */}
            <div className="w-[68px] h-[84px] sm:w-[84px] sm:h-[102px] border border-[#0f294a] bg-white shrink-0 flex items-center justify-center overflow-hidden">
              {data.photoDataUrl ? (
                <img
                  src={data.photoDataUrl}
                  alt="ছাত্র-ছাত্রীর ছবি"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-1">
                  <div className="text-[11px] sm:text-xs font-semibold text-[#64748b]">ছবি</div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 pt-4 px-1 sm:px-2">
            <div className="max-w-[180px]">
              <div className="border-t border-[#334155] pt-1.5 text-center text-xs font-semibold text-[#0f294a]">
                ম্যানেজার
              </div>
            </div>
            <div className="max-w-[190px] ml-auto w-full">
              <div className="border-t border-[#334155] pt-1.5 text-center text-xs font-semibold text-[#0f294a]">
                কর্তৃপক্ষের স্বাক্ষর
              </div>
            </div>
          </div>
        </section>

        {/* 7. FORM ACTION FOOTER (Thumb-friendly 2+1 minimal grid on mobile, inline row on desktop) */}
        <div className="relative z-10 pt-4 border-t border-[#e2e8f0] grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onPreview}
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#0f294a] bg-white px-3 sm:px-4 min-h-[46px] sm:min-h-[44px] py-2 text-xs sm:text-sm font-semibold text-[#0f294a] hover:bg-[#f1f5f9] transition-colors whitespace-nowrap"
          >
            <Eye className="w-4 h-4" />
            <span>প্রিভিউ দেখুন</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#cbd5e1] bg-[#f8fafc] px-3 sm:px-4 min-h-[46px] sm:min-h-[44px] py-2 text-xs sm:text-sm font-semibold text-[#1e293b] hover:bg-[#e2e8f0] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>পিডিএফ ডাউনলোড</span>
          </button>

          <button
            type="button"
            onClick={onFinalSubmit}
            disabled={isProcessing}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#0f294a] px-5 min-h-[48px] sm:min-h-[44px] py-2.5 text-sm font-semibold text-white hover:bg-[#173b69] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>{isProcessing ? 'প্রসেস হচ্ছে...' : 'চূড়ান্ত জমা দিন ও পিডিএফ পাঠান'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

function inputClass(hasError: boolean): string {
  return `w-full rounded-md border bg-white px-3 min-h-[46px] sm:min-h-[40px] py-2 text-base sm:text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 transition-colors ${
    hasError
      ? 'border-[#dc2626] focus:border-[#dc2626] focus:ring-[#dc2626]/15'
      : 'border-[#cbd5e1] focus:border-[#0f294a] focus:ring-[#0f294a]/15'
  }`;
}

const FieldBlock: React.FC<{
  id: string;
  num: string;
  label: string;
  required?: boolean;
  error?: string;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, num, label, required, error, rightAction, children }) => (
  <div id={id} className="space-y-1.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <label className="block text-sm font-bold text-[#0f294a]">
        {num && <span className="mr-1.5">{num}</span>}
        <span>{label}</span>
        {required && <span className="text-[#dc2626] ml-0.5">*</span>}
      </label>
      {rightAction}
    </div>
    {children}
    {error && <ErrorText text={error} />}
  </div>
);

const ErrorText: React.FC<{ text: string }> = ({ text }) => (
  <p className="text-xs font-medium text-[#dc2626] mt-1">{text}</p>
);
