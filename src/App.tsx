/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import SearchPanel from './components/SearchPanel';
import WeatherDisplay from './components/WeatherDisplay';
import LogConsole from './components/LogConsole';
import RawJsonViewer from './components/RawJsonViewer';
import StorePanel from './components/StorePanel';
import { Location, WeatherData, NetworkLog, CartItem, Product } from './types';
import { 
  CloudSun, 
  Sun, 
  Moon, 
  Database, 
  Terminal, 
  ShieldAlert, 
  Cpu, 
  ShoppingBag, 
  Activity, 
  Sparkles,
  HelpCircle
} from 'lucide-react';

const RECENT_KEYS = 'clean_weather_presets_history_v1';
const THEME_KEYS = 'clean_weather_theme_preference';
const CART_KEYS = 'clean_weather_cart_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<'STORE' | 'RADAR' | 'CONSOLE'>('STORE');
  const [activeLocation, setActiveLocation] = useState<Location | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [recentLocations, setRecentLocations] = useState<Location[]>([]);
  const [networkLogs, setNetworkLogs] = useState<NetworkLog[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(true); // default dark for retro neon grid
  
  // E-Commerce cart state
  const [cart, setCart] = useState<CartItem[]>([]);

  // Initialize theme from preference
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEYS);
      if (savedTheme === 'light') {
        setDarkMode(false);
        document.documentElement.classList.remove('dark');
      } else {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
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

  // Load search history and cart from localStorage on mount
  useEffect(() => {
    try {
      const persisted = localStorage.getItem(RECENT_KEYS);
      if (persisted) {
        setRecentLocations(JSON.parse(persisted));
      }

      const persistedCart = localStorage.getItem(CART_KEYS);
      if (persistedCart) {
        setCart(JSON.parse(persistedCart));
      }
    } catch (e) {
      console.warn('Could not retrieve cached context records:', e);
    }
  }, []);

  // Save cart changes
  const saveCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    try {
      localStorage.setItem(CART_KEYS, JSON.stringify(updatedCart));
    } catch (e) {
      console.warn('Could not write cart records to disk:', e);
    }
  };

  // Cart operations
  const handleAddProductToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    let nextCart: CartItem[] = [];
    if (existing) {
      nextCart = cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: Math.min(product.stock, item.quantity + 1) } 
          : item
      );
    } else {
      nextCart = [...cart, { product, quantity: 1 }];
    }
    saveCart(nextCart);

    handleAddLog({
      id: String(Date.now()),
      timestamp: new Date().toLocaleTimeString(),
      method: 'POST',
      url: `/api/cart/add?product_id=${product.id}`,
      status: 200,
      statusText: 'OK',
      durationMs: 8,
      responseSize: '0.3 KB',
      payload: { product_name: product.name, added_qty: 1, current_cart_size: nextCart.length }
    });
  };

  const handleRemoveProductFromCart = (productId: string) => {
    const nextCart = cart.filter(item => item.product.id !== productId);
    saveCart(nextCart);

    handleAddLog({
      id: String(Date.now()),
      timestamp: new Date().toLocaleTimeString(),
      method: 'DELETE',
      url: `/api/cart/remove?product_id=${productId}`,
      status: 200,
      statusText: 'OK',
      durationMs: 5,
      responseSize: '0.2 KB',
      payload: { status: "Removed successfully", target_id: productId }
    });
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveProductFromCart(productId);
      return;
    }
    const targetItem = cart.find(item => item.product.id === productId);
    if (!targetItem) return;

    const finalQty = Math.min(targetItem.product.stock, quantity);
    const nextCart = cart.map(item => 
      item.product.id === productId ? { ...item, quantity: finalQty } : item
    );
    saveCart(nextCart);

    handleAddLog({
      id: String(Date.now()),
      timestamp: new Date().toLocaleTimeString(),
      method: 'PUT',
      url: `/api/cart/update?product_id=${productId}&quantity=${finalQty}`,
      status: 200,
      statusText: 'OK',
      durationMs: 7,
      responseSize: '0.3 KB',
      payload: { target_id: productId, requested_qty: quantity, assigned_qty: finalQty }
    });
  };

  const handleClearCartAndReset = () => {
    saveCart([]);
  };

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

  const ambientWeatherCode = weatherData ? weatherData.current.weather_code : null;
  const ambientCelsius = weatherData ? weatherData.current.temperature_2m : null;

  return (
    <div className="min-h-screen bg-[#050508] text-[#00f0ff] font-sans flex flex-col pb-12">
      {/* Upper Navigation Header */}
      <header className="border-b-2 border-[#00f0ff] bg-black sticky top-0 z-40 px-4 py-3 select-none">
        <div className="scanlines absolute inset-0 opacity-10 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
          
          {/* Logo brand & custom dynamic indicators */}
          <div className="flex items-center gap-3">
            <div className="bg-[#ff007f] text-black p-2.5 font-bold text-center border border-[#ff007f]">
              <CloudSun className="w-5.5 h-5.5" />
            </div>
            
            <div>
              <div className="flex items-center gap-1.5 leading-none mb-0.5">
                <span className="text-[9px] bg-[#00f0ff]/10 text-[#00f0ff] font-bold px-1.5 py-0.5 border border-[#00f0ff]/20">
                  NOVACORE ONLINE
                </span>
                <span className="w-2 h-2 rounded-full bg-[#ff007f] animate-ping"></span>
              </div>
              <h1 className="text-xl font-display font-bold text-white tracking-widest leading-none uppercase">
                CAPSTONE QUANTUM SYS
              </h1>
            </div>
          </div>

          {/* Tab Navigation links simulating client side routing */}
          <nav className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-0.5">
            <button
              onClick={() => setActiveTab('STORE')}
              className={`px-3 py-1 text-xs font-bold transition-all cursor-pointer uppercase ${
                activeTab === 'STORE'
                  ? 'bg-[#ff007f] text-black font-black'
                  : 'text-slate-400 hover:text-[#ff007f]'
              }`}
            >
              AERO STOREFRONT
            </button>
            <button
              onClick={() => setActiveTab('RADAR')}
              className={`px-3 py-1 text-xs font-bold transition-all cursor-pointer uppercase ${
                activeTab === 'RADAR'
                  ? 'bg-[#00f0ff] text-black font-black'
                  : 'text-slate-400 hover:text-[#00f0ff]'
              }`}
            >
              ATMOSPHERE RADAR
            </button>
            <button
              onClick={() => setActiveTab('CONSOLE')}
              className={`px-3 py-1 text-xs font-bold transition-all cursor-pointer uppercase ${
                activeTab === 'CONSOLE'
                  ? 'bg-purple-900/60 text-white font-black border border-purple-500'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              QUANTUM CONSOLE
            </button>
          </nav>

          {/* Core controls & Theme togglers */}
          <div className="flex items-center gap-4">
            
            <div className="hidden lg:flex items-center gap-4 text-[10px] text-slate-500 border-r border-slate-900 pr-4 uppercase">
              <div className="flex items-center gap-1.5">
                <span>GATEWAY:</span>
                <span className="text-emerald-500 font-bold">ONLINE</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span>TARGET NODE:</span>
                <span className="text-[#00f0ff] font-bold select-all">
                  {activeLocation ? activeLocation.name : 'UNASSIGNED'}
                </span>
              </div>
            </div>

            {/* Dark & Light Theme Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 border border-slate-850 bg-black hover:bg-slate-900 text-slate-350 cursor-pointer"
              title={darkMode ? 'Switch to light mode color contrasts' : 'Switch to darkness terminal contrasts'}
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-indigo-500" />}
            </button>

          </div>
        </div>
      </header>

      {/* Primary Dashboard Container */}
      <main className="max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6 flex-1 relative z-10">
        
        {/* Extreme Alerts Display (Severe weather triggers) */}
        {weatherData && [95, 96, 99, 82].includes(weatherData.current.weather_code) && (
          <div className="border border-[#ff007f] bg-[#ff007f]/10 p-5 flex items-start gap-4 animate-bounce">
            <div className="bg-[#ff007f] text-black p-2 font-bold">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <strong className="text-[#ff007f] font-bold text-xs uppercase block mb-1">
                SEVERE METEOROLOGICAL FORCE DECLARED
              </strong>
              <span className="text-slate-300 text-xs leading-relaxed block">
                Localized space storm activity, chemical precipitations, or high velocity radiation is currently impacting target coordination sectors.
              </span>
            </div>
          </div>
        )}

        {/* Dynamic Navigation routed screen renderer */}
        {activeTab === 'STORE' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#ff007f]" />
                <span className="text-xs font-bold text-[#ff007f] uppercase tracking-widest">
                  ADAPTIVE METEO-COUPLED CATALOG
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 select-all uppercase">
                Active Weather Anchor: {activeLocation ? activeLocation.name : "Geneva (Default)"}
              </span>
            </div>

            <StorePanel
              currentWeatherCode={ambientWeatherCode}
              currentTempCelsius={ambientCelsius}
              cart={cart}
              onAddProductToCart={handleAddProductToCart}
              onRemoveProductFromCart={handleRemoveProductFromCart}
              onUpdateCartQty={handleUpdateCartQty}
              onCheckout={handleClearCartAndReset}
              onAddLog={handleAddLog}
            />
          </div>
        )}

        {activeTab === 'RADAR' && (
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
        )}

        {activeTab === 'CONSOLE' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#00f0ff]" />
                <span className="text-xs font-bold text-[#00f0ff] uppercase tracking-widest">
                  DEEP QUANTUM LOG & SCHEMATIC PAYLOADS
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono uppercase">
                Encryption active: TLS 1.3 Ciphers
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <LogConsole 
                logs={networkLogs} 
                onClear={handleClearLogs} 
              />
              <RawJsonViewer 
                data={weatherData} 
                title={activeLocation ? `SATELLITE ATMOSPHERE PAYLOAD // ${activeLocation.name}` : undefined}
              />
            </div>
          </div>
        )}

      </main>

      {/* Decorative footer */}
      <footer className="mt-auto border-t-2 border-[#00f0ff] pt-6 text-slate-500 text-center select-none space-y-1 bg-black py-4 sticky bottom-0">
        <p className="text-[10px] font-mono tracking-widest uppercase text-[#00f0ff] animate-pulse">
          ⚡ CRYPTOGRAPHIC ENVELOPE HANDSHAKES INTEGRATED IN MULTIPLE REALTIME WEBSITES ⚡
        </p>
        <p className="text-[10px] font-mono text-slate-600">
          DESIGNED BY MACHINE OPERATOR &bull; RETRO-FUTURE CAPSTONE v4.0.0
        </p>
      </footer>
    </div>
  );
}
