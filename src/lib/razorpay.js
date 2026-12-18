import { callApi } from './api';
import { CONFIG } from '../config';
import { refreshCollections } from './pgstore';

/** The current theme's primary colour as #rrggbb, for the payment window. */
const brandHex = () => {
  try {
    const rgb = getComputedStyle(document.documentElement).getPropertyValue('--c-navy-700').trim().split(/\s+/).map(Number);
    if (rgb.length === 3 && rgb.every(Number.isFinite)) return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  } catch { /* fall through */ }
  return '#27368F';
};


// Loads Razorpay's checkout.js once (every caller shares the same promise). Retries once on a flaky network.
let scriptPromise = null;
const loadScript = () => new Promise((resolve) => {
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.async = true;
  script.onload = () => resolve(true);
  script.onerror = () => { script.remove(); resolve(false); };
  document.body.appendChild(script);
});
export const initializeRazorpay = () => {
  if (typeof window !== 'undefined' && window.Razorpay) return Promise.resolve(true);
  if (!scriptPromise) {
    scriptPromise = loadScript().then((ok) => ok || new Promise((r) => setTimeout(r, 800)).then(loadScript)).then((ok) => {
      if (!ok) scriptPromise = null;
      return ok;
    });
  }
  return scriptPromise;
};

/** Warm everything checkout needs (script + public key) while the page is idle, so the tap opens it instantly. */
export const preloadCheckout = () => {
  if (typeof window === 'undefined') return;
  initializeRazorpay();
  getPaymentConfig();
};

/**
 * Phone in-app browsers (Instagram, Facebook, WhatsApp-style webviews) block the popups and UPI app hand-offs that
 * checkout relies on. There the payment runs as a full-page redirect instead and comes back to /pay/return.
 */
export const isRestrictiveBrowser = () => {
  if (typeof navigator === 'undefined') return false;
  return /FBAN|FBAV|FB_IAB|Instagram|Snapchat|Line\/|MicroMessenger|; wv\)|GSA\//i.test(navigator.userAgent || '');
};

const PENDING_KEY = 'folk:pay-pending';
const rememberPending = (registrationId) => {
  try { if (registrationId) localStorage.setItem(PENDING_KEY, JSON.stringify({ registrationId, at: Date.now() })); } catch { /* private mode */ }
};
export const forgetPending = () => { try { localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ } };
export const pendingPayment = () => {
  try {
    const v = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    return v && v.registrationId && Date.now() - v.at < 6 * 3600 * 1000 ? v : null;
  } catch { return null; }
};

/** Ask the server to check Razorpay for any payment of this registration that was made but never reported back. */
export const reconcileTrip = (registrationId) => callApi('reconcileTripPayments', { tripRegistrationId: registrationId })
  .then((r) => { if (r?.settled) refreshCollections(['payments', 'trip_registrations']); return r; });

const envKey = () => {
  const k = CONFIG.RAZORPAY_KEY || '';
  return k && !k.includes('your_key_here') ? k : '';
};

// Whether online payment is on, and the PUBLIC key for checkout. Asked from
// the server (which holds the real Razorpay keys), so the website doesn't
// need its own VITE_RAZORPAY_KEY setting. Cached for the session.
let configPromise = null;
export const getPaymentConfig = () => {
  if (!configPromise) {
    configPromise = callApi('paymentConfig')
      .then((c) => ({ enabled: !!c?.enabled, keyId: c?.keyId || envKey(), mode: c?.mode || 'off' }))
      .catch(() => {
        configPromise = null; // retry next time
        const k = envKey();
        return { enabled: !!k, keyId: k, mode: k.startsWith('rzp_live_') ? 'live' : k ? 'test' : 'off' };
      });
  }
  return configPromise;
};

/** Server-side confirmation right after checkout (doesn't wait for the webhook). */
export const verifyPayment = (response) => callApi('verifyPayment', {
  orderId: response.razorpay_order_id,
  paymentId: response.razorpay_payment_id,
  signature: response.razorpay_signature,
});

/** The money was taken but we could not confirm it yet. Never ask the person to pay again. */
export class PaymentConfirmError extends Error {
  constructor(message) { super(message); this.name = 'PaymentConfirmError'; }
}

