import { ArrowLeft } from 'lucide-react';
import { Detail } from '../../landing/components/ResidenciesList';
import StaySection from '../../landing/components/StaySection';
import JoinCta from '../../landing/components/JoinCta';
import SiteLink from '../../../components/site/SiteLink';

/** One residency on its own shareable page (/residency/<name>): the same full story as the popup. */
const ResidencyDetailPage = ({ onLoginClick, residency }) => (
  <div className="bg-white">
    <div className="mx-auto max-w-3xl px-4 pb-12 pt-28 sm:px-6 sm:pt-32">
      <SiteLink href="/residency" className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft size={16} aria-hidden="true" /> All residencies
      </SiteLink>
      <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">FOLK Residency</p>
      <h1 className="user-text mt-1.5 text-[clamp(1.9rem,5vw,2.8rem)] font-semibold leading-tight tracking-tight text-ink">{residency.name}</h1>
      <div className="mt-8"><Detail r={residency} tone="bg-sage" /></div>
    </div>
    <StaySection onLoginClick={onLoginClick} />
    <JoinCta onLoginClick={onLoginClick} />
  </div>
);

export default ResidencyDetailPage;
