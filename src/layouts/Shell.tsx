/**
 * Shell — topbar + sidebar + zone de contenu (router-outlet).
 * Porté depuis Audience/src/app/app.component.html.
 */
import { Fragment, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Banknote, Bell, BookOpen, CalendarDays, ChartColumn, ChevronDown, FolderOpen, Gavel, Landmark, LayoutDashboard,
  LogOut, Menu, ScrollText, ShieldCheck, UserCog, UserRound, Users, type LucideIcon,
} from 'lucide-react';
import { useTableLabels } from '../lib/useTableLabels';
import { useAuth } from '../auth';
import { useStore } from '../data/store';
import { LBL_ROLE } from '../labels';
import { Logo } from '../components/Logo';
import { GlobalSearch } from '../components/GlobalSearch';
import { NotificationBell } from '../components/NotificationBell';

interface NavEntry {
  to: string;
  label: string;
  Icon: LucideIcon;
  group: string;
  show?: (perms: ReturnType<typeof useAuth>['permissions']) => boolean;
}

const NAV: NavEntry[] = [
  { to: '/dashboard', label: 'Tableau de bord', Icon: LayoutDashboard, group: 'Pilotage' },
  { to: '/alertes', label: 'Alertes', Icon: Bell, group: 'Pilotage', show: (p) => p.configurerAlertes || p.consulterDossier },
  { to: '/rapports', label: 'Rapports & analyses', Icon: ChartColumn, group: 'Pilotage', show: (p) => p.accesRapports },
  { to: '/dossiers', label: 'Dossiers', Icon: FolderOpen, group: 'Contentieux' },
  { to: '/audiences', label: 'Audiences', Icon: CalendarDays, group: 'Contentieux' },
  { to: '/deliberes', label: 'Délibérés', Icon: Gavel, group: 'Contentieux' },
  { to: '/honoraires', label: 'Honoraires', Icon: Banknote, group: 'Contentieux', show: (p) => p.gererHonoraires },
  { to: '/intervenants', label: 'Intervenants', Icon: Users, group: 'Référentiels' },
  { to: '/juridictions', label: 'Juridictions', Icon: Landmark, group: 'Référentiels' },
  { to: '/jurisprudence', label: 'Jurisprudence', Icon: BookOpen, group: 'Référentiels' },
  { to: '/utilisateurs', label: 'Utilisateurs', Icon: UserCog, group: 'Administration', show: (p) => p.gererUtilisateurs },
  { to: '/roles', label: 'Rôles & permissions', Icon: ShieldCheck, group: 'Administration', show: (p) => p.gererUtilisateurs },
  { to: '/audit', label: "Journal d'audit", Icon: ScrollText, group: 'Administration', show: (p) => p.accesLogsAudit },
];

export function Shell() {
  const { user, permissions, initials, logout } = useAuth();
  const { unreadAlertesCount } = useStore();
  const navigate = useNavigate();
  useTableLabels();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { pathname } = useLocation();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'active' : '';

  const closeNav = () => setMobileNavOpen(false);

  const onSignOut = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/login');
  };

  const entries = NAV.filter((n) => !n.show || n.show(permissions));
  const PRIMARY = ['/dashboard', '/dossiers', '/audiences', '/deliberes', '/honoraires', '/rapports'];
  const primary = PRIMARY.flatMap((to) => entries.filter((n) => n.to === to));
  const secondary = entries.filter((n) => !PRIMARY.includes(n.to));
  const TABS = ['/dashboard', '/dossiers', '/audiences', '/alertes'];
  const tabs = TABS.flatMap((to) => entries.filter((n) => n.to === to));

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="menu-toggle" onClick={() => setMobileNavOpen(true)} aria-label="Ouvrir le menu">
            <Menu size={19} />
          </button>
          <NavLink to="/dashboard" className="brand">
            <span className="brand-mark"><Logo /></span>
            <span className="brand-title">LexDocket</span>
          </NavLink>

          <nav className="pillnav">
            {primary.map((n) => (
              <NavLink key={n.to} to={n.to} className={navLinkClass}>
                {n.to === '/dashboard' ? 'Accueil' : n.to === '/rapports' ? 'Rapports' : n.label}
              </NavLink>
            ))}
            <div className="more">
              <button type="button" aria-expanded={moreOpen} onClick={() => setMoreOpen((v) => !v)}
                className={secondary.some((n) => pathname.startsWith(n.to)) ? 'active' : ''}>
                Plus <ChevronDown size={14} />
              </button>
              {moreOpen && (
                <div className="dropdown">
                  {secondary.map((n) => (
                    <NavLink key={n.to} to={n.to} className={navLinkClass} onClick={() => setMoreOpen(false)}>
                      <n.Icon size={16} /> {n.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="topbar-right">
            <GlobalSearch />
            <NotificationBell />
            <div className="user-menu">
              <button type="button" className="user-chip" onClick={() => setUserMenuOpen((v) => !v)}
                aria-expanded={userMenuOpen} aria-label="Menu du compte">
                <span className="avatar">{initials}</span>
              </button>
              {userMenuOpen && (
                <div className="dropdown">
                  <div className="who">
                    <div className="fw-700">{user.nomAffichage}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{user.email}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{LBL_ROLE[user.role]}</div>
                  </div>
                  <NavLink to="/profil" onClick={() => setUserMenuOpen(false)}>
                    <UserRound size={15} /> Mon profil
                  </NavLink>
                  <button type="button" onClick={onSignOut}>
                    <LogOut size={15} /> Se déconnecter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="content">
        <div className="view-container">
          <Outlet />
        </div>
      </main>

      <aside className={`sidebar${mobileNavOpen ? ' open' : ''}`}>
        <div className="brand">
          <span className="brand-mark"><Logo /></span>
          <span className="brand-title">LexDocket</span>
        </div>
        <nav>
          {entries.map((n, i) => (
            <Fragment key={n.to}>
              {n.group !== entries[i - 1]?.group && <div className="nav-group">{n.group}</div>}
              <NavLink to={n.to} className={navLinkClass} onClick={closeNav}>
                <n.Icon size={17} />
                {n.label}
                {n.to === '/alertes' && unreadAlertesCount > 0 && (
                  <span className="nav-badge">{unreadAlertesCount}</span>
                )}
              </NavLink>
            </Fragment>
          ))}
        </nav>
      </aside>
      <div className={`nav-overlay${mobileNavOpen ? ' open' : ''}`} onClick={closeNav} aria-hidden />

      <nav className="tabbar">
        {tabs.map((n) => (
          <NavLink key={n.to} to={n.to} className={navLinkClass}>
            <n.Icon size={19} />
            {n.to === '/dashboard' ? 'Accueil' : n.label}
          </NavLink>
        ))}
        <button type="button" className="menu-toggle-tab" onClick={() => setMobileNavOpen(true)}>
          <Menu size={19} />
          Menu
        </button>
      </nav>
    </div>
  );
}
