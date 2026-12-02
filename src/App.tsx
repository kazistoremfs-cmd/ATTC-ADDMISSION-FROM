import { useRef, useState } from 'react';
import { Check, Eye, FilePlus2, Link2, Printer, Send, Settings } from 'lucide-react';
import { A4AdmissionSheet } from './components/A4AdmissionSheet';
import { AdminSettingsModal } from './components/AdminSettingsModal';
import { InteractiveAdmissionForm } from './components/InteractiveAdmissionForm';
import { PreviewModal } from './components/PreviewModal';
import { SubmissionState, SubmissionStatusModal } from './components/SubmissionStatusModal';
import { AdminSettings, AdmissionFormData, ValidationErrors } from './types/admission';
import {
  downloadPdfBlob,
  GeneratedPdfResult,
  generateAdmissionPdf,
  submitApplicationToWebhook,
} from './utils/pdfGenerator';
import {
  buildStudentShareUrl,
  createInitialFormData,
  generateSerialNo,
  loadAdminSettings,
  saveAdminSettings,
} from './utils/storage';
import { getResolvedTrade, validateAdmissionForm } from './utils/validation';

export default function App() {
  const [isAdminMode] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('admin') === '1';
    } catch {
      return false;
    }
  });
  const [linkCopied, setLinkCopied] = useState(false);
  const [settings, setSettings] = useState<AdminSettings>(() => loadAdminSettings());
  const [formData, setFormData] = useState<AdmissionFormData>(() => createInitialFormData());
  const [errors, setErrors] = useState<ValidationErrors>({});

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [submissionState, setSubmissionState] = useState<SubmissionState>({
    status: 'idle',
    message: '',
  });
  const [lastPdf, setLastPdf] = useState<GeneratedPdfResult | null>(null);

  const a4SheetRef = useRef<HTMLDivElement | null>(null);

  const handleUpdateSettings = (next: AdminSettings) => {
    setSettings(next);
    saveAdminSettings(next);
  };

  const handleClearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const scrollToFirstError = (validationErrors: ValidationErrors) => {
    const firstKey = Object.keys(validationErrors)[0];
    if (!firstKey) return;
    const el = document.getElementById(`field-${firstKey}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const runValidation = (): boolean => {
    const nextErrors = validateAdmissionForm(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setIsPreviewOpen(false);
      setTimeout(() => scrollToFirstError(nextErrors), 60);
      return false;
    }
    return true;
  };

  const handleDownloadPdf = async () => {
    if (!a4SheetRef.current) return;
    try {
      setSubmissionState({
        status: 'generating',
        message: 'ভর্তি ফরমের A4 পিডিএফ তৈরি হচ্ছে...',
      });
      const pdf = await generateAdmissionPdf(
        a4SheetRef.current,
        formData.serialNo,
        formData.studentName
      );
      setLastPdf(pdf);
      downloadPdfBlob(pdf.blob, pdf.fileName);
      setSubmissionState({ status: 'idle', message: '' });
    } catch (err) {
      setSubmissionState({
        status: 'error',
        message:
          err instanceof Error
            ? `পিডিএফ তৈরি করা যায়নি: ${err.message}`
            : 'পিডিএফ তৈরি করা যায়নি।',
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleFinalSubmit = async () => {
    if (!runValidation()) return;
    if (!a4SheetRef.current) return;

    setIsPreviewOpen(false);
    setSubmissionState({
      status: 'generating',
      message: 'উচ্চ-রেজুলেশনের A4 পিডিএফ তৈরি হচ্ছে...',
    });

    let pdf: GeneratedPdfResult;
    try {
      pdf = await generateAdmissionPdf(
        a4SheetRef.current,
        formData.serialNo,
        formData.studentName
      );
      setLastPdf(pdf);
    } catch (err) {
      setSubmissionState({
        status: 'error',
        message:
          err instanceof Error
            ? `পিডিএফ তৈরি করা সম্ভব হয়নি: ${err.message}`
            : 'পিডিএফ তৈরি করা সম্ভব হয়নি।',
      });
      return;
    }

    const resolvedTrade = getResolvedTrade(formData);

    if (!settings.webhookUrl.trim()) {
      downloadPdfBlob(pdf.blob, pdf.fileName);
      setSubmissionState({
        status: 'fallback',
        message: isAdminMode
          ? 'ইমেইল ওয়েবহুক (Google Apps Script URL) সেট করা না থাকায় আপনার পূরণকৃত ভর্তি ফরমের A4 পিডিএফ সরাসরি ডাউনলোড করা হয়েছে।'
          : 'আপনার পূরণকৃত ভর্তি ফরমের A4 পিডিএফ সফলভাবে তৈরি হয়ে ডাউনলোড হয়েছে।',
        serialNo: formData.serialNo,
        studentName: formData.studentName,
        trade: resolvedTrade,
        fileName: pdf.fileName,
      });
      return;
    }

    setSubmissionState({
      status: 'sending',
      message: 'প্রতিষ্ঠানের নির্ধারিত ইমেইলে আবেদন ও পিডিএফ পাঠানো হচ্ছে...',
    });

    const result = await submitApplicationToWebhook(settings, formData, pdf);
    if (result.ok) {
      setSubmissionState({
        status: 'success',
        message: result.message,
        serialNo: formData.serialNo,
        studentName: formData.studentName,
        trade: resolvedTrade,
        fileName: pdf.fileName,
      });
    } else {
      setSubmissionState({
        status: 'error',
        message: result.message,
        serialNo: formData.serialNo,
        studentName: formData.studentName,
        trade: resolvedTrade,
        fileName: pdf.fileName,
      });
    }
  };

  const handleResetNewForm = () => {
    const nextSerial = generateSerialNo(true);
    const fresh = createInitialFormData();
    fresh.serialNo = nextSerial;
    setFormData(fresh);
    setErrors({});
    setLastPdf(null);
    setSubmissionState({ status: 'idle', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isProcessing =
    submissionState.status === 'generating' || submissionState.status === 'sending';

  return (
    <div className="min-h-screen flex flex-col bg-[#eef1f5] text-[#0f172a] font-bn">
      {/* Ultra-Minimal Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#cbd5e1] no-print">
        <div className="max-w-[1160px] mx-auto px-3.5 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <span className="text-sm sm:text-base font-bold tracking-tight text-[#0f294a] whitespace-nowrap truncate min-w-0">
            <span className="sm:hidden">আল জাহিদ টিটিসি · ভর্তি ফরম</span>
            <span className="hidden sm:inline font-en font-extrabold">
              AL JAHID TECHNICAL TRAINING CENTER
            </span>
          </span>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#475569]">
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#0f294a] transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>প্রিভিউ</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 hover:text-[#0f294a] transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট</span>
            </button>
            {isAdminMode && (
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#0f294a] transition-colors whitespace-nowrap shrink-0"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>সেটিংস</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetNewForm}
              className="inline-flex items-center gap-1.5 hover:text-[#0f294a] transition-colors whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>নতুন ফরম</span>
            </button>
          </nav>

          {/* Zone 3: Minimal Primary Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isAdminMode && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(buildStudentShareUrl(settings));
                      setLinkCopied(true);
                      setTimeout(() => setLinkCopied(false), 2000);
                    } catch {
                      setIsSettingsOpen(true);
                    }
                  }}
                  title="ছাত্র-ছাত্রীদের জন্য ফরম লিংক কপি করুন"
                  className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2.5 py-1.5 text-xs font-semibold text-[#0f294a] hover:bg-[#e2e8f0] whitespace-nowrap shrink-0"
                >
                  {linkCopied ? <Check className="w-3.5 h-3.5 text-[#15803d]" /> : <Link2 className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{linkCopied ? 'কপি হয়েছে' : 'স্টুডেন্ট লিংক'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  aria-label="সেটিংস"
                  className="md:hidden inline-flex items-center justify-center rounded border border-[#cbd5e1] p-1.5 text-[#334155] hover:bg-[#f8fafc]"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="md:hidden inline-flex items-center gap-1.5 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2.5 py-1.5 text-xs font-semibold text-[#0f294a] hover:bg-[#e2e8f0] whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>প্রিভিউ</span>
            </button>
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={isProcessing}
              className="hidden sm:inline-flex items-center gap-1.5 rounded bg-[#0f294a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173b69] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>জমা দিন</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Interactive Admission Form */}
      <main className="flex-1 p-0 sm:py-8 sm:px-6 no-print">
        <InteractiveAdmissionForm
          data={formData}
          onChange={setFormData}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          errors={errors}
          onClearError={handleClearError}
          onPreview={() => setIsPreviewOpen(true)}
          onDownloadPdf={handleDownloadPdf}
          onFinalSubmit={handleFinalSubmit}
          isProcessing={isProcessing}
          isAdminMode={isAdminMode}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#cbd5e1] bg-white py-3.5 px-4 text-center text-[11px] sm:text-xs text-[#64748b] no-print">
        <span>আল জাহিদ টেকনিক্যাল ট্রেনিং সেন্টার</span>
        <span aria-hidden="true" className="mx-1.5">
          ·
        </span>
        <span className="tabular-nums">আশুগঞ্জ, ব্রাহ্মণবাড়িয়া</span>
      </footer>

      {/* Offscreen / Print-Only Exact A4 Sheet for PDF Capture & Native Print */}
      <div className="fixed -left-[99999px] top-0 print-only-sheet" aria-hidden="true">
        <A4AdmissionSheet data={formData} settings={settings} sheetRef={a4SheetRef} />
      </div>

      {/* Preview Modal */}
      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        data={formData}
        settings={settings}
        onDownloadPdf={handleDownloadPdf}
        onPrint={handlePrint}
        onFinalSubmit={handleFinalSubmit}
        isProcessing={isProcessing}
      />

      {/* Admin Settings Modal (Only rendered in ?admin=1 mode) */}
      {isAdminMode && (
        <AdminSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSave={handleUpdateSettings}
        />
      )}

      {/* Submission Progress / Result Modal */}
      <SubmissionStatusModal
        state={submissionState}
        onClose={() => setSubmissionState({ status: 'idle', message: '' })}
        onDownloadPdf={() => {
          if (lastPdf) {
            downloadPdfBlob(lastPdf.blob, lastPdf.fileName);
          } else {
            handleDownloadPdf();
          }
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onResetForm={handleResetNewForm}
        isAdminMode={isAdminMode}
        instituteLogoUrl={settings.instituteLogoUrl}
      />
    </div>
  );
}
