import * as turf from '@turf/turf';

export type GisGeometry = GeoJSON.Point | GeoJSON.MultiPoint | GeoJSON.LineString | GeoJSON.MultiLineString | GeoJSON.Polygon | GeoJSON.MultiPolygon;
export type GisFeature = GeoJSON.Feature<GisGeometry, Record<string, unknown>>;
export type GisLayerType = 'point' | 'line' | 'polygon' | 'circle' | 'buffer' | 'mixed';
export type GisLayer = {
  id: string;
  name: string;
  type: GisLayerType;
  color: string;
  visible: boolean;
  showLabels?: boolean;
  fc: GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>>;
  sourceFile?: string;
  createdAt: string;
};

export type LayerMetrics = { features: number; points: number; lines: number; polygons: number; lengthM: number; areaM2: number };

export const EXPORTS_STORAGE_KEY = 'mvx_local_exports_v1';

export function newLayerId(): string {
  return `l_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function emptyCollection(): GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>> {
  return { type: 'FeatureCollection', features: [] };
}

export function normalizeFeatureCollection(input: unknown): GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>> {
  const obj = input as { type?: string; features?: unknown[]; geometry?: unknown; properties?: unknown; coordinates?: unknown };
  if (!obj || typeof obj !== 'object' || typeof obj.type !== 'string') throw new Error('The file is not valid GeoJSON.');
  let features: unknown[];
  if (obj.type === 'FeatureCollection') features = Array.isArray(obj.features) ? obj.features : [];
  else if (obj.type === 'Feature') features = [obj];
  else if (typeof obj.type === 'string' && Array.isArray(obj.coordinates)) features = [{ type: 'Feature', properties: {}, geometry: obj }];
  else throw new Error('The file is not valid GeoJSON.');

  const clean: GisFeature[] = [];
  for (const raw of features) {
    const f = raw as { type?: string; geometry?: { type?: string; coordinates?: unknown } | null; properties?: Record<string, unknown> | null };
    if (!f || f.type !== 'Feature' || !f.geometry || !f.geometry.type || !Array.isArray(f.geometry.coordinates)) continue;
    const allowed = ['Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon'];
    if (!allowed.includes(f.geometry.type)) continue;
    clean.push({
      type: 'Feature',
      properties: { ...(f.properties || {}) },
      geometry: f.geometry as GisGeometry,
    });
  }
  if (!clean.length) throw new Error('No supported geometries were found in the file.');
  return { type: 'FeatureCollection', features: clean };
}

export function detectLayerType(fc: GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>>): GisLayerType {
  const kinds = new Set(fc.features.map((f) => f.geometry.type));
  if (!kinds.size) return 'point';
  if ([...kinds].every((k) => k === 'Point' || k === 'MultiPoint')) return 'point';
  if ([...kinds].every((k) => k === 'LineString' || k === 'MultiLineString')) return 'line';
  if ([...kinds].every((k) => k === 'Polygon' || k === 'MultiPolygon')) return 'polygon';
  return 'mixed';
}

export function pointFeature(lng: number, lat: number, properties: Record<string, unknown> = {}): GisFeature {
  return { type: 'Feature', properties: { ...properties }, geometry: { type: 'Point', coordinates: [lng, lat] } };
}

export function lineFeature(coords: [number, number][], properties: Record<string, unknown> = {}): GisFeature {
  return { type: 'Feature', properties: { ...properties }, geometry: { type: 'LineString', coordinates: coords } };
}

export function polygonFeature(coords: [number, number][], properties: Record<string, unknown> = {}): GisFeature {
  const ring = [...coords];
  if (ring.length >= 3) {
    const a = ring[0];
    const b = ring[ring.length - 1];
    if (a[0] !== b[0] || a[1] !== b[1]) ring.push([a[0], a[1]]);
  }
  return { type: 'Feature', properties: { ...properties }, geometry: { type: 'Polygon', coordinates: [ring] } };
}

export function circleFeature(lng: number, lat: number, radiusMeters: number, properties: Record<string, unknown> = {}): GisFeature {
  const c = turf.circle([lng, lat], radiusMeters / 1000, { steps: 64, units: 'kilometers' });
  return { type: 'Feature', properties: { ...properties, radius_m: radiusMeters }, geometry: c.geometry as GeoJSON.Polygon };
}

/* ── Parsers ──────────────────────────────────────────────────────────────── */

function kmlCoords(text: string | null | undefined): [number, number][] {
  if (!text) return [];
  const out: [number, number][] = [];
  for (const token of text.trim().split(/\s+/)) {
    const parts = token.split(',');
    if (parts.length < 2) continue;
    const lng = Number(parts[0]);
    const lat = Number(parts[1]);
    if (Number.isFinite(lng) && Number.isFinite(lat)) out.push([lng, lat]);
  }
  return out;
}

function textOf(el: Element, selector: string): string {
  return el.querySelector(selector)?.textContent?.trim() || '';
}

/** Parse KML Placemarks (Point, LineString, Polygon, MultiGeometry parts). */
export function parseKml(text: string): GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>> {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('The KML file could not be parsed.');
  const placemarks = Array.from(doc.getElementsByTagName('Placemark'));
  const features: GisFeature[] = [];
  for (const pm of placemarks) {
    const props: Record<string, unknown> = {};
    const name = textOf(pm, 'name');
    const description = textOf(pm, 'description');
    if (name) props.name = name;
    if (description) props.description = description.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    const point = pm.getElementsByTagName('Point')[0];
    const line = pm.getElementsByTagName('LineString')[0];
    const polygon = pm.getElementsByTagName('Polygon')[0];
    if (point) {
      const c = kmlCoords(point.getElementsByTagName('coordinates')[0]?.textContent)[0];
      if (c) features.push(pointFeature(c[0], c[1], props));
    } else if (line) {
      const c = kmlCoords(line.getElementsByTagName('coordinates')[0]?.textContent);
      if (c.length >= 2) features.push(lineFeature(c, props));
    } else if (polygon) {
      const outer = polygon.getElementsByTagName('outerBoundaryIs')[0] || polygon;
      const c = kmlCoords(outer.getElementsByTagName('coordinates')[0]?.textContent);
      if (c.length >= 3) features.push(polygonFeature(c, props));
    } else {
      // MultiGeometry: collect each direct geometry child.
      for (const child of Array.from(pm.querySelectorAll('MultiGeometry > Point, MultiGeometry > LineString, MultiGeometry > Polygon'))) {
        if (child.tagName === 'Point') {
          const c = kmlCoords(child.getElementsByTagName('coordinates')[0]?.textContent)[0];
          if (c) features.push(pointFeature(c[0], c[1], props));
        } else if (child.tagName === 'LineString') {
          const c = kmlCoords(child.getElementsByTagName('coordinates')[0]?.textContent);
          if (c.length >= 2) features.push(lineFeature(c, props));
        } else {
          const outer = child.getElementsByTagName('outerBoundaryIs')[0] || child;
          const c = kmlCoords(outer.getElementsByTagName('coordinates')[0]?.textContent);
          if (c.length >= 3) features.push(polygonFeature(c, props));
        }
      }
    }
  }
  if (!features.length) throw new Error('No Point, LineString or Polygon placemarks were found in the KML file.');
  return { type: 'FeatureCollection', features };
}

/** Parse GPX waypoints, routes and tracks. */
export function parseGpx(text: string): GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>> {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('The GPX file could not be parsed.');
  const features: GisFeature[] = [];
  const latLng = (el: Element): [number, number] | null => {
    const lat = Number(el.getAttribute('lat'));
    const lon = Number(el.getAttribute('lon'));
    return Number.isFinite(lat) && Number.isFinite(lon) ? [lon, lat] : null;
  };
  for (const wpt of Array.from(doc.getElementsByTagName('wpt'))) {
    const c = latLng(wpt);
    if (!c) continue;
    const props: Record<string, unknown> = { name: textOf(wpt, 'name') || 'Waypoint' };
    const desc = textOf(wpt, 'desc');
    if (desc) props.description = desc;
    features.push(pointFeature(c[0], c[1], props));
  }
  for (const rte of Array.from(doc.getElementsByTagName('rte'))) {
    const coords = Array.from(rte.getElementsByTagName('rtept')).map(latLng).filter((c): c is [number, number] => Boolean(c));
    if (coords.length >= 2) features.push(lineFeature(coords, { name: textOf(rte, 'name') || 'Route' }));
  }
  for (const trk of Array.from(doc.getElementsByTagName('trk'))) {
    const trkName = textOf(trk, 'name') || 'Track';
    const segs = Array.from(trk.getElementsByTagName('trkseg'));
    segs.forEach((seg, i) => {
      const coords = Array.from(seg.getElementsByTagName('trkpt')).map(latLng).filter((c): c is [number, number] => Boolean(c));
      if (coords.length >= 2) features.push(lineFeature(coords, { name: segs.length > 1 ? `${trkName} (${i + 1})` : trkName }));
    });
    if (!segs.length) {
      const coords = Array.from(trk.getElementsByTagName('trkpt')).map(latLng).filter((c): c is [number, number] => Boolean(c));
      if (coords.length >= 2) features.push(lineFeature(coords, { name: trkName }));
    }
  }
  if (!features.length) throw new Error('No waypoints, routes or tracks were found in the GPX file.');
  return { type: 'FeatureCollection', features };
}

function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === delimiter) { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); field = ''; if (row.some((c) => c.trim() !== '')) rows.push(row); row = []; }
    else if (ch !== '\r') field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

/** Parse CSV with lat/lon columns (latitude, longitude, lat, lng, y, x). */
export function parseCsv(text: string): GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>> {
  const firstLine = text.split(/\r?\n/).find((l) => l.trim()) || '';
  const delimiter = firstLine.includes('\t') ? '\t' : firstLine.split(';').length > firstLine.split(',').length ? ';' : ',';
  const rows = parseCsvRows(text.replace(/^\uFEFF/, ''), delimiter);
  if (rows.length < 2) throw new Error('The CSV file needs a header row and at least one data row.');
  const headers = rows[0].map((h) => h.trim());
  const latIdx = headers.findIndex((h) => /^(lat|latitude|y)$/i.test(h));
  const lonIdx = headers.findIndex((h) => /^(lon|lng|long|longitude|x)$/i.test(h));
  if (latIdx < 0 || lonIdx < 0) throw new Error('CSV must include latitude and longitude columns (lat/lon, latitude/longitude or x/y).');
  const features: GisFeature[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const lat = Number(cells[latIdx]?.trim());
    const lng = Number(cells[lonIdx]?.trim());
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) continue;
    const props: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      if (i === latIdx || i === lonIdx || !h) return;
      props[h] = cells[i] ?? '';
    });
    features.push(pointFeature(lng, lat, props));
  }
  if (!features.length) throw new Error('No rows with valid WGS84 latitude/longitude values were found.');
  return { type: 'FeatureCollection', features };
}

/** Parse a zipped Shapefile (.zip with .shp/.dbf/.prj) using shpjs. */
export async function parseShapefile(buffer: ArrayBuffer): Promise<GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>>> {
  const mod = (await import('shpjs')) as unknown as { default?: (b: ArrayBuffer) => Promise<unknown> } & ((b: ArrayBuffer) => Promise<unknown>);
  const shp = mod.default || mod;
  const result = await shp(buffer);
  const collection = Array.isArray(result) ? result[0] : result;
  return normalizeFeatureCollection(collection);
}

/** Parse an uploaded geospatial file by extension. Throws a clear error for unsupported types. */
export async function parseGeoFile(file: File): Promise<{ fc: GeoJSON.FeatureCollection<GisGeometry, Record<string, unknown>>; format: string }> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext === 'gpkg' || ext === 'geopackage') throw new Error('GeoPackage (.gpkg) import is not supported in this build. Convert it to GeoJSON first.');
  if (ext === 'geojson' || ext === 'json') return { fc: normalizeFeatureCollection(JSON.parse(await file.text())), format: 'GeoJSON' };
  if (ext === 'kml') return { fc: parseKml(await file.text()), format: 'KML' };
  if (ext === 'gpx') return { fc: parseGpx(await file.text()), format: 'GPX' };
  if (ext === 'csv' || ext === 'tsv' || ext === 'txt') return { fc: parseCsv(await file.text()), format: 'CSV' };
  if (ext === 'zip' || ext === 'shp') {
    if (file.size > 60 * 1024 * 1024) throw new Error('Shapefile archives larger than 60 MB are not supported in the browser.');
    return { fc: await parseShapefile(await file.arrayBuffer()), format: 'Shapefile' };
  }
  throw new Error(`Unsupported file type ".${ext}". Supported: GeoJSON, KML, GPX, CSV, zipped Shapefile.`);
}

/* ── Exporters ────────────────────────────────────────────────────────────── */

function xmlEscape(value: unknown): string {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function allFeatures(layers: GisLayer[]): { layer: GisLayer; feature: GisFeature }[] {
  return layers.filter((l) => l.visible).flatMap((layer) => layer.fc.features.map((feature) => ({ layer, feature })));
}

export function exportLayersAsGeoJson(layers: GisLayer[], name = 'mapverse-export'): string {
  const fc = {
    type: 'FeatureCollection',
    name,
    features: layers.filter((l) => l.visible).flatMap((l) => l.fc.features.map((f) => ({ ...f, properties: { ...f.properties, _layer: l.name } }))),
  };
  return JSON.stringify(fc, null, 2);
}

export function exportLayersAsKml(layers: GisLayer[], name = 'MAPVERSE X Export'): string {
  const parts: string[] = [];
  for (const { layer, feature } of allFeatures(layers)) {
    const title = String(feature.properties?.name || feature.properties?.title || layer.name);
    const g = feature.geometry;
    let geom = '';
    if (g.type === 'Point') geom = `<Point><coordinates>${g.coordinates[0]},${g.coordinates[1]},0</coordinates></Point>`;
    else if (g.type === 'MultiPoint') geom = `<MultiGeometry>${g.coordinates.map((c) => `<Point><coordinates>${c[0]},${c[1]},0</coordinates></Point>`).join('')}</MultiGeometry>`;
    else if (g.type === 'LineString') geom = `<LineString><tessellate>1</tessellate><coordinates>${g.coordinates.map((c) => `${c[0]},${c[1]},0`).join(' ')}</coordinates></LineString>`;
    else if (g.type === 'MultiLineString') geom = `<MultiGeometry>${g.coordinates.map((line) => `<LineString><coordinates>${line.map((c) => `${c[0]},${c[1]},0`).join(' ')}</coordinates></LineString>`).join('')}</MultiGeometry>`;
    else if (g.type === 'Polygon') geom = `<Polygon><outerBoundaryIs><LinearRing><coordinates>${g.coordinates[0].map((c) => `${c[0]},${c[1]},0`).join(' ')}</coordinates></LinearRing></outerBoundaryIs>${g.coordinates.slice(1).map((hole) => `<innerBoundaryIs><LinearRing><coordinates>${hole.map((c) => `${c[0]},${c[1]},0`).join(' ')}</coordinates></LinearRing></innerBoundaryIs>`).join('')}</Polygon>`;
    else if (g.type === 'MultiPolygon') geom = `<MultiGeometry>${g.coordinates.map((poly) => `<Polygon><outerBoundaryIs><LinearRing><coordinates>${poly[0].map((c) => `${c[0]},${c[1]},0`).join(' ')}</coordinates></LinearRing></outerBoundaryIs></Polygon>`).join('')}</MultiGeometry>`;
    if (!geom) continue;
    parts.push(`<Placemark><name>${xmlEscape(title)}</name><description>${xmlEscape(layer.name)}</description>${geom}</Placemark>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${xmlEscape(name)}</name>${parts.join('\n')}</Document></kml>`;
}

export function exportLayersAsGpx(layers: GisLayer[], name = 'MAPVERSE X Export'): string {
  const wpts: string[] = [];
  const trks: string[] = [];
  let n = 0;
  for (const { layer, feature } of allFeatures(layers)) {
    const title = xmlEscape(feature.properties?.name || layer.name);
    n++;
    const g = feature.geometry;
    if (g.type === 'Point') wpts.push(`<wpt lat="${g.coordinates[1]}" lon="${g.coordinates[0]}"><name>${title}</name></wpt>`);
    else if (g.type === 'MultiPoint') g.coordinates.forEach((c, i) => wpts.push(`<wpt lat="${c[1]}" lon="${c[0]}"><name>${title} ${i + 1}</name></wpt>`));
    else if (g.type === 'LineString') trks.push(`<trk><name>${title}</name><trkseg>${g.coordinates.map((c) => `<trkpt lat="${c[1]}" lon="${c[0]}"/>`).join('')}</trkseg></trk>`);
    else if (g.type === 'MultiLineString') g.coordinates.forEach((line, i) => trks.push(`<trk><name>${title} ${i + 1}</name><trkseg>${line.map((c) => `<trkpt lat="${c[1]}" lon="${c[0]}"/>`).join('')}</trkseg></trk>`));
    else if (g.type === 'Polygon') trks.push(`<trk><name>${title} (boundary)</name><trkseg>${g.coordinates[0].map((c) => `<trkpt lat="${c[1]}" lon="${c[0]}"/>`).join('')}</trkseg></trk>`);
    else if (g.type === 'MultiPolygon') g.coordinates.forEach((poly, i) => trks.push(`<trk><name>${title} ${i + 1} (boundary)</name><trkseg>${poly[0].map((c) => `<trkpt lat="${c[1]}" lon="${c[0]}"/>`).join('')}</trkseg></trk>`));
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="MAPVERSE X" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${xmlEscape(name)}</name></metadata>${wpts.join('')}${trks.join('')}</gpx>`;
}

