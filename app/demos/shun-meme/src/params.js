// FreshFlow — all numbers in one place (docs/day2/data-and-calc.md §2).
// Values taken from the case cite the exhibit; the rest are assumptions.
// Classic script on purpose: the app runs from file:// with no build step.
(function (global) {
  'use strict';

  var params = {
    // money / case facts
    costRate: 0.52,                 // 48% deli margin, Exh. 7
    disposalFeePerKg: 95,           // Exh. 8
    dailyDeliSalesPerStore: 522000, // 16,198m / 85 / 365, Exh. 7
    top10Share: 0.4,                // assumption
    cannibalisation: 0.25,          // deck slide 5
    hourlyWage: 1400,               // deck slide 6

    // demand model
    demandNoise: 0.15,
    weatherFactor: { sunny: 1.0, cloudy: 1.0, rain: 0.85, heavyRain: 0.6 },
    eventFactor: 1.15,
    newShopperShare: 0.3,           // PR #6 assumption
    preorderMode: 'pool',           // locked for this build
    markdownDemandWeight: 0,        // half-price sales are not demand

    // chief's plan
    overrideThreshold: 0.15,        // reason required at ±15%
    rounding: 'halfUp',             // 42.5 -> 43

    // evening pricing
    closingTime: '21:00',
    shareAfter: { '18:30': 0.25, '20:00': 0.10 },
    lift: { 0: 1.0, 0.2: 1.4, 0.3: 1.7, 0.5: 2.3 },
    lambda: 0.25,
    wastePenaltyPerUnit: 0,
    markdownRates: [0, 0.2, 0.3, 0.5],
    maxRounds: 2,

    // staff time
    todayStickerMinutes: 60,
    secondsPerSticker: 10,
    freshflowFixedMinutes: 14,
    // today's way: the worker starts stickers after 19:00, so 15% of the day's
    // demand meets the 50% price (the spec's simplified 20:00 baseline is 10%)
    todayEveningFullShare: 0.10,
    todayMarkdownShare: 0.15,

    // replay calibration (tuned to R1: 4.6% waste / 7.9% markdown)
    todayForecastError: 0.30,      // close to the case's ±27%, Exh. 5
    todayOverCook: 1.045,          // today's way cooks ~5% over the average
    serviceBuffer: 0.08,            // pilot execution: a little safety stock, so shelves don't empty

    // deck-formula calculator (slide 5)
    pilotWasteCost: 10.08e6,
    pilotMarkdownYen: 17.32e6,
    wasteCut: 0.20,
    markdownCut: 0.15,
    markdownCountedAtHalf: 0.5,
    disposalFeeSaving: 0.3e6,
    pilotStores: 5,
    pilotWeeks: 12,
    allStores: 85,

    seed: 20261213,
  };

  var ITEMS = [
    { id: 'karaage',    name: 'Karaage (fried chicken)', price: 398, weightKg: 0.30, rank: 1,  base: 50 },
    { id: 'sushi',      name: 'Sushi platter',           price: 598, weightKg: 0.35, rank: 2,  base: 31 },
    { id: 'makunouchi', name: 'Makunouchi bento',        price: 498, weightKg: 0.40, rank: 3,  base: 61 },
    { id: 'noriben',    name: 'Nori bento',              price: 298, weightKg: 0.25, rank: 4,  base: 78 },
    { id: 'korokke',    name: 'Korokke (croquette)',     price: 298, weightKg: 0.20, rank: 5,  base: 70 },
    { id: 'salad',      name: 'Potato salad',            price: 298, weightKg: 0.25, rank: 6,  base: 52 },
    { id: 'yakitori',   name: 'Yakitori',                price: 398, weightKg: 0.20, rank: 7,  base: 56 },
    { id: 'tempura',    name: 'Tempura platter',         price: 498, weightKg: 0.30, rank: 8,  base: 35 },
    { id: 'kaisendon',  name: 'Seafood bowl',            price: 598, weightKg: 0.40, rank: 9,  base: 24 },
    { id: 'onigiri',    name: 'Onigiri set',             price: 298, weightKg: 0.20, rank: 10, base: 87 },
  ];

  var STORES = [
    { id: 'toyonaka', name: 'Yamabuki Toyonaka', chief: 'other',       areaId: 'toyonaka', areaName: 'Toyonaka area' },
    { id: 'sakai',    name: 'Yamabuki Sakai',    chief: 'experienced', areaId: 'sakai',    areaName: 'Sakai area' },
    { id: 'kobe',     name: 'Yamabuki Kobe',     chief: 'experienced', areaId: 'kobe',     areaName: 'Kobe area' },
    { id: 'kyoto',    name: 'Yamabuki Kyoto',    chief: 'other',       areaId: 'kyoto',    areaName: 'Kyoto area' },
    { id: 'nara',     name: 'Yamabuki Nara',     chief: 'other',       areaId: 'nara',     areaName: 'Nara area' },
  ];

  var REASONS = [
    { id: 'nearbySale',       label: 'Nearby sale',          emoji: '🏷️' },
    { id: 'localEvent',       label: 'Local event',          emoji: '🎪' },
    { id: 'shortStaffed',     label: 'Short-staffed',        emoji: '👥' },
    { id: 'spareIngredients', label: 'Leftover ingredients', emoji: '🥕' },
    { id: 'other',            label: 'Other',                emoji: '✏️' },
  ];

  var WEATHER_LABEL = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', heavyRain: 'Heavy rain' };
  var WEATHER_ICON  = { sunny: '☀️', cloudy: '☁️', rain: '🌧️', heavyRain: '⛈️' };

  global.FF = global.FF || {};
  global.FF.params = params;
  global.FF.ITEMS = ITEMS;
  global.FF.STORES = STORES;
  global.FF.REASONS = REASONS;
  global.FF.WEATHER_LABEL = WEATHER_LABEL;
  global.FF.WEATHER_ICON = WEATHER_ICON;
})(globalThis);
