import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Upload } from 'lucide-react';
import { validateAndReadImage } from '../utils/storage';

interface SignaturePadProps {
  value: string;
  onChange: (dataUrl: string) => void;
  error?: string;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ value, onChange, error }) => {
  const [mode, setMode] = useState<'draw' | 'upload'>('draw');
  const [uploadError, setUploadError] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const hasStrokeRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (mode !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(rect.width * dpr, 300);
      canvas.height = Math.max(rect.height * dpr, 120);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f294a';
      ctx.lineWidth = 2.1;

      if (value) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, rect.width, rect.height);
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
          hasStrokeRef.current = true;
        };
        img.src = value;
      } else {
        hasStrokeRef.current = false;
      }
    };

    initCanvas();
    const observer = new ResizeObserver(() => {
      if (!isDrawingRef.current) {
        initCanvas();
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [mode, value]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    hasStrokeRef.current = true;
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (hasStrokeRef.current) {
      onChange(canvas.toDataURL('image/png'));
    }
  };

  const handleClear = () => {
    setUploadError('');
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    hasStrokeRef.current = false;
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await validateAndReadImage(file, 1);
    if (!res.ok) {
      setUploadError(res.error);
      return;
    }
    setUploadError('');
    onChange(res.dataUrl);
  };

  return (
    <div className="space-y-2 font-bn">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded border border-[#cbd5e1] bg-[#f8fafc] p-0.5">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`inline-flex items-center gap-1.5 rounded px-3 min-h-[38px] sm:min-h-0 py-1.5 sm:py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'draw'
                ? 'bg-[#0f294a] text-white'
                : 'text-[#475569] hover:text-[#0f172a]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>স্বাক্ষর আঁকুন</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1.5 rounded px-3 min-h-[38px] sm:min-h-0 py-1.5 sm:py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'upload'
                ? 'bg-[#0f294a] text-white'
                : 'text-[#475569] hover:text-[#0f172a]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>ছবি আপলোড</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-3 min-h-[38px] sm:min-h-0 py-1.5 sm:py-1 text-xs font-semibold text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a] transition-colors whitespace-nowrap shrink-0"
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>মুছুন</span>
        </button>
      </div>

      {mode === 'draw' ? (
        <div
          className={`relative rounded-md border bg-white overflow-hidden ${
            error ? 'border-[#dc2626]' : 'border-[#94a3b8]'
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-[152px] sm:h-[112px] cursor-crosshair block touch-none"
          />
          {!value && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-3 text-center text-xs text-[#94a3b8]">
              এখানে আঙুল দিয়ে স্বাক্ষর করুন
            </div>
          )}
        </div>
      ) : (
        <div
          className={`rounded border border-dashed bg-white p-3 text-center ${
            error || uploadError ? 'border-[#dc2626]' : 'border-[#94a3b8]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
            id="signature-file-upload"
          />
          {value ? (
            <div className="flex flex-col items-center gap-2">
              <img
                src={value}
                alt="ছাত্র-ছাত্রীর স্বাক্ষর"
                className="max-h-20 object-contain"
              />
              <label
                htmlFor="signature-file-upload"
                className="cursor-pointer text-xs font-medium text-[#0f294a] underline"
              >
                স্বাক্ষর পরিবর্তন করুন
              </label>
            </div>
          ) : (
            <label
              htmlFor="signature-file-upload"
              className="flex flex-col items-center justify-center gap-1.5 py-3 cursor-pointer text-xs text-[#475569] hover:text-[#0f294a]"
            >
              <Upload className="w-5 h-5 text-[#64748b]" />
              <span className="font-medium">স্বাক্ষরের ছবি আপলোড করুন (সর্বোচ্চ ১ মেগাবাইট)</span>
            </label>
          )}
        </div>
      )}

      {(uploadError || error) && (
        <p className="text-xs font-medium text-[#dc2626]">{uploadError || error}</p>
      )}
    </div>
  );
};
