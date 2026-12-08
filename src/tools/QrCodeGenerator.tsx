import { Check, Copy, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useMemo, useState } from 'react';
import { downloadBlob } from '../utils/format';

type QrMode = 'url' | 'wifi' | 'email' | 'phone' | 'vcard';
type EccLevel = 'L' | 'M' | 'Q' | 'H';

export function QrCodeGenerator() {
  const [mode, setMode] = useState<QrMode>('url');

  // URL / Text
  const [textValue, setTextValue] = useState('https://orvex.tools');

  // Wi-Fi
  const [wifiSsid, setWifiSsid] = useState('ORVEX_Studio');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // Email
  const [emailTo, setEmailTo] = useState('hello@orvexgroup.com');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // Phone
  const [phone, setPhone] = useState('+15550192834');

  // vCard
  const [vName, setVName] = useState('Alex Mercer');
  const [vOrg, setVOrg] = useState('ORVEX Group');
  const [vPhone, setVPhone] = useState('+15550192834');
  const [vEmail, setVEmail] = useState('alex@orvexgroup.com');
  const [vUrl, setVUrl] = useState('https://orvex.tools');

  // Styling & Encoding options
  const [ecc, setEcc] = useState<EccLevel>('M');
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [fgColor, setFgColor] = useState('#0A0A0A');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  const [svgMarkup, setSvgMarkup] = useState('');
  const [pngDataUrl, setPngDataUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedPng, setCopiedPng] = useState(false);

  const payload = useMemo(() => {
    switch (mode) {
      case 'url':
        return textValue;
      case 'wifi': {
        const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
        return `WIFI:T:${wifiEncryption};S:${esc(wifiSsid)};P:${
          wifiEncryption === 'nopass' ? '' : esc(wifiPassword)
        };H:${wifiHidden ? 'true' : 'false'};;`;
      }
      case 'email': {
        const params = new URLSearchParams();
        if (emailSubject) params.set('subject', emailSubject);
        if (emailBody) params.set('body', emailBody);
        const q = params.toString();
        return `mailto:${emailTo}${q ? `?${q}` : ''}`;
      }
      case 'phone':
        return `tel:${phone.trim()}`;
      case 'vcard':
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${vName}`,
          vOrg ? `ORG:${vOrg}` : '',
          vPhone ? `TEL:${vPhone}` : '',
          vEmail ? `EMAIL:${vEmail}` : '',
          vUrl ? `URL:${vUrl}` : '',
          'END:VCARD',
        ]
          .filter(Boolean)
          .join('\n');
    }
  }, [
    mode,
    textValue,
    wifiEncryption,
    wifiSsid,
    wifiPassword,
    wifiHidden,
    emailTo,
    emailSubject,
    emailBody,
    phone,
    vName,
    vOrg,
    vPhone,
    vEmail,
    vUrl,
  ]);

  useEffect(() => {
    let active = true;
    const content = payload.trim();
    if (!content) {
      setSvgMarkup('');
      setPngDataUrl('');
      setError('Enter content to generate a QR code.');
      return;
    }

    setError(null);
    const opts = {
      errorCorrectionLevel: ecc,
      margin,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    };

    Promise.all([
      QRCode.toString(content, { ...opts, type: 'svg' }),
      QRCode.toDataURL(content, { ...opts, width: size }),
    ])
      .then(([svg, png]) => {
        if (!active) return;
        setSvgMarkup(svg);
        setPngDataUrl(png);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to encode QR payload.');
      });

    return () => {
      active = false;
    };
  }, [payload, ecc, size, margin, fgColor, bgColor]);

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    downloadBlob(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }), 'orvex-qr.svg');
  };

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = `orvex-qr-${size}px.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyPng = async () => {
    if (!pngDataUrl) return;
    try {
      const res = await fetch(pngDataUrl);
      const blob = await res.blob();
      if (navigator.clipboard && 'write' in navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedPng(true);
        setTimeout(() => setCopiedPng(false), 1800);
      }
    } catch {
      // Fallback: trigger PNG download if clipboard image write is unsupported
      handleDownloadPng();
    }
  };

  const modeTabs: { id: QrMode; label: string }[] = [
    { id: 'url', label: 'URL / Text' },
    { id: 'wifi', label: 'Wi-Fi' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone' },
    { id: 'vcard', label: 'Contact vCard' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Configuration */}
      <div className="lg:col-span-7 space-y-6">
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-5">
          <div
            role="tablist"
            aria-label="QR payload type"
            className="flex flex-wrap gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          >
            {modeTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={mode === t.id}
                onClick={() => setMode(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === t.id
                    ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {mode === 'url' && (
            <div className="space-y-2">
              <label htmlFor="qr-text" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                URL or Plain Text
              </label>
              <textarea
                id="qr-text"
                rows={4}
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
                placeholder="https://example.com or any plain text..."
                className="w-full p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-sm text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
              />
            </div>
          )}

          {mode === 'wifi' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Network Name (SSID)
                </label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-950 dark:text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Security
                </label>
                <select
                  value={wifiEncryption}
                  onChange={(e) => setWifiEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-950 dark:text-white"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open Network (No Password)</option>
                </select>
              </div>
              {wifiEncryption !== 'nopass' && (
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                    Password
                  </label>
                  <input
                    type="text"
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                    placeholder="Enter Wi-Fi passphrase"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-sm text-neutral-950 dark:text-white"
                  />
                </div>
              )}
              <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wifiHidden}
                  onChange={(e) => setWifiHidden(e.target.checked)}
                  className="accent-neutral-950 dark:accent-white"
                />
                <span>Hidden SSID</span>
              </label>
            </div>
          )}

          {mode === 'email' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Recipient Address
                </label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Message Body
                </label>
                <textarea
                  rows={3}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-neutral-950 dark:text-white"
                />
              </div>
            </div>
          )}

          {mode === 'phone' && (
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Phone Number (International Format)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-sm text-neutral-950 dark:text-white"
              />
            </div>
          )}

          {mode === 'vcard' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Organization
                </label>
                <input
                  type="text"
                  value={vOrg}
                  onChange={(e) => setVOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={vPhone}
                  onChange={(e) => setVPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={vEmail}
                  onChange={(e) => setVEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Website URL
                </label>
                <input
                  type="url"
                  value={vUrl}
                  onChange={(e) => setVUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Encoding Parameters */}
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
              Error Correction
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['L', 'M', 'Q', 'H'] as EccLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEcc(lvl)}
                  className={`py-2 text-xs font-mono font-semibold rounded-md border cursor-pointer ${
                    ecc === lvl
                      ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950 dark:border-white'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
              <span>PNG Export Resolution</span>
              <span className="font-mono tabular-nums">{size}×{size}px</span>
            </div>
            <input
              type="range"
              min={256}
              max={1024}
              step={128}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
              <span>Quiet Zone Margin</span>
              <span className="font-mono tabular-nums">{margin} modules</span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              step={1}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="flex items-end gap-3">
            <label className="flex-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
              <span className="block mb-1.5">Foreground</span>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                />
                <span className="font-mono text-xs">{fgColor.toUpperCase()}</span>
              </div>
            </label>
            <label className="flex-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
              <span className="block mb-1.5">Background</span>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                />
                <span className="font-mono text-xs">{bgColor.toUpperCase()}</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Right Preview & Export */}
      <div className="lg:col-span-5">
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-6 flex flex-col items-center justify-between gap-6 h-full">
          <div className="w-full flex items-center justify-between text-xs text-neutral-500">
            <span>Live Vector Matrix</span>
            <button
              type="button"
              onClick={() => {
                if (fgColor === '#0A0A0A') {
                  setFgColor('#FFFFFF');
                  setBgColor('#0A0A0A');
                } else {
                  setFgColor('#0A0A0A');
                  setBgColor('#FFFFFF');
                }
              }}
              className="font-medium text-neutral-700 dark:text-neutral-300 hover:underline cursor-pointer"
            >
              Invert Monochrome
            </button>
          </div>

          <div className="w-full max-w-[280px] aspect-square rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex items-center justify-center bg-neutral-50 dark:bg-neutral-900 p-4">
            {error ? (
              <p className="text-xs text-center text-neutral-500 px-4">{error}</p>
            ) : pngDataUrl ? (
              <img
                src={pngDataUrl}
                alt="Generated QR code matrix"
                className="w-full h-full object-contain rounded-md"
              />
            ) : null}
          </div>

          <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!pngDataUrl}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={!svgMarkup}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>SVG</span>
            </button>
            <button
              type="button"
              onClick={handleCopyPng}
              disabled={!pngDataUrl}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
            >
              {copiedPng ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy PNG</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
