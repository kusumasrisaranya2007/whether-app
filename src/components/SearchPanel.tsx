/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, History, Loader2, AlertCircle, Globe, MapPin } from 'lucide-react';
import { Location, NetworkLog } from '../types';

interface SearchPanelProps {
  activeLocation: Location | null;
  onSelectLocation: (loc: Location) => void;
  recentLocations: Location[];
  onClearRecent: () => void;
  onAddLog: (log: NetworkLog) => void;
}

// Fixed beautiful metropolitan city presets
const PRESET_LOCATIONS: Location[] = [
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.6917, country: 'Japan', admin1: 'Tokyo', country_code: 'JP' },
  { id: 2660646, name: 'Geneva', latitude: 46.2022, longitude: 6.1457, country: 'Switzerland', admin1: 'Geneva', country_code: 'CH' },
  { id: 3413829, name: 'Reykjavik', latitude: 64.1355, longitude: -21.8954, country: 'Iceland', admin1: 'Capital Region', country_code: 'IS' },
  { id: 360630, name: 'Cairo', latitude: 30.0626, longitude: 31.2497, country: 'Egypt', admin1: 'Cairo', country_code: 'EG' },
  { id: 1275339, name: 'Mumbai', latitude: 19.0760, longitude: 72.8777, country: 'India', admin1: 'Maharashtra', country_code: 'IN' }
];

export default function SearchPanel(props: SearchPanelProps) {
  const { activeLocation, onSelectLocation, recentLocations, onClearRecent, onAddLog } = props;
  const [query, setQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<Location[]>([]);

  // Auto-search default on load if nothing is selected
  useEffect(() => {
    if (!activeLocation && PRESET_LOCATIONS.length > 0) {
      onSelectLocation(PRESET_LOCATIONS[0]);
    }
  }, [activeLocation, onSelectLocation]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSearchResults([]);

    const logId = String(Date.now());
    const apiUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`;
    const startTime = Date.now();

    // Create a pending telemetry log
    onAddLog({
      id: logId,
      timestamp: new Date().toLocaleTimeString(),
      method: 'GET',
      url: apiUrl,
      status: 'PENDING'
    });

    try {
      const response = await fetch(apiUrl);
      const durationMs = Date.now() - startTime;
      
      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      const rawSize = Math.round(JSON.stringify(data).length / 102.4) / 10 + ' KB';

      // Record logs
      onAddLog({
        id: logId,
        timestamp: new Date().toLocaleTimeString(),
        method: 'GET',
        url: apiUrl,
        status: response.status,
        statusText: response.statusText,
        durationMs,
        responseSize: rawSize,
        payload: { query, results_count: data.results?.length || 0, data }
      });

      if (!data.results || data.results.length === 0) {
        setError(`No coordinates found for "${query}"`);
        return;
      }

      // Format location response
      const cleanedResults: Location[] = data.results.map((item: any) => ({
        id: item.id,
        name: item.name,
        latitude: item.latitude,
        longitude: item.longitude,
        country: item.country,
        admin1: item.admin1,
        country_code: item.country_code,
        timezone: item.timezone
      }));

      setSearchResults(cleanedResults);
    } catch (err: any) {
      const durationMs = Date.now() - startTime;
      setError(err?.message || 'Network error fetching locations. Please try again.');
      
      onAddLog({
        id: logId,
        timestamp: new Date().toLocaleTimeString(),
        method: 'GET',
        url: apiUrl,
        status: 'ERROR',
        durationMs,
        payload: { error_msg: err?.toString() }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 h-full flex flex-col justify-between">
      <div>
        {/* Search header text */}
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-display font-semibold text-slate-800 dark:text-slate-100">
            Search Location
          </h2>
        </div>

        {/* Input Form with modern accents */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-4" id="search-weather-form">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city..."
              className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-750 px-3 py-2 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 rounded-xl placeholder-slate-400 dark:placeholder-slate-500 font-sans"
            />
          </div>
          <button
            type="submit"
            id="query-submit-btn"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm px-4 rounded-xl flex items-center justify-center gap-1.5 focus:ring-2 focus:ring-indigo-500/20 active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Search</span>}
          </button>
        </form>

        {/* Dynamic loading ticker */}
        {loading && (
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-medium bg-indigo-50 dark:bg-indigo-950/30 p-2.5 rounded-xl mb-4">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Resolving coordinates in background...</span>
          </div>
        )}

        {/* Dynamic network errors block */}
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 p-3.5 rounded-xl mb-4 font-sans">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="w-4.5 h-4.5" />
              <strong className="text-sm font-semibold">Search Failed</strong>
            </div>
            <p className="text-xs opacity-90 leading-tight">{error}</p>
          </div>
        )}

        {/* Dynamic Search result picker */}
        {searchResults.length > 0 && (
          <div className="mb-5 space-y-1.5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1 mb-1 select-none">
              Matches Found ({searchResults.length})
            </div>
            <div className="grid grid-cols-1 gap-1 max-h-52 overflow-y-auto pr-1">
              {searchResults.map((loc) => {
                const isActive = activeLocation?.id === loc.id;
                return (
                  <button
                    key={`${loc.id}-${loc.latitude}`}
                    type="button"
                    onClick={() => {
                      onSelectLocation(loc);
                      setSearchResults([]);
                      setQuery('');
                    }}
                    className={`w-full text-left p-2.5 transition-all rounded-xl border text-xs flex items-center justify-between group cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50'
                        : 'bg-transparent border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-200 dark:hover:border-indigo-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-slate-400 inline" />
                        {loc.name}
                      </span>
                      <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                        {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country} ({loc.country_code})
                      </span>
                    </div>
                    <div className="shrink-0 text-right font-mono text-[10px] text-slate-400 group-hover:text-indigo-500">
                      lat {loc.latitude.toFixed(2)}<br />
                      lon {loc.longitude.toFixed(2)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Standard Preset Channels */}
        <div className="mb-4">
          <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1 mb-2 select-none">
            Popular Cities
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_LOCATIONS.map((loc) => {
              const isActive = activeLocation?.name === loc.name;
              return (
                <button
                  key={loc.id}
                  onClick={() => onSelectLocation(loc)}
                  className={`px-3 py-2 border text-left transition-all text-xs rounded-xl cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 border-indigo-600 text-white font-medium shadow-sm shadow-indigo-600/10'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                  title={`Query ${loc.name}`}
                >
                  <span className="block truncate font-medium">
                    📍 {loc.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* History Log Panel */}
      {recentLocations.length > 0 && (
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-4">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <History className="w-3.5 h-3.5" />
              Recent History
            </span>
            <button
              onClick={onClearRecent}
              id="clear-history-btn"
              className="text-[11px] font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
            {recentLocations.map((loc) => (
              <button
                key={`${loc.id}-recent`}
                onClick={() => onSelectLocation(loc)}
                className={`px-2.5 py-1 text-xs border rounded-lg transition-all cursor-pointer ${
                  activeLocation?.id === loc.id
                    ? 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/40'
                    : 'bg-transparent border-slate-150 dark:border-slate-800 text-slate-500 hover:text-indigo-600 hover:border-indigo-200'
                }`}
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
