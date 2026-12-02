import { AdmissionFormData, CUSTOM_TRADE_OPTION, ValidationErrors } from '../types/admission';

const BENGALI_TO_ASCII_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => BENGALI_TO_ASCII_DIGITS[d] || d);
}

export function isValidPhoneNumber(phone: string): boolean {
  const cleaned = normalizeDigits(phone).replace(/[\s\-()]/g, '');
  if (/^(\+?88)?01[3-9]\d{8}$/.test(cleaned)) {
    return true;
  }
  if (/^\+?\d{8,15}$/.test(cleaned)) {
    return true;
  }
  return false;
}

export function validateAdmissionForm(data: AdmissionFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.studentName.trim()) {
    errors.studentName = 'ছাত্র-ছাত্রীর নাম আবশ্যক';
  }
  if (!data.fatherName.trim()) {
    errors.fatherName = 'পিতার নাম আবশ্যক';
  }
  if (!data.motherName.trim()) {
    errors.motherName = 'মাতার নাম আবশ্যক';
  }
  if (!data.dateOfBirth) {
    errors.dateOfBirth = 'জন্ম তারিখ আবশ্যক';
  } else {
    const dob = new Date(data.dateOfBirth);
    const today = new Date();
    if (Number.isNaN(dob.getTime()) || dob > today) {
      errors.dateOfBirth = 'সঠিক জন্ম তারিখ প্রদান করুন';
    }
  }

  if (!data.permanentAddress.village.trim()) {
    errors['permanentAddress.village'] = 'গ্রামের নাম আবশ্যক';
  }
  if (!data.permanentAddress.postOffice.trim()) {
    errors['permanentAddress.postOffice'] = 'ডাকঘর আবশ্যক';
  }
  if (!data.permanentAddress.upazila.trim()) {
    errors['permanentAddress.upazila'] = 'উপজেলা আবশ্যক';
  }
  if (!data.permanentAddress.district.trim()) {
    errors['permanentAddress.district'] = 'জেলা আবশ্যক';
  }
  if (!data.permanentAddress.phone.trim()) {
    errors['permanentAddress.phone'] = 'মোবাইল নম্বর আবশ্যক';
  } else if (!isValidPhoneNumber(data.permanentAddress.phone)) {
    errors['permanentAddress.phone'] = 'সঠিক মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)';
  }

  if (!data.presentAddress.trim()) {
    errors.presentAddress = 'বর্তমান ঠিকানা আবশ্যক';
  }

  if (!data.passportOrNid.trim()) {
    errors.passportOrNid = 'পাসপোর্ট বা জাতীয় পরিচয়পত্র নং আবশ্যক';
  } else if (data.passportOrNid.trim().length < 6) {
    errors.passportOrNid = 'সঠিক পাসপোর্ট বা পরিচয়পত্র নম্বর দিন';
  }

  const hasSpoken =
    data.languageSkill.spoken.length > 0 || data.languageSkill.spokenOther.trim().length > 0;
  const hasWritten =
    data.languageSkill.written.length > 0 || data.languageSkill.writtenOther.trim().length > 0;
  if (!hasSpoken) {
    errors['languageSkill.spoken'] = 'অন্তত একটি কথ্য ভাষা নির্বাচন করুন';
  }
  if (!hasWritten) {
    errors['languageSkill.written'] = 'অন্তত একটি লেখ্য ভাষা নির্বাচন করুন';
  }

  if (!data.educationalQualification.trim()) {
    errors.educationalQualification = 'শিক্ষাগত যোগ্যতা নির্বাচন করুন';
  }

  if (!data.trade.trim()) {
    errors.trade = 'ভর্তির জন্য ট্রেড নির্বাচন করুন';
  } else if (data.trade === CUSTOM_TRADE_OPTION && !data.customTrade.trim()) {
    errors.customTrade = 'অনুগ্রহ করে ট্রেডের নাম লিখুন';
  }

  if (!data.religion.trim()) {
    errors.religion = 'ধর্ম নির্বাচন করুন';
  }
  if (!data.nationality.trim()) {
    errors.nationality = 'জাতীয়তা আবশ্যক';
  }

  if (!data.photoDataUrl) {
    errors.photoDataUrl = 'ছাত্র-ছাত্রীর পাসপোর্ট সাইজের ছবি আবশ্যক';
  }

  if (!data.signatureDataUrl) {
    errors.signatureDataUrl = 'ছাত্র-ছাত্রীর স্বাক্ষর আবশ্যক';
  }

  if (!data.signatureDate) {
    errors.signatureDate = 'স্বাক্ষরের তারিখ আবশ্যক';
  }

  if (!data.declarationAccepted) {
    errors.declarationAccepted = 'অঙ্গীকারনামায় সম্মতি প্রদান করুন';
  }

  return errors;
}

export function getResolvedTrade(data: AdmissionFormData): string {
  if (data.trade === CUSTOM_TRADE_OPTION) {
    return data.customTrade.trim() || 'অন্যান্য';
  }
  return data.trade;
}
