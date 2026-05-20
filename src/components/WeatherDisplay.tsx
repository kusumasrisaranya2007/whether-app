/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Gauge, 
  CloudRain, 
  Sun, 
  Sunset, 
  Calendar,
  Layers,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Compass,
  AlertTriangle
} from 'lucide-react';
import { WeatherData, Location } from '../types';
import { getWeatherDetail } from '../weatherCodes';

interface WeatherDisplayProps {
  data: WeatherData | null;
  location: Location | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export default function WeatherDisplay(props: WeatherDisplayProps) {
  const { data, location, loading, error, onRefresh } = props;
  const [useFahrenheit, setUseFahrenheit] = useState<boolean>(false);

  // Helper to convert Celsius to Fahrenheit
  const formatTemp = (celsius: number) => {
    if (useFahrenheit) {
      return {
        value: Math.round((celsius * 9) / 5 + 32),
        unit: '°F'
      };
    }
    return {
      value: Math.round(celsius),
      unit: '°C'
    };
  };

  // Convert Wind speed (KMH to MPH optionally)
  const formatWind = (kmh: number) => {
    if (useFahrenheit) {
      return {
        value: Math.round(kmh * 0.621371),
        unit: 'mph'
      };
    }
    return {
      value: Math.round(kmh),
      unit: 'km/h'
    };
  };

  // Wind direction string decipherer
  const getWindDirectionStr = (degree: number) => {
    const sectors = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(((degree % 360) / 45)) % 8;
    return sectors[index];
  };

  if (loading && !data) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center flex flex-col items-center justify-center min-h-[450px] rounded-2xl shadow-sm">
        <RefreshCw className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin mb-4" />
        <h3 className="text-lg font-display font-semibold text-slate-800 dark:text-slate-100 mb-1">
          Loading Meteorological Data
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs max-w-xs">
          Fetching and processing astronomical and real-time weather metrics...
        </p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center flex flex-col items-center justify-center min-h-[450px] rounded-2xl shadow-sm">
        <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 p-4 rounded-full mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-display font-semibold text-slate-800 dark:text-slate-100 mb-1">
          Unable to Retrieve Weather
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs max-w-md border border-slate-150 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl mb-4 leading-relaxed">
          {error}
        </p>
        <button
          onClick={onRefresh}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer"
          id="retry-fetch-btn"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!data || !location) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center flex flex-col items-center justify-center min-h-[450px] rounded-2xl shadow-sm">
        <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4 text-2xl font-bold animate-pulse">
          🌤
        </div>
        <h3 className="text-lg font-display font-semibold text-slate-800 dark:text-slate-100 mb-2">
          Ready for Search
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm">
          Please select or search a location in the dashboard panel to inspect live metrics.
        </p>
      </div>
    );
  }

  // Weather descriptions mapping
  const weatherDetail = getWeatherDetail(data.current.weather_code);
  const TargetIconComp = weatherDetail.icon;

  // Formatting key stats
  const mainTemp = formatTemp(data.current.temperature_2m);
  const apparentTemp = formatTemp(data.current.apparent_temperature);
  const windVolume = formatWind(data.current.wind_speed_10m);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              {location.name}
            </h1>
            <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
              {location.country}{location.admin1 ? `, ${location.admin1}` : ''}
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-mono tracking-wide">
            Coordinates: {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E &bull; Timezone: {data.timezone}
          </p>
        </div>

        {/* Option toggler for units */}
        <div className="flex items-center gap-2.5 self-end md:self-auto select-none">
          <div className="bg-slate-100 dark:bg-slate-800/80 rounded-xl p-0.5 flex border border-slate-200/50 dark:border-slate-700">
            <button
              onClick={() => setUseFahrenheit(false)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                !useFahrenheit 
                  ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => setUseFahrenheit(true)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                useFahrenheit 
                  ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200'
              }`}
            >
              °F
            </button>
          </div>

          <button
            onClick={onRefresh}
            id="refresh-radar-btn"
            disabled={loading}
            className="p-2 border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750 transition-all active:scale-95 cursor-pointer flex items-center justify-center"
            title="Refresh current weather data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Stats Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Hero Card for Current Temperature */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between items-center text-center lg:col-span-5 min-h-[300px]">
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider select-none mb-2">
            Current Outlook
          </div>

          {/* Large dynamic icon display */}
          <div className="my-2 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl relative">
            <TargetIconComp className={`w-16 h-16 ${weatherDetail.themeClass}`} />
          </div>

          {/* Temperature Display */}
          <div className="my-2 flex items-baseline justify-center">
            <span className="text-7xl font-semibold text-slate-850 dark:text-slate-50 font-display leading-none">
              {mainTemp.value}
            </span>
            <span className="text-3xl font-medium text-indigo-600 dark:text-indigo-400 font-display relative -top-6 ml-0.5">
              {mainTemp.unit}
            </span>
          </div>

          <div className="w-full mt-2 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className={`text-base font-semibold text-slate-800 dark:text-slate-200`}>
              {weatherDetail.description}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider mt-1">
              Weather Index Code: {data.current.weather_code}
            </div>
          </div>
        </div>

        {/* Secondary Grid for Supplementary Metrics Cards */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm lg:col-span-7 flex flex-col justify-between min-h-[300px]">
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider select-none mb-3">
            At-a-Glance Weather Metrics
          </div>

          {/* 6 Grid items */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 my-auto">
            
            {/* Feels Like Temperature */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Feels Like</span>
              <div className="flex items-center gap-2 mt-1.5">
                <Thermometer className="w-4 h-4 text-indigo-550 dark:text-indigo-400" />
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">{apparentTemp.value}{apparentTemp.unit}</span>
              </div>
            </div>

            {/* Relative Humidity */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Humidity</span>
              <div className="flex items-center gap-2 mt-1.5">
                <Droplets className="w-4 h-4 text-indigo-550 dark:text-indigo-400" />
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">{data.current.relative_humidity_2m}%</span>
              </div>
            </div>

            {/* Wind details */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Wind Velocity</span>
              <div className="flex items-center gap-2 mt-1.5">
                <Wind className="w-4 h-4 text-indigo-550 dark:text-indigo-400" />
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">{windVolume.value} {windVolume.unit}</span>
              </div>
            </div>

            {/* Wind Angle and Compass Direction */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Wind Vector</span>
              <div className="flex items-center gap-2 mt-1.5">
                <Compass className="w-4 h-4 text-indigo-550 dark:text-indigo-400" style={{ transform: `rotate(${data.current.wind_direction_10m}deg)` }} />
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  {data.current.wind_direction_10m}° {getWindDirectionStr(data.current.wind_direction_10m)}
                </span>
              </div>
            </div>

            {/* Barometer */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Barometer</span>
              <div className="flex items-center gap-2 mt-1.5">
                <Gauge className="w-4 h-4 text-indigo-550 dark:text-indigo-400" />
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">{data.current.surface_pressure} hPa</span>
              </div>
            </div>

            {/* Preciptation */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block uppercase tracking-wider">Precipitation</span>
              <div className="flex items-center gap-2 mt-1.5">
                <CloudRain className="w-4 h-4 text-indigo-550 dark:text-indigo-400" />
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200">{data.current.precipitation} mm</span>
              </div>
            </div>
          </div>

          {/* Sunrise and sunset timeline */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 mt-4 text-xs font-sans">
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
              <div className="bg-amber-50 dark:bg-amber-950/20 p-2 rounded-xl text-amber-500 dark:text-amber-400">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">Sunrise (Local)</span>
                <span className="text-slate-800 dark:text-slate-200 font-semibold">{new Date(data.daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
              <div className="bg-violet-50 dark:bg-violet-955/20 p-2 rounded-xl text-violet-550 dark:text-violet-400">
                <Sunset className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">Sunset (Local)</span>
                <span className="text-slate-800 dark:text-slate-200 font-semibold">{new Date(data.daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Modern High-Quality Temperature Thermal Wave Trend Chart (Flex UI bar chart) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-4.5 h-4.5 text-indigo-650 dark:text-indigo-400" />
          <h3 className="text-sm font-display font-semibold text-slate-800 dark:text-slate-100 uppercase tracking-wider">Weekly Thermal Range Gradient</h3>
        </div>

        {/* Dynamic Relative CSS Heights bar chart with soft background lines */}
        <div className="h-44 flex items-end justify-between relative pt-8 pb-2 px-2 border-b border-l border-slate-100 dark:border-slate-800 mt-6 select-all">
          
          {/* Static Chart grids background layout */}
          <div className="absolute inset-0 flex flex-col justify-between py-6 pointer-events-none select-none">
            <div className="w-full border-t border-slate-100/50 dark:border-slate-800/50 text-[10px] font-mono text-slate-400 text-right pr-2">Highest Index</div>
            <div className="w-full border-t border-slate-100/50 dark:border-slate-800/50 text-[10px] font-mono text-slate-400 text-right pr-2">Weekly Median</div>
            <div className="w-full border-t border-slate-100/50 dark:border-slate-800/50 text-[10px] font-mono text-slate-400 text-right pr-2">Lowest Limits</div>
          </div>

          {data.daily.time.map((timeStr, idx) => {
            const dateObj = new Date(timeStr);
            const labelDay = dateObj.toLocaleDateString([], { weekday: 'short' }).toUpperCase();
            
            const maxVal = data.daily.temperature_2m_max[idx];
            const minVal = data.daily.temperature_2m_min[idx];
            
            // Format temperatures
            const formattedMax = formatTemp(maxVal);
            const formattedMin = formatTemp(minVal);

            // Bounds metrics
            const rawMax = Math.max(-10, Math.min(45, maxVal));
            const rawMin = Math.max(-10, Math.min(45, minVal));
            
            const maxPercent = ((rawMax + 10) / 55) * 100;
            const minPercent = ((rawMin + 10) / 55) * 100;
            const heightPercent = Math.max(8, maxPercent - minPercent);

            return (
              <div key={timeStr} className="flex-1 flex flex-col items-center group relative z-10 mx-1.5 md:mx-4">
                
                {/* Clean hover popovers holding temperature data details */}
                <div className="absolute bottom-full mb-1.5 bg-slate-900 dark:bg-slate-950 text-white text-[10px] py-1.5 px-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30 pointer-events-none text-center shadow-lg w-20">
                  <span className="font-semibold block text-emerald-450">High: {formattedMax.value}°</span>
                  <span className="block text-sky-350 text-[9px] mt-0.5">Low: {formattedMin.value}°</span>
                </div>

                {/* Compact, modern vertical temperature pillars */}
                <div className="w-full max-w-[8px] md:max-w-4 relative rounded-full transition-all duration-300 group-hover:scale-x-125 flex items-end bg-gradient-to-t from-indigo-500/20 via-indigo-500 to-sky-400 hover:brightness-110"
                     style={{ 
                       height: `${Math.max(12, heightPercent)}%`, 
                       marginBottom: `${minPercent}%` 
                     }}
                >
                  {/* High point dot */}
                  <div className="absolute top-0 left-0 w-full aspect-square bg-sky-300 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.5)]"></div>
                  
                  {/* Low point dot */}
                  <div className="absolute bottom-0 left-0 w-full aspect-square bg-indigo-600 rounded-full"></div>
                </div>

                {/* Day representation label */}
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 mt-2 shrink-0 font-sans">
                  {labelDay}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 hidden md:inline font-mono leading-none">
                  {formattedMax.value}°/{formattedMin.value}°
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7-DAY FORECAST GRID */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4.5 h-4.5 text-indigo-650 dark:text-indigo-400" />
          <h3 className="text-sm font-display font-semibold text-slate-800 dark:text-slate-100 uppercase tracking-wider">7-Day Extended Forecast</h3>
        </div>

        {/* 7 columns responsive layout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {data.daily.time.map((timeStr, idx) => {
            const dateObj = new Date(timeStr);
            const dayName = dateObj.toLocaleDateString([], { weekday: 'long' });
            const dateNum = dateObj.toLocaleDateString([], { month: '2-digit', day: '2-digit' });
            
            const dayCode = data.daily.weather_code[idx];
            const detailObj = getWeatherDetail(dayCode);
            const DayIcon = detailObj.icon;
            
            const maxTemp = formatTemp(data.daily.temperature_2m_max[idx]);
            const minTemp = formatTemp(data.daily.temperature_2m_min[idx]);

            return (
              <div 
                key={`${timeStr}-card`}
                className="border border-slate-100 dark:border-slate-800/80 p-3.5 flex flex-col justify-between items-center text-center bg-slate-50/50 dark:bg-slate-800/30 hover:border-indigo-300 dark:hover:border-indigo-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all rounded-xl shadow-sm"
              >
                {/* Date labels header */}
                <div className="border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-2 w-full select-none">
                  <div className="font-semibold text-xs text-slate-700 dark:text-slate-300 font-display">{dayName.slice(0, 3)}</div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider">{dateNum}</div>
                </div>

                {/* Forecast Weather status Icon */}
                <div className="my-2 select-none">
                  <DayIcon className={`w-8 h-8 ${detailObj.themeClass}`} />
                </div>

                {/* Temperature high points and low points */}
                <div className="mt-2 w-full">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-slate-800 dark:text-slate-200 font-semibold text-xs flex items-center">
                      <ArrowUp className="w-3 h-3 text-amber-500 mr-0.5" />
                      {maxTemp.value}°
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-xs flex items-center">
                      <ArrowDown className="w-3 h-3 text-indigo-400 mr-0.5" />
                      {minTemp.value}°
                    </span>
                  </div>
                  <div className="text-[10px] leading-snug text-slate-500 dark:text-slate-400 font-semibold mt-1 truncate max-w-full" title={detailObj.description}>
                    {detailObj.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
