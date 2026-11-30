import AppRoute from '../../app-shell/AppRoute';

// Authenticated dashboards: never indexed.
export const metadata = { robots: { index: false, follow: false } };

export default function CatchAll() {
  return <AppRoute />;
}
