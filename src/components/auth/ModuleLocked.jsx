import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from '../ui';
import { Page } from '../common';
import { findNavItem } from '../layout/navConfig';

/** Shown instead of a section the signed-in user has not been given. */
const ModuleLocked = ({ tab, setActiveTab }) => {
  const label = findNavItem(tab)?.label || 'This section';
  return (
    <Page width="max-w-xl" className="py-16 text-center">
      <span data-reveal className="mx-auto mb-5 h-16 w-16 rounded-full bg-saffron-50 text-saffron-dark inline-flex items-center justify-center">
        <Lock size={28} aria-hidden="true" />
      </span>
      <h1 data-reveal className="font-display text-[26px] font-semibold text-navy">{label} isn&apos;t enabled for you yet</h1>
      <p data-reveal className="mt-2 text-[15px] text-ink-muted">
        FOLK admins switch sections on for each member. Ask your FOLK guide to enable it and it will appear in your menu.
      </p>
      <div data-reveal className="mt-6"><Button onClick={() => setActiveTab('dashboard')}>Back to home</Button></div>
    </Page>
  );
};

export default ModuleLocked;
