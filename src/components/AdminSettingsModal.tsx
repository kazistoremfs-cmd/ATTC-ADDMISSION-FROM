import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Link2,
  Mail,
  Phone,
  RotateCcw,
  Settings,
  Upload,
  X,
} from 'lucide-react';
import { AdminSettings } from '../types/admission';
import {
  buildStudentShareUrl,
  DEFAULT_ADMIN_SETTINGS,
  validateAndReadImage,
} from '../utils/storage';

interface AdminSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AdminSettings;
  onSave: (next: AdminSettings) => void;
}

const APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var secretEmail = PropertiesService.getScriptProperties().getProperty('RECEIVER_EMAIL');
    var receiverEmail = secretEmail || payload.receiverEmail || Session.getActiveUser().getEmail();
    var formData = payload.formData || {};
    var pdfBlob = Utilities.newBlob(
      Utilities.base64Decode(payload.pdfBase64),
      'application/pdf',
      payload.fileName || 'Admission_Form.pdf'
    );

    var subject = 'নতুন ভর্তি আবেদন: ' + (formData.studentName || '') + ' (' + (formData.serialNo || '') + ')';
    var body = [
      'AL JAHID TECHNICAL TRAINING CENTER — অনলাইন ভর্তি আবেদন',
      '------------------------------------------------------------',
      'ফরম নং: ' + (formData.serialNo || ''),
      'তারিখ: ' + (formData.submissionDate || ''),
      'ছাত্র-ছাত্রীর নাম: ' + (formData.studentName || ''),
      'পিতার নাম: ' + (formData.fatherName || ''),
      'মাতার নাম: ' + (formData.motherName || ''),
      'মোবাইল: ' + ((formData.permanentAddress && formData.permanentAddress.phone) || ''),
      'ট্রেড: ' + (formData.trade || ''),
      'পাসপোর্ট / এনআইডি: ' + (formData.passportOrNid || ''),
      '',
      'সম্পূর্ণ পূরণকৃত ভর্তি ফরমের পিডিএফ কপি সংযুক্ত করা হলো।'
    ].join('\\n');

    MailApp.sendEmail({
      to: receiverEmail,
      subject: subject,
      body: body,
      attachments: [pdfBlob]
    });

    if (payload.logToSheet) {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      if (ss) {
        var sheet = ss.getSheets()[0];
        if (sheet.getLastRow() === 0) {
          sheet.appendRow([
            'Timestamp', 'Serial No', 'Date', 'Student Name',
            'Father Name', 'Mother Name', 'DOB', 'Phone', 'District',
            'Passport/NID', 'Education', 'Trade', 'Religion', 'Nationality', 'Roll No'
          ]);
        }
        sheet.appendRow([
          new Date(),
          formData.serialNo || '',
          formData.submissionDate || '',
          formData.studentName || '',
          formData.fatherName || '',
          formData.motherName || '',
          formData.dateOfBirth || '',
          (formData.permanentAddress && formData.permanentAddress.phone) || '',
          (formData.permanentAddress && formData.permanentAddress.district) || '',
          formData.passportOrNid || '',
          formData.educationalQualification || '',
          formData.trade || '',
          formData.religion || '',
          formData.nationality || '',
          formData.admissionRollNo || ''
        ]);
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: 'আবেদন ও পিডিএফ সফলভাবে ইমেইলে পাঠানো হয়েছে।' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

export const AdminSettingsModal: React.FC<AdminSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [draft, setDraft] = useState<AdminSettings>(settings);
  const [logoError, setLogoError] = useState('');
  const [showScriptGuide, setShowScriptGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setLogoError('');
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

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
    setDraft((prev) => ({ ...prev, [key]: res.dataUrl }));
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/70 p-3 sm:p-4 no-print font-bn"
      role="dialog"
      aria-modal="true"
      aria-label="প্রতিষ্ঠান ও ইমেইল সেটিংস"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-white border border-[#cbd5e1] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e2e8f0] px-4 sm:px-5 py-3.5 sm:py-4">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#0f294a]" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0f294a]">
                প্রতিষ্ঠান ও ইমেইল সেটিংস
              </h2>
              <p className="text-[11px] sm:text-xs text-[#64748b]">
                মোবাইল নম্বর, ইমেইল ওয়েবহুক এবং লোগো এই ব্রাউজারে সংরক্ষিত থাকবে।
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="rounded p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 sm:p-5 space-y-5">
          {/* Student-Only Shareable Link */}
          <div className="rounded border border-[#cbd5e1] bg-[#f8fafc] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0f294a]">
                <Link2 className="w-4 h-4" />
                <span>ছাত্র-ছাত্রীদের জন্য ফরম লিংক (Student-Only Link)</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(buildStudentShareUrl(draft));
                    setLinkCopied(true);
                    setTimeout(() => setLinkCopied(false), 2000);
                  } catch {
                    // Fallback ignored
                  }
                }}
                className="inline-flex items-center gap-1 rounded bg-[#0f294a] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#173b69] whitespace-nowrap shrink-0"
              >
                {linkCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{linkCopied ? 'কপি হয়েছে' : 'লিংক কপি করুন'}</span>
              </button>
            </div>
            <input
              type="text"
              readOnly
              value={buildStudentShareUrl(draft)}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#334155] font-en select-all focus:outline-none"
            />
            <p className="text-[11px] text-[#64748b]">
              এই লিংকে ছাত্র-ছাত্রীরা শুধুমাত্র ফরম পূরণ করতে পারবে; কোনো সেটিংস, লোগো, ফোন বা ফরম নং পরিবর্তন করতে পারবে না।
            </p>
          </div>

          {/* Center Phone */}
          <div>
            <label className="block text-xs font-semibold text-[#0f294a] mb-1">
              সেন্টারের মোবাইল নম্বর
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={draft.centerPhone}
                onChange={(e) => setDraft({ ...draft, centerPhone: e.target.value })}
                placeholder="০১৭১১১৮৪০৯৫"
                className="w-full rounded border border-[#cbd5e1] pl-9 pr-3 py-2 text-sm text-[#0f172a] tabular-nums focus:border-[#0f294a] focus:outline-none"
              />
            </div>
          </div>

          {/* Email & Webhook */}
          <div className="border-t border-[#e2e8f0] pt-4 space-y-4">
            <h3 className="text-xs font-bold text-[#475569]">
              পিডিএফ ইমেইল পাঠানোর ওয়েবহুক (Google Apps Script)
            </h3>

            <div>
              <label className="block text-xs font-semibold text-[#0f294a] mb-1">
                আবেদন ফরম পাঠানোর ইমেইল ঠিকানা (ঐচ্ছিক — গোপন রাখতে ফাঁকা রাখুন)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={draft.receiverEmail}
                  onChange={(e) => setDraft({ ...draft, receiverEmail: e.target.value })}
                  placeholder="সার্ভার থেকে গোপনে সেট করা থাকলে ফাঁকা রাখুন"
                  className="w-full rounded border border-[#cbd5e1] pl-9 pr-3 py-2 text-sm text-[#0f172a] focus:border-[#0f294a] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] text-[#64748b]">
                নিরাপত্তার জন্য এই ঘরটি ফাঁকা রেখে Google Apps Script-এর Script Properties-এ ইমেইল দিলে হ্যাকার বা কেউই ওয়েবসাইটের কোড/লিংক থেকে আপনার ইমেইল দেখতে পারবে না।
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0f294a] mb-1">
                Google Apps Script ওয়েব অ্যাপ URL
              </label>
              <input
                type="url"
                value={draft.webhookUrl}
                onChange={(e) => setDraft({ ...draft, webhookUrl: e.target.value })}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full rounded border border-[#cbd5e1] px-3 py-2 text-sm text-[#0f172a] focus:border-[#0f294a] focus:outline-none font-en"
              />
              <p className="mt-1 text-[11px] text-[#64748b]">
                চূড়ান্ত জমা দেওয়ার সময় এই URL-এ পিডিএফ ফাইল ও তথ্য পাঠানো হবে। ফাঁকা রাখলে পিডিএফ সরাসরি মোবাইলে/কম্পিউটারে ডাউনলোড হবে।
              </p>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draft.logToSheet}
                onChange={(e) => setDraft({ ...draft, logToSheet: e.target.checked })}
                className="h-4 w-4 rounded border-[#cbd5e1] text-[#0f294a]"
              />
              <span className="text-xs font-medium text-[#1e293b]">
                গুগল শিটে (Google Sheet) আবেদনকারীর তথ্য সংরক্ষণ করুন
              </span>
            </label>
          </div>

          {/* Custom Logos */}
          <div className="border-t border-[#e2e8f0] pt-4 space-y-3">
            <h3 className="text-xs font-bold text-[#475569]">হেডার লোগো পরিবর্তন (ঐচ্ছিক)</h3>
            {logoError && <p className="text-xs font-medium text-[#dc2626]">{logoError}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded border border-[#e2e8f0] bg-[#f8fafc] p-3">
                <div className="text-xs font-semibold text-[#0f294a] mb-2">
                  সেন্টারের লোগো (বাম পাশ)
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#f1f5f9]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>লোগো আপলোড</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleLogoUpload(e, 'instituteLogoUrl')}
                      className="hidden"
                    />
                  </label>
                  {draft.instituteLogoUrl && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, instituteLogoUrl: '' })}
                      className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#64748b] hover:text-[#dc2626]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>ডিফল্ট</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded border border-[#e2e8f0] bg-[#f8fafc] p-3">
                <div className="text-xs font-semibold text-[#0f294a] mb-2">
                  বিটিইবি লোগো (ডান পাশ)
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#f1f5f9]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>লোগো আপলোড</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleLogoUpload(e, 'btebLogoUrl')}
                      className="hidden"
                    />
                  </label>
                  {draft.btebLogoUrl && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, btebLogoUrl: '' })}
                      className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-1.5 text-xs text-[#64748b] hover:text-[#dc2626]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>ডিফল্ট</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Google Apps Script Setup Guide */}
          <div className="border-t border-[#e2e8f0] pt-3">
            <button
              type="button"
              onClick={() => setShowScriptGuide((v) => !v)}
              className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#0f294a] hover:underline"
            >
              <span>Google Apps Script ইমেইল ও শিট ওয়েবহুক সেটআপ নির্দেশিকা</span>
              {showScriptGuide ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showScriptGuide && (
              <div className="mt-2.5 rounded border border-[#cbd5e1] bg-[#f8fafc] p-3 space-y-2">
                <ol className="list-decimal pl-4 text-[11.5px] text-[#334155] space-y-1">
                  <li>একটি গুগল শিট খুলে Extensions &rarr; Apps Script-এ যান এবং নিচের কোডটি পেস্ট করুন।</li>
                  <li>ইমেইল গোপন রাখতে Apps Script-এর Project Settings &rarr; Script Properties-এ Property: <code>RECEIVER_EMAIL</code> এবং Value হিসেবে আপনার Gmail ঠিকানা যোগ করুন।</li>
                  <li>Deploy &rarr; New deployment &rarr; Web app নির্বাচন করে Execute as: Me এবং Who has access: Anyone দিয়ে Deploy করুন ও প্রাপ্ত URL-টি উপরে বসান।</li>
                </ol>
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-[#0f294a] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#173b69]"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'কপি হয়েছে' : 'কোড কপি'}</span>
                  </button>
                  <pre className="max-h-48 overflow-auto rounded bg-[#0f172a] p-3 text-[11px] text-[#e2e8f0] font-mono">
                    {APPS_SCRIPT_TEMPLATE}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-4">
            <button
              type="button"
              onClick={() => setDraft({ ...DEFAULT_ADMIN_SETTINGS })}
              className="text-xs font-medium text-[#64748b] hover:text-[#dc2626]"
            >
              ডিফল্ট রিসেট
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc]"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="rounded bg-[#0f294a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173b69]"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
