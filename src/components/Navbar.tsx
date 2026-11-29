import { Menu, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PROJECT_INFO } from '../constants/projectInfo';
import { Badge } from './Badge';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  return (
    <header className="glass-panel sticky top-0 z-30 border-b border-brand-purple-light/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-xl border border-brand-purple-light bg-white p-2 text-brand-purple-dark shadow-sm transition hover:bg-brand-purple-light focus:outline-none focus:ring-2 focus:ring-brand-purple lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-purple text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-sm font-bold text-brand-purple-dark">
              {PROJECT_INFO.shortBrand}
            </span>
          </Link>

          <div className="hidden lg:block">
            <p className="font-display text-sm font-bold tracking-tight text-brand-purple-dark">
              {PROJECT_INFO.title}
            </p>
            <p className="text-xs text-slate-500">
              {PROJECT_INFO.algorithmLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="orange">Problem Statement #{PROJECT_INFO.problemStatementNo}</Badge>
          <Badge variant="purple" className="hidden sm:inline-flex">
            LocalStorage Mode
          </Badge>
        </div>
      </div>
    </header>
  );
}
