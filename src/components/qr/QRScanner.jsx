import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, RefreshCw } from 'lucide-react';

const QRScanner = ({ onScan }) => {
  const [error, setError] = useState(null);

  // The scanner instance is only created once (mount), but `onScan` (and the
  // `mode` it was built with) can change on every re-render of the parent
  // (e.g. staff toggling Attendance/Prasadam mode without closing the
  // scanner). Reading it through a ref that's kept in sync on every render
  // means a scan always uses the CURRENT mode/handler instead of silently
  // acting on whatever was passed in at mount time.
  const onScanRef = useRef(onScan);
  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    // Without a camera API there is nothing for html5-qrcode to render into,
    // and the box just sat there empty with no explanation. The usual cause is
    // a page served over plain http:// (getUserMedia is a secure-context API),
    // which is exactly how staff hit it on a phone on the venue wifi.
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError(
        window.isSecureContext === false
          ? 'The camera needs a secure connection. Open this page over https:// (or on localhost) and try again.'
          : 'This browser has no camera access. Use the manual token entry on the Attendance page instead.'
      );
      return undefined;
    }

    // Html5Qrcode (not the Html5QrcodeScanner widget) so the rear camera starts by itself:
    // the widget makes people tap "Request Camera Permissions" first.
    let scanner = null;
    let cancelled = false;
    let started = false;
    (async () => {
      try {
        scanner = new Html5Qrcode('reader');
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: (w, h) => { const side = Math.floor(Math.min(w, h) * 0.75); return { width: side, height: side }; } },
          (decodedText) => {
            if (cancelled) return;
            cancelled = true;
            onScanRef.current(decodedText);
            Promise.resolve(scanner.stop()).catch(() => {});
          },
          () => {} // per-frame "no QR in view" noise
        );
        started = true;
        if (cancelled) Promise.resolve(scanner.stop()).catch(() => {});
      } catch (err) {
        if (cancelled) return;
        console.error('Scanner start failed', err);
        const denied = /permission|denied|notallowed/i.test(String(err?.name || err?.message || err));
        setError(denied
          ? 'Camera permission is blocked. Allow the camera for this site in your browser settings, then tap Reset camera.'
          : (err?.message || 'Could not start the camera. Check camera permissions for this site, then reload.'));
      }
    })();

    return () => {
      cancelled = true;
      if (scanner && started) Promise.resolve(scanner.stop()).catch(() => {});
    };
  }, []);

  // Camera viewport only. ScanningOverlay is the modal - it owns the backdrop,
  // header, close button, the Attendance/Prasadam toggle and the result panel.
  // This used to render its own `fixed inset-0` layer on top of all of that,
  // so the toggle and the result were unreachable while the camera was live.
  return (
    <div className="w-full">
      {error ? (
        <div
          role="alert"
          className="rounded-3xl border-4 border-red-100 bg-red-50 p-6 min-h-[260px] sm:min-h-[300px] flex flex-col items-center justify-center text-center gap-3"
        >
          <Camera size={28} className="text-red-500" />
          <p className="text-sm font-bold text-red-700 leading-relaxed">{error}</p>
        </div>
      ) : (
        <div id="reader" className="overflow-hidden rounded-3xl border-4 border-line/60 bg-paper min-h-[260px] sm:min-h-[300px]" />
      )}

      <div className="mt-6 space-y-4">
         <div className="flex items-center gap-4 p-4 bg-saffron/5 rounded-2xl border border-saffron/10">
            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-saffron shrink-0">
               <Camera size={20} />
            </div>
            <p className="text-xs font-bold text-ink-muted uppercase tracking-label leading-relaxed">
               Align QR code within the frame <br/> to auto-trigger scan
            </p>
         </div>

         <button
           onClick={() => window.location.reload()}
           className="w-full py-4 min-h-[44px] text-[10px] font-bold text-ink-muted hover:text-saffron uppercase tracking-label flex items-center justify-center gap-2 transition-all"
         >
            <RefreshCw size={14} /> Reset Camera
         </button>
      </div>
    </div>
  );
};

export default QRScanner;
