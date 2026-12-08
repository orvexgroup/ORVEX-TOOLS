export type ToolId =
  | 'word-counter'
  | 'text-converter'
  | 'percentage-calculator'
  | 'password-generator'
  | 'unit-converter'
  | 'qr-generator'
  | 'image-resizer'
  | 'image-compressor'
  | 'age-calculator'
  | 'stopwatch'
  | 'timer';

export type ToolCategory = 'text' | 'math' | 'media' | 'time';

export interface ToolMeta {
  id: ToolId;
  index: string;
  name: string;
  shortName: string;
  category: ToolCategory;
  categoryLabel: string;
  tagline: string;
  description: string;
  keywords: string[];
}

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  text: 'Text & Security',
  math: 'Math & Units',
  media: 'Image & QR',
  time: 'Time & Precision',
};

export const TOOLS_REGISTRY: ToolMeta[] = [
  {
    id: 'word-counter',
    index: '01',
    name: 'Word Counter',
    shortName: 'Word Counter',
    category: 'text',
    categoryLabel: 'Text & Security',
    tagline: 'Real-time word, character, reading time, and keyword density metrics.',
    description:
      'Analyze manuscripts, documentation, and copy locally with instant sentence counts, reading speed estimates, and top keyword frequency.',
    keywords: ['words', 'characters', 'reading time', 'text analysis', 'seo'],
  },
  {
    id: 'text-converter',
    index: '02',
    name: 'Text Converter',
    shortName: 'Text Converter',
    category: 'text',
    categoryLabel: 'Text & Security',
    tagline: 'Case transforms, line cleanup, sorting, and Base64 / URL encoding.',
    description:
      'Transform strings between camelCase, snake_case, Title Case, and encoded formats with instant whitespace normalization and line deduplication.',
    keywords: ['case', 'uppercase', 'lowercase', 'base64', 'url encode', 'clean text'],
  },
  {
    id: 'password-generator',
    index: '03',
    name: 'Password Generator',
    shortName: 'Password Gen',
    category: 'text',
    categoryLabel: 'Text & Security',
    tagline: 'Cryptographically random passwords and passphrases with entropy analysis.',
    description:
      'Generate high-entropy credentials using browser Web Crypto randomness, custom character sets, readable passphrases, and batch export.',
    keywords: ['security', 'crypto', 'passphrase', 'entropy', 'random'],
  },
  {
    id: 'percentage-calculator',
    index: '04',
    name: 'Percentage Calculator',
    shortName: 'Percentages',
    category: 'math',
    categoryLabel: 'Math & Units',
    tagline: 'Four-mode percentage solver for ratios, deltas, markups, and discounts.',
    description:
      'Solve percentage-of, proportion, percentage change, and tax or discount adjustments simultaneously with a session calculation log.',
    keywords: ['percent', 'discount', 'markup', 'margin', 'ratio', 'change'],
  },
  {
    id: 'unit-converter',
    index: '05',
    name: 'Unit Converter',
    shortName: 'Unit Converter',
    category: 'math',
    categoryLabel: 'Math & Units',
    tagline: 'Bidirectional conversion across 10 scientific and engineering categories.',
    description:
      'Convert length, mass, temperature, data storage, speed, area, volume, time, pressure, and energy with full category comparison tables.',
    keywords: ['metric', 'imperial', 'celsius', 'bytes', 'kilometers', 'conversion'],
  },
  {
    id: 'qr-generator',
    index: '06',
    name: 'QR Code Generator',
    shortName: 'QR Generator',
    category: 'media',
    categoryLabel: 'Image & QR',
    tagline: 'Vector SVG and high-resolution PNG QR codes for URLs, Wi-Fi, and contacts.',
    description:
      'Create scannable monochrome or custom-toned QR matrices with configurable error correction, quiet zones, and instant SVG or PNG export.',
    keywords: ['qr', 'barcode', 'wifi', 'vcard', 'svg', 'png'],
  },
  {
    id: 'image-resizer',
    index: '07',
    name: 'Image Resizer',
    shortName: 'Image Resizer',
    category: 'media',
    categoryLabel: 'Image & QR',
    tagline: 'Precision browser-side scaling, aspect-lock, presets, and format export.',
    description:
      'Resize PNG, JPEG, and WebP images locally via high-interpolation HTML5 Canvas with social presets, rotation, and instant dimension control.',
    keywords: ['resize', 'scale', 'dimensions', 'crop', 'canvas', 'webp'],
  },
  {
    id: 'image-compressor',
    index: '08',
    name: 'Image Compressor',
    shortName: 'Compressor',
    category: 'media',
    categoryLabel: 'Image & QR',
    tagline: 'Client-side batch image optimization with live split-view quality comparison.',
    description:
      'Reduce image file sizes directly in your browser with interactive quality sliders, format conversion, before/after inspection, and batch download.',
    keywords: ['compress', 'optimize', 'reduce size', 'webp', 'jpeg', 'batch'],
  },
  {
    id: 'age-calculator',
    index: '09',
    name: 'Age Calculator',
    shortName: 'Age Calculator',
    category: 'time',
    categoryLabel: 'Time & Precision',
    tagline: 'Exact chronological age, milestone breakdowns, and target-date comparison.',
    description:
      'Compute exact years, months, days, total weeks, live seconds lived, and upcoming birthday countdowns against today or any custom date.',
    keywords: ['birthday', 'date diff', 'chronological', 'days lived', 'countdown'],
  },
  {
    id: 'stopwatch',
    index: '10',
    name: 'Stopwatch',
    shortName: 'Stopwatch',
    category: 'time',
    categoryLabel: 'Time & Precision',
    tagline: 'Drift-free millisecond chronometer with lap splits and CSV export.',
    description:
      'High-precision performance-clock stopwatch featuring keyboard controls, fastest and slowest lap detection, and downloadable split logs.',
    keywords: ['chronometer', 'laps', 'splits', 'milliseconds', 'csv'],
  },
  {
    id: 'timer',
    index: '11',
    name: 'Timer',
    shortName: 'Timer',
    category: 'time',
    categoryLabel: 'Time & Precision',
    tagline: 'Countdown precision timer with Pomodoro presets and synthesized audio chime.',
    description:
      'Run focused countdown sessions with custom hour-minute-second targets, radial progress tracking, and a synthesized Web Audio alert.',
    keywords: ['countdown', 'pomodoro', 'alarm', 'focus', 'session'],
  },
];

export const TOOL_BY_ID: Record<ToolId, ToolMeta> = TOOLS_REGISTRY.reduce(
  (acc, tool) => {
    acc[tool.id] = tool;
    return acc;
  },
  {} as Record<ToolId, ToolMeta>
);
