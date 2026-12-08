import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { copyToClipboard, downloadBlob } from '../utils/format';

const SAMPLE_TEXT = `ORVEX Group builds precision, browser-native utilities designed for speed, privacy, and architectural clarity.

When software runs directly in your browser without round-trips to external servers, creative and engineering workflows become instantaneous. Whether analyzing technical documentation, validating character budgets for search metadata, or preparing clean copy for production deployment, deterministic metrics matter.`;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'will', 'have', 'has', 'had', 'not', 'but', 'you', 'your', 'our', 'their',
  'into', 'about', 'than', 'then', 'when', 'where', 'which', 'who', 'what',
  'how', 'can', 'could', 'would', 'should', 'all', 'any', 'each', 'more',
  'most', 'other', 'some', 'such', 'only', 'own', 'same', 'also', 'been',
]);

export function WordCounter() {
  const [text, setText] = useState('');
  const [wpm, setWpm] = useState(225);
  const [excludeStopWords, setExcludeStopWords] = useState(true);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordsArray.length;
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?=\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;

    const readingMinutes = wordCount / wpm;
    const readingSeconds = Math.ceil(readingMinutes * 60);
    const speakingSeconds = Math.ceil((wordCount / 135) * 60);

    const avgWordLength =
      wordCount > 0
        ? (
            wordsArray.reduce(
              (acc, w) => acc + w.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, '').length,
              0
            ) / wordCount
          ).toFixed(1)
        : '0.0';

    const longestWord = wordsArray.reduce((longest, current) => {
      const cleaned = current.replace(/[^a-zA-Z0-9\u00C0-\u024F'-]/g, '');
      return cleaned.length > longest.length ? cleaned : longest;
    }, '');

    const freqMap = new Map<string, number>();
    for (const rawWord of wordsArray) {
      const normalized = rawWord.toLowerCase().replace(/[^a-z0-9'-]/g, '');
      if (!normalized || normalized.length < 2) continue;
      if (excludeStopWords && STOP_WORDS.has(normalized)) continue;
      freqMap.set(normalized, (freqMap.get(normalized) || 0) + 1);
    }

    const topKeywords = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([word, count]) => ({
        word,
        count,
        density: wordCount > 0 ? ((count / wordCount) * 100).toFixed(1) : '0.0',
      }));

    return {
      wordCount,
      charCount,
      charNoSpaces,
      sentences,
      paragraphs,
      lines,
      readingSeconds,
      speakingSeconds,
      avgWordLength,
      longestWord,
      topKeywords,
    };
  }, [text, wpm, excludeStopWords]);

  const formatDuration = (totalSeconds: number) => {
    if (totalSeconds <= 0) return '0s';
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  const handleCopyReport = async () => {
    const report = [
      `ORVEX Word Counter Report`,
      `Words: ${stats.wordCount}`,
      `Characters: ${stats.charCount} (${stats.charNoSpaces} without spaces)`,
      `Sentences: ${stats.sentences}`,
      `Paragraphs: ${stats.paragraphs}`,
      `Reading Time (${wpm} WPM): ${formatDuration(stats.readingSeconds)}`,
      `Speaking Time (135 WPM): ${formatDuration(stats.speakingSeconds)}`,
    ].join('\n');
    const ok = await copyToClipboard(report);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleExportTxt = () => {
    downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'orvex-text.txt');
  };

  const metricRows = [
    { label: 'Words', value: stats.wordCount.toLocaleString() },
    { label: 'Characters', value: stats.charCount.toLocaleString() },
    { label: 'No Spaces', value: stats.charNoSpaces.toLocaleString() },
    { label: 'Sentences', value: stats.sentences.toLocaleString() },
    { label: 'Paragraphs', value: stats.paragraphs.toLocaleString() },
    { label: 'Lines', value: stats.lines.toLocaleString() },
  ];

  return (
    <div className="space-y-6">
      {/* Primary Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-neutral-200 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
        {metricRows.map((item) => (
          <div
            key={item.label}
            className="bg-white dark:bg-[#111111] px-4 py-4 flex flex-col justify-between gap-1"
          >
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {item.label}
            </span>
            <span className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Editor + Analysis Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Textarea */}
        <div className="lg:col-span-8 flex flex-col border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E0E0E]">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Document Input
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setText(SAMPLE_TEXT)}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Load Sample
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                disabled={!text}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save TXT</span>
              </button>
              <button
                type="button"
                onClick={() => setText('')}
                disabled={!text}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your text here to inspect word count, sentence structure, reading time, and keyword density..."
            rows={14}
            aria-label="Text input for word counting"
            className="w-full flex-1 p-5 bg-transparent text-sm sm:text-base leading-relaxed text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y"
          />
        </div>

        {/* Right: Timing & Keyword Density */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Pacing &amp; Structure
              </h3>
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Stats</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 text-sm divide-y divide-neutral-100 dark:divide-neutral-800/80">
              <div className="flex items-center justify-between pb-2.5">
                <span className="text-neutral-600 dark:text-neutral-400">Reading Time</span>
                <span className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                  {formatDuration(stats.readingSeconds)}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2.5">
                <span className="text-neutral-600 dark:text-neutral-400">Speaking Time</span>
                <span className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                  {formatDuration(stats.speakingSeconds)}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2.5">
                <span className="text-neutral-600 dark:text-neutral-400">Avg. Word Length</span>
                <span className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                  {stats.avgWordLength} chars
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Longest Word</span>
                <span className="font-mono font-medium text-neutral-950 dark:text-white truncate max-w-[140px]">
                  {stats.longestWord || '—'}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400 mb-1.5">
                <label htmlFor="wpm-slider">Reading Speed</label>
                <span className="font-mono tabular-nums">{wpm} WPM</span>
              </div>
              <input
                id="wpm-slider"
                type="range"
                min={120}
                max={400}
                step={5}
                value={wpm}
                onChange={(e) => setWpm(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Top Keywords
              </h3>
              <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={excludeStopWords}
                  onChange={(e) => setExcludeStopWords(e.target.checked)}
                  className="rounded border-neutral-300 dark:border-neutral-700 accent-neutral-950 dark:accent-white"
                />
                <span>Filter common words</span>
              </label>
            </div>

            {stats.topKeywords.length === 0 ? (
              <p className="text-xs text-neutral-500 py-4 text-center">
                Enter text to inspect keyword frequency and density.
              </p>
            ) : (
              <div className="space-y-2">
                {stats.topKeywords.map((kw) => (
                  <div
                    key={kw.word}
                    className="flex items-center justify-between text-xs py-1.5 border-b last:border-b-0 border-neutral-100 dark:border-neutral-800/80"
                  >
                    <span className="font-medium text-neutral-900 dark:text-neutral-100 truncate max-w-[140px]">
                      {kw.word}
                    </span>
                    <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                      {kw.count}× · {kw.density}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
