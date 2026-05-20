/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from './types';

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: "prod-aether-coat",
    name: "AETHER SHIELD COAT v3.0",
    price: 249.99,
    description: "Hydrophobic membrane shielding with synthetic nano-coating. Highly effective against localized precipitation events and chemical rain.",
    category: "Apparel",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["rainy", "cold"],
    stock: 14
  },
  {
    id: "prod-solar-visor",
    name: "SOLAR CORONA GLARE VISOR",
    price: 89.95,
    description: "Polarized chromatic visor calibrated to block UV radiation. Equipped with real-time HUD and visual magnification capabilities.",
    category: "Accessories",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["clear"],
    stock: 28
  },
  {
    id: "prod-neo-therm",
    name: "NEO-THERMAL INSULATION SHELL",
    price: 310.00,
    description: "Sub-zero heating core layer with proactive thermo-regulation mechanics. Guaranteed warmth in sub-zero nuclear winter zones.",
    category: "Apparel",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["cold"],
    stock: 8
  },
  {
    id: "prod-static-goggles",
    name: "CYAN DRIFT RADAR GOGGLES",
    price: 115.00,
    description: "Anti-mist thermal glass configured with pixelated micro-HUD. Essential for navigability inside heavy particulate fog corridors.",
    category: "Accessories",
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["foggy"],
    stock: 19
  },
  {
    id: "prod-matrix-link",
    name: "UNIVERSAL MATRIX SLING PACK",
    price: 75.50,
    description: "Durable tactical nylon weave with custom magnetic locking clips. Impervious to atmospheric anomalies and EMP discharge.",
    category: "Gear",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["universal"],
    stock: 42
  },
  {
    id: "prod-ion-flask",
    name: "ION-INSULATION LIQUID VESSEL",
    price: 49.99,
    description: "Double-walled titanium container holding internal molecular heater/cooler. Stays warm or ice cold regardless of outer coordinates.",
    category: "Gear",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["universal", "cold", "clear"],
    stock: 35
  },
  {
    id: "prod-plasma-duster",
    name: "PLASMA DRIZZLE BREAKER",
    price: 155.00,
    description: "Lightweight windproof polymer suit designed to shed moisture instantly. Neon magenta striping for extreme low-light visibility.",
    category: "Apparel",
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["rainy", "foggy"],
    stock: 21
  },
  {
    id: "prod-chrono-watch",
    name: "CHRONO-COORDINATE WRIST HUD",
    price: 199.99,
    description: "Waterproof synthetic shockwatch housing barometer sensors, geoland tracking grids, and local high-intensity beacons.",
    category: "Accessories",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["universal"],
    stock: 12
  },
  {
    id: "prod-cryo-boots",
    name: "CRYO-GRIP TRAIL BOOTS v2",
    price: 275.00,
    description: "All-terrain synthetic soles with integrated tungsten spikes. Micro-tension laces for perfect fit inside harsh snow sectors.",
    category: "Gear",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=600&auto=format&fit=crop",
    weatherMatch: ["cold"],
    stock: 6
  }
];

export function getRecommendedProducts(weatherCode: number | null): Product[] {
  if (weatherCode === null) return CATALOG_PRODUCTS;
  
  // Categorize weather code to matches
  let weatherTag: 'clear' | 'rainy' | 'cold' | 'foggy' | 'universal' = 'universal';
  
  if ([0, 1, 2].includes(weatherCode)) {
    weatherTag = 'clear';
  } else if ([3, 45, 48].includes(weatherCode)) {
    weatherTag = 'foggy';
  } else if ([51, 53, 54, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode)) {
    weatherTag = 'rainy';
  } else if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(weatherCode)) {
    weatherTag = 'cold';
  }

  return CATALOG_PRODUCTS.filter(prod => 
    prod.weatherMatch.includes(weatherTag) || prod.weatherMatch.includes('universal')
  );
}
