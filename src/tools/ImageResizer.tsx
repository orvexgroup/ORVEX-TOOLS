import {
  Download,
  FlipHorizontal,
  FlipVertical,
  Lock,
  RotateCw,
  Unlock,
  Upload,
} from 'lucide-react';
import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import { downloadBlob, formatBytes } from '../utils/format';

type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

const PRESETS = [
  { label: 'HD 1280×720', w: 1280, h: 720 },
  { label: 'FHD 1920×1080', w: 1920, h: 1080 },
  { label: 'Square 1080×1080', w: 1080, h: 1080 },
  { label: 'OG Card 1200×630', w: 1200, h: 630 },
  { label: 'Avatar 512×512', w: 512, h: 512 },
];

export function ImageResizer() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [naturalW, setNaturalW] = useState(0);
  const [naturalH, setNaturalH] = useState(0);

  const [targetW, setTargetW] = useState(0);
  const [targetH, setTargetH] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  const [format, setFormat] = useState<ExportFormat>('image/png');
  const [quality, setQuality] = useState(92);

  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPEG, WebP, GIF, BMP, or SVG).');
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      setSourceFile(file);
      setSourceUrl(url);
      setNaturalW(img.naturalWidth);
      setNaturalH(img.naturalHeight);
      setTargetW(img.naturalWidth);
      setTargetH(img.naturalHeight);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('Could not decode this image in the browser.');
    };
    img.src = url;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  // Render resized canvas whenever parameters update
  useEffect(() => {
    if (!sourceUrl || targetW <= 0 || targetH <= 0) return;

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const w = Math.max(1, Math.min(8000, Math.round(targetW)));
      const h = Math.max(1, Math.min(8000, Math.round(targetH)));
      const isSwapped = rotation === 90 || rotation === 270;

      const canvas = document.createElement('canvas');
      canvas.width = isSwapped ? h : w;
      canvas.height = isSwapped ? w : h;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();

      canvas.toBlob(
        (blob) => {
          if (cancelled || !blob) return;
          setOutputBlob(blob);
          const nextPreview = URL.createObjectURL(blob);
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextPreview;
          });
        },
        format,
        format === 'image/png' ? undefined : quality / 100
      );
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [sourceUrl, targetW, targetH, rotation, flipH, flipV, format, quality]);

  const handleWidthChange = (val: number) => {
    const nextW = Math.max(1, val || 1);
    setTargetW(nextW);
    if (lockAspect && naturalW > 0) {
      setTargetH(Math.max(1, Math.round((nextW / naturalW) * naturalH)));
    }
  };

  const handleHeightChange = (val: number) => {
    const nextH = Math.max(1, val || 1);
    setTargetH(nextH);
    if (lockAspect && naturalH > 0) {
      setTargetW(Math.max(1, Math.round((nextH / naturalH) * naturalW)));
    }
  };

  const handleScalePercent = (pct: number) => {
    if (!naturalW || !naturalH) return;
    setTargetW(Math.max(1, Math.round((naturalW * pct) / 100)));
    setTargetH(Math.max(1, Math.round((naturalH * pct) / 100)));
  };

  const handleDownload = () => {
    if (!outputBlob || !sourceFile) return;
    const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';
    const baseName = sourceFile.name.replace(/\.[^.]+$/, '');
    downloadBlob(outputBlob, `${baseName}-${targetW}x${targetH}.${ext}`);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {!sourceFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-neutral-950 dark:border-white bg-neutral-100 dark:bg-neutral-900'
              : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111111] hover:border-neutral-500'
          }`}
        >
          <Upload className="w-8 h-8 mx-auto mb-3 text-neutral-500" aria-hidden="true" />
          <p className="text-sm font-semibold text-neutral-950 dark:text-white">
            Drop an image here or click to select
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Supports PNG, JPEG, WebP, GIF, and SVG · Processed locally via HTML5 Canvas
          </p>
          {error && <p className="text-xs text-red-600 dark:text-red-400 mt-3">{error}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-neutral-500">Source File</div>
                  <div className="text-sm font-semibold text-neutral-950 dark:text-white truncate max-w-[200px]">
                    {sourceFile.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Replace Image
                </button>
              </div>

              {/* Dimensions */}
              <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                    Target Dimensions (px)
                  </span>
                  <button
                    type="button"
                    onClick={() => setLockAspect((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
                  >
                    {lockAspect ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Aspect Locked</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Unlocked</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">Width</label>
                    <input
                      type="number"
                      min={1}
                      max={8000}
                      value={targetW}
                      onChange={(e) => handleWidthChange(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">Height</label>
                    <input
                      type="number"
                      min={1}
                      max={8000}
                      value={targetH}
                      onChange={(e) => handleHeightChange(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[25, 50, 75, 100, 150].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleScalePercent(pct)}
                      className="px-2.5 py-1 text-xs font-mono rounded-md border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Presets */}
              <div className="space-y-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <span className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Quick Presets
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setLockAspect(false);
                        setTargetW(p.w);
                        setTargetH(p.h);
                      }}
                      className="px-2.5 py-1.5 text-xs rounded-md border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Orientation */}
              <div className="space-y-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <span className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Orientation
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Rotate 90° ({rotation}°)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipH((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      flipH
                        ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950'
                        : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                  >
                    <FlipHorizontal className="w-3.5 h-3.5" />
                    <span>Flip H</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipV((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      flipV
                        ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950'
                        : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                  >
                    <FlipVertical className="w-3.5 h-3.5" />
                    <span>Flip V</span>
                  </button>
                </div>
              </div>

              {/* Output Format */}
              <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                    Output Format
                  </span>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'image/png', label: 'PNG' },
                        { id: 'image/jpeg', label: 'JPEG' },
                        { id: 'image/webp', label: 'WebP' },
                      ] as { id: ExportFormat; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFormat(f.id)}
                        className={`px-3 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                          format === f.id
                            ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950'
                            : 'border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {format !== 'image/png' && (
                  <div>
                    <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
                      <span>Export Quality</span>
                      <span className="font-mono tabular-nums">{quality}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!outputBlob}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resized Image</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="lg:col-span-7 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <span>
                Original:{' '}
                <strong className="font-mono text-neutral-900 dark:text-neutral-100">
                  {naturalW}×{naturalH}px
                </strong>{' '}
                ({formatBytes(sourceFile.size)})
              </span>
              <span>
                Output:{' '}
                <strong className="font-mono text-neutral-950 dark:text-white">
                  {rotation === 90 || rotation === 270
                    ? `${targetH}×${targetW}px`
                    : `${targetW}×${targetH}px`}
                </strong>{' '}
                ({outputBlob ? formatBytes(outputBlob.size) : '—'})
              </span>
            </div>

            <div className="flex-1 min-h-[320px] flex items-center justify-center rounded-lg bg-neutral-100 dark:bg-[#0B0B0B] p-4 overflow-hidden">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Resized image preview"
                  className="max-w-full max-h-[440px] object-contain rounded shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