export function exportLayersAsCsv(layers: GisLayer[]): string {
  const header = ['layer', 'name', 'category', 'description', 'geometry_type', 'lat', 'lon'];
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [header.join(',')];
  for (const { layer, feature } of allFeatures(layers)) {
    const p = feature.properties || {};
    const g = feature.geometry;
    let point: [number, number] | null = null;
    if (g.type === 'Point') point = g.coordinates as [number, number];
    else {
      try { point = (turf.centroid(feature as never).geometry.coordinates as [number, number]); } catch { point = null; }
    }
    if (!point) continue;
    lines.push([layer.name, p.name ?? p.title ?? '', p.category ?? '', p.description ?? '', g.type, point[1].toFixed(6), point[0].toFixed(6)].map(esc).join(','));
  }
  if (lines.length === 1) throw new Error('There are no visible features to export.');
  return lines.join('\n');
}

/* ── Measurements and analysis ────────────────────────────────────────────── */

export function layerMetrics(layer: GisLayer): LayerMetrics {
  const m: LayerMetrics = { features: layer.fc.features.length, points: 0, lines: 0, polygons: 0, lengthM: 0, areaM2: 0 };
  for (const f of layer.fc.features) {
    const t = f.geometry.type;
    if (t === 'Point' || t === 'MultiPoint') { m.points += t === 'Point' ? 1 : f.geometry.coordinates.length; continue; }
    if (t === 'LineString') { m.lines++; m.lengthM += Number(turf.length(f as never, { units: 'meters' })) || 0; }
    else if (t === 'MultiLineString') {
      m.lines += f.geometry.coordinates.length;
      f.geometry.coordinates.forEach((line) => { m.lengthM += Number(turf.length(turf.lineString(line), { units: 'meters' })) || 0; });
    } else if (t === 'Polygon') {
      m.polygons++;
      const ring = f.geometry.coordinates[0] || [];
      if (ring.length >= 3) m.lengthM += Number(turf.length(turf.lineString(ring), { units: 'meters' })) || 0;
      try { m.areaM2 += Number(turf.area(f as never)) || 0; } catch { /* invalid ring */ }
    } else if (t === 'MultiPolygon') {
      m.polygons += f.geometry.coordinates.length;
      f.geometry.coordinates.forEach((poly) => {
        const ring = poly[0] || [];
        if (ring.length >= 3) m.lengthM += Number(turf.length(turf.lineString(ring), { units: 'meters' })) || 0;
        try { m.areaM2 += Number(turf.area(turf.polygon(poly) as never)) || 0; } catch { /* invalid ring */ }
      });
    }
  }
  return m;
}

