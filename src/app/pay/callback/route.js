import { NextResponse } from 'next/server'

/**
 * Razorpay posts the result here when a payment ran as a full-page redirect (phone in-app browsers).
 * A POST cannot be shown as a page, so hand the fields to /pay/return as a normal GET.
 */
const safeTo = (to) => (typeof to === 'string' && to.startsWith('/') && !to.startsWith('//') ? to : '/')

const back = (request, params) => {
  const url = new URL('/pay/return', request.url)
  Object.entries(params).forEach(([k, v]) => { if (v) url.searchParams.set(k, String(v).slice(0, 300)) })
  return NextResponse.redirect(url, 303)
}

export async function POST(request) {
  const q = new URL(request.url).searchParams
  let f
  try { f = await request.formData() } catch { f = new FormData() }
  return back(request, {
    o: f.get('razorpay_order_id'), p: f.get('razorpay_payment_id'), s: f.get('razorpay_signature'),
    err: f.get('error[description]') || f.get('error[code]') || '',
    to: safeTo(q.get('to')), reg: q.get('reg'),
  })
}

export async function GET(request) {
  const q = new URL(request.url).searchParams
  return back(request, { to: safeTo(q.get('to')), reg: q.get('reg') })
}
