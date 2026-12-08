import { Download, Plus, Trash2, Upload } from 'lucide-react';
import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import { downloadBlob, formatBytes } from '../utils/format';

type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';

interface CompressedItem {
  id: string;
  file: File;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  compressedBlob: Blob | null;
  compressedUrl: string;
  compressedWidth: number;
  compressedHeight: number;
}

export function ImageCompressor() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<CompressedItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [maxDimension, setMaxDimension] = useState<number>(0); // 0 = original dimensions
  const [splitPos, setSplitPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const compressOne = (
    item: CompressedItem,
    q: number,
    fmt: OutputFormat,
    maxDim: number
  ): Promise<Partial<CompressedItem>> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let targetW = img.naturalWidth;
        let targetH = img.naturalHeight;

        if (maxDim > 0 && (targetW > maxDim || targetH > maxDim)) {
          if (targetW >= targetH) {
            targetH = Math.round((targetH / targetW) * maxDim);
            targetW = maxDim;
          } else {
            targetW = Math.round((targetW / targetH) * maxDim);
            targetH = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({});
          return;
        }
        if (fmt === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({});
              return;
            }
            const nextUrl = URL.createObjectURL(blob);
            resolve({
              compressedBlob: blob,
              compressedUrl: nextUrl,
              compressedWidth: targetW,
              compressedHeight: targetH,
            });
          },
          fmt,
          fmt === 'image/png' ? undefined : q / 100
        );
      };
      img.src = item.originalUrl;
    });
  };

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const newItems: CompressedItem[] = [];
    for (const file of imageFiles) {
      const originalUrl = URL.createObjectURL(file);
      const dims = await new Promise<{ w: number; h: number }>((res) => {
        const img = new Image();
        img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => res({ w: 0, h: 0 });
        img.src = originalUrl;
      });
      if (dims.w === 0) {
        URL.revokeObjectURL(originalUrl);
        continue;
      }
      const baseItem: CompressedItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        originalUrl,
        originalWidth: dims.w,
        originalHeight: dims.h,
        compressedBlob: null,
        compressedUrl: '',
        compressedWidth: dims.w,
        compressedHeight: dims.h,
      };
      const compressed = await compressOne(baseItem, quality, format, maxDimension);
      newItems.push({ ...baseItem, ...compressed });
    }

    setItems((prev) => {
      const merged = [...prev, ...newItems];
      if (!selectedId && merged[0]) setSelectedId(merged[0].id);
      return merged;
    });
  };

  // Re-compress when global compression settings change
  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;
    (async () => {
      const updated = await Promise.all(
        items.map(async (item) => {
          const patch = await compressOne(item, quality, format, maxDimension);
          if (item.compressedUrl && patch.compressedUrl && item.compressedUrl !== patch.compressedUrl) {
            URL.revokeObjectURL(item.compressedUrl);
          }
          return { ...item, ...patch };
        })
      );
      if (!cancelled) setItems(updated);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, format, maxDimension]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.originalUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      const next = prev.filter((i) => i.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const downloadItem = (item: CompressedItem) => {
    if (!item.compressedBlob) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    const base = item.file.name.replace(/\.[^.]+$/, '');
    downloadBlob(item.compressedBlob, `${base}-compressed.${ext}`);
  };

  const activeItem = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  const totalOriginal = items.reduce((acc, i) => acc + i.file.size, 0);
  const totalCompressed = items.reduce(
    (acc, i) => acc + (i.compressedBlob?.size ?? i.file.size),
    0
  );
  const totalSavedPct =
    totalOriginal > 0
      ? Math.round(((totalOriginal - totalCompressed) / totalOriginal) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Settings Bar */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
        <div>
          <span className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-2">
            Target Codec
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'image/webp', label: 'WebP' },
                { id: 'image/jpeg', label: 'JPEG' },
                { id: 'image/png', label: 'PNG' },
              ] as { id: OutputFormat; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`py-2 text-xs font-medium rounded-md border cursor-pointer ${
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

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-2">
            <span>Compression Quality</span>
            <span className="font-mono tabular-nums text-neutral-950 dark:text-white">
              {format === 'image/png' ? 'Lossless PNG' : `${quality}%`}
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={98}
            disabled={format === 'image/png'}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full cursor-pointer disabled:opacity-40"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-2">
            Max Dimension Cap
          </label>
          <select
            value={maxDimension}
            onChange={(e) => setMaxDimension(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
          >
            <option value={0}>Keep Original Dimensions</option>
            <option value={2560}>Max 2560px (2K)</option>
            <option value={1920}>Max 1920px (Full HD)</option>
            <option value={1280}>Max 1280px (Web HD)</option>
            <option value={800}>Max 800px (Thumbnail)</option>
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-neutral-950 dark:border-white bg-neutral-100 dark:bg-neutral-900'
              : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111111] hover:border-neutral-500'
          }`}
        >
          <Upload className="w-8 h-8 mx-auto mb-3 text-neutral-500" aria-hidden="true" />
          <p className="text-sm font-semibold text-neutral-950 dark:text-white">
            Drop one or multiple images to compress
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Batch process JPEG, PNG, and WebP entirely inside your browser
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Batch Queue */}
          <div className="lg:col-span-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E0E0E]">
              <div className="text-xs text-neutral-600 dark:text-neutral-400">
                <span className="font-semibold text-neutral-950 dark:text-white">
                  {items.length} {items.length === 1 ? 'File' : 'Files'}
                </span>
                {' · '}
                <span className="font-mono tabular-nums">
                  {totalSavedPct >= 0 ? `−${totalSavedPct}%` : `+${Math.abs(totalSavedPct)}%`} total
                </span>
              </div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-[420px] overflow-y-auto">
              {items.map((item) => {
                const saved =
                  item.compressedBlob && item.file.size > 0
                    ? Math.round(((item.file.size - item.compressedBlob.size) / item.file.size) * 100)
                    : 0;
                const isActive = activeItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-neutral-100 dark:bg-neutral-900'
                        : 'hover:bg-neutral-50 dark:hover:bg-neutral-900/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-neutral-950 dark:text-white truncate">
                        {item.file.name}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-neutral-500 mt-0.5">
                        {formatBytes(item.file.size)} →{' '}
                        {item.compressedBlob ? formatBytes(item.compressedBlob.size) : '...'} (
                        {saved >= 0 ? `−${saved}%` : `+${Math.abs(saved)}%`})
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadItem(item);
                        }}
                        aria-label={`Download ${item.file.name}`}
                        className="p-2 rounded-md border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(item.id);
                        }}
                        aria-label={`Remove ${item.file.name}`}
                        className="p-2 rounded-md text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Split Comparison */}
          <div className="lg:col-span-7 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
            {activeItem && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                  <span>
                    Left: Original ({formatBytes(activeItem.file.size)}) · Right: Compressed (
                    {activeItem.compressedBlob ? formatBytes(activeItem.compressedBlob.size) : '—'})
                  </span>
                  <span className="font-mono tabular-nums">
                    {activeItem.compressedWidth}×{activeItem.compressedHeight}px
                  </span>
                </div>

                <div className="relative w-full h-[320px] sm:h-[380px] rounded-lg overflow-hidden bg-neutral-100 dark:bg-[#0B0B0B] select-none">
                  {/* Compressed Layer */}
                  {activeItem.compressedUrl && (
                    <img
                      src={activeItem.compressedUrl}
                      alt="Compressed version"
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  )}
                  {/* Original Clipped Layer */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  >
                    <img
                      src={activeItem.originalUrl}
                      alt="Original version"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  {/* Divider Line */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 w-0.5 bg-neutral-950 dark:bg-white pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-neutral-500 shrink-0">Compare Split</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPos}
                    onChange={(e) => setSplitPos(Number(e.target.value))}
                    aria-label="Before and after comparison split slider"
                    className="w-full cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => downloadItem(activeItem)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