export function formatArea(m2: number): string {
  if (!Number.isFinite(m2)) return '—';
  if (m2 >= 1_000_000) return `${(m2 / 1_000_000).toFixed(2)} km²`;
  if (m2 >= 10_000) return `${(m2 / 10_000).toFixed(2)} ha`;
  return `${m2.toFixed(0)} m²`;
}

export function featureBounds(fc: GeoJSON.FeatureCollection): [number, number, number, number] | null {
  if (!fc.features.length) return null;
  try {
    const b = turf.bbox(fc as never) as [number, number, number, number];
    if (b.every(Number.isFinite)) return b;
  } catch { /* ignore */ }
  return null;
}

/** Buffer all Point features in the chosen layers. Returns polygon features and a count of skipped non-point features. */
export function bufferPointLayers(layers: GisLayer[], radiusMeters: number): { features: GisFeature[]; buffered: number; skipped: number } {
  const features: GisFeature[] = [];
  let buffered = 0;
  let skipped = 0;
  for (const layer of layers) {
    if (!layer.visible) continue;
    for (const f of layer.fc.features) {
      if (f.geometry.type !== 'Point') { skipped++; continue; }
      try {
        const b = turf.buffer(f as never, radiusMeters / 1000, { units: 'kilometers', steps: 32 }) as GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> | undefined;
        if (!b) { skipped++; continue; }
        features.push({ type: 'Feature', properties: { ...f.properties, _source: layer.name, buffer_m: radiusMeters }, geometry: b.geometry });
        buffered++;
      } catch { skipped++; }
    }
  }
  return { features, buffered, skipped };
}

