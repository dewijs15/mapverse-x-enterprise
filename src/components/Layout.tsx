import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  ChevronRight,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandMark';
import { GlobalSearch } from './GlobalSearch';
import { MOBILE_NAV, NAV_GROUPS, pageLabelFor } from '../lib/navigation';
import { cn } from '../lib/format';
import { useAppStore } from '../store/appStore';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { Notification } from '../lib/types';

function useUnreadNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notifications-badge', user?.id],
    queryFn: () => api.get<{ notifications: Notification[]; unread: number }>('/api/notifications'),
    enabled: Boolean(user),
    refetchInterval: 60_000,
    staleTime: 20_000,
    retry: 0,
    select: (d) => d.unread,
  });
}

function SidebarContent({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      <div className={cn('flex h-[64px] shrink-0 items-center border-b border-[var(--border)] px-4', collapsed ? 'justify-center px-2' : 'justify-between')}>
        <Link to="/" onClick={onNavigate} className="min-w-0 rounded-lg" aria-label="MAPVERSE X home">
          <BrandLogo collapsed={collapsed} size={34} />
        </Link>
      </div>

      <nav className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-4">
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-[var(--border)]" />
            ) : (
              <div className="eyebrow mb-1.5 px-2.5">{group.label}</div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => cn('nav-item', isActive && 'nav-item-active', collapsed && 'justify-center px-0')}
                  >
                    <Icon size={17} strokeWidth={1.9} className="shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
        {isAdmin && (
          <div className="mb-2">
            {!collapsed && <div className="eyebrow mb-1.5 px-2.5">Operations</div>}
            <NavLink
              to="/admin"
              onClick={onNavigate}
              title={collapsed ? 'Administration' : undefined}
              className={({ isActive }) => cn('nav-item', isActive && 'nav-item-active', collapsed && 'justify-center px-0')}
            >
              <Shield size={17} strokeWidth={1.9} className="shrink-0" />
              {!collapsed && <span className="truncate">Administration</span>}
            </NavLink>
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-[var(--border)] p-3">
        {user ? (
          <div className={cn('flex items-center gap-2.5 rounded-xl p-2', collapsed && 'justify-center p-1')}>
            <button
              type="button"
              onClick={() => { navigate('/profile'); onNavigate?.(); }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white shadow-sm"
              style={{ background: user.avatarColor || '#2f7fea' }}
              aria-label="Open profile"
            >
              {user.name.trim().slice(0, 1).toUpperCase() || 'U'}
            </button>
            {!collapsed && (
              <button type="button" onClick={() => { navigate('/profile'); onNavigate?.(); }} className="min-w-0 flex-1 text-left">
                <div className="truncate text-[12.5px] font-semibold text-[var(--text)]">{user.name}</div>
                <div className="truncate text-[10.5px] text-[var(--text-faint)]">{isAdmin ? 'Administrator' : 'MAPVERSE member'}</div>
              </button>
            )}
            {!collapsed && (
              <button type="button" className="icon-btn !h-7 !w-7" onClick={() => navigate('/settings')} aria-label="Settings">
                <Settings size={14} />
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => { navigate('/login'); onNavigate?.(); }}
            className={cn('btn btn-secondary w-full', collapsed && 'btn-icon')}
            title={collapsed ? 'Sign in' : undefined}
          >
            <LogIn size={15} />
            {!collapsed && 'Sign in'}
          </button>
        )}
        {!collapsed && (
          <div className="mt-2 flex items-center justify-between px-2 text-[10px] text-[var(--text-faint)]">
            <span>v1.0 · Enterprise</span>
            <span className={cn('flex items-center gap-1', location.pathname.startsWith('/admin') && 'text-[var(--warning)]')}>
              <span className={cn('h-1.5 w-1.5 rounded-full', typeof navigator !== 'undefined' && navigator.onLine ? 'bg-[var(--success)]' : 'bg-[var(--danger)]')} />
              {typeof navigator !== 'undefined' && navigator.onLine ? 'Online' : 'Offline'}
            </span>
          </div>
        )}
      </div>
    </>
  );
}

function Topbar({ onOpenMobile, collapsed, onToggleSidebar }: { onOpenMobile: () => void; collapsed: boolean; onToggleSidebar: () => void }) {
  const { user, isAdmin, logout } = useAuth();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const unread = useUnreadNotifications();
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  return (
    <header className="app-topbar">
      <button type="button" className="icon-btn lg:hidden" onClick={onOpenMobile} aria-label="Open navigation menu">
        <Menu size={19} />
      </button>
      <button type="button" className="icon-btn hidden lg:inline-flex" onClick={onToggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
        {!online && (
          <span className="badge badge-warning hidden sm:inline-flex" title="No internet connection. Offline packages and local data remain available.">
            <WifiOff size={11} /> Offline
          </span>
        )}
        <Link to="/assistant" className="btn btn-secondary btn-sm hidden md:inline-flex" title="MAPVERSE AI Travel Assistant">
          <Sparkles size={14} className="text-[var(--accent)]" />
          Ask AI
        </Link>
        <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <Link to="/notifications" className="icon-btn relative" aria-label={unread.data ? `Notifications, ${unread.data} unread` : 'Notifications'} title="Notifications">
          <Bell size={18} />
          {Boolean(unread.data) && (
            <span className="absolute right-1 top-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[9px] font-bold leading-none text-white">
              {unread.data! > 9 ? '9+' : unread.data}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-bold text-white ring-2 ring-transparent transition-all hover:ring-[var(--border-strong)]"
              style={{ background: user.avatarColor || '#2f7fea' }}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Account menu"
              aria-expanded={menuOpen}
            >
              {user.name.trim().slice(0, 1).toUpperCase() || 'U'}
            </button>
            {menuOpen && (
              <div className="glass-strong animate-in absolute right-0 top-[calc(100%+10px)] z-50 w-60 rounded-2xl p-2">
                <div className="border-b border-[var(--border)] px-2.5 pb-2.5 pt-1">
                  <div className="truncate text-[13px] font-semibold text-[var(--text)]">{user.name}</div>
                  <div className="truncate text-[11px] text-[var(--text-muted)]">{user.email}</div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className={cn('badge', isAdmin ? 'badge-warning' : 'badge-accent')}>{isAdmin ? 'Administrator' : 'Member'}</span>
                    {!user.emailVerified && <span className="badge">Email not verified</span>}
                  </div>
                </div>
                <div className="py-1">
                  {[
                    { to: '/profile', label: 'Profile', icon: User },
                    { to: '/settings', label: 'Settings', icon: Settings },
                    ...(isAdmin ? [{ to: '/admin', label: 'Administration', icon: Shield }] : []),
                  ].map((item) => (
                    <Link key={item.to} to={item.to} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] text-[var(--text-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]">
                      <item.icon size={15} /> {item.label}
                    </Link>
                  ))}
                </div>
                <div className="border-t border-[var(--border)] pt-1">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] text-[var(--text-soft)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                    onClick={async () => {
                      await logout();
                      setMenuOpen(false);
                      navigate('/');
                    }}
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button type="button" className="btn btn-primary btn-sm ml-1" onClick={() => navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`)}>
            <LogIn size={14} />
            <span className="hidden sm:inline">Sign in</span>
          </button>
        )}
      </div>
    </header>
  );
}

function MobileBottomNav({ onMore }: { onMore: () => void }) {
  const location = useLocation();
  const moreActive = !MOBILE_NAV.some((i) => (i.end ? location.pathname === i.to : location.pathname === i.to || location.pathname.startsWith(`${i.to}/`)));
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--glass-strong)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
      <div className="mx-auto flex h-[58px] max-w-lg items-stretch justify-around px-1">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn('flex min-w-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors', isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]')
              }
            >
              <Icon size={20} strokeWidth={1.9} />
              {item.label}
            </NavLink>
          );
        })}
        <button type="button" onClick={onMore} className={cn('flex min-w-[58px] flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors', moreActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]')}>
          <Menu size={20} strokeWidth={1.9} />
          More
        </button>
      </div>
    </nav>
  );
}

const MAP_ROUTES = ['/', '/explore', '/live-maps', '/satellite', '/globe', '/street', '/navigation', '/route-planner', '/traffic', '/weather', '/studio', '/timeline', '/offline'];

export default function Layout() {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.title = `${pageLabelFor(location.pathname)} · MAPVERSE X`;
  }, [location.pathname]);

  const isMapRoute = MAP_ROUTES.some((r) => location.pathname === r || (r !== '/' && location.pathname.startsWith(`${r}/`)));

  return (
    <div className="app-frame">
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] transition-[width] duration-200 lg:flex',
          collapsed ? 'w-[76px]' : 'w-[252px]',
        )}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="animate-in absolute inset-y-0 left-0 flex w-[282px] flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-lg)]">
            <button type="button" className="icon-btn absolute right-3 top-4 z-10" onClick={() => setMobileOpen(false)} aria-label="Close navigation menu">
              <X size={18} />
            </button>
            <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="app-main">
        <Topbar onOpenMobile={() => setMobileOpen(true)} collapsed={collapsed} onToggleSidebar={toggleSidebar} />
        <main className={cn('app-content', isMapRoute && 'app-content-map')}>
          <Outlet />
        </main>
      </div>

      <MobileBottomNav onMore={() => setMobileOpen(true)} />
    </div>
  );
}
