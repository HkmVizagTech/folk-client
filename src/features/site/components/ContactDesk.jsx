import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { callApi } from '../../../lib/api';
import { isValidIndianPhone } from '../../../lib/phone';
import { SITE, whatsappLink } from '../../../content/site';
import { Button, Field, Input, Textarea } from '../../../components/ui';
import LandingSection from '../../landing/components/LandingSection';

const TOPICS = ['General question', 'Joining FOLK', 'Programs and events', 'Residency / hostel stay', 'Yatras', 'Seva / volunteering', 'Donations', 'Something else'];
const telHref = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;

const Way = ({ Icon, title, value, href, external, tone }) => (
  <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    className={`flex min-h-[72px] items-center gap-4 rounded-3xl p-4 transition-transform active:scale-[0.99] sm:p-5 ${tone}`}>
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-navy shadow-soft"><Icon size={22} aria-hidden="true" /></span>
    <span className="min-w-0">
      <span className="block text-[13px] font-semibold uppercase tracking-wide text-ink-soft">{title}</span>
      <span className="block break-words text-[16px] font-semibold text-ink">{value}</span>
    </span>
  </a>
);

const Form = () => {
  const [f, setF] = useState({ name: '', phone: '', email: '', topic: TOPICS[0], message: '', website: '' });
  const [state, setState] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (f.name.trim().length < 2) return setError('Please tell us your name.');
    if (!isValidIndianPhone(f.phone)) return setError('Please enter a valid 10-digit mobile number so we can call or WhatsApp you back.');
    if (f.message.trim().length < 5) return setError('Please write your question or message.');
    setState('sending');
    try {
      await callApi('submitContactMessage', f);
      setState('sent');
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again, or call us.');
      setState('idle');
    }
  };

  if (state === 'sent') {
    return (
      <div role="status" className="rounded-3xl bg-sage p-7 text-center sm:p-10">
        <CheckCircle2 size={44} className="mx-auto text-navy" aria-hidden="true" />
        <h3 className="mt-4 font-display text-[24px] font-semibold text-ink">Hare Krishna, we got your message</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ink-muted">A FOLK coordinator will call or WhatsApp you on the number you gave. For anything urgent, call {SITE.contact.phone}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-3xl bg-white p-5 shadow-card sm:p-8">
      <div>
        <h3 className="font-display text-[22px] font-semibold text-ink sm:text-[26px]">Send us a message</h3>
        <p className="mt-1 text-[14px] text-ink-muted">No account needed. We reply on the phone number you give.</p>
      </div>
      <Field label="Your name"><Input autoComplete="name" value={f.name} onChange={set('name')} placeholder="Full name" maxLength={80} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mobile number"><Input type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} placeholder="98765 43210" /></Field>
        <Field label="Email" hint="Optional"><Input type="email" autoComplete="email" value={f.email} onChange={set('email')} placeholder="you@example.com" /></Field>
      </div>
      <Field label="What is it about?">
        <select value={f.topic} onChange={set('topic')} className="h-12 w-full rounded-2xl bg-ink/[0.05] px-4 text-[16px] text-ink outline-none focus:ring-2 focus:ring-navy">
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Your message"><Textarea rows={4} value={f.message} onChange={set('message')} placeholder="Tell us how we can help" maxLength={2000} /></Field>
      {/* Hidden from people; bots fill it, and the server drops those messages. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
      <Button type="submit" size="lg" loading={state === 'sending'} className="w-full whitespace-nowrap"><Send size={17} aria-hidden="true" /> Send message</Button>
    </form>
  );
};

/** Contact desk: every way to reach FOLK (call, WhatsApp, email, visit) and a form that needs no sign-in. */
const ContactDesk = () => {
  const c = SITE.contact;
  const wa = whatsappLink();
  return (
    <LandingSection id="contact-desk" tone="paper">
      <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-3 lg:col-span-5">
          <h2 className="font-display text-[clamp(1.6rem,3.2vw,2.3rem)] font-semibold leading-[1.15] text-ink">Talk to a person</h2>
          <p className="pb-2 text-[15px] leading-relaxed text-ink-muted">Questions about programs, a residency stay, yatras or seva? Call, WhatsApp or write to us. Most people start with one message.</p>
          {c.phone && <Way Icon={Phone} title="Call us" value={c.phone} href={telHref(c.phone)} tone="bg-sage" />}
          {wa && <Way Icon={MessageCircle} title="WhatsApp" value="Chat with a coordinator" href={wa} external tone="bg-blush" />}
          {c.email && <Way Icon={Mail} title="Email" value={c.email} href={`mailto:${c.email}`} tone="bg-sand" />}
          {c.address && <Way Icon={MapPin} title="Visit us" value={c.address} href={c.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`} external tone="bg-saffron-50" />}
          <p className="flex items-start gap-2 px-1 pt-2 text-[13.5px] text-ink-muted"><Clock size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> We usually reply the same day. For visits, call first so a coordinator can meet you.</p>
        </div>
        <div className="relative min-w-0 lg:col-span-7"><Form /></div>
      </div>
    </LandingSection>
  );
};

export default ContactDesk;