// A slow network right after paying must not look like a failed payment: try the confirmation a few times.
export const verifyWithRetry = async (response, registrationId) => {
  let last;
  for (let i = 0; i < 4; i += 1) {
    try { const r = await verifyPayment(response); refreshCollections(['payments', 'trip_registrations']); return r; } catch (e) {
      last = e;
      if (/signature|different order|amount paid|not found/i.test(e?.message || '')) break; // a real refusal, not a network blip
      await new Promise((r) => setTimeout(r, 900 * (i + 1)));
    }
  }
  if (registrationId) { try { const r = await reconcileTrip(registrationId); if (r?.settled) return { status: 'completed' }; } catch { /* fall through */ } }
  throw new PaymentConfirmError(`Your payment was received, but we could not confirm it yet (${last?.message || 'network problem'}). Please do not pay again: it will show here within a few minutes, or the yatra team can confirm it.`);
};

/**
 * Open Razorpay checkout for an order created by the server.
 * Resolves with 'paid' | 'dismissed' | 'redirected'; rejects on errors.
 * `registrationId` lets a payment that never reported back (closed tab, UPI app, lost network) be settled later.
 */
export const openCheckout = async ({ order, description, prefill = {}, onVerifying, registrationId, returnTo }) => {
  const loaded = await initializeRazorpay();
  if (!loaded || !window.Razorpay) throw new Error('The payment window could not load. Please check your internet, turn off any ad blocker for this site, and try again.');
  const cfg = await getPaymentConfig();
  const key = order.keyId || cfg.keyId;
  if (!key) throw new Error('Online payment is not set up yet.');
  rememberPending(registrationId);

  const base = {
    key,
    amount: order.amount,
    currency: order.currency || 'INR',
    name: 'FOLK Vizag',
    description,
    order_id: order.id,
    image: '/folk_icon_512.png',
    prefill,
    theme: { color: brandHex() },
    retry: { enabled: true, max_count: 3 },
  };

  // In-app browsers: leave the page for checkout and come back through /pay/return.
  if (isRestrictiveBrowser()) {
    const to = returnTo || `${window.location.pathname}${window.location.search}`;
    const rzp = new window.Razorpay({
      ...base, redirect: true,
      callback_url: `${window.location.origin}/pay/callback?to=${encodeURIComponent(to)}&reg=${encodeURIComponent(registrationId || '')}`,
      cancel_url: `${window.location.origin}${to}`,
    });
    rzp.open();
    return 'redirected';
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const done = (fn, v) => { if (!settled) { settled = true; fn(v); } };
    let rzp;
    try {
      rzp = new window.Razorpay({
        ...base,
        handler: async (response) => {
          try {
            onVerifying?.();
            await verifyWithRetry(response, registrationId);
            forgetPending();
            done(resolve, 'paid');
          } catch (e) { done(reject, e); }
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            // Closed without a result: they may still have paid in a UPI app. Check before saying it failed.
            if (!registrationId) return done(resolve, 'dismissed');
            reconcileTrip(registrationId)
              .then((r) => { if (r?.settled) forgetPending(); done(resolve, r?.settled ? 'paid' : 'dismissed'); })
              .catch(() => done(resolve, 'dismissed'));
          },
        },
      });
      rzp.on('payment.failed', (r) => {
        // Razorpay keeps the checkout open so the person can retry; nothing to do here.
        console.warn('Razorpay payment failed:', r?.error?.description);
      });
      rzp.open();
    } catch (e) {
      done(reject, new Error('The payment window was blocked by your browser. Please allow pop-ups for this site, or open this page in Chrome or Safari, and try again.'));
    }
  });
};

/** Donations (free amount). Returns 'paid' | 'dismissed'. */
export const handlePayment = async (user, amount, sevaType, eventId = null) => {
  const order = await callApi('createOrder', { amount: Number(amount), eventId });
  if (!order?.id) throw new Error('Could not create the payment order. Please try again.');
  return openCheckout({
    order,
    description: sevaType,
    prefill: { name: user?.name || user?.displayName || '', email: user?.email || '', contact: user?.phone || '' },
  });
};
