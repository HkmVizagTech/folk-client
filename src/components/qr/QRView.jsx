import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download } from 'lucide-react';
import { motion } from 'framer-motion';

// The logo is inlined as a data URI. A QR saved through an <img> cannot load an external image, so a URL here
// used to download with an empty white square in the middle.
const LOGO_URL = '/folk_logo_blue.png';
let logoData = null;
const loadLogo = () => (logoData ? Promise.resolve(logoData) : fetch(LOGO_URL)
  .then((r) => r.blob())
  .then((b) => new Promise((resolve, reject) => { const fr = new FileReader(); fr.onload = () => resolve(fr.result); fr.onerror = reject; fr.readAsDataURL(b); }))
  .then((d) => { logoData = d; return d; }));

const QRView = ({ value, name = 'FOLK member', size = 200, caption = 'FOLK Vizag ID', label = 'Permanent Pass' }) => {
  const qrRef = useRef();
  const [error, setError] = useState('');
  const [logo, setLogo] = useState(logoData);
  useEffect(() => { if (!logoData) loadLogo().then(setLogo).catch(() => {}); }, []);

  const safeName = (name || 'FOLK member').trim() || 'FOLK member';
  const fileBase = `QR_${safeName.replace(/[^\w-]+/g, '_')}`;

  // Last resort when the canvas route fails: hand over the SVG itself, which
  // every phone gallery and print shop can still open.
  const downloadSvgFallback = (svgData) => {
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${fileBase}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadQR = () => {
    setError('');
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) {
      setError('Could not read the QR code. Please reload the page and try again.');
      return;
    }
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      try {
        const k = 3; // 3x for a sharp print
        canvas.width = (size + 40) * k;
        canvas.height = (size + 100) * k;
        ctx.scale(k, k);
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width / k, canvas.height / k);

        // Draw QR
        ctx.drawImage(img, 20, 20, size, size);

        // Draw Text
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 16px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(safeName, (size + 40) / 2, size + 60);

        ctx.fillStyle = '#6b7280';
        ctx.font = '12px Inter, system-ui, sans-serif';
        ctx.fillText(caption, (size + 40) / 2, size + 80);

        // The QR embeds the temple logo by URL. In some browsers that external
        // reference taints the canvas and toDataURL throws a SecurityError -
        // which used to abort here with no download and no message at all.
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `${fileBase}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      } catch (err) {
        console.error('QR PNG export failed, falling back to SVG:', err);
        downloadSvgFallback(svgData);
      }
    };

    // A malformed or unloadable SVG never fires onload, so without this the
    // button looked like it did nothing whatsoever.
    img.onerror = () => {
      console.error('QR image could not be rendered; falling back to SVG.');
      downloadSvgFallback(svgData);
    };

    try {
      // btoa() throws on any non-Latin-1 character in the serialized SVG.
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch (err) {
      console.error('QR encode failed, falling back to SVG:', err);
      downloadSvgFallback(svgData);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div 
        ref={qrRef}
        className="p-6 bg-white rounded-xl shadow-premium border border-saffron/10 transition-shadow hover:border-saffron/40 hover:shadow-lg"
      >
        <QRCodeSVG 
          value={value} 
          size={size}
          level="H"
          includeMargin={false}
          imageSettings={logo ? {
            src: logo,
            x: undefined,
            y: undefined,
            height: size * 0.2,
            width: size * 0.2,
            excavate: true,
          } : undefined}
        />
      </div>

      <div className="text-center">
        <h3 className="font-cinzel font-bold text-xl text-ink uppercase tracking-tight">{safeName}</h3>
        <p className="text-ink-muted text-xs font-bold uppercase tracking-label mt-1">{label}</p>
      </div>

      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={downloadQR}
        className="flex items-center gap-2 px-6 py-3 bg-ink text-white rounded-2xl font-bold text-sm shadow-lg hover:bg-black transition-all"
      >
        <Download size={18} />
        <span>Save to Phone</span>
      </motion.button>

      {error && (
        <p role="alert" className="text-xs font-bold text-red-600 text-center max-w-xs leading-relaxed">
          {error}
        </p>
      )}
    </div>
  );
};

export default QRView;
