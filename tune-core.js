/* ===================================================================
   tune-core.js — the tuning SYSTEM. It has 5 sections, in this order:
     1. state + saving      (localStorage, validated on load)
     2. computeFinal()      (base + upgrades + sliders -> final stats)
     3. rating()            (Performance Index + the 4 stat bars)
     4. actions             (buy / install / sell / sliders / presets)  <- the "server rules"
     5. the tuning menu UI
   The game calls TUNE.attach(hooks) once and TUNE.open() when the player presses U.
   Needs tune-config.js to be loaded first.
   =================================================================== */
(function () {
  "use strict";
  var C = window.TUNE_CFG, KEY = "touge-tune-v1";
  var clamp = function (x, a, b) { return x < a ? a : (x > b ? b : x); };
  var hooks = { apply: function () {}, getCarId: function () { return null; }, pause: function () {}, resume: function () {}, toast: function () {}, getCarDef: function () { return null; } };

  /* ---------------- 1. STATE + SAVING ---------------- */
  var state = load();
  function blankCar() { return { owned: {}, inst: {}, sl: {}, presets: {} }; }
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!s || typeof s !== "object") s = {};
    s.money = isFinite(s.money) ? Math.max(0, Math.floor(s.money)) : C.START_MONEY;
    s.cars = s.cars && typeof s.cars === "object" ? s.cars : {};
    s.flameOwned = s.flameOwned && typeof s.flameOwned === "object" ? s.flameOwned : { orange: true };
    s.flameOwned.orange = true;
    for (var id in s.cars) validateCar(s.cars[id]);
    return s;
  }
  /* VALIDATION: never trust saved data. Every level is clamped to 0..4, every slider to its min/max.
     (In a multiplayer game you would run exactly this function on the SERVER — see the notes at the end.) */
  function validateCar(c) {
    c.owned = c.owned || {}; c.inst = c.inst || {}; c.sl = c.sl || {}; c.presets = c.presets || {};
    C.ORDER.forEach(function (k) {
      c.owned[k] = clamp(Math.floor(+c.owned[k] || 0), 0, 4);
      c.inst[k] = clamp(Math.floor(+c.inst[k] || 0), 0, c.owned[k]);          // you can only install what you own
    });
    C.SLIDERS.forEach(function (s) { if (c.sl[s.key] !== undefined) c.sl[s.key] = clamp(+c.sl[s.key] || s.def, s.min, s.max); });
    if (!c.flame) c.flame = "orange";
    return c;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function car(id) { if (!state.cars[id]) state.cars[id] = validateCar(blankCar()); return state.cars[id]; }
  function base(id) { return C.CARS[id] || C.DEFAULT_CAR; }

  /* ---------------- 2. FINAL STATS = base + upgrades + sliders ---------------- */
  function unlocked(id, inst, s) {                      // is this slider available for the installed parts?
    var n = s.needs || {};
    for (var k in n) {
      if (k === "wing") { if (!base(id).wing) return false; }
      else if ((inst[k] || 0) < n[k]) return false;
    }
    return true;
  }
  function sliderValue(id, inst, sl, s) { return unlocked(id, inst, s) && sl[s.key] !== undefined ? clamp(sl[s.key], s.min, s.max) : s.def; }

  /* Add up every installed upgrade's numbers generically (so new upgrade types need no code here). */
  var MULT = { hpMul: 1, gripMul: 1, brakeMul: 1, massMul: 1, roll: 1, backfire: 1 };
  var ADD = { tqLate: 0, drop: 0, lag: 0 };
  function sumUpgrades(inst) {
    var o = { hpMul: 1, gripMul: 1, brakeMul: 1, massMul: 1, roll: 1, backfire: 1, tqLate: 0, drop: 0, lag: 0, loud: 1, flame: 0, shift: 0.2, revLim: 7400, gearset: 0, nosTank: 0, nosPow: 0, nosRecharge: 0 };
    C.ORDER.forEach(function (k) {
      var u = C.UPGRADES[k], lv = inst[k] || 0;
      for (var st in u.stats) {
        var v = u.stats[st][lv];
        if (MULT[st] !== undefined) o[st] *= v; else if (ADD[st] !== undefined) o[st] += v; else o[st] = v;
      }
    });
    return o;
  }
  function camFactor(c, opt) { return 1 + 0.045 * (1 - Math.pow((c - opt) / 3.2, 2)); }     // grip peaks at the ideal camber
  function psiFactor(p) { return 1 + 0.035 * (1 - Math.pow((p - 30) / 9, 2)); }             // grip peaks around 30 psi

  function computeFinal(id, inst, sl) {
    var b = base(id), u = sumUpgrades(inst), v = {};
    C.SLIDERS.forEach(function (s) { v[s.key] = sliderValue(id, inst, sl, s); });
    var f = { id: id, u: u, v: v };
    var wingAvg = b.wing ? (v.dfF + v.dfR) / 2 : 0.5;
    f.mass = b.kg * u.massMul;
    f.hp = b.hp * u.hpMul;
    f.turbo = { gain: u.tqLate * v.boost, lag: u.lag * (b.forced === "supercharger" ? 0.08 : 1) * (0.6 + 0.4 * v.boost), kind: b.forced, on: (inst.turbo || 0) > 0 };
    f.hpPeak = f.hp * (1 + f.turbo.gain * 0.85);
    var sk = 1 + 0.03 * (v.stiff - 1);
    f.muf = b.muf * u.gripMul * camFactor(v.camF, -3.0) * psiFactor(v.psi) * sk;
    f.mur = b.mur * u.gripMul * camFactor(v.camR, -1.8) * psiFactor(v.psi) * sk;
    f.cda = b.cda * (1 + (b.wing ? 0.35 * (wingAvg - 0.5) : 0));
    f.downf = Math.max(0, b.downf + (b.wing ? 0.6 * (wingAvg - 0.5) : 0));
    f.brakeMul = u.brakeMul; f.bias = v.bias / 100;
    f.hcg = 0.52 + v.ride - u.drop;                      // lower body = lower centre of gravity
    f.bodyY = v.ride - u.drop;                           // visual: body sits lower on the wheels
    f.rollK = u.roll / v.stiff;                          // stiffer springs = less lean
    f.damp = v.damp; f.stiff = v.stiff;
    f.camF = v.camF; f.camR = v.camR;
    var gs = C.GEARSETS[u.gearset] || C.GEARSETS[0], n = gs.length;
    f.gears = gs.map(function (r, i) { var t = n > 1 ? i / (n - 1) : 0; return r * Math.pow(v.gear1, 1 - t) * Math.pow(v.geartop, t); });
    f.final = v.final; f.shiftTime = u.shift; f.revLim = u.revLim + (b.rev ? b.rev - 7400 : 0);
    f.nos = { tank: u.nosTank, pow: u.nosPow, recharge: u.nosRecharge };
    f.fx = { exh: u.flame, ecu: (inst.ecu || 0), loud: u.loud, aggr: u.backfire, turboLvl: inst.turbo || 0, color: car(id).flame || "orange" };
    return f;
  }
  function finalFor(id) { var c = car(id); return computeFinal(id, c.inst, c.sl); }

  /* ---------------- 3. PERFORMANCE INDEX + STAT BARS ---------------- */
  function rating(f) {
    var hp = f.hpPeak * (1 + f.nos.pow * 0.15);
    var pw = hp / f.mass;
    var accel = Math.pow(clamp((pw - 0.06) / 0.95, 0, 1), 0.7);
    var top = clamp((Math.cbrt(hp / f.cda) - 4.5) / 6.5, 0, 1);
    var grip = (f.muf + f.mur) / 2 * (1 + 0.35 * f.downf) * (1 + 0.08 * (1 - f.rollK));
    var handling = clamp((grip - 1.05) / 1.4, 0, 1);
    var brk = f.brakeMul * f.muf * (1 - Math.abs(f.bias - 0.62) / 0.8) * Math.pow(1450 / f.mass, 0.15);
    var braking = clamp((brk - 0.9) / 1.6, 0, 1);
    var W = C.PI.weights, sc = W.accel * accel + W.top * top + W.handling * handling + W.braking * braking;
    var pi = Math.round(C.PI.min + (C.PI.max - C.PI.min) * sc * 0.97);
    var cls = "D"; C.PI.classes.forEach(function (c) { if (pi >= c[1]) cls = c[0]; });
    return { pi: pi, cls: cls, bars: { Speed: top, Acceleration: accel, Handling: handling, Braking: braking } };
  }
  function ratingFor(id, inst, sl) { return rating(computeFinal(id, inst, sl)); }
  function price(id, k, lv) { return Math.round(C.UPGRADES[k].price[lv] * base(id).price / 10) * 10; }

  /* ---------------- 4. ACTIONS (all rules/checks live here) ---------------- */
  var A = {
    canBuy: function (id, k) { var c = car(id), lv = c.owned[k] + 1; return lv <= 4 && state.money >= price(id, k, lv); },
    buy: function (id, k) {                                    // buy the NEXT level, then install it
      var c = car(id), lv = c.owned[k] + 1;
      if (lv > 4) return false;
      var p = price(id, k, lv);
      if (state.money < p) return false;                       // CHECK 1: enough money
      state.money -= p; c.owned[k] = lv; c.inst[k] = lv; save(); return true;
    },
    install: function (id, k, lv) {
      var c = car(id);
      if (lv > c.owned[k]) return false;                       // CHECK 2: you must own it
      c.inst[k] = clamp(lv, 0, 4); save(); return true;
    },
    sell: function (id, k) {                                   // sell the highest owned level back for a refund
      var c = car(id), lv = c.owned[k];
      if (lv < 1) return false;
      state.money += Math.round(price(id, k, lv) * C.SELL_REFUND);
      c.owned[k] = lv - 1; c.inst[k] = Math.min(c.inst[k], c.owned[k]); save(); return true;
    },
    setSlider: function (id, key, val) {
      var c = car(id), s = C.SLIDERS.filter(function (x) { return x.key === key; })[0];
      if (!s || !unlocked(id, c.inst, s)) return false;        // CHECK 3: part owned
      c.sl[key] = clamp(+val, s.min, s.max); save(); return true;   // CHECK 4: within min/max
    },
    resetSlider: function (id, key) { delete car(id).sl[key]; save(); },
    savePreset: function (id, name) { name = String(name || "").trim().slice(0, 24); if (!name) return false; car(id).presets[name] = JSON.parse(JSON.stringify(car(id).sl)); save(); return true; },
    loadPreset: function (id, name) {
      var c = car(id), p = C.PRESETS[name] || c.presets[name];
      if (!p) return false;
      c.sl = {}; for (var k in p) c.sl[k] = p[k]; validateCar(c); save(); return true;
    },
    deletePreset: function (id, name) { delete car(id).presets[name]; save(); },
    buyFlame: function (id, fid) {
      var fc = C.FLAME_COLORS.filter(function (x) { return x.id === fid; })[0];
      if (!fc) return false;
      if (!state.flameOwned[fid]) { if (state.money < fc.price) return false; state.money -= fc.price; state.flameOwned[fid] = true; }
      car(id).flame = fid; save(); return true;
    },
    earn: function (points) { state.money += Math.max(0, Math.round(points * C.EARN_RATE)); save(); updateHeader(); }
  };

  /* ---------------- 5. THE TUNING MENU ---------------- */
  var css = "#tuneUI{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(5,7,13,.78);font-family:Inter,system-ui,sans-serif;color:#eef1f8}" +
    "#tuneUI.on{display:flex}#tp{width:min(1040px,96vw);height:min(640px,94vh);background:#12151d;border:1px solid #2a3147;border-radius:14px;display:grid;grid-template-columns:190px 1fr 250px;grid-template-rows:auto 1fr auto;overflow:hidden}" +
    "#tp header{grid-column:1/4;display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid #2a3147}#tp h2{margin:0;font-size:18px;flex:1}" +
    ".pi{display:flex;align-items:center;gap:8px;font-weight:800}.pi b{font-size:26px}.pi i{font-style:normal;padding:3px 10px;border-radius:7px;color:#1a1100;font-size:15px}.money{color:#ffcb47;font-weight:700}" +
    "#tabs{overflow:auto;padding:8px;border-right:1px solid #2a3147}#tabs button{display:block;width:100%;text-align:left;margin-bottom:4px;padding:9px 10px;border-radius:8px;border:1px solid transparent;background:none;color:#aab3c8;font:inherit;font-size:14px;cursor:pointer}" +
    "#tabs button:hover{background:#1b2030}#tabs button.on{background:#ff8a1f;color:#1a1100;font-weight:700}#tabs small{float:right;opacity:.8}#tabs hr{border:0;border-top:1px solid #2a3147;margin:8px 0}" +
    "#tmain{overflow:auto;padding:14px}#tmain h3{margin:0 0 4px}#tmain p.tip{margin:0 0 12px;color:#8c95ad;font-size:13px}" +
    ".lv{display:grid;grid-template-columns:90px 1fr auto;align-items:center;gap:10px;padding:10px 12px;margin-bottom:7px;background:#1b2030;border:1px solid #2a3147;border-radius:10px;cursor:pointer}" +
    ".lv.sel{border-color:#ff8a1f}.lv.inst{background:#1f2a22;border-color:#3a7a4a}.lv.lock{opacity:.55}.lv b{font-size:15px}.lv span{font-size:12px;color:#aab3c8}.lv em{font-style:normal;font-weight:700;color:#ffcb47}" +
    ".up{color:#4be07f}.dn{color:#ff5c4a}.acts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}" +
    "#tp button.b{font:inherit;font-weight:700;font-size:14px;padding:9px 14px;border-radius:8px;border:1px solid #2a3147;background:#0d1018;color:#eef1f8;cursor:pointer}#tp button.b:hover:not(:disabled){border-color:#ff8a1f}#tp button.b:disabled{opacity:.4;cursor:not-allowed}#tp button.pri{background:#ff8a1f;color:#1a1100;border-color:#ff8a1f}" +
    ".sl{display:grid;grid-template-columns:150px 1fr 70px 30px;align-items:center;gap:10px;margin:9px 0;font-size:13px}.sl.lock{opacity:.4}.sl input[type=range]{width:100%}.sl .r{background:none;border:1px solid #2a3147;color:#aab3c8;border-radius:6px;cursor:pointer;height:24px}" +
    ".grp{margin:14px 0 2px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#8c95ad}" +
    "#tstats{border-left:1px solid #2a3147;padding:14px;overflow:auto}#tstats h4{margin:0 0 10px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#8c95ad}" +
    ".bar{margin-bottom:14px;font-size:13px}.bar .t{height:10px;background:#0d1018;border-radius:5px;position:relative;margin-top:4px;overflow:hidden}.bar .t i{position:absolute;left:0;top:0;bottom:0;background:#ff8a1f}.bar .t u{position:absolute;top:0;bottom:0}" +
    "#tp footer{grid-column:1/4;display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;border-top:1px solid #2a3147}.sw{display:inline-block;width:26px;height:26px;border-radius:50%;vertical-align:middle;margin-right:8px;border:2px solid #fff3}" +
    ".pr{display:flex;gap:8px;align-items:center;margin:6px 0}.pr input{flex:1;padding:8px;border-radius:7px;border:1px solid #2a3147;background:#0d1018;color:#eef1f8;font:inherit}" +
    "@media(max-width:760px){#tp{grid-template-columns:1fr;grid-template-rows:auto auto 1fr auto auto;height:96vh}#tp header{grid-column:1}#tabs{display:flex;gap:4px;overflow-x:auto;border-right:0;border-bottom:1px solid #2a3147}#tabs button{width:auto;white-space:nowrap}#tstats{border-left:0;border-top:1px solid #2a3147;max-height:150px}#tp footer{grid-column:1}}";
  var PICLR = { D: "#8c95ad", C: "#4be07f", B: "#ffd84a", A: "#ff9a2e", S: "#ff5c4a", X: "#c15bff" };
  var ui = null, tab = "engine", sel = 1, carId = null, hoverPrev = null;
  var TABS_EXTRA = [["sliders", "Fine-tune"], ["flames", "Flame colour"], ["presets", "Presets"]];

  function build() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    ui = document.createElement("div"); ui.id = "tuneUI";
    ui.innerHTML = '<div id="tp"><header><h2 id="tName">Tuning</h2><div class="pi"><span id="tPI"></span></div><div class="money" id="tMoney"></div></header>' +
      '<div id="tabs"></div><div id="tmain"></div><div id="tstats"></div>' +
      '<footer><button class="b" id="tCancel">Close (U)</button><button class="b pri" id="tDone">Apply and drive</button></footer></div>';
    document.body.appendChild(ui);
    ui.querySelector("#tCancel").onclick = close; ui.querySelector("#tDone").onclick = close;
    ui.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    window.addEventListener("keydown", function (e) { if (ui.classList.contains("on") && (e.code === "Escape")) { e.preventDefault(); close(); } }, true);
  }
  function $(s) { return ui.querySelector(s); }
  function fmt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function updateHeader() {
    if (!ui) return;
    var r = rating(finalFor(carId));
    $("#tPI").innerHTML = '<b>' + r.pi + '</b><i style="background:' + PICLR[r.cls] + '">' + r.cls + '</i>';
    $("#tMoney").textContent = fmt(state.money);
  }

  function statsPanel(preview) {            // preview = rating of what-if tune, compared with the installed tune
    var cur = rating(finalFor(carId)), pv = preview || cur, h = '<h4>Performance</h4>';
    Object.keys(cur.bars).forEach(function (k) {
      var a = cur.bars[k], b = pv.bars[k], d = b - a, lo = Math.min(a, b), hi = Math.max(a, b);
      h += '<div class="bar"><div>' + k + (Math.abs(d) > 0.004 ? ' <span class="' + (d > 0 ? "up" : "dn") + '">' + (d > 0 ? "+" : "") + Math.round(d * 100) + '</span>' : "") + '</div><div class="t"><i style="width:' + (lo * 100) + '%"></i>' +
        (Math.abs(d) > 0.004 ? '<u style="left:' + (lo * 100) + '%;width:' + ((hi - lo) * 100) + '%;background:' + (d > 0 ? "#4be07f" : "#ff5c4a") + '"></u>' : "") + '</div></div>';
    });
    var dpi = pv.pi - cur.pi;
    h += '<div class="bar"><div>Performance Index</div><div style="font-size:24px;font-weight:800">' + cur.pi + (dpi ? ' <span class="' + (dpi > 0 ? "up" : "dn") + '">→ ' + pv.pi + ' (' + (dpi > 0 ? "+" : "") + dpi + ')</span>' : "") + ' <small style="color:' + PICLR[cur.cls] + '">class ' + cur.cls + (pv.cls !== cur.cls ? " → " + pv.cls : "") + '</small></div></div>';
    $("#tstats").innerHTML = h;
  }

  function renderTabs() {
    var h = "", c = car(carId);
    C.ORDER.forEach(function (k) { h += '<button data-t="' + k + '" class="' + (tab === k ? "on" : "") + '">' + C.UPGRADES[k].name + '<small>' + C.LEVELS[c.inst[k]] + '</small></button>'; });
    h += "<hr>";
    TABS_EXTRA.forEach(function (t) { h += '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + '</button>'; });
    $("#tabs").innerHTML = h;
    $("#tabs").querySelectorAll("button").forEach(function (b) { b.onclick = function () { tab = b.dataset.t; sel = Math.min(4, car(carId).owned[tab] + 1) || 1; render(); }; });
  }

  function renderParts() {
    var k = tab, u = C.UPGRADES[k], c = car(carId), h = '<h3>' + u.name + '</h3><p class="tip">' + u.tip + '</p>';
    for (var lv = 0; lv <= 4; lv++) {
      var owned = lv <= c.owned[k], inst = c.inst[k] === lv, locked = lv > c.owned[k] + 1;
      var inst2 = JSON.parse(JSON.stringify(c.inst)); inst2[k] = lv;
      var r = ratingFor(carId, inst2, c.sl), cur = rating(finalFor(carId)), d = r.pi - cur.pi;
      h += '<div class="lv ' + (inst ? "inst " : "") + (sel === lv ? "sel " : "") + (locked ? "lock" : "") + '" data-lv="' + lv + '"><b>' + C.LEVELS[lv] + '</b><span>' +
        (inst ? "Installed. " : owned ? "Owned. " : "") + 'PI ' + r.pi + ' <span class="' + (d > 0 ? "up" : d < 0 ? "dn" : "") + '">' + (d ? (d > 0 ? "+" : "") + d : "") + '</span></span><em>' +
        (lv === 0 ? "Free" : owned ? "Owned" : fmt(price(carId, k, lv))) + '</em></div>';
    }
    var s = sel, canBuy = s === c.owned[k] + 1 && s <= 4 && state.money >= price(carId, k, s);
    h += '<div class="acts">';
    if (s > c.owned[k]) h += '<button class="b pri" id="aBuy" ' + (canBuy ? "" : "disabled") + '>' + (s > c.owned[k] + 1 ? "Buy " + C.LEVELS[s - 1] + " first" : state.money < price(carId, k, s) ? "Not enough money" : "Buy and install " + fmt(price(carId, k, s))) + '</button>';
    else h += '<button class="b pri" id="aInst" ' + (c.inst[k] === s ? "disabled" : "") + '>' + (c.inst[k] === s ? "Installed" : "Install") + '</button>';
    if (c.owned[k] > 0) h += '<button class="b" id="aSell">Sell ' + C.LEVELS[c.owned[k]] + ' (+' + fmt(price(carId, k, c.owned[k]) * C.SELL_REFUND) + ')</button>';
    h += '</div>';
    $("#tmain").innerHTML = h;
    $("#tmain").querySelectorAll(".lv").forEach(function (el) { el.onclick = function () { sel = +el.dataset.lv; render(); }; });
    var q = function (id) { return $(id); };
    if (q("#aBuy")) q("#aBuy").onclick = function () { if (A.buy(carId, k)) hooks.toast(u.name + " " + C.LEVELS[c.owned[k]] + " installed", "good"); sel = Math.min(4, car(carId).owned[k] + 1); render(); };
    if (q("#aInst")) q("#aInst").onclick = function () { A.install(carId, k, sel); render(); };
    if (q("#aSell")) q("#aSell").onclick = function () { A.sell(carId, k); sel = Math.min(4, car(carId).owned[k] + 1); render(); };
    var inst3 = JSON.parse(JSON.stringify(c.inst)); inst3[k] = sel; statsPanel(ratingFor(carId, inst3, c.sl));
  }

  function renderSliders() {
    var c = car(carId), h = '<h3>Fine-tune</h3><p class="tip">Sliders unlock when you own the matching part. "↺" resets one slider to its default.</p>', last = "";
    var needTxt = function (s) { var n = s.needs || {}, t = []; for (var k in n) t.push(k === "wing" ? "a car with a spoiler" : C.UPGRADES[k].name + " " + C.LEVELS[n[k]]); return t.join(" + "); };
    C.SLIDERS.forEach(function (s, i) {
      if (s.group !== last) { h += '<div class="grp">' + s.group + '</div>'; last = s.group; }
      var ok = unlocked(carId, c.inst, s), v = sliderValue(carId, c.inst, c.sl, s);
      h += '<div class="sl ' + (ok ? "" : "lock") + '"><span>' + s.name + '</span>' +
        (ok ? '<input type="range" data-i="' + i + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + v + '">' : '<span style="font-size:12px">Needs ' + needTxt(s) + '</span>') +
        '<span id="sv' + i + '">' + (ok ? v.toFixed(s.step < 0.1 ? 2 : 1) + s.unit : "") + '</span>' + (ok ? '<button class="r" data-r="' + i + '" title="Reset to default">↺</button>' : '<span></span>') + '</div>';
    });
    $("#tmain").innerHTML = h;
    $("#tmain").querySelectorAll("input[type=range]").forEach(function (el) {
      el.oninput = function () { var s = C.SLIDERS[+el.dataset.i]; A.setSlider(carId, s.key, el.value); $("#sv" + el.dataset.i).textContent = (+el.value).toFixed(s.step < 0.1 ? 2 : 1) + s.unit; statsPanel(); updateHeader(); };
    });
    $("#tmain").querySelectorAll(".r").forEach(function (el) { el.onclick = function () { A.resetSlider(carId, C.SLIDERS[+el.dataset.r].key); render(); }; });
    statsPanel();
  }

  function renderFlames() {
    var c = car(carId), h = '<h3>Flame colour</h3><p class="tip">Cosmetic. Nitrous flames are always blue. Exhaust upgrades make flames bigger; the ECU makes them more aggressive. Orange is free.</p>', fx = finalFor(carId).fx;
    var sw = { orange: "#ff8a1f", blue: "#3fa0ff", green: "#5be05b", purple: "#b05bff" };
    C.FLAME_COLORS.forEach(function (f) {
      var own = !!state.flameOwned[f.id];
      h += '<div class="lv ' + (c.flame === f.id ? "inst" : "") + '" data-f="' + f.id + '"><b><span class="sw" style="background:' + sw[f.id] + '"></span></b><span>' + f.name + (c.flame === f.id ? ". Equipped" : own ? ". Owned" : "") + '</span><em>' + (own ? "" : fmt(f.price)) + '</em></div>';
    });
    h += '<p class="tip" style="margin-top:14px">Flame level from your parts: exhaust <b>' + C.LEVELS[fx.exh] + '</b>, ECU <b>' + C.LEVELS[fx.ecu] + '</b>' + (fx.exh === 0 ? ". Stock exhaust gives only small, rare pops." : "") + '</p>';
    $("#tmain").innerHTML = h;
    $("#tmain").querySelectorAll("[data-f]").forEach(function (el) { el.onclick = function () { if (!A.buyFlame(carId, el.dataset.f)) hooks.toast("Not enough money", "bad"); render(); }; });
    statsPanel();
  }

  function renderPresets() {
    var c = car(carId), h = '<h3>Tune presets</h3><p class="tip">A preset stores all slider values for this car.</p><div class="grp">Built-in</div>';
    Object.keys(C.PRESETS).forEach(function (n) { h += '<div class="pr"><b style="flex:1">' + n + '</b><button class="b" data-load="' + n + '">Load</button></div>'; });
    h += '<div class="grp">Your presets</div>';
    Object.keys(c.presets).forEach(function (n) { h += '<div class="pr"><b style="flex:1">' + n.replace(/</g, "&lt;") + '</b><button class="b" data-load="' + n.replace(/"/g, "&quot;") + '">Load</button><button class="b" data-del="' + n.replace(/"/g, "&quot;") + '">Delete</button></div>'; });
    h += '<div class="pr"><input id="pName" maxlength="24" placeholder="Name, e.g. Drift tune"><button class="b pri" id="pSave">Save current</button></div>';
    $("#tmain").innerHTML = h;
    $("#tmain").querySelectorAll("[data-load]").forEach(function (el) { el.onclick = function () { A.loadPreset(carId, el.dataset.load); hooks.toast("Loaded " + el.dataset.load, "good"); render(); }; });
    $("#tmain").querySelectorAll("[data-del]").forEach(function (el) { el.onclick = function () { A.deletePreset(carId, el.dataset.del); render(); }; });
    $("#pSave").onclick = function () { if (A.savePreset(carId, $("#pName").value)) render(); };
    statsPanel();
  }

  function render() {
    renderTabs(); updateHeader();
    if (tab === "sliders") renderSliders(); else if (tab === "flames") renderFlames(); else if (tab === "presets") renderPresets(); else renderParts();
  }
  function open() {
    var id = hooks.getCarId(); if (!id) return;
    if (!ui) build();
    carId = id; var d = hooks.getCarDef(id); $("#tName").textContent = (d && d.name || id) + " tuning";
    tab = "engine"; sel = Math.min(4, car(id).owned.engine + 1); ui.classList.add("on"); hooks.pause(); render();
  }
  function close() { if (!ui) return; ui.classList.remove("on"); hooks.apply(finalFor(carId)); hooks.resume(); }
  function isOpen() { return !!ui && ui.classList.contains("on"); }

  window.TUNE = {
    cfg: C, attach: function (h) { for (var k in h) hooks[k] = h[k]; }, open: open, close: close, isOpen: isOpen,
    final: finalFor, rating: function (id) { return rating(finalFor(id)); }, earn: A.earn, actions: A, state: state,
    computeFinal: computeFinal, ratingFor: ratingFor, validate: validateCar
  };
})();
