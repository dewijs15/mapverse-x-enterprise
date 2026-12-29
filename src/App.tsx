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
  return null;
}

export default function App() {
  const theme = useAppStore((s) => s.theme);
  return null;
}
