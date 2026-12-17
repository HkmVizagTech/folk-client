import React from 'react';
import { InstallButton } from './InstallPrompt';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../ui/Avatar';
import { cn } from '../../lib/utils';
import { visibleGroups, roleLabel } from './navConfig';

/** Desktop (lg+) navigation: dark rail, grouped by purpose, with the signed-in role's workspace on top. */
const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const groups = visibleGroups(user);
  const name = user?.name || user?.displayName || 'Member';

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-white text-ink z-40 border-r border-line">
      
      <button
        type="button"
        onClick={() => setActiveTab('home')}
        className="relative h-[72px] px-5 flex items-center gap-3 shrink-0 text-left"
        aria-label="FOLK Vizag home"
      >
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-saffron-50"><img src="/folk_logo_blue.png" alt="" className="h-8 w-auto" /></span>
        <span className="leading-tight">
          <span className="block font-display text-[16px] font-semibold">FOLK Vizag</span>
          <span className="block text-[12px] text-ink-muted">Youth Empowerment Club</span>
        </span>
      </button>


      <nav className="relative flex-1 overflow-y-auto scrollbar-hide py-4 px-3 space-y-6" aria-label="App">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id || (id === 'trips' && activeTab === 'trip-detail');
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(id)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative w-full flex items-center gap-3 px-3 h-10 rounded-xl text-[14.5px] transition-all duration-200',
                        active
                          ? 'bg-saffron-50 text-saffron-dark font-semibold'
                          : 'text-ink-muted hover:bg-paper hover:text-ink',
                      )}
                    >
                      {active && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-marigold shadow-[0_0_12px_2px] shadow-marigold/50" aria-hidden="true" />}
                      <Icon size={18} aria-hidden="true" className={cn('transition-colors', active ? 'text-saffron' : 'text-ink/40 group-hover:text-ink/70')} />
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-3 pt-3"><InstallButton variant="outline" className="w-full" /></div>
      <div className="relative border-t border-line p-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="flex-1 min-w-0 flex items-center gap-3 p-2 rounded-xl hover:bg-paper text-left transition-colors"
        >
          <Avatar name={name} src={user?.photo} size="md" className="ring-marigold/40" />
          <span className="min-w-0">
            <span className="block text-[14px] font-semibold truncate">{name}</span>
            <span className="block text-[12px] text-ink-muted">{roleLabel(user?.role)}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={logout}
          className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-paper transition-colors"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
