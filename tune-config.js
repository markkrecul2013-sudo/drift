/* ===================================================================
   tune-config.js  —  ALL tuning DATA lives here. No logic, only tables.
   Edit numbers here to rebalance the game; add a car or an upgrade type
   without touching any other file.
   =================================================================== */
window.TUNE_CFG = {

  /* ---------- 1. BASE CARS ----------
     id must match the id in the game's GARAGE list.
     hp / kg / muf (front grip) / mur (rear grip) / cda (drag) / downf (aero) come from the car's stock physics.
     wing:true  -> unlocks the downforce sliders.
     forced     -> 'turbo' or 'supercharger' (supercharger = almost no lag, whine instead of whistle)
     price      -> multiplies every upgrade price (supercars cost more to tune).
     Add a new car by adding one line here. */
  CARS: {
    supra:    { rev: 7200, hp: 650, kg: 1450, muf: 1.38, mur: 1.56, cda: 1.0, downf: 0.0, wing: true,  forced: 'turbo',        price: 1.0 },
    e36:      { rev: 7000, hp: 340, kg: 1250, muf: 1.38, mur: 1.50, cda: 1.0, downf: 0.0, wing: false, forced: 'supercharger', price: 0.7 },
    eddie:    { rev: 8000, hp: 650, kg: 1560, muf: 1.42, mur: 1.55, cda: 1.0, downf: 0.0, wing: true,  forced: 'turbo',        price: 1.1 },
    brian:    { rev: 7800, hp: 480, kg: 1500, muf: 1.40, mur: 1.52, cda: 1.0, downf: 0.0, wing: true,  forced: 'turbo',        price: 1.0 },
    m4gt3:    { rev: 7600, hp: 590, kg: 1300, muf: 1.60, mur: 1.74, cda: 0.9, downf: 0.7, wing: true,  forced: 'turbo',        price: 1.6 },
    yaris:    { rev: 6800, hp: 105, kg: 1000, muf: 1.32, mur: 1.16, cda: 0.8, downf: 0.0, wing: false, forced: 'turbo',        price: 0.5 },
    supra2:   { rev: 7200, hp: 480, kg: 1450, muf: 1.38, mur: 1.56, cda: 1.0, downf: 0.0, wing: true,  forced: 'turbo',        price: 1.0 },
    s14:      { rev: 7500, hp: 480, kg: 1250, muf: 1.38, mur: 1.50, cda: 1.0, downf: 0.0, wing: true,  forced: 'turbo',        price: 0.9 },
    huracan:  { rev: 8700, hp: 600, kg: 1290, muf: 1.60, mur: 1.74, cda: 0.9, downf: 0.7, wing: true,  forced: 'supercharger', price: 2.0 },
    antelope: { rev: 4500, hp: 560, kg: 3600, muf: 1.10, mur: 1.15, cda: 2.2, downf: 0.0, wing: false, forced: 'turbo',        price: 0.8 },
    pigeon:   { rev: 5500, hp: 38,  kg: 650,  muf: 1.20, mur: 1.30, cda: 1.7, downf: 0.0, wing: false, forced: 'turbo',        price: 0.3 },
    dababy:   { rev: 6500, hp: 420, kg: 1300, muf: 1.30, mur: 1.40, cda: 1.0, downf: 0.0, wing: true,  forced: 'turbo',        price: 0.9 },
    gt300:    { rev: 7600, hp: 600, kg: 1200, muf: 1.55, mur: 1.68, cda: 1.0, downf: 0.5, wing: true, forced: 'turbo', price: 1.6 },
    supra2jz: { rev: 8000, hp: 700, kg: 1400, muf: 1.40, mur: 1.50, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 1.0 },
    gtr_lb:   { rev: 7200, hp: 750, kg: 1750, muf: 1.45, mur: 1.58, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 1.3 },
    gtr_nismo: { rev: 7100, hp: 600, kg: 1720, muf: 1.45, mur: 1.58, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 1.2 },
    p992:     { rev: 9000, hp: 565, kg: 1300, muf: 1.60, mur: 1.74, cda: 1.0, downf: 0.5, wing: true, forced: 'supercharger', price: 2.0 },
    rally_quattro: { rev: 7500, hp: 470, kg: 1090, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 0.9 },
    rally_delta: { rev: 7000, hp: 300, kg: 1230, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.8 },
    rally_impreza: { rev: 7500, hp: 300, kg: 1230, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 0.8 },
    rally_celica: { rev: 7200, hp: 300, kg: 1250, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.8 },
    rally_cosworth: { rev: 7200, hp: 360, kg: 1150, muf: 1.32, mur: 1.40, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 0.8 },
    rally_rs200: { rev: 7500, hp: 450, kg: 1180, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 0.9 },
    rally_s4: { rev: 8000, hp: 480, kg: 1000, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: true, forced: 'supercharger', price: 0.9 },
    rally_p205: { rev: 7800, hp: 430, kg: 960, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: true, forced: 'turbo', price: 0.8 },
    rally_r5: { rev: 7200, hp: 350, kg: 970, muf: 1.30, mur: 1.40, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.7 },
    rally_e30: { rev: 7500, hp: 300, kg: 1100, muf: 1.32, mur: 1.42, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.7 },
    rally_escort: { rev: 8500, hp: 250, kg: 960, muf: 1.30, mur: 1.40, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.6 },
    rally_fiat131: { rev: 7200, hp: 230, kg: 1050, muf: 1.28, mur: 1.38, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.6 },
    rally_p911: { rev: 7800, hp: 280, kg: 1060, muf: 1.32, mur: 1.34, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.8 },
    rally_alpine: { rev: 7500, hp: 190, kg: 800, muf: 1.30, mur: 1.40, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.6 },
    rally_fulvia: { rev: 6800, hp: 115, kg: 900, muf: 1.28, mur: 1.20, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 0.5 }
  },
  DEFAULT_CAR: { hp: 300, kg: 1300, muf: 1.35, mur: 1.45, cda: 1.0, downf: 0.0, wing: false, forced: 'turbo', price: 1.0 },

  LEVELS: ['Stock', 'Street', 'Sport', 'Race', 'Pro'],

  /* ---------- 2. UPGRADE TYPES ----------
     Each upgrade has: name, tip text, price (per level, index 0 = Stock = free),
     and `stats`: a list of numbers per level. The core adds them up generically,
     so a NEW upgrade type = a new entry here + one line saying what it changes in `APPLY` (tune-core.js).
     Stats used by the core (all optional):
       hpMul   multiply horsepower          tqLate   extra % power at high rpm (turbo/supercharger)
       lag     turbo lag seconds            massMul  multiply weight
       gripMul multiply tyre grip           brakeMul multiply braking force
       revLim  rev limiter rpm              backfire aggression multiplier
       shift   gearbox shift time (s)       gearset  which gear set (see GEARSETS)
       roll    body roll multiplier         drop     ride height drop (m), lower = lower centre of gravity
       nosTank seconds of nitrous           nosPow  extra power while on nitrous    nosRecharge seconds-of-nitrous per second
       loud    exhaust loudness             flame   flame level 0-4 (size/frequency)                                     */
  UPGRADES: {
    engine:  { name: 'Engine',               tip: 'More horsepower and torque.',
               price: [0, 2500, 6500, 14000, 30000], stats: { hpMul: [1, 1.06, 1.13, 1.22, 1.32] } },
    turbo:   { name: 'Turbo / Supercharger', tip: 'Big power at high rpm. Turbos have lag, superchargers do not.',
               price: [0, 3500, 8000, 17000, 36000], stats: { tqLate: [0, 0.07, 0.14, 0.21, 0.30], lag: [0, 0.9, 0.7, 0.5, 0.35] } },
    trans:   { name: 'Transmission',         tip: 'Faster shifts. Race and Pro add a 7th gear.',
               price: [0, 1800, 4200, 9000, 19000], stats: { shift: [0.20, 0.16, 0.12, 0.09, 0.06], gearset: [0, 1, 2, 3, 4] } },
    exhaust: { name: 'Exhaust',              tip: 'Small power boost, louder sound, bigger flames.',
               price: [0, 900, 2400, 5200, 11000],   stats: { hpMul: [1, 1.015, 1.03, 1.05, 1.07], loud: [0.8, 1.0, 1.2, 1.4, 1.65], flame: [0, 1, 2, 3, 4] } },
    ecu:     { name: 'ECU / Tune',           tip: 'Higher rev limit and more aggressive backfires.',
               price: [0, 1200, 3000, 6500, 13000],  stats: { revLim: [7400, 7600, 7800, 8000, 8400], backfire: [1, 1.25, 1.6, 2.0, 2.5], hpMul: [1, 1.01, 1.02, 1.03, 1.04] } },
    susp:    { name: 'Suspension',           tip: 'Lower, stiffer, less body roll. Unlocks ride height, stiffness, damping and camber sliders.',
               price: [0, 1500, 3800, 8200, 17000],  stats: { roll: [1, 0.85, 0.7, 0.55, 0.42], drop: [0, 0.012, 0.024, 0.036, 0.048], gripMul: [1, 1.01, 1.025, 1.04, 1.05] } },
    tires:   { name: 'Tires',                tip: 'More grip, from street to slick. Unlocks tyre pressure.',
               price: [0, 1400, 3600, 8000, 16500],  stats: { gripMul: [1, 1.06, 1.13, 1.21, 1.30] } },
    brakes:  { name: 'Brakes',               tip: 'Stronger stopping power. Unlocks brake bias.',
               price: [0, 1100, 2800, 6200, 12500],  stats: { brakeMul: [1, 1.12, 1.25, 1.4, 1.55] } },
    weight:  { name: 'Weight Reduction',     tip: 'A lighter car accelerates, brakes and turns better.',
               price: [0, 1600, 4000, 8800, 18000],  stats: { massMul: [1, 0.98, 0.96, 0.93, 0.90] } },
    nitrous: { name: 'Nitrous',              tip: 'Every car has a small boost (hold N or F, or the BOOST button). Upgrades give a bigger tank, more push and faster recharge.',
               price: [0, 1300, 3200, 7000, 14500],  stats: { nosTank: [2.5, 4, 6, 9, 13], nosPow: [0.3, 0.38, 0.46, 0.55, 0.65], nosRecharge: [0.2, 0.28, 0.35, 0.45, 0.6] } }
  },
  /* tab order in the menu */
  ORDER: ['engine', 'turbo', 'trans', 'exhaust', 'ecu', 'susp', 'tires', 'brakes', 'weight', 'nitrous'],

  /* Gear sets for the Transmission upgrade (index = stats.gearset). */
  GEARSETS: [
    [3.62, 2.19, 1.54, 1.19, 0.96, 0.78],               // stock (same as the original game)
    [3.62, 2.25, 1.60, 1.24, 1.00, 0.80],               // street
    [3.62, 2.30, 1.65, 1.28, 1.02, 0.82],               // sport, tighter
    [3.70, 2.45, 1.80, 1.42, 1.16, 0.96, 0.80],         // race: 7 gears
    [3.80, 2.55, 1.88, 1.48, 1.20, 0.99, 0.82]          // pro: 7 gears sequential
  ],

  /* ---------- 3. FINE-TUNING SLIDERS ----------
     key: stored name | min/max/def/step | unit label
     needs: {part:level} the player must own (installed) before the slider unlocks (or 'wing' = car needs a spoiler).
     Each has a "reset to default" button in the UI. */
  SLIDERS: [
    { key: 'ride',     group: 'Suspension', name: 'Ride height',        min: -0.04, max: 0.04, def: 0,    step: 0.002, unit: ' m',  needs: { susp: 1 } },
    { key: 'stiff',    group: 'Suspension', name: 'Spring stiffness',   min: 0.5,   max: 1.5,  def: 1.0,  step: 0.05,  unit: 'x',   needs: { susp: 1 } },
    { key: 'damp',     group: 'Suspension', name: 'Damping',            min: 0.5,   max: 1.5,  def: 1.0,  step: 0.05,  unit: 'x',   needs: { susp: 1 } },
    { key: 'camF',     group: 'Alignment',  name: 'Camber front',       min: -6,    max: 0,    def: -1.5, step: 0.1,   unit: '°',   needs: { susp: 1 } },
    { key: 'camR',     group: 'Alignment',  name: 'Camber rear',        min: -6,    max: 0,    def: -1.0, step: 0.1,   unit: '°',   needs: { susp: 1 } },
    { key: 'bias',     group: 'Brakes',     name: 'Brake bias (front)', min: 40,    max: 75,   def: 62,   step: 1,     unit: '%',   needs: { brakes: 1 } },
    { key: 'final',    group: 'Gearing',    name: 'Final drive',        min: 2.8,   max: 5.0,  def: 3.9,  step: 0.05,  unit: '',    needs: { trans: 1 } },
    { key: 'gear1',    group: 'Gearing',    name: '1st gear ratio',     min: 0.85,  max: 1.2,  def: 1.0,  step: 0.01,  unit: 'x',   needs: { trans: 1 } },
    { key: 'geartop',  group: 'Gearing',    name: 'Top gear ratio',     min: 0.8,   max: 1.2,  def: 1.0,  step: 0.01,  unit: 'x',   needs: { trans: 1 } },
    { key: 'dfF',      group: 'Aero',       name: 'Downforce front',    min: 0,     max: 1,    def: 0.5,  step: 0.05,  unit: '',    needs: { wing: true } },
    { key: 'dfR',      group: 'Aero',       name: 'Downforce rear',     min: 0,     max: 1,    def: 0.5,  step: 0.05,  unit: '',    needs: { wing: true } },
    { key: 'psi',      group: 'Tires',      name: 'Tire pressure',      min: 20,    max: 40,   def: 30,   step: 0.5,   unit: ' psi', needs: { tires: 1 } },
    { key: 'boost',    group: 'Turbo',      name: 'Boost pressure',     min: 0.5,   max: 1.5,  def: 1.0,  step: 0.05,  unit: 'x',   needs: { turbo: 1 } }
  ],

  /* ---------- 4. PERFORMANCE INDEX ---------- */
  PI: { min: 100, max: 999,
        weights: { accel: 0.34, top: 0.26, handling: 0.28, braking: 0.12 },
        classes: [['D', 0], ['C', 450], ['B', 550], ['A', 650], ['S', 750], ['X', 850]] },

  /* ---------- 5. FLAME COLOURS (cosmetic unlocks) ---------- */
  FLAME_COLORS: [
    { id: 'orange', name: 'Classic orange', price: 0 },
    { id: 'blue',   name: 'Ice blue',       price: 2500 },
    { id: 'green',  name: 'Toxic green',    price: 2500 },
    { id: 'purple', name: 'Purple haze',    price: 4000 }
  ],

  /* ---------- 6. BUILT-IN PRESETS (slider values only) ---------- */
  PRESETS: {
    'Grip tune':  { stiff: 1.1, damp: 1.1, camF: -2.5, camR: -1.8, bias: 60, psi: 29, dfF: 0.7, dfR: 0.8, geartop: 1.0 },
    'Drift tune': { stiff: 0.8, damp: 0.9, camF: -4.5, camR: 0.0,  bias: 55, psi: 33, dfF: 0.2, dfR: 0.2, final: 4.2 },
    'Drag tune':  { stiff: 1.2, damp: 0.8, camF: 0.0,  camR: 0.0,  bias: 70, psi: 26, dfF: 0.0, dfR: 0.0, final: 4.6, gear1: 1.12 }
  },

  START_MONEY: 25000,
  SELL_REFUND: 0.6,       // sell a part back for 60% of its price
  EARN_RATE: 0.5          // credits earned per drift point banked
};
