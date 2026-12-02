import React from 'react';
import { AlertCircle, CheckCircle2, Download, FilePlus2, Loader2, Settings, X } from 'lucide-react';
import { AlJahidLogo } from './InstituteLogos';

export interface SubmissionState {
  status: 'idle' | 'generating' | 'sending' | 'success' | 'fallback' | 'error';
  message: string;
  serialNo?: string;
  studentName?: string;
  trade?: string;
  fileName?: string;
}

interface SubmissionStatusModalProps {
  state: SubmissionState;
  onClose: () => void;
  onDownloadPdf: () => void;
  onOpenSettings: () => void;
  onResetForm: () => void;
  isAdminMode?: boolean;
  instituteLogoUrl?: string;
}

export const SubmissionStatusModal: React.FC<SubmissionStatusModalProps> = ({
  state,
  onClose,
  onDownloadPdf,
  onOpenSettings,
  onResetForm,
  isAdminMode = false,
  instituteLogoUrl,
}) => {
  if (state.status === 'idle') return null;

  const isBusy = state.status === 'generating' || state.status === 'sending';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/70 p-4 no-print font-bn"
      role="dialog"
      aria-modal="true"
      aria-label="আবেদন জমার অবস্থা"
    >
      <div className="w-full max-w-md rounded-lg bg-white border border-[#cbd5e1] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#e2e8f0] px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlJahidLogo customUrl={instituteLogoUrl} className="w-8 h-8 shrink-0" />
            <h3 className="text-sm font-bold text-[#0f294a] truncate">
              {isBusy
                ? 'ভর্তি ফরম প্রসেস হচ্ছে'
                : state.status === 'success'
                ? 'আবেদন সফলভাবে জমা হয়েছে'
                : state.status === 'fallback'
                ? 'পিডিএফ ডাউনলোড সম্পন্ন হয়েছে'
                : 'আবেদন পাঠাতে সমস্যা হয়েছে'}
            </h3>
          </div>
          {!isBusy && (
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="rounded p-1 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-5 space-y-4">
          {isBusy && (
            <div className="flex flex-col items-center py-6 text-center space-y-3">
              <Loader2 className="w-9 h-9 text-[#0f294a] animate-spin" />
              <p className="text-sm font-semibold text-[#0f294a]">{state.message}</p>
              <p className="text-xs text-[#64748b]">
                অনুগ্রহ করে অপেক্ষা করুন, A4 সাইজের পিডিএফ তৈরি হচ্ছে...
              </p>
            </div>
          )}

          {state.status === 'success' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#15803d] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#0f294a]">ভর্তি আবেদন ইমেইলে পাঠানো হয়েছে</p>
                  <p className="mt-1 text-xs text-[#475569]">{state.message}</p>
                </div>
              </div>

              <div className="rounded border border-[#e2e8f0] bg-[#f8fafc] p-3 text-xs space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">ক্রমিক / ফরম নং</span>
                  <span className="font-bold text-[#0f294a]">{state.serialNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">ছাত্র-ছাত্রীর নাম</span>
                  <span className="font-semibold text-[#0f172a]">{state.studentName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#64748b] shrink-0">ট্রেড</span>
                  <span className="font-semibold text-[#0f172a] text-right">{state.trade}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded border border-[#0f294a] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f294a] hover:bg-[#f1f5f9]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>পিডিএফ কপি ডাউনলোড</span>
                </button>
                <button
                  type="button"
                  onClick={onResetForm}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0f294a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173b69]"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>নতুন আবেদন</span>
                </button>
              </div>
            </div>
          )}

          {state.status === 'fallback' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Download className="w-6 h-6 text-[#0f294a] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#0f172a]">
                    A4 পিডিএফ তৈরি ও ডাউনলোড হয়েছে
                  </p>
                  <p className="mt-1 text-xs text-[#475569] leading-relaxed">{state.message}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {isAdminMode && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSettings();
                    }}
                    className="inline-flex items-center gap-1.5 rounded border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc]"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>ইমেইল ওয়েবহুক সেটআপ</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0f294a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173b69]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>আবার ডাউনলোড</span>
                </button>
              </div>
            </div>
          )}

          {state.status === 'error' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-[#dc2626] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#0f172a]">ইমেইল পাঠানো যায়নি</p>
                  <p className="mt-1 text-xs text-[#475569] leading-relaxed">{state.message}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {isAdminMode && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSettings();
                    }}
                    className="inline-flex items-center gap-1.5 rounded border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc]"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>সেটিংস দেখুন</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0f294a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173b69]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>পিডিএফ ডাউনলোড করুন</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
