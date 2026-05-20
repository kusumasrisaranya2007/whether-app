/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  country_code: string;
  timezone?: string;
}

export interface CurrentUnits {
  time: string;
  interval: string;
  temperature_2m: string;
  relative_humidity_2m: string;
  apparent_temperature: string;
  precipitation: string;
  rain: string;
  showers: string;
  snowfall: string;
  weather_code: string;
  wind_speed_10m: string;
  wind_direction_10m: string;
  surface_pressure: string;
}

export interface CurrentWeatherData {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  surface_pressure: number;
}

export interface DailyUnits {
  time: string;
  weather_code: string;
  temperature_2m_max: string;
  temperature_2m_min: string;
  sunrise: string;
  sunset: string;
}

export interface DailyWeatherData {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  sunrise: string[];
  sunset: string[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current_units: CurrentUnits;
  current: CurrentWeatherData;
  daily_units: DailyUnits;
  daily: DailyWeatherData;
}

export interface NetworkLog {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number | "ERROR" | "PENDING";
  statusText?: string;
  durationMs?: number;
  responseSize?: string;
  payload?: any;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  rating: number;
  image: string;
  weatherMatch: ('clear' | 'rainy' | 'cold' | 'foggy' | 'universal')[];
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface FilterState {
  category: string;
  maxPrice: number;
  searchQuery: string;
  sortBy: 'price-asc' | 'price-desc' | 'rating-desc' | 'none';
  weatherAdaptiveOnly: boolean;
}

