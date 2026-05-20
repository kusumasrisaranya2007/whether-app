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
      <div className="glitch-border bg-slate-950 p-12 text-center flex flex-col items-center justify-center min-h-[450px] font-mono animate-pulse">
        <RefreshCw className="w-10 h-10 text-[#00f0ff] animate-spin mb-4" />
        <h3 className="text-sm font-bold text-[#00f0ff] uppercase tracking-wider mb-1">
          RETRIEVING AT-SPACE WEATHER BEACON
        </h3>
        <p className="text-slate-400 text-xs max-w-xs leading-relaxed">
          Decrypting coordinates atmosphere packet streams. Processing satellite nodes...
        </p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="glitch-border bg-slate-950 p-12 text-center flex flex-col items-center justify-center min-h-[450px] font-mono">
        <div className="bg-[#ff007f]/10 text-[#ff007f] p-4 border border-[#ff007f] mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h3 className="text-sm font-bold text-[#ff007f] uppercase mb-1 tracking-widest">
          BEACON HARVEST FAILED
        </h3>
        <p className="text-slate-400 text-xs max-w-md border border-[#ff007f]/30 p-3 bg-black mb-4 leading-relaxed">
          {error}
        </p>
        <button
          onClick={onRefresh}
          className="bg-black text-[#00f0ff] border border-[#00f0ff] hover:bg-[#00f0ff] hover:text-black px-5 py-2 text-xs font-semibold uppercase tracking-widest cursor-pointer transition-all"
          id="retry-fetch-btn"
        >
          RECONNECT LINK SIGNAL
        </button>
      </div>
    );
  }

  if (!data || !location) {
    return (
      <div className="glitch-border bg-slate-950 p-12 text-center flex flex-col items-center justify-center min-h-[450px] font-mono">
        <div className="w-16 h-16 bg-[#ff007f]/10 text-[#ff007f] border border-[#ff007f] flex items-center justify-center mb-4 text-2xl font-bold animate-pulse">
          ⚡
        </div>
        <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-2">
          AWAITING RADAR INGRESS TARGETING
        </h3>
        <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
          Select or query target nodes on the navigation terminal to observe real-time planetary parameters.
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
    <div className="space-y-6 font-mono">
      {/* Top Banner */}
      <div className="glitch-border bg-black p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-widest uppercase glitch-text" data-text={location.name.toUpperCase()}>
              {location.name.toUpperCase()}
            </h1>
            <span className="text-[10px] bg-[#00f0ff]/10 text-[#00f0ff] font-bold px-2 py-0.5 border border-[#00f0ff]/30 uppercase">
              {location.country.toUpperCase()}{location.admin1 ? ` // ${location.admin1.toUpperCase()}` : ''}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-mono tracking-wide">
            SECTOR CORDS: {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E &bull; ZONE TIME: {data.timezone}
          </p>
        </div>

        {/* Option toggler for units */}
        <div className="flex items-center gap-2.5 self-end md:self-auto select-none">
          <div className="bg-slate-900 border border-slate-800 p-0.5 flex">
            <button
              onClick={() => setUseFahrenheit(false)}
              className={`px-3 py-1 text-[10px] font-bold transition-all cursor-pointer ${
                !useFahrenheit 
                  ? 'bg-[#00f0ff] text-black shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              C°
            </button>
            <button
              onClick={() => setUseFahrenheit(true)}
              className={`px-3 py-1 text-[10px] font-bold transition-all cursor-pointer ${
                useFahrenheit 
                  ? 'bg-[#00f0ff] text-black shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              F°
            </button>
          </div>

          <button
            onClick={onRefresh}
            id="refresh-radar-btn"
            disabled={loading}
            className="p-1.5 border border-[#ff007f]/50 bg-black text-[#ff007f] hover:bg-[#ff007f] hover:text-black transition-all cursor-pointer flex items-center justify-center shrink-0"
            title="Siphon latest atmosphere packet"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Stats Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Hero Card for Current Temperature */}
        <div className="magenta-border bg-slate-950 p-6 flex flex-col justify-between items-center text-center lg:col-span-5 min-h-[300px]">
          <div className="text-[10px] text-[#ff007f] font-bold uppercase tracking-widest mb-1 select-none">
            ATMOSPHERIC CORESYNC OUTLOOK
          </div>

          {/* Large dynamic icon display with glitch scanlines */}
          <div className="my-2 bg-black border border-slate-800 p-5 rounded-none relative w-24 h-24 flex items-center justify-center">
            <TargetIconComp className={`w-12 h-12 ${weatherDetail.themeClass}`} />
            <div className="scanlines absolute inset-0 opacity-15 pointer-events-none"></div>
          </div>

          {/* Temperature Display */}
          <div className="my-1 flex items-baseline justify-center font-display">
            <span className="text-6xl font-bold text-white leading-none tracking-tighter">
              {mainTemp.value}
            </span>
            <span className="text-2xl font-bold text-[#00f0ff] ml-0.5">
              {mainTemp.unit}
            </span>
          </div>

          <div className="w-full mt-2 border-t border-slate-900 pt-4 font-mono">
            <div className="text-[13px] font-bold text-[#00f0ff] uppercase tracking-wider">
              {weatherDetail.description.toUpperCase()}
            </div>
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">
              SYSTEM ATMOSPHERE KEY: W_CODE_{data.current.weather_code}
            </div>
          </div>
        </div>

        {/* Secondary Grid for Supplementary Metrics Cards */}
        <div className="glitch-border bg-black p-6 lg:col-span-7 flex flex-col justify-between min-h-[300px]">
          <div className="text-[10px] text-[#00f0ff] font-bold uppercase tracking-widest mb-3 select-none">
            ELEMENTAL TRACE MATRIX
          </div>

          {/* 6 Grid items */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-auto">
            
            {/* Feels Like Temperature */}
            <div className="bg-slate-950 p-2.5 border border-slate-900">
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">THERMO INSIDE</span>
              <div className="flex items-center gap-2 mt-1">
                <Thermometer className="w-3.5 h-3.5 text-[#ff007f]" />
                <span className="text-xs font-bold text-white">{apparentTemp.value}{apparentTemp.unit}</span>
              </div>
            </div>

            {/* Relative Humidity */}
            <div className="bg-slate-950 p-2.5 border border-slate-900">
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">HUMIDITY INDEX</span>
              <div className="flex items-center gap-2 mt-1">
                <Droplets className="w-3.5 h-3.5 text-[#ff007f]" />
                <span className="text-xs font-bold text-white">{data.current.relative_humidity_2m}%</span>
              </div>
            </div>

            {/* Wind details */}
            <div className="bg-slate-950 p-2.5 border border-slate-900">
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">WIND VELOCITY</span>
              <div className="flex items-center gap-2 mt-1">
                <Wind className="w-3.5 h-3.5 text-[#00f0ff]" />
                <span className="text-xs font-bold text-white">{windVolume.value} {windVolume.unit}</span>
              </div>
            </div>

            {/* Wind Angle and Compass Direction */}
            <div className="bg-slate-950 p-2.5 border border-slate-900">
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">WIND DIRECTION</span>
              <div className="flex items-center gap-2 mt-1">
                <Compass className="w-3.5 h-3.5 text-[#00f0ff]" style={{ transform: `rotate(${data.current.wind_direction_10m}deg)` }} />
                <span className="text-xs font-bold text-white">
                  {data.current.wind_direction_10m}° {getWindDirectionStr(data.current.wind_direction_10m)}
                </span>
              </div>
            </div>

            {/* Barometer */}
            <div className="bg-slate-950 p-2.5 border border-slate-900">
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">BAROMETER</span>
              <div className="flex items-center gap-2 mt-1">
                <Gauge className="w-3.5 h-3.5 text-[#ff007f]" />
                <span className="text-xs font-bold text-white">{data.current.surface_pressure} hPa</span>
              </div>
            </div>

            {/* Precipitation */}
            <div className="bg-slate-950 p-2.5 border border-slate-900">
              <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider">PRECIP STREAM</span>
              <div className="flex items-center gap-2 mt-1">
                <CloudRain className="w-3.5 h-3.5 text-[#ff007f]" />
                <span className="text-xs font-bold text-white">{data.current.precipitation} mm</span>
              </div>
            </div>
          </div>

          {/* Sunrise and sunset timeline */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-4 mt-4 text-[11px]">
            <div className="flex items-center gap-3 text-slate-400">
              <div className="bg-[#ff007f]/10 p-2 border border-[#ff007f]/40 text-[#ff007f]">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[8px] text-slate-500 uppercase font-bold tracking-wider">SUNRISE ORBIT</span>
                <span className="text-white font-bold">{new Date(data.daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-400">
              <div className="bg-[#00f0ff]/10 p-2 border border-[#00f0ff]/40 text-[#00f0ff]">
                <Sunset className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[8px] text-slate-500 uppercase font-bold tracking-wider">SUNSET DESCENT</span>
                <span className="text-white font-bold">{new Date(data.daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Modern High-Quality Temperature Thermal Wave Trend Chart */}
      <div className="glitch-border bg-black p-5">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-900 pb-2.5">
          <Layers className="w-4 h-4 text-[#ff007f]" />
          <h3 className="text-xs font-bold text-[#ff007f] uppercase tracking-widest">PLANETARY THERMO GRADIENT SPECTRUM</h3>
        </div>

        {/* Dynamic Relative CSS Heights bar chart with soft background lines */}
        <div className="h-44 flex items-end justify-between relative pt-8 pb-2 px-2 border-b border-l border-slate-900 mt-6 font-mono">
          
          {/* Static Chart grids background layout */}
          <div className="absolute inset-0 flex flex-col justify-between py-6 pointer-events-none select-none text-[8px]">
            <div className="w-full border-t border-slate-900 text-slate-600 text-right pr-2 uppercase">Core Limit High</div>
            <div className="w-full border-t border-slate-900 text-slate-600 text-right pr-2 uppercase">Median Node</div>
            <div className="w-full border-t border-slate-900 text-slate-600 text-right pr-2 uppercase">Cryo Index Low</div>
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
                <div className="absolute bottom-full mb-1.5 bg-black border border-[#00f0ff] text-white text-[9px] py-1 px-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30 pointer-events-none text-center shadow-lg w-16">
                  <span className="font-bold block text-[#ff007f]">{formattedMax.value}°</span>
                  <span className="block text-[#00f0ff] text-[8px] mt-0.5">{formattedMin.value}°</span>
                </div>

                {/* Compact, modern vertical temperature pillars */}
                <div className="w-full max-w-[6px] md:max-w-3 relative transition-all duration-300 group-hover:scale-x-125 flex items-end bg-gradient-to-t from-[#ff007f]/40 via-[#ff007f] to-[#00f0ff]"
                     style={{ 
                       height: `${Math.max(12, heightPercent)}%`, 
                       marginBottom: `${minPercent}%` 
                     }}
                >
                  {/* High point dot */}
                  <div className="absolute top-0 left-0 w-full aspect-square bg-[#00f0ff]"></div>
                  
                  {/* Low point dot */}
                  <div className="absolute bottom-0 left-0 w-full aspect-square bg-[#ff007f]"></div>
                </div>

                {/* Day representation label */}
                <span className="text-[10px] font-bold text-slate-500 group-hover:text-[#00f0ff] mt-2 shrink-0">
                  {labelDay}
                </span>
                <span className="text-[9px] text-[#ff007f] hidden md:inline font-bold">
                  {formattedMax.value}°
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 7-DAY FORECAST GRID */}
      <div className="glitch-border bg-black p-5">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-900 pb-2.5">
          <Calendar className="w-4 h-4 text-[#00f0ff]" />
          <h3 className="text-xs font-bold text-[#00f0ff] uppercase tracking-widest">7-CYCLE OUTLOOK CLOUDLINK</h3>
        </div>

        {/* 7 columns responsive layout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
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
                className="border border-slate-900 p-3 flex flex-col justify-between items-center text-center bg-slate-950 hover:border-[#00f0ff] transition-all"
              >
                {/* Date labels header */}
                <div className="border-b border-slate-900 pb-1.5 mb-2 w-full select-none text-[10px]">
                  <div className="font-bold text-white uppercase">{dayName.slice(0, 3)}</div>
                  <div className="text-slate-500 font-bold tracking-wider">{dateNum}</div>
                </div>

                {/* Forecast Weather status Icon */}
                <div className="my-1.5 select-none">
                  <DayIcon className={`w-6 h-6 ${detailObj.themeClass}`} />
                </div>

                {/* Temperature high points and low points */}
                <div className="mt-2 w-full">
                  <div className="flex items-center justify-center gap-2 font-mono text-[10px]">
                    <span className="text-[#00f0ff] font-bold flex items-center">
                      <ArrowUp className="w-2.5 h-2.5 text-[#00f0ff] mr-0.5" />
                      {maxTemp.value}°
                    </span>
                    <span className="text-[#ff007f] font-bold flex items-center">
                      <ArrowDown className="w-2.5 h-2.5 text-[#ff007f] mr-0.5" />
                      {minTemp.value}°
                    </span>
                  </div>
                  <div className="text-[8px] leading-snug text-slate-400 font-bold mt-1.5 truncate max-w-full uppercase" title={detailObj.description}>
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
