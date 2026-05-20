/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, History, Loader2, AlertCircle, Globe, MapPin, Cpu } from 'lucide-react';
import { Location, NetworkLog } from '../types';

interface SearchPanelProps {
  activeLocation: Location | null;
  onSelectLocation: (loc: Location) => void;
  recentLocations: Location[];
  onClearRecent: () => void;
  onAddLog: (log: NetworkLog) => void;
}

// Fixed beautiful metropolitan city presets suited for cybernetic atmosphere
const PRESET_LOCATIONS: Location[] = [
  { id: 1850147, name: 'TOKYO SECTOR', latitude: 35.6895, longitude: 139.6917, country: 'Japan', admin1: 'Kanto', country_code: 'JP' },
  { id: 2660646, name: 'GENEVA NEXUS', latitude: 46.2022, longitude: 6.1457, country: 'Switzerland', admin1: 'Geneva', country_code: 'CH' },
  { id: 3413829, name: 'REYKJAVIK ICE', latitude: 64.1355, longitude: -21.8954, country: 'Iceland', admin1: 'Capital Region', country_code: 'IS' },
  { id: 360630, name: 'CAIRO SHIELD', latitude: 30.0626, longitude: 31.2497, country: 'Egypt', admin1: 'Cairo', country_code: 'EG' },
  { id: 1275339, name: 'MUMBAI CORES', latitude: 19.0760, longitude: 72.8777, country: 'India', admin1: 'Maharashtra', country_code: 'IN' }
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
        name: `${item.name.toUpperCase()} CORE`,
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
    <div className="glitch-border bg-slate-950 p-5 h-full flex flex-col justify-between font-mono">
      <div>
        {/* Search header text */}
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
          <MapPin className="w-4 h-4 text-[#00f0ff]" />
          <h2 className="text-xs font-bold text-[#00f0ff] uppercase tracking-wider">
            ATMOSPHERIC RADAR TARGETING
          </h2>
        </div>

        {/* Input Form with modern accents */}
        <form onSubmit={handleSearch} className="flex flex-col gap-2 mb-4" id="search-weather-form">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Input coordinates/city..."
              className="w-full bg-black text-[#00f0ff] border border-slate-800 px-3 py-1.5 pl-9 text-xs focus:outline-none focus:border-[#00f0ff] font-mono"
            />
          </div>
          <button
            type="submit"
            id="query-submit-btn"
            disabled={loading}
            className="w-full bg-[#00f0ff]/10 text-[#00f0ff] hover:bg-[#00f0ff] hover:text-black border border-[#00f0ff] font-bold text-xs py-2 cursor-pointer uppercase transition-all tracking-widest flex items-center justify-center gap-1.5"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>INITIATE ATMOSPHERIC RESOLUTION</span>}
          </button>
        </form>

        {/* Dynamic loading ticker */}
        {loading && (
          <div className="flex items-center gap-2 text-[#ff007f] text-[10px] font-bold bg-[#ff007f]/5 border border-[#ff007f]/30 p-2.5 rounded-none mb-4 select-none">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>COUPLING RADAR ENVELOPE IN REALTIME...</span>
          </div>
        )}

        {/* Dynamic network error blocks */}
        {error && (
          <div className="bg-black border border-[#ff007f] text-[#ff007f] p-3 text-xs mb-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="w-4 h-4" />
              <strong className="font-bold uppercase tracking-wider text-[11px]">DECRYPTION FAILURE</strong>
            </div>
            <p className="text-[10px] opacity-90 leading-tight block">{error}</p>
          </div>
        )}

        {/* Dynamic Search result picker */}
        {searchResults.length > 0 && (
          <div className="mb-5 space-y-1.5">
            <div className="text-[10px] font-bold text-[#00f0ff] uppercase tracking-widest pl-1 mb-1">
              DECRYPTED VECTOR MATCHES ({searchResults.length})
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
                    className={`w-full text-left p-2 transition-all border text-[11px] gap-2 flex items-center justify-between group cursor-pointer ${
                      isActive
                        ? 'bg-[#00f0ff]/15 text-[#00f0ff] border-[#00f0ff]'
                        : 'bg-black border-slate-900 text-slate-400 hover:border-[#00f0ff] hover:text-white'
                    }`}
                  >
                    <div className="truncate pr-1">
                      <span className="font-bold block truncate">
                        {loc.name}
                      </span>
                      <span className="text-[9px] text-slate-500 block truncate leading-none mt-0.5">
                        {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country.toUpperCase()}
                      </span>
                    </div>
                    <div className="shrink-0 text-right text-[9px] text-[#ff007f] leading-tight">
                      L.{loc.latitude.toFixed(2)}<br />
                      N.{loc.longitude.toFixed(2)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Standard Preset Channels */}
        <div className="mb-4">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1 mb-2 select-none">
            GLOBAL CORE PRESETS
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {PRESET_LOCATIONS.map((loc) => {
              const isActive = activeLocation?.name === loc.name;
              return (
                <button
                  key={loc.id}
                  onClick={() => onSelectLocation(loc)}
                  className={`px-3 py-1.5 border text-left text-xs uppercase cursor-pointer flex justify-between items-center transition-all ${
                    isActive
                      ? 'bg-[#ff007f]/20 border-[#ff007f] text-[#ff007f] font-bold'
                      : 'bg-black border-slate-900 text-slate-400 hover:bg-[#ff007f]/5 hover:border-[#ff007f] hover:text-white'
                  }`}
                  title={`Query ${loc.name}`}
                >
                  <span className="block truncate font-bold text-[11px]">
                    {loc.name}
                  </span>
                  <span className="text-[9px] text-slate-500">[{loc.country_code}]</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* History Log Panel */}
      {recentLocations.length > 0 && (
        <div className="border-t border-slate-900 pt-4 mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              PRIOR QUERIES
            </span>
            <button
              onClick={onClearRecent}
              id="clear-history-btn"
              className="text-[9px] font-bold text-slate-500 hover:text-[#ff007f] uppercase cursor-pointer"
            >
              PURGE HISTORY
            </button>
          </div>
          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
            {recentLocations.map((loc) => (
              <button
                key={`${loc.id}-recent`}
                onClick={() => onSelectLocation(loc)}
                className={`px-2 py-0.5 text-[9px] border uppercase transition-all cursor-pointer ${
                  activeLocation?.id === loc.id
                    ? 'bg-[#00f0ff]/10 text-[#00f0ff] border-[#00f0ff]'
                    : 'bg-black border-slate-900 text-slate-500 hover:text-[#00f0ff] hover:border-[#00f0ff]'
                }`}
              >
                {loc.name.replace(' CORE', '')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
