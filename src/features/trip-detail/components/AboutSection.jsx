import { Compass } from 'lucide-react'
import DetailSection from './DetailSection'

/** The yatra's own words, set as a lead paragraph with a quiet drop of colour. */
const AboutSection = ({ description }) => (
  <DetailSection id="about" icon={Compass} kicker="About this yatra" title="The journey" className="border-t-0 pt-2 sm:pt-4">
    <p className="user-text whitespace-pre-line text-[17px] leading-[1.85] text-ink-soft first-line:font-semibold first-line:text-ink">{description}</p>
  </DetailSection>
)

export default AboutSection
