import {
  Accessibility,
  BedDouble,
  Bike,
  Building2,
  BusFront,
  Camera,
  Car,
  Clapperboard,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Coffee,
  Compass,
  Cross,
  Dumbbell,
  Footprints,
  Fuel,
  Globe2,
  Landmark,
  Layers,
  MapPin,
  Mountain,
  Pill,
  Plane,
  PlugZap,
  Ship,
  ShoppingBag,
  ShoppingBasket,
  Signpost,
  Sparkles,
  SquareParking,
  Sun,
  TrainFront,
  Trees,
  Utensils,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { categoryDef } from '../lib/categories';
import { weatherInfo } from '../lib/weather';

const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  bed: BedDouble,
  basket: ShoppingBasket,
  bag: ShoppingBag,
  fuel: Fuel,
  cross: Cross,
  pill: Pill,
  landmark: Landmark,
  sparkles: Sparkles,
  trees: Trees,
  waves: Waves,
  dumbbell: Dumbbell,
  clapperboard: Clapperboard,
  camera: Camera,
  train: TrainFront,
  parking: SquareParking,
  zap: Zap,
  plane: Plane,
  building: Building2,
  globe: Globe2,
  signpost: Signpost,
  mountain: Mountain,
  pin: MapPin,
  layers: Layers,
  car: Car,
  bike: Bike,
  walking: Footprints,
  transit: BusFront,
  ev: PlugZap,
  accessible: Accessibility,
  compass: Compass,
  ship: Ship,
};

export function CategoryIcon({ category, size = 15, className, strokeWidth = 1.9 }: { category?: string | null; size?: number; className?: string; strokeWidth?: number }) {
  const def = categoryDef(category);
  const Icon = ICONS[def.icon] || MapPin;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden />;
}

export function CategoryDot({ category, size = 8 }: { category?: string | null; size?: number }) {
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: categoryDef(category).color }} aria-hidden />;
}

export function WeatherGlyph({ code, size = 22, className }: { code?: number | null; size?: number; className?: string }) {
  const info = weatherInfo(code);
  const map: Record<string, LucideIcon> = {
    sun: Sun,
    'cloud-sun': CloudSun,
    cloud: Cloud,
    'cloud-fog': CloudFog,
    'cloud-drizzle': CloudDrizzle,
    'cloud-rain': CloudRain,
    'cloud-snow': CloudSnow,
    'cloud-lightning': CloudLightning,
  };
  const Icon = map[info.icon] || Cloud;
  const colors: Record<string, string> = {
    sun: '#fbbf24',
    cloud: '#9fb3ce',
    rain: '#60a5fa',
    snow: '#bfdbfe',
    storm: '#fbbf24',
    fog: '#94a3b8',
  };
  return <Icon size={size} strokeWidth={1.8} color={colors[info.tone]} className={className} aria-label={info.label} />;
}

export function ModeIcon({ mode, size = 16 }: { mode: string; size?: number }) {
  const map: Record<string, LucideIcon> = {
    car: Car,
    bike: Bike,
    foot: Footprints,
    walking: Footprints,
    transit: BusFront,
    ev: PlugZap,
    accessible: Accessibility,
  };
  const Icon = map[mode] || Car;
  return <Icon size={size} strokeWidth={1.9} aria-hidden />;
}
