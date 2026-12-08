import { ArrowLeftRight, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { copyToClipboard, downloadBlob } from '../utils/format';

const MINOR_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'if', 'in', 'nor', 'of',
  'on', 'or', 'so', 'the', 'to', 'up', 'yet',
]);

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function toTitleCase(input: string): string {
  return input
    .split(/(\s+)/)
    .map((token, idx, arr) => {
      if (/^\s+$/.test(token)) return token;
      const lower = token.toLowerCase();
      if (idx !== 0 && idx !== arr.length - 1 && MINOR_WORDS.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');
}

function toSentenceCase(input: string): string {
  return input
    .toLowerCase()
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase());
}

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function decodeBase64Utf8(b64: string): string {
  const binary = atob(b64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function TextConverter() {
  const [input, setInput] = useState(
    'ORVEX Tools: precision browser-native utilities for builders.\nBuild. Create. Innovate.'
  );
  const [output, setOutput] = useState('');
  const [lastOperation, setLastOperation] = useState<string>('Ready');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const applyTransform = (label: string, fn: (src: string) => string) => {
    setError(null);
    try {
      const result = fn(input);
      setOutput(result);
      setLastOperation(label);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to transform input text.');
    }
  };

  const handleCopy = async () => {
    const target = output || input;
    if (!target) return;
    const ok = await copyToClipboard(target);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
    setOutput('');
    setLastOperation('Swapped output into input');
    setError(null);
  };

  const caseActions: { label: string; fn: (s: string) => string }[] = [
    { label: 'UPPERCASE', fn: (s) => s.toUpperCase() },
    { label: 'lowercase', fn: (s) => s.toLowerCase() },
    { label: 'Title Case', fn: toTitleCase },
    { label: 'Sentence case', fn: toSentenceCase },
    {
      label: 'camelCase',
      fn: (s) =>
        s
          .split('\n')
          .map((line) => {
            const w = splitWords(line);
            return w
              .map((word, idx) =>
                idx === 0
                  ? word.toLowerCase()
                  : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
              )
              .join('');
          })
          .join('\n'),
    },
    {
      label: 'PascalCase',
      fn: (s) =>
        s
          .split('\n')
          .map((line) =>
            splitWords(line)
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
              .join('')
          )
          .join('\n'),
    },
    {
      label: 'snake_case',
      fn: (s) =>
        s
          .split('\n')
          .map((line) => splitWords(line).map((w) => w.toLowerCase()).join('_'))
          .join('\n'),
    },
    {
      label: 'kebab-case',
      fn: (s) =>
        s
          .split('\n')
          .map((line) => splitWords(line).map((w) => w.toLowerCase()).join('-'))
          .join('\n'),
    },
    {
      label: 'CONSTANT_CASE',
      fn: (s) =>
        s
          .split('\n')
          .map((line) => splitWords(line).map((w) => w.toUpperCase()).join('_'))
          .join('\n'),
    },
    {
      label: 'aLtErNaTiNg',
      fn: (s) =>
        Array.from(s)
          .map((ch, idx) => (idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
          .join(''),
    },
  ];

  const cleanupActions: { label: string; fn: (s: string) => string }[] = [
    {
      label: 'Trim Extra Spaces',
      fn: (s) =>
        s
          .split('\n')
          .map((line) => line.trim().replace(/\s+/g, ' '))
          .join('\n'),
    },
    {
      label: 'Remove Blank Lines',
      fn: (s) =>
        s
          .split(/\r?\n/)
          .filter((line) => line.trim().length > 0)
          .join('\n'),
    },
    {
      label: 'Deduplicate Lines',
      fn: (s) => Array.from(new Set(s.split(/\r?\n/))).join('\n'),
    },
    {
      label: 'Sort Lines A–Z',
      fn: (s) => s.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join('\n'),
    },
    {
      label: 'Sort Lines Z–A',
      fn: (s) => s.split(/\r?\n/).sort((a, b) => b.localeCompare(a)).join('\n'),
    },
    {
      label: 'Reverse Lines',
      fn: (s) => s.split(/\r?\n/).reverse().join('\n'),
    },
    {
      label: 'Number Lines',
      fn: (s) =>
        s
          .split(/\r?\n/)
          .map((line, i) => `${i + 1}. ${line}`)
          .join('\n'),
    },
    {
      label: 'Reverse Characters',
      fn: (s) => Array.from(s).reverse().join(''),
    },
  ];

  const encodingActions: { label: string; fn: (s: string) => string }[] = [
    { label: 'Base64 Encode', fn: encodeBase64Utf8 },
    {
      label: 'Base64 Decode',
      fn: (s) => {
        try {
          return decodeBase64Utf8(s);
        } catch {
          throw new Error('Input is not valid Base64.');
        }
      },
    },
    { label: 'URL Encode', fn: (s) => encodeURIComponent(s) },
    {
      label: 'URL Decode',
      fn: (s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          throw new Error('Input contains malformed URL escape sequences.');
        }
      },
    },
    {
      label: 'HTML Escape',
      fn: (s) =>
        s
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;'),
    },
    {
      label: 'JSON Stringify',
      fn: (s) => JSON.stringify(s),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Control Matrix */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-5">
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Case Formats
          </h3>
          <div className="flex flex-wrap gap-2">
            {caseActions.map((act) => (
              <button
                key={act.label}
                type="button"
                onClick={() => applyTransform(act.label, act.fn)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
          <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Line &amp; Whitespace Utilities
          </h3>
          <div className="flex flex-wrap gap-2">
            {cleanupActions.map((act) => (
              <button
                key={act.label}
                type="button"
                onClick={() => applyTransform(act.label, act.fn)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
          <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Encoding &amp; Escaping
          </h3>
          <div className="flex flex-wrap gap-2">
            {encodingActions.map((act) => (
              <button
                key={act.label}
                type="button"
                onClick={() => applyTransform(act.label, act.fn)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs font-medium text-red-800 dark:text-red-300"
        >
          Error: {error}
        </div>
      )}

      {/* Dual Pane Input / Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E0E0E]">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Source Input · <span className="font-mono tabular-nums">{input.length}</span> chars
            </span>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setOutput('');
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={11}
            placeholder="Enter or paste source text..."
            aria-label="Source text input"
            className="w-full p-4 bg-transparent font-mono text-sm leading-relaxed text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y"
          />
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E0E0E]">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Output ({lastOperation}) ·{' '}
              <span className="font-mono tabular-nums">{output.length}</span> chars
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwap}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
                <span>Use as Input</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    new Blob([output || input], { type: 'text/plain;charset=utf-8' }),
                    'converted-text.txt'
                  )
                }
                disabled={!output && !input}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                <span>TXT</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output && !input}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <textarea
            value={output}
            readOnly
            rows={11}
            placeholder="Select a transformation above to preview output..."
            aria-label="Converted text output"
            className="w-full p-4 bg-transparent font-mono text-sm leading-relaxed text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y"
          />
        </div>
      </div>
    </div>
  );
}
