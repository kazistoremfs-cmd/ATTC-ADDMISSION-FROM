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
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        })
    )
  );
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

  const canvas = await html2canvas(element, {
    scale: 2.5,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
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

  const imgData = canvas.toDataURL('image/jpeg', 0.96);

  if (imgHeightMm <= pageHeightMm + 2) {
    // Fit cleanly on a single A4 sheet
    const fittedHeight = Math.min(imgHeightMm, pageHeightMm);
    pdf.addImage(imgData, 'JPEG', 0, 0, imgWidthMm, fittedHeight, undefined, 'FAST');
  } else {
    // Multi-page A4 slicing if content expands beyond one page
    let heightLeft = imgHeightMm;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidthMm, imgHeightMm, undefined, 'FAST');
    heightLeft -= pageHeightMm;

    while (heightLeft > 1) {
      position = heightLeft - imgHeightMm;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidthMm, imgHeightMm, undefined, 'FAST');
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
  const payload = {
    receiverEmail: settings.receiverEmail.trim(),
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
        message: `Webhook server responded with status ${response.status}.`,
      };
    }

    // Try reading JSON response if CORS allows reading body
    try {
      const json = (await response.json()) as { status?: string; message?: string };
      if (json && json.status === 'error') {
        return {
          ok: false,
          message: json.message || 'The Apps Script webhook reported an error.',
        };
      }
      return {
        ok: true,
        message:
          json?.message ||
          `Application & PDF sent successfully to ${settings.receiverEmail || 'institute email'}.`,
      };
    } catch {
      return {
        ok: true,
        message: `Application & PDF submitted to ${settings.receiverEmail || 'configured webhook'}.`,
      };
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Network error';
    return {
      ok: false,
      message: `Could not reach the Google Apps Script webhook (${errorMsg}). Please download the PDF manually or verify the Web App URL.`,
    };
  }
}
