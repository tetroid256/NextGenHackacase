/* FreshFlow demo (tetroid) — every number lives here.
   Case numbers cite the exhibit; everything else is an assumption.
   Spec: docs/day2/data-and-calc.md §2 */
(function (FF) {
  FF.params = {
    costRate: 0.52,                 // 48% deli margin (Exh. 7)
    disposalFeePerKg: 95,           // Exh. 8
    // Demand factor per weather. Cooking uses tomorrow's forecast;
    // markdowns use today's actual ÷ today's forecast (assumption; 0.85 from SIMPLE.md)
    weatherFactor: { sunny: 1, cloudy: 1, rain: 0.85, heavyRain: 0.6 },
    eventFactor: 1.15,              // assumption
    markdownDemandWeight: 0,        // half-price sales are not demand (team rule)
    newShopperShare: 0.3,           // assumption (PR #6)
    overrideThreshold: 0.15,        // a reason is required at 15%+; chips show on any change
    // Share of a day's sales sold after each time (assumption)
    shareAfter: { '18:00': 0.30, '18:30': 0.25, '20:00': 0.10, '20:30': 0.07 },
    lift: { 0: 1.0, 0.2: 1.4, 0.3: 1.7, 0.5: 2.3 },   // assumption
    lambda: 0.25,                   // cost of teaching shoppers to wait (assumption)
    wastePenaltyPerUnit: 0,         // team decision pending
    markdownRates: [0, 0.2, 0.3, 0.5],
    lastHourSlot: '20:00',          // closing 21:00 (assumption); 50% only from here
    cannibalisation: 0.25,          // deck slide 5
    todayStickerMinutes: 60,        // middle of 50–70 min (Exh. 5)
    freshflowFixedMinutes: 14,      // assumption (docs/proposals/technical.md)
    secondsPerSticker: 10,          // assumption
    countSecondsPerItem: 20,        // counting one item at the shelf (assumption)
    newWorkLimitMinutes: 30,        // 0.5 staff hours a store a day (Exh. 9)
    todayOverCook: 1.12,            // today's habit: cook a bit above last weeks (assumption)
    todayHalfPriceSlot: '20:30',    // case p.2: half-price stickers at 8:30 p.m.
    // Deck-formula value calculator (deck slide 5). Yen per year, Exh. 1 / Exh. 6
    value: {
      deliDisposalYen: 745e6,       // Exh. 1
      deliMarkdownYen: 1280e6,      // Exh. 1
      allDisposalYen: 2164e6,       // Exh. 1
      disposalFeesYen: 350e6,       // Exh. 6
      operatingProfitYen: 870e6,    // Exh. 6
      stores: 85, pilotStores: 5, pilotWeeks: 12,
      wasteCut: 0.20, markdownCut: 0.15, markdownCountedShare: 0.5
    },
    seed: 20261212
  };
})(window.FF = window.FF || {});
