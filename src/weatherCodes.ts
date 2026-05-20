/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  LucideIcon
} from 'lucide-react';

interface WeatherCodeDetail {
  description: string;
  icon: LucideIcon;
  themeClass: string; // Tailwind color indicators matching modern design
}

export const weatherCodeMap: Record<number, WeatherCodeDetail> = {
  0: { description: 'Clear Sky', icon: Sun, themeClass: 'text-amber-500' },
  1: { description: 'Mainly Clear', icon: CloudSun, themeClass: 'text-amber-400' },
  2: { description: 'Partly Cloudy', icon: CloudSun, themeClass: 'text-indigo-400' },
  3: { description: 'Overcast', icon: Cloud, themeClass: 'text-slate-400' },
  45: { description: 'Foggy', icon: CloudFog, themeClass: 'text-slate-400' },
  48: { description: 'Depositing Rime Fog', icon: CloudFog, themeClass: 'text-sky-300' },
  51: { description: 'Light Drizzle', icon: CloudDrizzle, themeClass: 'text-sky-400' },
  53: { description: 'Moderate Drizzle', icon: CloudDrizzle, themeClass: 'text-sky-500' },
  55: { description: 'Dense Drizzle', icon: CloudDrizzle, themeClass: 'text-sky-600' },
  56: { description: 'Light Freezing Drizzle', icon: CloudSnow, themeClass: 'text-emerald-400' },
  57: { description: 'Dense Freezing Drizzle', icon: CloudSnow, themeClass: 'text-emerald-500' },
  61: { description: 'Slight Rain', icon: CloudRain, themeClass: 'text-blue-400' },
  63: { description: 'Moderate Rain', icon: CloudRain, themeClass: 'text-blue-500' },
  65: { description: 'Heavy Rain', icon: CloudRain, themeClass: 'text-blue-600 font-semibold' },
  66: { description: 'Light Freezing Rain', icon: CloudSnow, themeClass: 'text-emerald-400' },
  67: { description: 'Heavy Freezing Rain', icon: CloudSnow, themeClass: 'text-emerald-600' },
  71: { description: 'Slight Snowfall', icon: CloudSnow, themeClass: 'text-sky-200' },
  73: { description: 'Moderate Snowfall', icon: CloudSnow, themeClass: 'text-sky-300' },
  75: { description: 'Heavy Snowfall', icon: CloudSnow, themeClass: 'text-sky-400 font-bold' },
  77: { description: 'Snow Grains', icon: CloudSnow, themeClass: 'text-slate-300' },
  80: { description: 'Slight Rain Showers', icon: CloudRain, themeClass: 'text-blue-400' },
  81: { description: 'Moderate Rain Showers', icon: CloudRain, themeClass: 'text-blue-500' },
  82: { description: 'Violent Rain Showers', icon: CloudRain, themeClass: 'text-blue-700 font-bold' },
  85: { description: 'Slight Snow Showers', icon: CloudSnow, themeClass: 'text-sky-300' },
  86: { description: 'Heavy Snow Showers', icon: CloudSnow, themeClass: 'text-sky-500 font-bold' },
  95: { description: 'Thunderstorm', icon: CloudLightning, themeClass: 'text-violet-500' },
  96: { description: 'Thunderstorm with Slight Hail', icon: CloudLightning, themeClass: 'text-violet-600' },
  99: { description: 'Thunderstorm with Heavy Hail', icon: CloudLightning, themeClass: 'text-rose-500 font-bold' }
};

export function getWeatherDetail(code: number): WeatherCodeDetail {
  return weatherCodeMap[code] || {
    description: `Weather Code ${code}`,
    icon: Cloud,
    themeClass: 'text-slate-400'
  };
}
