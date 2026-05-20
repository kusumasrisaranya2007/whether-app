/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Product, CartItem, FilterState, NetworkLog } from '../types';
import { CATALOG_PRODUCTS } from '../productsData';
import { 
  ShoppingBag, 
  Trash2, 
  Search, 
  SlidersHorizontal, 
  Plus, 
  Minus, 
  CheckCircle2, 
  HelpCircle, 
  Ticket, 
  Sparkles,
  ArrowUpDown,
  Flame,
  CloudLightning,
  Sun
} from 'lucide-react';

interface StorePanelProps {
  currentWeatherCode: number | null;
  currentTempCelsius: number | null;
  cart: CartItem[];
  onAddProductToCart: (product: Product) => void;
  onRemoveProductFromCart: (productId: string) => void;
  onUpdateCartQty: (productId: string, quantity: number) => void;
  onCheckout: (logs: NetworkLog) => void;
  onAddLog: (log: NetworkLog) => void;
}

export default function StorePanel(props: StorePanelProps) {
  const { 
    currentWeatherCode, 
    currentTempCelsius, 
    cart, 
    onAddProductToCart, 
    onRemoveProductFromCart, 
    onUpdateCartQty, 
    onCheckout,
    onAddLog
  } = props;

  const [filters, setFilters] = useState<FilterState>({
    category: 'all',
    maxPrice: 400,
    searchQuery: '',
    sortBy: 'none',
    weatherAdaptiveOnly: false
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'shopping' | 'form' | 'success'>('shopping');
  const [couponCode, setCouponCode] = useState<string>('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    sector: '',
    quantumAddress: ''
  });

  // Calculate weather categorization tag based on weatherCode
  const weatherTag = useMemo<'clear' | 'rainy' | 'cold' | 'foggy' | 'universal'>(() => {
    if (currentWeatherCode === null) return 'universal';
    if ([0, 1, 2].includes(currentWeatherCode)) return 'clear';
    if ([3, 45, 48].includes(currentWeatherCode)) return 'foggy';
    if ([51, 53, 54, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(currentWeatherCode)) return 'rainy';
    if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(currentWeatherCode)) return 'cold';
    return 'universal';
  }, [currentWeatherCode]);

  // Determine automatic weather adaptive discount modifier
  const weatherDiscountMultiplier = useMemo(() => {
    if (currentWeatherCode === null) return 0;
    // If rainy coat in rain, cold jacket in cold, solar goggles in clear sunshine, grant 15% discount
    return 0.15;
  }, [currentWeatherCode]);

  // Unique categories list
  const categories = useMemo(() => {
    return ['all', ...Array.from(new Set(CATALOG_PRODUCTS.map(p => p.category)))];
  }, []);

  // Filter items
  const filteredProducts = useMemo(() => {
    let list = [...CATALOG_PRODUCTS];

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }

    if (filters.category !== 'all') {
      list = list.filter(p => p.category === filters.category);
    }

    list = list.filter(p => p.price <= filters.maxPrice);

    if (filters.weatherAdaptiveOnly) {
      list = list.filter(p => p.weatherMatch.includes(weatherTag));
    }

    if (filters.sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === 'rating-desc') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [filters, weatherTag]);

  // Apply Coupon Code
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCoupon = couponCode.trim().toUpperCase();
    if (cleanCoupon === 'METEO15' || cleanCoupon === 'GLITCH') {
      setAppliedDiscount(15);
      onAddLog({
        id: String(Date.now()),
        timestamp: new Date().toLocaleTimeString(),
        method: 'POST',
        url: `/api/coupons/verify?code=${cleanCoupon}`,
        status: 200,
        statusText: 'OK',
        durationMs: 12,
        responseSize: '0.4 KB',
        payload: { valid: true, discount_percent: 15, coupon: cleanCoupon }
      });
    } else {
      setAppliedDiscount(0);
      onAddLog({
        id: String(Date.now()),
        timestamp: new Date().toLocaleTimeString(),
        method: 'POST',
        url: `/api/coupons/verify?code=${cleanCoupon}`,
        status: 400,
        statusText: 'BAD REQUEST',
        durationMs: 9,
        responseSize: '0.2 KB',
        payload: { valid: false, error: "Invalid cryptographic coupon seal." }
      });
    }
  };

  // Cart pricing calculations
  const cartTotals = useMemo(() => {
    let rawSubtotal = 0;
    let adaptiveDiscountSum = 0;

    cart.forEach(item => {
      const itemRawPrice = item.product.price * item.quantity;
      rawSubtotal += itemRawPrice;

      // Check if product is weather matched
      const isMatched = item.product.weatherMatch.includes(weatherTag);
      if (isMatched && currentWeatherCode !== null) {
        adaptiveDiscountSum += itemRawPrice * weatherDiscountMultiplier;
      }
    });

    const couponReduction = rawSubtotal * (appliedDiscount / 100);
    const totalDiscounts = adaptiveDiscountSum + couponReduction;
    const finalTotal = Math.max(0, rawSubtotal - totalDiscounts);

    return {
      subtotal: rawSubtotal,
      adaptiveDiscount: adaptiveDiscountSum,
      couponDiscount: couponReduction,
      totalDiscounts,
      total: finalTotal
    };
  }, [cart, weatherTag, currentWeatherCode, weatherDiscountMultiplier, appliedDiscount]);

  // Simulate Order checkout POST requests holding telemetry streams
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const logId = String(Date.now());
    const startTime = Date.now();
    const checkoutUrl = `/api/transactions/checkout`;

    onAddLog({
      id: logId,
      timestamp: new Date().toLocaleTimeString(),
      method: 'POST',
      url: checkoutUrl,
      status: 'PENDING'
    });

    setTimeout(() => {
      const durationMs = Date.now() - startTime;
      const responsePayload = {
        transaction_id: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
        shipping_sector: shippingInfo.sector || 'SECTOR-01-PRIMARY',
        client_name: shippingInfo.name || 'GUEST_USER',
        metrics: {
          items_purchased: cart.reduce((acc, item) => acc + item.quantity, 0),
          base_subtotal: cartTotals.subtotal.toFixed(2),
          environmental_discounts: cartTotals.adaptiveDiscount.toFixed(2),
          promotional_discounts: cartTotals.couponDiscount.toFixed(2),
          final_total: cartTotals.total.toFixed(2)
        },
        cargo_manifest: cart.map(item => ({
          product_id: item.product.id,
          qty: item.quantity,
          unit_price: item.product.price
        })),
        encryption_handshake: 'AES-256-GCM-QUANTUM',
        status: 'DISPATCH_COMMITTED'
      };

      onAddLog({
        id: logId,
        timestamp: new Date().toLocaleTimeString(),
        method: 'POST',
        url: checkoutUrl,
        status: 201,
        statusText: 'CREATED',
        durationMs,
        responseSize: '1.2 KB',
        payload: responsePayload
      });

      onCheckout({
        id: logId,
        timestamp: new Date().toLocaleTimeString(),
        method: 'POST',
        url: checkoutUrl,
        status: 201,
        payload: responsePayload
      });

      setCheckoutStep('success');
    }, 700);
  };

  const resetStorefront = () => {
    setCheckoutStep('shopping');
    setShippingInfo({ name: '', sector: '', quantumAddress: '' });
    setCouponCode('');
    setAppliedDiscount(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Search and Filters Sidebar (Left Column - 4 wide) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Real-time Environmental Recommendation Module */}
        <div className="glitch-border bg-black p-4 terminal-flicker">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-[#ff007f]" />
            <span className="text-sm font-bold text-[#ff007f] tracking-widest uppercase">
              CORESYNC RECOMMENDATIONS
            </span>
          </div>
          
          <div className="text-[11px] leading-relaxed mb-3 text-slate-300">
            Current outer atmospheric matrix registered as <strong className="text-[#00f0ff]">{weatherTag.toUpperCase()}</strong>.
            {currentTempCelsius !== null && (
              <span> Thermostat records <strong className="text-[#00f0ff]">{Math.round(currentTempCelsius)}°C</strong>.</span>
            )}
          </div>

          <div className="border border-slate-700 bg-slate-900/60 p-2.5 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Adaptive Modifier:</span>
              <span className="font-bold text-[#ff007f]">-15% DISCOUNTED</span>
            </div>
            <div className="text-[9px] text-[#00f0ff] uppercase tracking-wide leading-none pt-1">
              Active on all gear tagged as "{weatherTag.toUpperCase()}"
            </div>
          </div>

          {/* Quick Active Weather Coupon Pill */}
          <div className="mt-3 flex items-center justify-between bg-[#ff007f]/10 border border-[#ff007f]/50 p-2 text-xs">
            <span className="text-slate-200">Promotional Cipher:</span>
            <span className="font-mono font-bold text-[#ff007f] animate-pulse">METEO15</span>
          </div>
        </div>

        {/* Dynamic Interactive Filters */}
        <div className="glitch-border bg-slate-950 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <SlidersHorizontal className="w-4 h-4 text-[#00f0ff]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#00f0ff]">
              CATALOG MATRIX SELECTORS
            </span>
          </div>

          {/* Text Query */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
              Search Index
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                value={filters.searchQuery}
                onChange={e => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="Query keyword..."
                className="w-full bg-black text-[#00f0ff] border border-slate-800 px-3 py-1.5 pl-9 text-xs focus:outline-none focus:border-[#00f0ff] rounded-none placeholder-slate-600 font-mono"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
              Category Division
            </label>
            <div className="flex flex-wrap gap-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilters(prev => ({ ...prev, category: cat }))}
                  className={`px-2.5 py-1 text-[10px] font-bold cursor-pointer uppercase border ${
                    filters.category === cat
                      ? 'bg-[#00f0ff] text-black border-[#00f0ff]'
                      : 'bg-black text-slate-400 border-slate-800 hover:text-white hover:border-[#00f0ff]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Sort selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block flex items-center justify-between">
              <span>Primary Sorting</span>
              <ArrowUpDown className="w-3 h-3 text-[#00f0ff]" />
            </label>
            <select
              value={filters.sortBy}
              onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
              className="w-full bg-black text-[#00f0ff] border border-slate-800 p-1.5 text-xs focus:outline-none focus:border-[#00f0ff] font-mono"
            >
              <option value="none">UNSORTED CHANNEL</option>
              <option value="price-asc">PRICE: ASCENDING</option>
              <option value="price-desc">PRICE: DESCENDING</option>
              <option value="rating-desc">USER RATING: HIGH</option>
            </select>
          </div>

          {/* Max Price Range Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400 font-mono">
              <span>Budget Ceiling</span>
              <span className="text-[#00f0ff]">${filters.maxPrice.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="40"
              max="400"
              step="10"
              value={filters.maxPrice}
              onChange={e => setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
              className="w-full accent-[#00f0ff] cursor-pointer bg-slate-905 h-1"
            />
          </div>

          {/* Real-time Atmospheric Filter Toggle */}
          <label className="flex items-center gap-2 pt-2 border-t border-slate-800 cursor-pointer group">
            <input
              type="checkbox"
              checked={filters.weatherAdaptiveOnly}
              onChange={e => setFilters(prev => ({ ...prev, weatherAdaptiveOnly: e.target.checked }))}
              className="accent-[#ff007f] focus:ring-0 rounded-none w-3.5 h-3.5"
            />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-450 group-hover:text-[#ff007f] transition-all font-mono">
              FILTER ADAPTIVE CORESYNC GEAR
            </span>
          </label>
        </div>

      </div>

      {/* Catalog Products list Grid and Shopping view (Right Column - 8 wide) */}
      <div className="lg:col-span-8 space-y-6">
        
        {checkoutStep === 'shopping' && (
          <div className="space-y-6">
            
            {/* Catalog Grid */}
            <div className="flex items-center justify-between border-b border-slate-850 pb-2">
              <span className="text-sm font-bold uppercase text-[#00f0ff]">
                METRIC SCAN DETECTED ({filteredProducts.length} SYSTEM RECORDS)
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-500">
                AETHERNET_LOAD_STABLE
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="border-2 border-dashed border-slate-800 p-12 text-center text-slate-550 font-mono">
                <HelpCircle className="w-10 h-10 mx-auto text-[#ff007f] mb-3 animate-bounce" />
                <p className="text-xs uppercase font-bold text-[#ff007f]">Zero Matches Decrypted</p>
                <p className="text-[11px] text-slate-400 mt-1">Adjust budget sliding limits or query selectors above.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map(prod => {
                  const isAdaptive = prod.weatherMatch.includes(weatherTag);
                  return (
                    <div 
                      key={prod.id}
                      className="magenta-border bg-slate-950 flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200"
                    >
                      {/* Product image with glitched header indicator */}
                      <div className="relative h-44 overflow-hidden border-b border-slate-800">
                        <img 
                          src={prod.image} 
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-300"
                        />
                        
                        {/* Weather matched cyan overlay label */}
                        {isAdaptive && (
                          <div className="absolute top-2 left-2 bg-[#ff007f] text-black font-semibold uppercase px-2 py-0.5 text-[9px] tracking-widest font-mono flex items-center gap-1 shadow-sm">
                            <Flame className="w-2.5 h-2.5 inline" />
                            <span>ADAPTIVE MATCH</span>
                          </div>
                        )}

                        <div className="absolute bottom-1 right-1 bg-black/85 border border-[#00f0ff] text-[#00f0ff] font-bold text-[10px] px-1.5 font-mono">
                          {prod.category}
                        </div>
                      </div>

                      {/* Content details */}
                      <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider truncate mb-1">
                            {prod.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-snug line-clamp-2 h-7 mb-2">
                            {prod.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 mt-auto">
                          <div>
                            <span className="text-slate-500 text-[10px] uppercase font-mono block">UNIT COST</span>
                            <span className="text-base font-bold text-[#00f0ff] font-mono">
                              ${prod.price.toFixed(2)}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-slate-500 text-[10px] uppercase font-mono block">STOCKS</span>
                            <span className="text-xs font-bold text-slate-350">
                              {prod.stock} / UNIT
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Buttons */}
                      <div className="border-t border-slate-800 grid grid-cols-2 divide-x divide-slate-800 text-center text-xs">
                        <button
                          onClick={() => setSelectedProduct(prod)}
                          className="py-2.5 bg-black text-slate-400 hover:text-white cursor-pointer uppercase hover:bg-slate-900 transition-all font-mono"
                        >
                          SPEC SHEET
                        </button>
                        <button
                          onClick={() => onAddProductToCart(prod)}
                          className="py-2.5 bg-[#00f0ff]/10 text-[#00f0ff] hover:bg-[#00f0ff] hover:text-black font-bold cursor-pointer uppercase transition-all flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>ACQUIRE</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Comprehensive Integrated Cart Section inside store */}
            <div className="glitch-border bg-black p-5 mt-8 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#ff007f]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-100">
                    ACQUISITION SHIPMENT PROTOCOL ({cart.reduce((ac, item) => ac + item.quantity, 0)} UNITS)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  CART_BUFF_ACTIVE
                </span>
              </div>

              {cart.length === 0 ? (
                <div className="py-6 text-center text-slate-500 text-xs uppercase font-mono tracking-widest select-none bg-slate-950 border border-slate-900">
                  Quantum Cargo Carrier holds zero manifest logs.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="divide-y divide-slate-850 max-h-56 overflow-y-auto pr-1">
                    {cart.map(item => {
                      const itemAdaptive = item.product.weatherMatch.includes(weatherTag);
                      return (
                        <div key={item.product.id} className="py-3 flex items-center justify-between text-xs font-mono">
                          <div className="flex items-center gap-3 pr-2 truncate">
                            <span className="text-[#00f0ff] font-bold">●</span>
                            <div className="truncate">
                              <span className="font-bold text-white uppercase block truncate">{item.product.name}</span>
                              <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                                <span className="text-slate-500 font-mono">${item.product.price.toFixed(2)} each</span>
                                {itemAdaptive && (
                                  <span className="text-[#ff007f] font-semibold text-[9px] uppercase">CORESYNC -15% AUTO</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex items-center border border-slate-850 bg-slate-950">
                              <button
                                onClick={() => onUpdateCartQty(item.product.id, item.quantity - 1)}
                                className="p-1 text-slate-500 hover:text-white cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2 font-bold text-white text-[11px]">{item.quantity}</span>
                              <button
                                onClick={() => onUpdateCartQty(item.product.id, item.quantity + 1)}
                                className="p-1 text-slate-500 hover:text-white cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              onClick={() => onRemoveProductFromCart(item.product.id)}
                              className="text-slate-500 hover:text-[#ff007f] p-1 cursor-pointer"
                              title="Delete Item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Calculations & coupon verification fields */}
                  <div className="border-t border-slate-800 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Cryptographic Promo Coupon verification form */}
                    <form onSubmit={handleApplyCoupon} className="flex gap-1 items-end">
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                          Promo Crypt-Key
                        </label>
                        <input
                          type="text"
                          value={couponCode}
                          onChange={e => setCouponCode(e.target.value)}
                          placeholder="e.g. METEO15"
                          className="w-full bg-slate-950 text-[#00f0ff] border border-slate-800 p-1.5 text-xs focus:outline-none focus:border-[#00f0ff] font-mono"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff] hover:bg-[#00f0ff] hover:text-black hover:scale-[1.01] text-xs font-bold px-3 py-1.5 cursor-pointer uppercase transition-all shrink-0 font-mono"
                      >
                        DECRYPT
                      </button>
                    </form>

                    {/* Numeric breakdown totals */}
                    <div className="bg-slate-950 border border-slate-900 p-3 text-xs space-y-1.5 font-mono">
                      <div className="flex justify-between text-slate-450">
                        <span>Cart Subtotal:</span>
                        <span className="text-white">${cartTotals.subtotal.toFixed(2)}</span>
                      </div>
                      {cartTotals.adaptiveDiscount > 0 && (
                        <div className="flex justify-between text-[#ff007f] text-[11px]">
                          <span>Adaptive coresync discount:</span>
                          <span>-${cartTotals.adaptiveDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      {cartTotals.couponDiscount > 0 && (
                        <div className="flex justify-between text-[#00f0ff] text-[11px]">
                          <span>Cryptographic Coupon ({appliedDiscount}%):</span>
                          <span>-${cartTotals.couponDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold border-t border-slate-800 pt-1.5 text-base text-[#00f0ff]">
                        <span>CORE EXPORTS TOTAL:</span>
                        <span>${cartTotals.total.toFixed(2)}</span>
                      </div>
                    </div>

                  </div>

                  {/* Checkout CTA triggering state */}
                  <div className="text-right border-t border-slate-800 pt-4">
                    <button
                      onClick={() => setCheckoutStep('form')}
                      className="bg-[#ff007f] hover:bg-[#ff007f]/90 text-black px-6 py-2.5 text-xs font-black cursor-pointer uppercase transition-all tracking-wider inline-flex items-center gap-1"
                    >
                      <span>INITIATE TELEPORT STACK COUPLING</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Checkout forms section */}
        {checkoutStep === 'form' && (
          <div className="glitch-border bg-slate-950 p-6 space-y-5 font-mono">
            <h3 className="text-sm font-bold uppercase text-[#00f0ff] border-b border-sidebar-slate-800 pb-2">
              QUANTUM LOGISTICS SHIPMENT DISPATCH SHEET
            </h3>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Recipient Identity
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingInfo.name}
                    onChange={e => setShippingInfo(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Operator name..."
                    className="w-full bg-black text-[#00f0ff] border border-slate-800 p-2 text-xs focus:outline-none focus:border-[#00f0ff]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Geographic Ingress Sector
                  </label>
                  <select
                    value={shippingInfo.sector}
                    onChange={e => setShippingInfo(prev => ({ ...prev, sector: e.target.value }))}
                    className="w-full bg-black text-[#00f0ff] border border-slate-800 p-2 text-xs focus:outline-none focus:border-[#00f0ff]"
                  >
                    <option value="SECTOR-01-PRIMARY">SECTOR-01 (EUROPE HUB)</option>
                    <option value="SECTOR-02-APAC">SECTOR-02 (TOKYO EXP)</option>
                    <option value="SECTOR-03-WESTERN">SECTOR-03 (NORTH AMERICA)</option>
                    <option value="SECTOR-04-ARCTIC">SECTOR-04 (POLAR CAP)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Cryst-Signal Virtual Coordinates
                </label>
                <input
                  type="text"
                  required
                  value={shippingInfo.quantumAddress}
                  onChange={e => setShippingInfo(prev => ({ ...prev, quantumAddress: e.target.value }))}
                  placeholder="e.g. quantum-address://0x7e1ffab28b0c8d..."
                  className="w-full bg-black text-[#00f0ff] border border-slate-800 p-2 text-xs focus:outline-none focus:border-[#00f0ff]"
                />
              </div>

              {/* Dynamic breakdown recap */}
              <div className="bg-black p-3 text-[11px] space-y-1 italic text-slate-400 border border-slate-800">
                <span className="font-bold text-[#ff007f] block not-italic uppercase mb-1">TERMS & EXPORT SEAL:</span>
                This dispatch forms an encrypted asynchronous envelope. Upon validation, the payment will be calculated in real-time USD equivalent. Core weather metrics are recorded alongside this transaction envelope.
              </div>

              <div className="flex justify-between items-center border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('shopping')}
                  className="text-slate-400 hover:text-white text-xs uppercase cursor-pointer py-2 px-4 border border-transparent font-mono"
                >
                  ◀ BACK TO MATRIX GOODS
                </button>
                <button
                  type="submit"
                  className="bg-[#00f0ff] text-black font-extrabold text-xs px-6 py-2.5 hover:bg-[#00f0ff]/95 cursor-pointer uppercase transition-all tracking-wider"
                >
                  SUBMIT SECURE PROTOCOL DISPATCH
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Success splash page */}
        {checkoutStep === 'success' && (
          <div className="glitch-border bg-black p-8 text-center space-y-5 font-mono animate-pulse">
            <CheckCircle2 className="w-16 h-16 text-[#00f0ff] mx-auto animate-bounce" />
            
            <div className="space-y-1">
              <h3 className="text-lg font-bold uppercase text-[#00f0ff] tracking-widest">
                EXPORT SUCCESSFUL
              </h3>
              <p className="text-xs text-[#ff007f] font-bold">
                ENVELOPE PIPELINE STREAM DETECTED UNDER HIGH PORT FLOW 
              </p>
            </div>

            <p className="text-[11px] text-slate-450 max-w-sm mx-auto leading-relaxed">
              Your cryptographic order has successfully coupled into active delivery. Check system telemetry trace sheets below to inspect full RESTful transaction payload details.
            </p>

            <button
              onClick={resetStorefront}
              className="magenta-border bg-black text-[#ff007f] hover:bg-[#ff007f] hover:text-white text-xs px-5 py-2 cursor-pointer uppercase transition-all font-mono"
            >
              COMMIT ANOTHER ACQUISITION
            </button>
          </div>
        )}

      </div>

      {/* Product Detail popup modal dialog */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glitch-border bg-black max-w-md w-full overflow-hidden text-xs font-mono text-[#00f0ff] relative">
            
            {/* Header banner */}
            <div className="bg-[#ff007f]/20 border-b border-[#ff007f] p-3 flex items-center justify-between">
              <span className="font-bold text-[#ff007f] uppercase tracking-wider">
                ITEM SPECS FOR {selectedProduct.id.toUpperCase()}
              </span>
              <button 
                onClick={() => setSelectedProduct(null)}
                className="text-white hover:text-[#ff007f] text-sm cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {/* Img cover with aesthetic filters */}
            <div className="relative h-44">
              <img 
                src={selectedProduct.image} 
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover grayscale contrast-150"
              />
              <div className="absolute inset-0 bg-[#00f0ff]/10"></div>
            </div>

            {/* Specs detail content panel */}
            <div className="p-4 space-y-3.5">
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 uppercase">SPECIFICATION LABEL</span>
                <h4 className="text-sm font-bold text-white uppercase">{selectedProduct.name}</h4>
              </div>

              <div className="space-y-1 leading-relaxed text-slate-300">
                <span className="text-[9px] text-slate-500 uppercase block">SYSTEM SYNOPSIS</span>
                <p className="text-[11px]">{selectedProduct.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
                <div className="bg-slate-950 p-2 border border-slate-900">
                  <span className="text-[9px] text-slate-500 block">WEATHER SYNC INDEX</span>
                  <span className="font-bold text-[#ff007f] uppercase">{selectedProduct.weatherMatch.join(' // ')}</span>
                </div>

                <div className="bg-slate-950 p-2 border border-slate-900">
                  <span className="text-[9px] text-slate-500 block">ACQUISITION VALUE</span>
                  <span className="font-bold text-white font-mono">${selectedProduct.price.toFixed(2)} USD</span>
                </div>
              </div>
            </div>

            {/* Actions footer */}
            <div className="border-t border-slate-800 bg-slate-950 p-3 flex justify-end gap-2">
              <button
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white cursor-pointer uppercase font-mono text-[10px]"
              >
                DISMISS SPECS
              </button>
              <button
                onClick={() => {
                  onAddProductToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="px-4 py-2 bg-[#00f0ff] text-black font-extrabold cursor-pointer uppercase hover:bg-white text-[10px]"
              >
                COUPLE ITEM IN SHIPMENT
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
