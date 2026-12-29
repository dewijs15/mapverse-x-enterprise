import {
  Activity,
  Bell,
  Bookmark,
  CalendarDays,
  Camera,
  Clock,
  CloudDownload,
  CloudSun,
  Compass,
  Download,
  Globe,
  Home,
  Images,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Route,
  Satellite,
  Settings,
  Sparkles,
  TrafficCone,
  User,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = { to: string; label: string; icon: LucideIcon; description: string; end?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Discover',
    items: [
      { to: '/', label: 'Home', icon: Home, description: 'Command dashboard', end: true },
      { to: '/explore', label: 'Explore', icon: Compass, description: 'Global map and search' },
      { to: '/live-maps', label: 'Live Maps', icon: MapIcon, description: 'Live layers, traffic and weather' },
      { to: '/satellite', label: 'Satellite', icon: Satellite, description: 'Satellite imagery and inspection' },
      { to: '/globe', label: '3D Globe', icon: Globe, description: 'Cesium 3D Earth exploration' },
      { to: '/street', label: 'Street Explorer', icon: Camera, description: '360° street-level imagery' },
      { to: '/places', label: 'Places', icon: MapPin, description: 'Discover places worldwide' },
    ],
  },
  {
    label: 'Plan & Go',
    items: [
      { to: '/navigation', label: 'Navigation', icon: Navigation, description: 'Turn-by-turn navigation' },
      { to: '/route-planner', label: 'Route Planner', icon: Route, description: 'Multi-stop route planning' },
      { to: '/traffic', label: 'Traffic Center', icon: TrafficCone, description: 'Traffic and community incidents' },
      { to: '/weather', label: 'Weather Maps', icon: CloudSun, description: 'Forecasts and rain radar' },
      { to: '/travel-planner', label: 'Travel Planner', icon: CalendarDays, description: 'Day-by-day trip itineraries' },
    ],
  },
  {
    label: 'Create & Analyze',
    items: [
      { to: '/studio', label: 'Map Studio', icon: Layers, description: 'GIS drawing, import and analysis' },
      { to: '/analytics', label: 'Geographic Analytics', icon: Activity, description: 'Spatial analysis and charts' },
      { to: '/timeline', label: 'Timeline', icon: Clock, description: 'Historical imagery over time' },
      { to: '/photo-map', label: 'Photo Map', icon: Images, description: 'Map your photography by EXIF' },
      { to: '/collections', label: 'Collections', icon: Bookmark, description: 'Saved places and shared lists' },
    ],
  },
  {
    label: 'Library',
    items: [
      { to: '/offline', label: 'Offline Maps', icon: CloudDownload, description: 'Download areas for offline use' },
      { to: '/assistant', label: 'AI Travel Assistant', icon: Sparkles, description: 'MAPVERSE AI assistant' },
      { to: '/downloads', label: 'Downloads', icon: Download, description: 'Offline packages and exports' },
      { to: '/notifications', label: 'Notifications', icon: Bell, description: 'Alerts and updates' },
      { to: '/profile', label: 'Profile', icon: User, description: 'Your account and saved items' },
      { to: '/settings', label: 'Settings', icon: Settings, description: 'Preferences, privacy and security' },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const EXTRA_LABELS: { prefix: string; label: string }[] = [
  { prefix: '/admin', label: 'Administration' },
  { prefix: '/collections/', label: 'Collection' },
  { prefix: '/places/', label: 'Place details' },
  { prefix: '/share/', label: 'Shared with you' },
  { prefix: '/login', label: 'Sign in' },
  { prefix: '/register', label: 'Create account' },
  { prefix: '/forgot-password', label: 'Reset password' },
  { prefix: '/reset-password', label: 'Choose a new password' },
  { prefix: '/verify-email', label: 'Verify email' },
];

export function pageLabelFor(pathname: string): string {
  if (pathname === '/live-maps') return 'Live Maps';
  const extra = EXTRA_LABELS.find((e) => pathname === e.prefix || pathname.startsWith(e.prefix));
  if (extra) return extra.label;
  const exact = ALL_NAV_ITEMS.find((i) => i.to === pathname);
  if (exact) return exact.label;
  const nested = [...ALL_NAV_ITEMS].sort((a, b) => b.to.length - a.to.length).find((i) => i.to !== '/' && pathname.startsWith(`${i.to}/`));
  return nested?.label || 'MAPVERSE X';
}

export const MOBILE_NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, description: 'Dashboard', end: true },
  { to: '/explore', label: 'Explore', icon: Compass, description: 'Map' },
  { to: '/navigation', label: 'Navigate', icon: Navigation, description: 'Navigation' },
  { to: '/places', label: 'Places', icon: MapPin, description: 'Places' },
];
