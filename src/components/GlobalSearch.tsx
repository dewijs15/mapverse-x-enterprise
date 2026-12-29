import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Clock, Crosshair, MapPin, Search, X } from 'lucide-react';
import { api, qs } from '../lib/api';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useAppStore } from '../store/appStore';
import type { Place, PlacesResponse } from '../lib/types';
import { CategoryIcon, CategoryDot } from './CategoryIcon';
import { categoryLabel } from '../lib/categories';
import { parseLatLng } from '../lib/format';

export function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebouncedValue(query.trim(), 280);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const removeRecentSearch = useAppStore((s) => s.removeRecentSearch);
  const clearRecent = useAppStore((s) => s.clearRecent);

  const resultsQuery = useQuery({
    queryKey: ['global-search', debounced],
    queryFn: () => api.get<PlacesResponse>(`/api/search${qs({ q: debounced, limit: 6 })}`),
    enabled: open && debounced.length >= 2,
    staleTime: 60_000,
    retry: 0,
  });
  const results = resultsQuery.data?.results || [];
  const coords = parseLatLng(query);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    setActive(-1);
  }, [debounced]);

  const goToPlace = (place: Place) => {
    addRecentSearch(place);
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
    navigate(
      `/explore?q=${encodeURIComponent(place.name)}&lat=${place.lat}&lng=${place.lng}&zoom=13.5&focus=1&place=${encodeURIComponent(place.name)}`,
    );
  };

  const submit = () => {
    const q = query.trim();
    if (!q) return;
    if (coords) {
      setOpen(false);
      navigate(`/explore?lat=${coords.lat}&lng=${coords.lng}&zoom=14&focus=1&label=${encodeURIComponent('Dropped coordinates')}`);
      setQuery('');
      return;
    }
    if (active >= 0 && results[active]) return goToPlace(results[active]);
    if (results.length === 1) return goToPlace(results[0]);
    setOpen(false);
    navigate(`/explore?q=${encodeURIComponent(q)}`);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length) setActive((a) => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length) setActive((a) => (a <= 0 ? results.length - 1 : a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };

  const showDropdown = open;
  const q = query.trim();

  return (
    <div ref={wrapRef} className="relative min-w-0 flex-1 sm:max-w-[540px]">
      <div className="relative">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)]" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onInputKeyDown}
          placeholder="Search places, addresses or coordinates…"
          aria-label="Global search"
          className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-16 text-[13px] text-[var(--text)] outline-none transition-all placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_3px_var(--accent-soft)]"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {query && (
            <button type="button" className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-faint)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Clear search">
              <X size={13} />
            </button>
          )}
          <span className="kbd hidden sm:inline-flex">⌘K</span>
        </div>
      </div>

      {showDropdown && (
        <div className="glass-strong animate-in absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[min(70vh,520px)] overflow-y-auto rounded-2xl p-2 sm:w-[540px]">
          {q.length < 2 ? (
            <>
              <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
                <span className="eyebrow">Recent searches</span>
                {recentSearches.length > 0 && (
                  <button type="button" className="text-[11px] text-[var(--text-faint)] hover:text-[var(--text)]" onClick={clearRecent}>
                    Clear all
                  </button>
                )}
              </div>
              {recentSearches.length === 0 ? (
                <div className="px-2 pb-2 pt-1">
                  <p className="text-[12px] leading-relaxed text-[var(--text-muted)]">
                    Search for a city, street, business or landmark. You can also paste coordinates such as <span className="font-mono text-[11px] text-[var(--text-soft)]">48.8584, 2.2945</span>.
                  </p>
                </div>
              ) : (
                recentSearches.slice(0, 6).map((p) => (
                  <div key={p.id} className="group flex items-center rounded-xl hover:bg-[var(--surface-hover)]">
                    <button type="button" className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2 text-left" onClick={() => goToPlace(p)}>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)]" style={{ color: categoryLabel(p.category) ? undefined : undefined }}>
                        <CategoryIcon category={p.category} size={15} className="text-[var(--text-muted)]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] font-medium text-[var(--text)]">{p.name}</span>
                        <span className="block truncate text-[11px] text-[var(--text-muted)]">{p.address || categoryLabel(p.category)}</span>
                      </span>
                    </button>
                    <button type="button" className="mr-1 flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-faint)] opacity-0 hover:bg-[var(--surface)] hover:text-[var(--text)] group-hover:opacity-100" onClick={() => removeRecentSearch(p.id)} aria-label={`Remove ${p.name} from recent searches`}>
                      <X size={12} />
                    </button>
                  </div>
                ))
              )}
              <div className="mt-1 flex items-center gap-2 border-t border-[var(--border)] px-2 pb-1 pt-2 text-[10.5px] text-[var(--text-faint)]">
                <Clock size={11} /> Search history is stored on this device.
              </div>
            </>
          ) : (
            <>
              {coords && (
                <button type="button" className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-[var(--surface-hover)]" onClick={submit}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]"><Crosshair size={15} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-medium text-[var(--text)]">Go to {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>
                    <span className="block text-[11px] text-[var(--text-muted)]">Coordinates</span>
                  </span>
                  <ArrowUpRight size={13} className="text-[var(--text-faint)]" />
                </button>
              )}
              {resultsQuery.isLoading && (
                <div className="space-y-1 px-2 py-1.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3 py-1.5">
                      <div className="skeleton h-8 w-8 rounded-lg" />
                      <div className="flex-1 space-y-1.5">
                        <div className="skeleton h-3 w-2/3" />
                        <div className="skeleton h-2.5 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {resultsQuery.isError && (
                <div className="px-2 py-3 text-[12px] text-[var(--danger)]">
                  Search is unavailable right now. {resultsQuery.error instanceof Error ? resultsQuery.error.message : 'Try again.'}
                </div>
              )}
              {!resultsQuery.isLoading && !resultsQuery.isError && results.length === 0 && !coords && (
                <div className="px-2 py-5 text-center">
                  <div className="text-[13px] font-medium text-[var(--text)]">No places found for “{q}”</div>
                  <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">Check the spelling, try a nearby city, or press Enter to search the map.</p>
                </div>
              )}
              {results.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => goToPlace(p)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${active === i ? 'bg-[var(--surface-hover)]' : 'hover:bg-[var(--surface-hover)]'}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--text-muted)]">
                    <CategoryIcon category={p.category} size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--text)]">
                      <span className="truncate">{p.name}</span>
                      <span className="badge shrink-0">{categoryLabel(p.category)}</span>
                    </span>
                    <span className="block truncate text-[11px] text-[var(--text-muted)]">{p.address || 'Address not supplied by the geocoder'}</span>
                  </span>
                  <ArrowUpRight size={13} className="shrink-0 text-[var(--text-faint)]" />
                </button>
              ))}
              {q.length === 2 && resultsQuery.isFetching && <div className="px-2 py-2 text-[11px] text-[var(--text-faint)]">Searching…</div>}
              <div className="mt-1 flex items-center justify-between gap-2 border-t border-[var(--border)] px-2 pb-1 pt-2 text-[10.5px] text-[var(--text-faint)]">
                <span className="flex items-center gap-1.5"><MapPin size={11} /> {resultsQuery.data?.provider ? `Geocoding: ${resultsQuery.data.provider}` : 'Photon + Nominatim'} · © OpenStreetMap contributors</span>
                <span className="hidden sm:inline">↑↓ to move · Enter to open</span>
              </div>
            </>
          )}
        </div>
      )}
      <span className="hidden"><CategoryDot /></span>
    </div>
  );
}
