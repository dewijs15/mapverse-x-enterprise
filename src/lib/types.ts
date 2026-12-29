import type { Feature, LineString, MultiLineString, Point, Polygon, MultiPolygon } from 'geojson';

export type LngLat = { lng: number; lat: number };

export type Place = {
  id: string;
  name: string;
  address?: string;
  category: string;
  categoryLabel?: string;
  lng: number;
  lat: number;
  osmType?: string;
  osmId?: number;
  tags?: Record<string, string>;
  distanceMeters?: number;
};

export type PlacePhoto = {
  id: string;
  title: string;
  url: string;
  thumbUrl: string;
  pageUrl: string;
  author: string;
  license: string;
  width?: number;
  height?: number;
};

export type PlacesResponse = {
  results: Place[];
  provider: string;
  attribution: string;
  cached?: boolean;
  timestamp?: string;
  notice?: string;
};

export type ReverseResponse = { place: Place | null; provider: string; attribution: string };

export type ProviderStatus = {
  id: string;
  name: string;
  category: string;
  configured: boolean;
  mode: 'keyless' | 'optional-key' | 'requires-key' | 'disabled' | string;
  description: string;
  attribution?: string;
  docsUrl?: string;
  envVar?: string;
  note?: string;
};

export type AppConfig = {
  providers: ProviderStatus[];
  features: Record<string, boolean>;
  demo?: { email: string; password: string };
};

export type NotifyPrefs = {
  routes: boolean;
  trips: boolean;
  weather: boolean;
  incidents: boolean;
  collections: boolean;
  security: boolean;
  offline: boolean;
};

export type SyncPrefs = {
  savedPlaces: boolean;
  routes: boolean;
  trips: boolean;
  collections: boolean;
  searches: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  bio: string;
  avatarColor: string;
  avatarUrl?: string;
  units: 'metric' | 'imperial';
  theme: 'dark' | 'light' | 'system';
  emailVerified: boolean;
  aiEnabled: boolean;
  shareLocation: boolean;
  notifyPrefs: NotifyPrefs;
  sync: SyncPrefs;
  createdAt: string;
};

export type SavedPlace = {
  id: string;
  name: string;
  address: string;
  category: string;
  lng: number;
  lat: number;
  placeId?: string;
  notes: string;
  createdAt: string;
};

export type Collection = {
  id: string;
  name: string;
  description: string;
  coverColor: string;
  isPublic: boolean;
  shareToken: string | null;
  role: 'owner' | 'editor' | 'viewer';
  itemCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CollectionItem = {
  id: string;
  collectionId: string;
  name: string;
  address: string;
  category: string;
  lng: number;
  lat: number;
  notes: string;
  placeId?: string;
  addedBy?: string;
  createdAt: string;
};

export type CollectionComment = {
  id: string;
  userId: string;
  authorName: string;
  body: string;
  createdAt: string;
  canDelete?: boolean;
};

export type CollectionDetail = Collection & {
  items: CollectionItem[];
  collaborators: { id: string; name: string; email?: string; role: string }[];
  comments: CollectionComment[];
};

export type RouteStep = {
  instruction: string;
  type: string;
  modifier?: string;
  name?: string;
  distance: number;
  duration: number;
  location?: [number, number];
};

export type RouteLeg = {
  distance: number;
  duration: number;
  steps: RouteStep[];
};

export type RouteResult = {
  distance: number;
  duration: number;
  summary?: string;
  geometry: Feature<LineString>;
  legs: RouteLeg[];
};

export type RoutingResponse = {
  provider: string;
  mode: TravelMode;
  attribution: string;
  notice: string | null;
  routes: RouteResult[];
};

export type TravelMode = 'car' | 'bike' | 'foot' | 'transit' | 'ev' | 'accessible';

export type RouteStop = { name: string; lng: number; lat: number };

export type SavedRoute = {
  id: string;
  name: string;
  mode: TravelMode;
  distance: number;
  duration: number;
  geometry: Feature<LineString>;
  stops: RouteStop[];
  createdAt: string;
};

export type TripActivity = {
  id: string;
  dayId: string;
  title: string;
  placeName: string;
  lng: number | null;
  lat: number | null;
  time: string;
  notes: string;
  category: string;
  createdAt: string;
};

export type TripDay = {
  id: string;
  date: string;
  title: string;
  activities: TripActivity[];
};

export type Trip = {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  coverColor: string;
  notes: string;
  isPublic: boolean;
  shareToken: string | null;
  createdAt: string;
  updatedAt: string;
  days: TripDay[];
};

export type Project = {
  id: string;
  name: string;
  description: string;
  data: unknown;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};

export type IncidentType = 'accident' | 'roadworks' | 'closure' | 'obstacle' | 'congestion' | 'other';
export type IncidentSeverity = 'low' | 'medium' | 'high';

export type Incident = {
  id: string;
  type: IncidentType;
  title: string;
  description: string;
  severity: IncidentSeverity;
  lng: number;
  lat: number;
  status: string;
  confirmations: number;
  confirmedByMe: boolean;
  reporterName: string;
  source: 'community' | 'tomtom' | 'here' | string;
  createdAt: string;
  expiresAt: string;
  isOwner?: boolean;
  reportedByMe?: boolean;
};

export type Notification = {
  id: string;
  type: 'route' | 'trip' | 'weather' | 'incident' | 'collection' | 'security' | 'offline' | 'system' | string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
};

export type WeatherCurrent = {
  time: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  cloudCover: number;
  isDay: number;
};

export type WeatherHour = {
  time: string;
  temperature: number;
  precipitationProbability: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  cloudCover: number;
};

export type WeatherDay = {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  sunrise: string;
  sunset: string;
  windSpeedMax: number;
};

export type WeatherResponse = {
  provider: string;
  attribution: string;
  timezone: string;
  latitude: number;
  longitude: number;
  current: WeatherCurrent;
  hourly: WeatherHour[];
  daily: WeatherDay[];
  fetchedAt: string;
};

export type RadarResponse = {
  provider: string;
  attribution: string;
  generatedAt: number;
  frames: { time: number; path: string; kind: 'past' | 'nowcast' }[];
  tileUrlTemplate: string;
  host: string;
  notice?: string;
};

export type SatelliteMetadata = {
  provider: string;
  attribution: string;
  date: string | null;
  resolutionM: number | null;
  source: string | null;
  note: string;
};

export type WaybackRelease = {
  id: string;
  title: string;
  date: string;
  tileUrlTemplate: string;
  metadataLayerUrl?: string;
};

export type StreetImage = {
  id: string;
  thumbUrl: string;
  equirectangular: boolean;
  lng: number;
  lat: number;
  compassAngle: number | null;
  capturedAt: string | null;
  isPano: boolean;
};

export type StreetResponse = {
  available: boolean;
  provider: string;
  attribution?: string;
  reason?: string;
  setup?: string;
  images: StreetImage[];
};

export type AiAction =
  | { type: 'places'; center: { lng: number; lat: number }; category?: string; label?: string }
  | { type: 'route'; mode?: string; from: string; to: string }
  | { type: 'weather'; place: string; lat?: number; lng?: number }
  | { type: 'open_page'; page: string; label?: string }
  | { type: string; [key: string]: unknown };

export type AiChatResponse = {
  reply: string;
  provider: 'openai' | 'local' | string;
  model?: string;
  notice?: string;
  actions?: AiAction[];
};

export type GeoFeature =
  | Feature<Point | LineString | MultiLineString | Polygon | MultiPolygon>
  | Feature<Point | LineString | MultiLineString | Polygon | MultiPolygon, Record<string, unknown>>;
