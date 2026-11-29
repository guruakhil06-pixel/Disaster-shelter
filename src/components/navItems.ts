import {
  LayoutDashboard,
  Users,
  Building2,
  GitCompareArrows,
  ClipboardCheck,
  Activity,
  Network,
  BookOpen,
  Info,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home Dashboard', icon: LayoutDashboard },
  { to: '/families', label: 'Family Registration', icon: Users },
  { to: '/shelters', label: 'Shelter Registration', icon: Building2 },
  { to: '/allocate', label: 'Shelter Allocation', icon: GitCompareArrows },
  { to: '/results', label: 'Allocation Results', icon: ClipboardCheck },
  { to: '/monitoring', label: 'Shelter Monitoring', icon: Activity },
  { to: '/visualization', label: 'Bipartite Visualization', icon: Network, badge: 'Live' },
  { to: '/algorithm', label: 'Algorithm & OOP', icon: BookOpen },
  { to: '/about', label: 'About Project', icon: Info },
];
