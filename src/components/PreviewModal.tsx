import React, { useEffect, useRef, useState } from 'react';
import { Download, Edit3, Printer, Send, X } from 'lucide-react';
import { AdminSettings, AdmissionFormData } from '../types/admission';
import { A4AdmissionSheet } from './A4AdmissionSheet';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: AdmissionFormData;
  settings: AdminSettings;
  onDownloadPdf: () => void;
  onPrint: () => void;
  onFinalSubmit: () => void;
  isProcessing: boolean;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  isOpen,
  onClose,
  data,
  settings,
  onDownloadPdf,
  onPrint,
  onFinalSubmit,
  isProcessing,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container) return;
    const updateScale = () => {
      const horizontalPad = window.innerWidth < 640 ? 16 : 48;
      const availableWidth = container.clientWidth - horizontalPad;
      const nextScale = Math.min(1, Math.max(0.3, availableWidth / 794));
      setScale(nextScale);
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0f172a]/75 backdrop-blur-[2px] no-print font-bn"
      role="dialog"
      aria-modal="true"
      aria-label="ভর্তি ফরম প্রিভিউ"
    >
      {/* Top Preview Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-[#ffffff] border-b border-[#cbd5e1] px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0f294a]">চূড়ান্ত ফরম প্রিভিউ</h2>
            <p className="text-[11px] sm:text-xs text-[#64748b]">
              জমা দেওয়ার আগে সকল তথ্য, ছবি এবং স্বাক্ষর যাচাই করুন।
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="sm:hidden rounded p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-1.5 rounded border border-[#cbd5e1] bg-white px-3 min-h-[38px] py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc] transition-colors whitespace-nowrap shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>সংশোধন করুন</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={isProcessing}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 rounded border border-[#cbd5e1] bg-white px-3 min-h-[38px] py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#f8fafc] transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>প্রিন্ট</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-1.5 rounded border border-[#0f294a] bg-white px-3 min-h-[38px] py-1.5 text-xs font-semibold text-[#0f294a] hover:bg-[#f1f5f9] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>পিডিএফ ডাউনলোড</span>
          </button>

          <button
            type="button"
            onClick={onFinalSubmit}
            disabled={isProcessing}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded bg-[#0f294a] px-3 sm:px-4 min-h-[40px] sm:min-h-[38px] py-1.5 text-xs font-semibold text-white hover:bg-[#173b69] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isProcessing ? 'প্রসেস হচ্ছে...' : 'চূড়ান্ত জমা দিন'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="hidden sm:inline-flex ml-1 rounded p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable A4 Preview Canvas */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-2 sm:p-6 flex justify-center items-start"
      >
        <div
          style={{
            width: `${794 * scale}px`,
            height: `${1122 * scale}px`,
          }}
          className="relative shrink-0 shadow-2xl"
        >
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <A4AdmissionSheet data={data} settings={settings} />
          </div>
        </div>
      </div>
    </div>
  );
};
