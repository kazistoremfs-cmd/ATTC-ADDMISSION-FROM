import { AdminSettings, AdmissionFormData } from '../types/admission';

const SETTINGS_STORAGE_KEY = 'ajttc_admin_settings_v1';
const SERIAL_COUNTER_KEY = 'ajttc_serial_counter_v1';

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  receiverEmail: '',
  webhookUrl:
    'https://script.google.com/macros/s/AKfycbyFkvkM__1lPjFkc05_18ZeJejRAq2kAxTjwQRpaXc-b8P4It9z5CS_j9QD-Pz1bi-eyQ/exec',
  logToSheet: true,
  centerPhone: '০১৭১১১৮৪০৯৫',
  instituteLogoUrl: '',
  btebLogoUrl: '',
};

export function encodeStudentLinkConfig(settings: AdminSettings): string {
  const payload: { e?: string; w: string; l: number; p: string } = {
    w: settings.webhookUrl,
    l: settings.logToSheet ? 1 : 0,
    p: settings.centerPhone,
  };
  if (settings.receiverEmail.trim()) {
    payload.e = settings.receiverEmail.trim();
  }
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeStudentLinkConfig(encoded: string): Partial<AdminSettings> | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      e?: string;
      w?: string;
      l?: number;
      p?: string;
    };
    return {
      ...(typeof parsed.e === 'string' ? { receiverEmail: parsed.e } : {}),
      ...(typeof parsed.w === 'string' ? { webhookUrl: parsed.w } : {}),
      ...(typeof parsed.l === 'number' ? { logToSheet: parsed.l === 1 } : {}),
      ...(typeof parsed.p === 'string' && parsed.p ? { centerPhone: parsed.p } : {}),
    };
  } catch {
    return null;
  }
}

export function buildStudentShareUrl(settings: AdminSettings): string {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const hasCustom =
    settings.webhookUrl.trim() !== DEFAULT_ADMIN_SETTINGS.webhookUrl ||
    settings.receiverEmail !== DEFAULT_ADMIN_SETTINGS.receiverEmail ||
    settings.centerPhone !== DEFAULT_ADMIN_SETTINGS.centerPhone ||
    settings.logToSheet !== DEFAULT_ADMIN_SETTINGS.logToSheet;

  if (!hasCustom) {
    return baseUrl;
  }
  return `${baseUrl}?s=${encodeStudentLinkConfig(settings)}`;
}

export function loadAdminSettings(): AdminSettings {
  let merged = { ...DEFAULT_ADMIN_SETTINGS };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdminSettings>;
      merged = {
        ...merged,
        ...parsed,
        webhookUrl: parsed.webhookUrl?.trim() ? parsed.webhookUrl : DEFAULT_ADMIN_SETTINGS.webhookUrl,
      };
      if (merged.centerPhone === '+880 1711-000000') {
        merged.centerPhone = DEFAULT_ADMIN_SETTINGS.centerPhone;
      }
      if (merged.receiverEmail === 'aljahidttc.admission@gmail.com') {
        merged.receiverEmail = '';
      }
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const sharedParam = params.get('s');
    if (sharedParam) {
      const decoded = decodeStudentLinkConfig(sharedParam);
      if (decoded) {
        merged = { ...merged, ...decoded };
      }
    }
  } catch {
    // Ignore URL decode errors
  }

  return merged;
}

export function saveAdminSettings(settings: AdminSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function generateSerialNo(increment = false): string {
  const year = new Date().getFullYear();
  let counter = 101;
  try {
    const saved = localStorage.getItem(SERIAL_COUNTER_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!Number.isNaN(parsed) && parsed >= 1) {
        counter = parsed;
      }
    }
    if (increment) {
      counter += 1;
      localStorage.setItem(SERIAL_COUNTER_KEY, String(counter));
    } else if (!saved) {
      localStorage.setItem(SERIAL_COUNTER_KEY, String(counter));
    }
  } catch {
    counter = Math.floor(100 + Math.random() * 900);
  }
  return `AJTTC-${year}-${String(counter).padStart(4, '0')}`;
}

export function createInitialFormData(): AdmissionFormData {
  const today = getTodayIsoDate();
  return {
    serialNo: generateSerialNo(false),
    submissionDate: today,
    studentName: '',
    fatherName: '',
    motherName: '',
    dateOfBirth: '',
    permanentAddress: {
      village: '',
      postOffice: '',
      upazila: '',
      district: '',
      phone: '',
    },
    presentAddress: '',
    sameAsPermanent: false,
    passportOrNid: '',
    languageSkill: {
      spoken: ['বাংলা'],
      spokenOther: '',
      written: ['বাংলা'],
      writtenOther: '',
    },
    educationalQualification: '',
    educationalDetail: '',
    trade: '',
    customTrade: '',
    religion: '',
    nationality: 'বাংলাদেশী',
    photoDataUrl: '',
    signatureDataUrl: '',
    signatureDate: today,
    declarationAccepted: false,
    admissionRollNo: '',
  };
}

export function validateAndReadImage(
  file: File,
  maxSizeMb: number
): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      resolve({
        ok: false,
        error: 'শুধুমাত্র JPG, PNG বা WebP ফাইল ব্যবহার করুন।',
      });
      return;
    }
    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      resolve({
        ok: false,
        error: `ছবির সাইজ সর্বোচ্চ ${maxSizeMb} মেগাবাইটের কম হতে হবে।`,
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve({ ok: true, dataUrl: reader.result });
      } else {
        resolve({ ok: false, error: 'ছবি পড়া সম্ভব হয়নি।' });
      }
    };
    reader.onerror = () => resolve({ ok: false, error: 'ছবি পড়া সম্ভব হয়নি।' });
    reader.readAsDataURL(file);
  });
}
