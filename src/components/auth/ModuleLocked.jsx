import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from '../ui';
import { Page } from '../common';
import { findNavItem } from '../layout/navConfig';
import { useAuth } from '../../hooks/useAuth';
import { TIERS, PERSONAL, isGuide, isStaffRole, isResidencyOnlyGuide } from '../../lib/access/modules';

/** Why this person cannot open the section, in words that say what to do next. */
const explain = (tab, user) => {
  if (tab === 'my-residency') return { title: 'You are not in a residency yet', body: 'An admin adds people to a FOLK residency. Ask your FOLK guide or the admin to add you, and My residency will appear in your menu.' };
  if (TIERS[tab] === 'admin') return { title: 'This page is for FOLK admins', body: 'Only admins can open it. If you need something changed, ask an admin.' };
  if (TIERS[tab] === 'staff') return { title: 'This page is for FOLK guides and admins', body: 'It is not part of the member menu. If you should have it, ask an admin.' };
  if (isGuide(user) && PERSONAL.includes(tab)) return { title: 'This one is for members’ own practice', body: 'Your menu is about the members you look after and your residency. Everything you need is in the sidebar.' };
  return { title: null, body: 'FOLK admins switch sections on for each member. Ask your FOLK guide to enable it and it will appear in your menu.' };
};

/** Shown instead of a section the signed-in user has not been given. */
const ModuleLocked = ({ tab, setActiveTab }) => {
  const { user } = useAuth();
  const label = findNavItem(tab)?.label || 'This section';
  const e = explain(tab, user);
  const home = isStaffRole(user) ? 'admin' : isResidencyOnlyGuide(user) && user?.residencyId ? 'my-residency' : 'dashboard';
  return (
    <Page width="max-w-xl" className="py-16 text-center">
      <span data-reveal className="mx-auto mb-5 h-16 w-16 rounded-full bg-saffron-50 text-saffron-dark inline-flex items-center justify-center">
        <Lock size={28} aria-hidden="true" />
      </span>
      <h1 data-reveal className="font-display text-[26px] font-semibold text-navy">{e.title || `${label} isn’t enabled for you yet`}</h1>
      <p data-reveal className="mt-2 text-[15px] text-ink-muted">{e.body}</p>
      <div data-reveal className="mt-6"><Button onClick={() => setActiveTab(home)}>{home === 'dashboard' ? 'Back to home' : 'Go to my page'}</Button></div>
    </Page>
  );
};

export default ModuleLocked;