/** Count points from pointLayers that fall inside polygons from polygonLayers. */
export function pointInPolygonAnalysis(pointLayers: GisLayer[], polygonLayers: GisLayer[]): { polygons: { name: string; layer: string; count: number }[]; pointsChecked: number; totalInside: number } {
  const polys: { name: string; layer: string; geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon; count: number }[] = [];
  for (const layer of polygonLayers) {
    if (!layer.visible) continue;
    layer.fc.features.forEach((f, i) => {
      if (f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon') {
        polys.push({ name: String(f.properties?.name || `${layer.name} ${i + 1}`), layer: layer.name, geometry: f.geometry, count: 0 });
      }
    });
  }
  let pointsChecked = 0;
  let totalInside = 0;
  for (const layer of pointLayers) {
    if (!layer.visible) continue;
    for (const f of layer.fc.features) {
      if (f.geometry.type !== 'Point') continue;
      pointsChecked++;
      let insideAny = false;
      for (const poly of polys) {
        try {
          if (turf.booleanPointInPolygon(f as never, poly.geometry as never)) { poly.count++; insideAny = true; }
        } catch { /* invalid geometry */ }
      }
      if (insideAny) totalInside++;
    }
  }
  return { polygons: polys.map(({ name, layer, count }) => ({ name, layer, count })), pointsChecked, totalInside };
}

