import { NavLink } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { PROJECT_INFO } from '../constants/projectInfo';

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col justify-between px-4 py-5 text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-white shadow-orange-glow">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-sm font-bold leading-tight text-white">
                {PROJECT_INFO.shortBrand}
              </p>
              <p className="text-[11px] font-medium text-brand-purple-light/80">
                PS #{PROJECT_INFO.problemStatementNo} • Bipartite Model
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-5 space-y-1.5" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-brand-purple-light/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand-orange"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-brand-orange' : 'text-brand-purple-light/80 group-hover:text-white'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  {badge ? (
                    <span className="rounded-full bg-brand-orange/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-orange-light">
                      {badge}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-3.5 text-xs text-brand-purple-light/85">
        <p className="font-semibold text-white">RGMCET (Autonomous)</p>
        <p className="mt-0.5 text-[11px] text-brand-purple-light/75">
          Dept. of CSE (Data Science)
        </p>
        <p className="mt-1 text-[11px] font-medium text-brand-orange-light">
          AY {PROJECT_INFO.academicYear}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sidebar-gradient hidden w-72 shrink-0 lg:block">{navContent}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-purple-dark/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="sidebar-gradient relative z-10 w-72 max-w-[85vw] shadow-purple-lg">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
