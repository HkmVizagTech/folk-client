import ScheduleBoard from '../../weekly-schedule/components/ScheduleBoard';
import { useWeeklySchedule } from '../../weekly-schedule/hooks/useWeeklySchedule';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

/**
 * The standing weekly timetable on the public site. It renders nothing until
 * an admin has added at least one program, so a visitor never meets an empty band.
 */
const WeeklyRhythm = () => {
  const { programs, loading } = useWeeklySchedule();
  const shown = programs.filter((p) => p.active !== false);
  if (loading || shown.length === 0) return null;
  return (
    <LandingSection id="weekly" tone="white">
      <SectionHeading
        eyebrow="Every week"
        title="Come along"
        accent="any day of the week."
        body="These happen every week. Pick one, turn up, and someone will look after you."
      />
      <div className="mt-10"><ScheduleBoard programs={shown} /></div>
    </LandingSection>
  );
};

export default WeeklyRhythm;
