import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Compass, Home, MapPin } from 'lucide-react';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage, VerifyEmailPage } from './pages/AuthPages';
import { FullPageLoader } from './components/ui';
import { BrandMark } from './components/BrandMark';
import { useAppStore } from './store/appStore';

const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const PlacesPage = lazy(() => import('./pages/PlacesPage'));
const PlaceDetailPage = lazy(() => import('./pages/PlaceDetailPage'));
const NavigationPage = lazy(() => import('./pages/NavigationPage'));
const RoutePlannerPage = lazy(() => import('./pages/RoutePlannerPage'));
const SatellitePage = lazy(() => import('./pages/SatellitePage'));
const GlobePage = lazy(() => import('./pages/GlobePage'));
const StreetPage = lazy(() => import('./pages/StreetPage'));
const TimelinePage = lazy(() => import('./pages/TimelinePage'));
const WeatherPage = lazy(() => import('./pages/WeatherPage'));
const TrafficPage = lazy(() => import('./pages/TrafficPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const PhotoMapPage = lazy(() => import('./pages/PhotoMapPage'));
const MapStudioPage = lazy(() => import('./pages/MapStudioPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const OfflineMapsPage = lazy(() => import('./pages/OfflineMapsPage'));
const DownloadsPage = lazy(() => import('./pages/DownloadsPage'));
const TravelPlannerPage = lazy(() => import('./pages/TravelPlannerPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const CollectionDetailPage = lazy(() => import('./pages/CollectionDetailPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const PublicSharePage = lazy(() => import('./pages/PublicSharePage'));

function NotFoundPage() {
  return (
    <div className="auth-bg flex h-full min-h-screen items-center justify-center p-6">
      <div className="glass-strong relative w-full max-w-lg overflow-hidden rounded-3xl p-8 text-center">
        <div className="pointer-events-none absolute inset-0 hero-mesh opacity-50" />
        <div className="relative">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center"><BrandMark size={56} /></div>
          <div className="font-display text-[64px] font-bold leading-none tracking-tight text-[var(--text)]">404</div>
          <h1 className="mt-2 font-display text-[22px] font-semibold">This place is not on the map</h1>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--text-muted)]">
            The page you requested does not exist or has moved. Try the global map, search for a place, or return to your dashboard.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link to="/" className="btn btn-primary"><Home size={15} /> Dashboard</Link>
            <Link to="/explore" className="btn btn-secondary"><Compass size={15} /> Explore map</Link>
            <Link to="/places" className="btn btn-ghost"><MapPin size={15} /> Places</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const theme = useAppStore((s) => s.theme);

  return (
    <>
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage key="explore" />} />
            <Route path="/live-maps" element={<ExplorePage key="live" live />} />
            <Route path="/places" element={<PlacesPage />} />
            <Route path="/places/:placeRef" element={<PlaceDetailPage />} />
            <Route path="/navigation" element={<NavigationPage />} />
            <Route path="/route-planner" element={<RoutePlannerPage />} />
            <Route path="/satellite" element={<SatellitePage />} />
            <Route path="/globe" element={<GlobePage />} />
            <Route path="/street" element={<StreetPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/weather" element={<WeatherPage />} />
            <Route path="/traffic" element={<TrafficPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/photo-map" element={<PhotoMapPage />} />
            <Route path="/studio" element={<MapStudioPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/offline" element={<OfflineMapsPage />} />
            <Route path="/downloads" element={<DownloadsPage />} />
            <Route path="/travel-planner" element={<TravelPlannerPage />} />
            <Route path="/collections" element={<CollectionsPage />} />
            <Route path="/collections/:id" element={<CollectionDetailPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/share/:type/:token" element={<PublicSharePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Routes>
      </Suspense>
      <Toaster
        position="top-right"
        theme={theme}
        richColors={false}
        closeButton
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-lg)',
            fontSize: '12.5px',
          },
        }}
      />
    </>
  );
}
