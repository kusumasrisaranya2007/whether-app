/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import SearchPanel from './components/SearchPanel';
import WeatherDisplay from './components/WeatherDisplay';
import LogConsole from './components/LogConsole';
import RawJsonViewer from './components/RawJsonViewer';
import { Location, WeatherData, NetworkLog } from './types';
import { CloudSun, Sun, Moon, Database, Terminal, ShieldAlert, Cpu, Layers } from 'lucide-react';

const RECENT_KEYS = 'clean_weather_presets_history_v1';
const THEME_KEYS = 'clean_weather_theme_preference';

export default function App() {
  const [activeLocation, setActiveLocation] = useState<Location | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [recentLocations, setRecentLocations] = useState<Location[]>([]);
  const [networkLogs, setNetworkLogs] = useState<NetworkLog[]>([]);
  const [activeTelemetryTab, setActiveTelemetryTab] = useState<'TELEMETRY' | 'PAYLOAD'>('TELEMETRY');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Initialize theme from preference
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEYS);
      if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
      } else {
        setDarkMode(false);
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.warn('Could not read theme preference:', e);
    }
  }, []);

  // Set theme handler
  const toggleTheme = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(THEME_KEYS, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(THEME_KEYS, 'light');
    }
  };

  // Load search history from localStorage on mount
  useEffect(() => {
    try {
      const persisted = localStorage.getItem(RECENT_KEYS);
      if (persisted) {
        setRecentLocations(JSON.parse(persisted));
      }
    } catch (e) {
      console.warn('Could not retrieve cached search history:', e);
    }
  }, []);

  // Network logs trackers
  const handleAddLog = useCallback((log: NetworkLog) => {
    setNetworkLogs((prev) => [log, ...prev].slice(0, 50));
  }, []);

  const handleUpdateLog = useCallback((id: string, updates: Partial<NetworkLog>) => {
    setNetworkLogs((prev) =>
      prev.map((log) => (log.id === id ? { ...log, ...updates } : log))
    );
  }, []);

  // History management
  const handleAddRecent = useCallback((loc: Location) => {
    setRecentLocations((prev) => {
      const filtered = prev.filter((item) => item.id !== loc.id && item.name !== loc.name);
      const updated = [loc, ...filtered].slice(0, 10);
      try {
        localStorage.setItem(RECENT_KEYS, JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed to cache selected location:', err);
      }
      return updated;
    });
  }, []);

  const handleClearRecent = useCallback(() => {
    try {
      localStorage.removeItem(RECENT_KEYS);
    } catch (e) {
      console.warn('Failed to clear cached locations:', e);
    }
    setRecentLocations([]);
  }, []);

  const handleClearLogs = useCallback(() => {
    setNetworkLogs([]);
  }, []);

  // Fetch weather metrics with async/await
  const fetchWeatherMetrics = useCallback(async (loc: Location) => {
    setLoading(true);
    setFetchError(null);

    const logId = String(Date.now());
    const startTime = Date.now();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;

    // Create log trace
    handleAddLog({
      id: logId,
      timestamp: new Date().toLocaleTimeString(),
      method: 'GET',
      url,
      status: 'PENDING'
    });

    try {
      const response = await fetch(url);
      const durationMs = Date.now() - startTime;

      if (!response.ok) {
        throw new Error(`RESTful API returned HTTP failure [${response.status}]`);
      }

      const data: WeatherData = await response.json();
      const rawSize = Math.round(JSON.stringify(data).length / 102.4) / 10 + ' KB';

      // Record successful fetch operation
      handleUpdateLog(logId, {
        status: response.status,
        statusText: response.statusText,
        durationMs,
        responseSize: rawSize,
        payload: { target_city: loc.name, coords: [loc.latitude, loc.longitude], current: data.current }
      });

      setWeatherData(data);
      handleAddRecent(loc);
    } catch (err: any) {
      const durationMs = Date.now() - startTime;
      const errorMessage = err?.message || 'Remote request timed out. Please check network connection.';
      
      setFetchError(errorMessage);

      // Record failed fetch operation
      handleUpdateLog(logId, {
        status: 'ERROR',
        durationMs,
        payload: { error_message: err?.toString() }
      });
    } finally {
      setLoading(false);
    }
  }, [handleAddLog, handleUpdateLog, handleAddRecent]);

  const handleRefreshCurrent = () => {
    if (activeLocation) {
      fetchWeatherMetrics(activeLocation);
    }
  };

  const handleSelectLocation = (loc: Location) => {
    setActiveLocation(loc);
    fetchWeatherMetrics(loc);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 flex flex-col pb-12">
      {/* Upper Navigation Header */}
      <header className="border-b border-slate-200 dark:border-slate-900 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 px-4 py-3.5 select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo brand & custom dynamic indicators */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-sky-500 text-white p-2 rounded-xl shadow-md shadow-indigo-600/10">
              <CloudSun className="w-5.5 h-5.5" />
            </div>
            
            <div>
              <div className="flex items-center gap-1.5 leading-none mb-0.5">
                <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold px-1.5 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900/40">
                  METEO CORE
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h1 className="text-xl font-display font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-none">
                Weather Dashboard
              </h1>
            </div>
          </div>

          {/* Core controls & Theme togglers */}
          <div className="flex items-center gap-4">
            
            {/* Quick telemetry indicators */}
            <div className="hidden lg:flex items-center gap-5 text-xs text-slate-400 dark:text-slate-500 border-r border-slate-200 dark:border-slate-800 pr-5">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-500 dark:text-slate-400">Services:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Online</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-500 dark:text-slate-400">Endpoint:</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-medium select-all">Open-Meteo v1</span>
              </div>
            </div>

            {/* Dark & Light Theme Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-650 dark:text-slate-300 transition-all cursor-pointer"
              title={darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-indigo-600" />}
            </button>

          </div>
        </div>
      </header>

      {/* Primary Dashboard Container */}
      <main className="max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6 flex-1">
        
        {/* Extreme Alerts Display (Severe storm codes) */}
        {weatherData && [95, 96, 99, 82].includes(weatherData.current.weather_code) && (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 p-4.5 rounded-2xl flex items-start gap-3.5 shadow-sm">
            <div className="bg-rose-100 dark:bg-rose-900/40 p-2.5 rounded-xl text-rose-600 dark:text-rose-400">
              <ShieldAlert className="w-5.5 h-5.5" />
            </div>
            <div>
              <strong className="text-rose-800 dark:text-rose-450 font-semibold text-sm block mb-0.5">Severe Atmospheric Warning</strong>
              <span className="text-rose-700 dark:text-rose-400 text-xs leading-relaxed opacity-95">
                Electrical thunderstorm activity, flash precipitation, or damaging winter hail is currently detected in this geocode sector.
              </span>
            </div>
          </div>
        )}

        {/* Multi-grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
          
          {/* Controls Panel (1/4 columns wide) */}
          <div className="lg:col-span-1">
            <SearchPanel
              activeLocation={activeLocation}
              onSelectLocation={handleSelectLocation}
              recentLocations={recentLocations}
              onClearRecent={handleClearRecent}
              onAddLog={handleAddLog}
            />
          </div>

          {/* Primary metrics workspace (3/4 columns wide) */}
          <div className="lg:col-span-3">
            <WeatherDisplay
              data={weatherData}
              location={activeLocation}
              loading={loading}
              error={fetchError}
              onRefresh={handleRefreshCurrent}
            />
          </div>

        </div>

        {/* API payloads toggle workspace panels */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          
          {/* Diagnostic tab navigator menu */}
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-850 pb-3">
            <button
              onClick={() => setActiveTelemetryTab('TELEMETRY')}
              id="telemetry-tab-btn"
              className={`px-4 py-2 font-medium text-xs tracking-wider transition-all cursor-pointer flex items-center gap-2 rounded-xl ${
                activeTelemetryTab === 'TELEMETRY'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold shadow-sm'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>LOG TRACE ({networkLogs.length})</span>
            </button>

            <button
              onClick={() => setActiveTelemetryTab('PAYLOAD')}
              id="payload-tab-btn"
              className={`px-4 py-2 font-medium text-xs tracking-wider transition-all cursor-pointer flex items-center gap-2 rounded-xl ${
                activeTelemetryTab === 'PAYLOAD'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold shadow-sm'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>METEO JSON STREAM</span>
            </button>
          </div>

          {/* Dynamic Component renderers */}
          <div className="grid grid-cols-1">
            {activeTelemetryTab === 'TELEMETRY' ? (
              <LogConsole 
                logs={networkLogs} 
                onClear={handleClearLogs} 
              />
            ) : (
              <RawJsonViewer 
                data={weatherData} 
                title={activeLocation ? `JSON Stream payload for ${activeLocation.name}` : undefined}
              />
            )}
          </div>

        </div>

      </main>

      {/* Decorative clean footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-900 pt-6 text-slate-400 dark:text-slate-500 text-center select-none space-y-1">
        <p className="text-[11px] font-mono tracking-wide uppercase">
          Dynamic asynchronous geocode streams encrypted via HTTPS
        </p>
        <p className="text-[11px] font-sans">
          Meteo weather application &bull; Built as a modular modern React dashboard
        </p>
      </footer>
    </div>
  );
}
