import { RESIDENCY_FAQ } from '../../../lib/seo/site';
import LandingSection from '../../landing/components/LandingSection';
import SectionHeading from '../../landing/components/SectionHeading';

/** Plain questions and answers about staying at a FOLK residency in Vizag. Mirrors the FAQ structured data. */
const ResidencyFaq = () => (
  <LandingSection id="residency-faq">
    <SectionHeading eyebrow="Good to know" title="Hostel and residency in Vizag: your questions" />
    <div className="mx-auto mt-8 grid max-w-3xl gap-3">
      {RESIDENCY_FAQ.map((f) => (
        <details key={f.q} className="group rounded-3xl bg-white p-5 shadow-card open:bg-saffron-50">
          <summary className="cursor-pointer list-none text-[17px] font-semibold text-ink">{f.q}</summary>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
        </details>
      ))}
    </div>
  </LandingSection>
);

export default ResidencyFaq;
