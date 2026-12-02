export interface PermanentAddress {
  village: string;
  postOffice: string;
  upazila: string;
  district: string;
  phone: string;
}

export interface LanguageSkill {
  spoken: string[];
  spokenOther: string;
  written: string[];
  writtenOther: string;
}

export interface AdmissionFormData {
  serialNo: string;
  submissionDate: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  dateOfBirth: string;
  permanentAddress: PermanentAddress;
  presentAddress: string;
  sameAsPermanent: boolean;
  passportOrNid: string;
  languageSkill: LanguageSkill;
  educationalQualification: string;
  educationalDetail: string;
  trade: string;
  customTrade: string;
  religion: string;
  nationality: string;
  photoDataUrl: string;
  signatureDataUrl: string;
  signatureDate: string;
  declarationAccepted: boolean;
  admissionRollNo: string;
}

export interface AdminSettings {
  receiverEmail: string;
  webhookUrl: string;
  logToSheet: boolean;
  centerPhone: string;
  instituteLogoUrl: string;
  btebLogoUrl: string;
}

export type ValidationErrors = Partial<Record<string, string>>;

export const CUSTOM_TRADE_OPTION = 'অন্যান্য ট্রেড';

export const TRADE_OPTIONS = [
  'এসএমএডব্লিউ (SMAW - শিল্ডেড মেটাল আর্ক ওয়েল্ডিং)',
  'জিটিএডব্লিউ / টিগ (GTAW / TIG ওয়েল্ডিং)',
  'এফসিএডব্লিউ (FCAW - ফ্লাক্স-কোরড আর্ক ওয়েল্ডিং)',
  'জিএমএডব্লিউ / মিগ (GMAW / MIG ওয়েল্ডিং)',
  'ওয়েল্ডিং অ্যান্ড ফেব্রিকেশন (১জি – ৬জি)',
  'পাইপ ওয়েল্ডিং (৩জি / ৪জি / ৬জি)',
  'ইলেকট্রিক্যাল হাউস ওয়্যারিং অ্যান্ড ইন্ডাস্ট্রিয়াল',
  'কম্পিউটার অফিস অ্যাপ্লিকেশন',
  'গ্রাফিক্স ডিজাইন অ্যান্ড মাল্টিমিডিয়া',
  'রেফ্রিজারেশন অ্যান্ড এয়ার কন্ডিশনিং (RAC)',
  'প্লাম্বিং অ্যান্ড পাইপ ফিটিং',
  CUSTOM_TRADE_OPTION,
] as const;

export const EDUCATION_OPTIONS = [
  'অষ্টম শ্রেণি / জেএসসি / জেডিসি',
  'এসএসসি / দাখিল / এসএসসি (ভোকেশনাল)',
  'এইচএসসি / আলিম / এইচএসসি (ভোকেশনাল)',
  'ডিপ্লোমা ইন ইঞ্জিনিয়ারিং',
  'স্নাতক / ডিগ্রি / ফাজিল',
  'অন্যান্য',
] as const;

export const RELIGION_OPTIONS = [
  'ইসলাম',
  'হিন্দু',
  'বৌদ্ধ',
  'খ্রিস্টান',
  'অন্যান্য',
] as const;

export const LANGUAGE_CHOICES = [
  { id: 'বাংলা', label: 'বাংলা' },
  { id: 'ইংরেজি', label: 'ইংরেজি' },
  { id: 'আরবি', label: 'আরবি' },
  { id: 'হিন্দি', label: 'হিন্দি' },
] as const;