/* ── Coordinate conversion ────────────────────────────────────────────────── */

export function ddToDms(value: number, axis: 'lat' | 'lng'): string {
  if (!Number.isFinite(value)) return '—';
  const hemi = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minFull = (abs - deg) * 60;
  const min = Math.floor(minFull);
  const sec = (minFull - min) * 60;
  return `${deg}° ${String(min).padStart(2, '0')}′ ${sec.toFixed(2).padStart(5, '0')}″ ${hemi}`;
}

export function dmsToDd(input: string, axis: 'lat' | 'lng'): number | null {
  const s = input.trim().replace(/[″"]/g, '"').replace(/[′’]/g, "'").replace(/[°º]/g, ' ');
  // Accept e.g. 52 31 12.4 N, 52°31'12.4"N, 52.5200, or plain signed decimal.
  const plain = Number(s);
  if (Number.isFinite(plain)) return validAxis(plain, axis) ? plain : null;
  const m = s.match(/^([+-]?\d+(?:\.\d+)?)[\s'"]+(\d+(?:\.\d+)?)?[\s'"]*(\d+(?:\.\d+)?)?["']?\s*([NSEWnsew])?$/);
  if (!m) return null;
  const deg = Math.abs(Number(m[1]));
  const min = Number(m[2] || 0);
  const sec = Number(m[3] || 0);
  const hemi = (m[4] || '').toUpperCase();
  if (min >= 60 || sec >= 60) return null;
  let value = deg + min / 60 + sec / 3600;
  if ((m[1] || '').startsWith('-') || hemi === 'S' || hemi === 'W') value = -value;
  return validAxis(value, axis) ? value : null;
}

function validAxis(value: number, axis: 'lat' | 'lng'): boolean {
  return axis === 'lat' ? Math.abs(value) <= 90 : Math.abs(value) <= 180;
}

/* ── Local export history ─────────────────────────────────────────────────── */

export type LocalExportRecord = { id: string; name: string; kind: string; bytes: number; createdAt: string; source: string };

export function readLocalExports(): LocalExportRecord[] {
  try {
    const raw = JSON.parse(localStorage.getItem(EXPORTS_STORAGE_KEY) || '[]') as LocalExportRecord[];
    return Array.isArray(raw) ? raw.filter((r) => r && r.id && r.name) : [];
  } catch {
    return [];
  }
}

export function recordLocalExport(name: string, kind: string, bytes: number, source = 'MAPVERSE X'): LocalExportRecord[] {
  const next: LocalExportRecord[] = [{ id: `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`, name, kind, bytes, createdAt: new Date().toISOString(), source }, ...readLocalExports()].slice(0, 40);
  try { localStorage.setItem(EXPORTS_STORAGE_KEY, JSON.stringify(next)); } catch { /* storage full or private mode */ }
  return next;
}

export function clearLocalExports(): void {
  try { localStorage.removeItem(EXPORTS_STORAGE_KEY); } catch { /* ignore */ }
}
