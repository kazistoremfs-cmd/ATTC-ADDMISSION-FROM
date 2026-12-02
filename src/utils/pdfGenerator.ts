import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import { AdminSettings, AdmissionFormData } from '../types/admission';
import { getResolvedTrade } from './validation';

export interface GeneratedPdfResult {
  blob: Blob;
  base64: string;
  dataUri: string;
  fileName: string;
}

async function waitForImages(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        });
      }
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // Ignore decode errors for fallback resilience
        }
      }
    })
  );
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function buildInlineImageCache(container: HTMLElement): Promise<Map<string, string>> {
  const cache = new Map<string, string>();
  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      const rawSrc = img.getAttribute('src') || '';
      const src = img.currentSrc || img.src || rawSrc;
      if (!src || src.startsWith('data:') || cache.has(src)) return;

      if (img.complete && img.naturalWidth > 0) {
        try {
          const c = document.createElement('canvas');
          c.width = Math.min(img.naturalWidth, 1254);
          c.height = Math.round((img.naturalHeight / img.naturalWidth) * c.width);
          const ctx = c.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, c.width, c.height);
            const dataUrl = c.toDataURL('image/png');
            cache.set(src, dataUrl);
            if (rawSrc) cache.set(rawSrc, dataUrl);
            return;
          }
        } catch {
          // Fallback to fetch below
        }
      }

      const fetched = await fetchAsDataUrl(src);
      if (fetched) {
        cache.set(src, fetched);
        if (rawSrc) cache.set(rawSrc, fetched);
      }
    })
  );
  return cache;
}

export async function generateAdmissionPdf(
  element: HTMLElement,
  serialNo: string,
  studentName: string
): Promise<GeneratedPdfResult> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await waitForImages(element);
  const inlineImages = await buildInlineImageCache(element);

  const canvas = await html2canvas(element, {
    scale: 3,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    logging: false,
    scrollX: 0,
    scrollY: 0,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
    onclone: (clonedDoc) => {
      const clonedImgs = Array.from(clonedDoc.querySelectorAll('img'));
      for (const img of clonedImgs) {
        const key = img.currentSrc || img.src;
        const rawKey = img.getAttribute('src') || '';
        const inlined = inlineImages.get(key) || inlineImages.get(rawKey);
        if (inlined) {
          img.src = inlined;
        }
      }
    },
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const imgWidthMm = pageWidthMm;
  const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;

  const pngData = canvas.toDataURL('image/png');
  const useLosslessPng = pngData.length <= 7_500_000;
  const imgFormat = useLosslessPng ? 'PNG' : 'JPEG';
  const imgData = useLosslessPng ? pngData : canvas.toDataURL('image/jpeg', 0.97);

  if (imgHeightMm <= pageHeightMm + 2) {
    // Fit cleanly on a single A4 sheet
    const fittedHeight = Math.min(imgHeightMm, pageHeightMm);
    pdf.addImage(imgData, imgFormat, 0, 0, imgWidthMm, fittedHeight, undefined, 'FAST');
  } else {
    // Multi-page A4 slicing if content expands beyond one page
    let heightLeft = imgHeightMm;
    let position = 0;

    pdf.addImage(imgData, imgFormat, 0, position, imgWidthMm, imgHeightMm, undefined, 'FAST');
    heightLeft -= pageHeightMm;

    while (heightLeft > 1) {
      position = heightLeft - imgHeightMm;
      pdf.addPage();
      pdf.addImage(imgData, imgFormat, 0, position, imgWidthMm, imgHeightMm, undefined, 'FAST');
      heightLeft -= pageHeightMm;
    }
  }

  const safeName = (studentName || 'Applicant')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const safeSerial = (serialNo || 'FORM').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const fileName = `${safeSerial}_${safeName || 'Admission_Form'}.pdf`;

  const dataUri = pdf.output('datauristring');
  const base64 = dataUri.split(',')[1] || '';
  const blob = pdf.output('blob');

  return {
    blob,
    base64,
    dataUri,
    fileName,
  };
}

export function downloadPdfBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export interface WebhookSubmissionResponse {
  ok: boolean;
  message: string;
}

export async function submitApplicationToWebhook(
  settings: AdminSettings,
  formData: AdmissionFormData,
  pdf: GeneratedPdfResult
): Promise<WebhookSubmissionResponse> {
  const webhookUrl = settings.webhookUrl.trim();
  if (!webhookUrl) {
    return {
      ok: false,
      message: 'No Google Apps Script Web App URL is configured.',
    };
  }

  const resolvedTrade = getResolvedTrade(formData);
  const trimmedEmail = settings.receiverEmail.trim();
  const payload = {
    ...(trimmedEmail ? { receiverEmail: trimmedEmail } : {}),
    logToSheet: settings.logToSheet,
    fileName: pdf.fileName,
    pdfBase64: pdf.base64,
    mimeType: 'application/pdf',
    submittedAt: new Date().toISOString(),
    centerPhone: settings.centerPhone,
    formData: {
      serialNo: formData.serialNo,
      submissionDate: formData.submissionDate,
      studentName: formData.studentName,
      fatherName: formData.fatherName,
      motherName: formData.motherName,
      dateOfBirth: formData.dateOfBirth,
      permanentAddress: formData.permanentAddress,
      presentAddress: formData.presentAddress,
      passportOrNid: formData.passportOrNid,
      languageSkill: {
        spoken: [...formData.languageSkill.spoken, formData.languageSkill.spokenOther]
          .filter(Boolean)
          .join(', '),
        written: [...formData.languageSkill.written, formData.languageSkill.writtenOther]
          .filter(Boolean)
          .join(', '),
      },
      educationalQualification: formData.educationalQualification,
      educationalDetail: formData.educationalDetail,
      trade: resolvedTrade,
      religion: formData.religion,
      nationality: formData.nationality,
      signatureDate: formData.signatureDate,
      admissionRollNo: formData.admissionRollNo,
    },
  };

  try {
    // Use text/plain to prevent CORS preflight rejections with Google Apps Script Web Apps
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        ok: false,
        message: `সার্ভার থেকে ত্রুটি পাওয়া গেছে (স্ট্যাটাস: ${response.status})।`,
      };
    }

    // Try reading JSON response if CORS allows reading body
    try {
      const json = (await response.json()) as { status?: string; message?: string };
      if (json && json.status === 'error') {
        return {
          ok: false,
          message: json.message || 'ওয়েবহুক সার্ভারে একটি সমস্যা হয়েছে।',
        };
      }
      return {
        ok: true,
        message: json?.message || 'আবেদন ও পিডিএফ সফলভাবে প্রতিষ্ঠানের নির্ধারিত ইমেইলে পাঠানো হয়েছে।',
      };
    } catch {
      return {
        ok: true,
        message: 'আবেদন ও পিডিএফ সফলভাবে প্রতিষ্ঠানের নির্ধারিত ইমেইলে পাঠানো হয়েছে।',
      };
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Network error';
    return {
      ok: false,
      message: `ইমেইল সার্ভারে সংযোগ করা যায়নি (${errorMsg})। অনুগ্রহ করে পিডিএফটি ডাউনলোড করে রাখুন।`,
    };
  }
}
