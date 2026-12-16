'use client';

import CheckinPage from '../../../features/checkin';

// Client boundary: the page talks to the API from the browser (it needs this phone's saved token).
export default function CheckinRoute({ slug }) {
  return <CheckinPage slug={slug} />;
}
