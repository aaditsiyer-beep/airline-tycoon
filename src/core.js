// ---- Airline Tycoon core: data, economy, simulation (no DOM) ----
const MODELS = [
  { id: 'atr72', name: 'ATR 72-600', seats: 70, range: 1500, speed: 510, price: 26e6 },
  { id: 'e190', name: 'Embraer E190-E2', seats: 100, range: 5300, speed: 830, price: 58e6 },
  { id: 'a220', name: 'Airbus A220-300', seats: 140, range: 6300, speed: 830, price: 85e6 },
  { id: 'b738', name: 'Boeing 737-800', seats: 175, range: 5400, speed: 840, price: 95e6 },
  { id: 'a321', name: 'Airbus A321neo', seats: 220, range: 7400, speed: 840, price: 130e6 },
  { id: 'b789', name: 'Boeing 787-9', seats: 290, range: 14000, speed: 900, price: 260e6 },
  { id: 'a359', name: 'Airbus A350-900', seats: 325, range: 15000, speed: 910, price: 300e6 },
  { id: 'b77w', name: 'Boeing 777-300ER', seats: 400, range: 13500, speed: 905, price: 340e6 },
  { id: 'a388', name: 'Airbus A380-800', seats: 520, range: 14800, speed: 900, price: 450e6 },
];
const MODEL = Object.fromEntries(MODELS.map(m => [m.id, m]));

// name, iata, lat, lon, metro pop (M), tourism multiplier
const CITIES = [
  ['New York', 'JFK', 40.64, -73.78, 20], ['Los Angeles', 'LAX', 33.94, -118.41, 13], ['Chicago', 'ORD', 41.98, -87.9, 9],
  ['Atlanta', 'ATL', 33.64, -84.43, 6.5], ['Dallas', 'DFW', 32.9, -97.04, 8], ['Denver', 'DEN', 39.86, -104.67, 3.2],
  ['San Francisco', 'SFO', 37.62, -122.38, 7], ['Seattle', 'SEA', 47.45, -122.31, 4], ['Miami', 'MIA', 25.79, -80.29, 6.2, 1.3],
  ['Houston', 'IAH', 29.98, -95.34, 7], ['Boston', 'BOS', 42.36, -71.01, 4.9], ['Washington', 'IAD', 38.95, -77.46, 6.3],
  ['Las Vegas', 'LAS', 36.08, -115.15, 2.3, 1.4], ['Honolulu', 'HNL', 21.32, -157.92, 1, 2], ['Anchorage', 'ANC', 61.17, -150.0, 0.4],
  ['Toronto', 'YYZ', 43.68, -79.63, 6.4], ['Vancouver', 'YVR', 49.19, -123.18, 2.6], ['Montreal', 'YUL', 45.47, -73.74, 4.3],
  ['Mexico City', 'MEX', 19.44, -99.07, 21], ['Cancun', 'CUN', 21.04, -86.87, 1, 2], ['Panama City', 'PTY', 9.07, -79.38, 2],
  ['Bogota', 'BOG', 4.7, -74.15, 11], ['Lima', 'LIM', -12.02, -77.11, 11], ['Sao Paulo', 'GRU', -23.43, -46.47, 22],
  ['Rio de Janeiro', 'GIG', -22.81, -43.25, 13, 1.3], ['Buenos Aires', 'EZE', -34.82, -58.54, 15], ['Santiago', 'SCL', -33.39, -70.79, 7],
  ['London', 'LHR', 51.47, -0.45, 14], ['Paris', 'CDG', 49.01, 2.55, 11], ['Amsterdam', 'AMS', 52.31, 4.76, 3],
  ['Frankfurt', 'FRA', 50.03, 8.57, 5.6], ['Madrid', 'MAD', 40.47, -3.56, 6.7], ['Barcelona', 'BCN', 41.3, 2.08, 5.6, 1.3],
  ['Rome', 'FCO', 41.8, 12.25, 4.3, 1.3], ['Milan', 'MXP', 45.63, 8.72, 5], ['Zurich', 'ZRH', 47.46, 8.55, 1.5],
  ['Munich', 'MUC', 48.35, 11.79, 3], ['Vienna', 'VIE', 48.11, 16.57, 2.9], ['Istanbul', 'IST', 41.28, 28.75, 15.5],
  ['Moscow', 'SVO', 55.97, 37.41, 12.5], ['Stockholm', 'ARN', 59.65, 17.92, 2.4], ['Copenhagen', 'CPH', 55.62, 12.65, 2],
  ['Dublin', 'DUB', 53.43, -6.27, 2], ['Lisbon', 'LIS', 38.77, -9.13, 3], ['Athens', 'ATH', 37.94, 23.94, 3.5, 1.3],
  ['Reykjavik', 'KEF', 63.99, -22.6, 0.25, 1.5], ['Cairo', 'CAI', 30.12, 31.4, 21], ['Lagos', 'LOS', 6.58, 3.32, 15],
  ['Johannesburg', 'JNB', -26.14, 28.24, 10], ['Cape Town', 'CPT', -33.97, 18.6, 4.8, 1.3], ['Nairobi', 'NBO', -1.32, 36.93, 5],
  ['Addis Ababa', 'ADD', 8.98, 38.8, 5], ['Casablanca', 'CMN', 33.37, -7.59, 4], ['Dakar', 'DSS', 14.67, -17.07, 3.5],
  ['Dubai', 'DXB', 25.25, 55.36, 4, 1.5], ['Doha', 'DOH', 25.27, 51.61, 2.5], ['Riyadh', 'RUH', 24.96, 46.7, 7.5],
  ['Tel Aviv', 'TLV', 32.01, 34.89, 4], ['Delhi', 'DEL', 28.56, 77.1, 32], ['Mumbai', 'BOM', 19.09, 72.87, 21],
  ['Bangalore', 'BLR', 13.2, 77.71, 13], ['Karachi', 'KHI', 24.9, 67.16, 16], ['Dhaka', 'DAC', 23.84, 90.4, 22],
  ['Bangkok', 'BKK', 13.69, 100.75, 11, 1.4], ['Singapore', 'SIN', 1.36, 103.99, 6, 1.2], ['Kuala Lumpur', 'KUL', 2.75, 101.71, 8],
  ['Jakarta', 'CGK', -6.13, 106.66, 11], ['Bali', 'DPS', -8.75, 115.17, 0.8, 2], ['Manila', 'MNL', 14.51, 121.02, 14],
  ['Hong Kong', 'HKG', 22.31, 113.91, 7.5], ['Shanghai', 'PVG', 31.14, 121.8, 27], ['Beijing', 'PEK', 40.08, 116.58, 21],
  ['Guangzhou', 'CAN', 23.39, 113.3, 14], ['Seoul', 'ICN', 37.46, 126.44, 18], ['Tokyo', 'HND', 35.55, 139.78, 37],
  ['Osaka', 'KIX', 34.43, 135.23, 19], ['Taipei', 'TPE', 25.08, 121.23, 7], ['Ho Chi Minh City', 'SGN', 10.82, 106.65, 9],
  ['Sydney', 'SYD', -33.94, 151.18, 5.3, 1.2], ['Melbourne', 'MEL', -37.67, 144.84, 5.1], ['Perth', 'PER', -31.94, 115.97, 2.1],
  ['Brisbane', 'BNE', -27.38, 153.12, 2.5], ['Auckland', 'AKL', -37.01, 174.79, 1.7, 1.2], ['Nadi', 'NAN', -17.76, 177.44, 0.2, 2],
  ['Almaty', 'ALA', 43.35, 77.04, 2],
].map(([name, code, lat, lon, pop, tour]) => ({ name, code, lat, lon, pop, tour: tour || 1 }));

const START_CASH = 80e6;
const WIN_NW = 1e9;

function dist(a, b) {
  const A = CITIES[a], B = CITIES[b], R = 6371, r = Math.PI / 180;
  const dLat = (B.lat - A.lat) * r, dLon = (B.lon - A.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(A.lat * r) * Math.cos(B.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const refFare = d => 30 + 0.09 * d;
function baseDemand(a, b, d) {
  const A = CITIES[a], B = CITIES[b];
  return 40 * Math.pow(A.pop * B.pop, 0.8) * Math.sqrt(A.tour * B.tour) / (1 + d / 5000);
}
const comp0 = (a, b) => Math.min(0.45, 0.04 * Math.pow(CITIES[a].pop * CITIES[b].pop, 0.25));
const season = day => 1 + 0.1 * Math.sin(2 * Math.PI * (day - 100) / 365);
const legsPerDay = (m, d) => 18 / (d / m.speed + 1.25);
const legCost = (m, d, fuel, svc) => d * m.seats * 0.035 * (0.35 + 0.65 * fuel) * (0.85 + 0.4 * svc) + 1000 + 6 * m.seats;
const planeFixed = (m, age) => m.price * 0.0003 * (1 + Math.min(age, 7300) / 3650);
const planeValue = p => { const m = MODEL[p.m]; return m.price * Math.max(0.25, 1 - 0.05 * p.age / 365); };

function makeRoute(a, b) {
  const d = dist(a, b);
  return { a, b, d, base: baseDemand(a, b, d), comp: comp0(a, b), c0: comp0(a, b), price: 1, tot: 0, last: null };
}
const routeFee = d => 300e3 + d * 400;

function envOf(S) {
  const evs = S.events;
  return {
    fuel: S.fuel, rep: S.rep, svc: S.svc, day: S.day,
    costMult: evs.filter(e => e.k === 'cost').reduce((x, e) => x * e.mult, 1),
    demand: r => evs.filter(e => e.k === 'dem' && (e.city == null || e.city === r.a || e.city === r.b)).reduce((x, e) => x * e.mult, 1),
  };
}

// Economics of one route for one day at a given fare multiplier with the given planes.
function routeEval(env, r, price, planes) {
  const fare = refFare(r.d) * price;
  const dem = r.base * Math.pow(1 / price, 1.6) * (0.6 + 0.8 * env.rep / 100) * (1 - r.comp) * env.demand(r) * season(env.day);
  let cap = 0, cost = 0, legs = 0;
  for (const p of planes) {
    const m = MODEL[p.m], L = legsPerDay(m, r.d);
    cap += m.seats * L / 2; legs += L;
    cost += (L * legCost(m, r.d, env.fuel, env.svc) + planeFixed(m, p.age)) * env.costMult;
  }
  const pax = Math.min(dem, cap);
  cost += 2 * pax * 8 * env.svc;
  const rev = 2 * pax * fare;
  return { fare, dem, cap, pax, lf: cap ? pax / cap : 0, rev, cost, profit: rev - cost, legs };
}

function newState(name, hub) {
  return {
    name, hub, cash: START_CASH, day: 0, fuel: 1, rep: 50, svc: 0.5, planes: [], routes: [], loans: 0,
    hist: [], log: [], events: [], negDays: 0, nextId: 1, last: { rev: 0, cost: 0, profit: 0, pax: 0 },
    yr: { rev: 0, cost: 0, pax: 0 }, over: false, won: false, totPax: 0,
  };
}
const fleetValue = S => S.planes.reduce((s, p) => s + planeValue(p), 0);
const netWorth = S => S.cash + fleetValue(S) - S.loans;
const loanLimit = S => 20e6 + 0.7 * fleetValue(S);
const routePlanes = (S, r) => S.planes.filter(p => p.route === r.id);
const findRoute = (S, a, b) => S.routes.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
function log(S, txt, kind) { S.log.unshift({ day: S.day, txt, kind: kind || 'info' }); if (S.log.length > 40) S.log.pop(); }

// ---- Actions (return an error string, or null on success) ----
function buyPlane(S, id) {
  const m = MODEL[id];
  if (S.cash < m.price) return 'Not enough cash';
  S.cash -= m.price;
  const p = { id: S.nextId++, m: id, age: 0, route: null };
  S.planes.push(p);
  return null;
}
function sellPlane(S, pid) {
  const i = S.planes.findIndex(p => p.id === pid);
  if (i < 0) return 'No such aircraft';
  S.cash += planeValue(S.planes[i]) * 0.85;
  S.planes.splice(i, 1);
  return null;
}
const MAX_PRICE = 1.6, MIN_PRICE = 0.6;
function openRoute(S, a, b) {
  if (findRoute(S, a, b)) return 'Route already exists';
  const r = makeRoute(a, b);
  if (r.d < 150) return 'Too close together';
  const fee = routeFee(r.d);
  if (S.cash < fee) return 'Not enough cash';
  S.cash -= fee; r.id = S.nextId++;
  S.routes.push(r);
  return null;
}
function closeRoute(S, rid) {
  S.planes.forEach(p => { if (p.route === rid) p.route = null; });
  S.routes = S.routes.filter(r => r.id !== rid);
}
function assign(S, pid, rid) {
  const p = S.planes.find(p => p.id === pid), r = S.routes.find(r => r.id === rid);
  if (!p || !r) return 'Invalid';
  if (MODEL[p.m].range < r.d) return 'Out of range';
  p.route = rid;
  return null;
}
function takeLoan(S, amt) {
  if (S.loans + amt > loanLimit(S)) return 'Loan limit reached';
  S.loans += amt; S.cash += amt; return null;
}
function repayLoan(S, amt) {
  amt = Math.min(amt, S.loans);
  if (amt <= 0) return 'No loans';
  if (S.cash < amt) return 'Not enough cash';
  S.loans -= amt; S.cash -= amt; return null;
}

// ---- One day of simulation ----
function randomEvent(S) {
  const roll = Math.random(), d = S.day;
  if (roll < 0.2) { S.fuel = Math.min(2, S.fuel + 0.45); log(S, 'Oil crisis: fuel prices spike', 'bad'); }
  else if (roll < 0.35) { S.events.push({ k: 'dem', mult: 0.8, until: d + 120 }); log(S, 'Recession: travel demand down 20%', 'bad'); }
  else if (roll < 0.5) { S.events.push({ k: 'dem', mult: 1.12, until: d + 120 }); log(S, 'Economic boom: travel demand up 12%', 'good'); }
  else if (roll < 0.7) {
    const c = Math.floor(Math.random() * CITIES.length);
    S.events.push({ k: 'dem', city: c, mult: 1.5, until: d + 30 });
    log(S, `Festival in ${CITIES[c].name}: demand +50% for a month`, 'good');
  } else if (roll < 0.82) { S.events.push({ k: 'cost', mult: 1.15, until: d + 30 }); log(S, 'Industry strike: operating costs +15% for a month', 'bad'); }
  else if (roll < 0.92 && S.routes.length) {
    const r = S.routes[Math.floor(Math.random() * S.routes.length)];
    r.comp = Math.min(0.7, r.comp + 0.12);
    log(S, `Rival airline launches ${CITIES[r.a].code}-${CITIES[r.b].code}`, 'bad');
  } else { S.rep = Math.max(0, S.rep - 6); log(S, 'Bad press: reputation damaged', 'bad'); }
}

function tick(S) {
  if (S.over) return;
  S.day++;
  S.events = S.events.filter(e => e.until > S.day);
  S.fuel = Math.max(0.6, Math.min(2, S.fuel + (1 - S.fuel) * 0.01 + (Math.random() - 0.5) * 0.03));
  if (Math.random() < 1 / 45) randomEvent(S);
  const env = envOf(S);
  let rev = 0, cost = 0, pax = 0, lfSum = 0, lfN = 0;
  const served = new Set();
  for (const r of S.routes) {
    const ps = routePlanes(S, r);
    const ev = routeEval(env, r, r.price, ps);
    r.last = ev; r.tot += ev.profit;
    rev += ev.rev; cost += ev.cost; pax += 2 * ev.pax;
    if (ps.length) { served.add(r.a); served.add(r.b); lfSum += ev.lf; lfN++; }
    const margin = ev.rev ? ev.profit / ev.rev : 0;
    r.comp += (Math.min(0.7, r.c0 + 0.3 * Math.max(0, Math.min(0.6, margin))) - r.comp) * 0.015;
  }
  for (const p of S.planes) {
    if (!p.route) cost += planeFixed(MODEL[p.m], p.age) * env.costMult;
    p.age++;
  }
  cost += 4000 + 600 * S.planes.length + 1500 * served.size + S.loans * 0.08 / 365;
  S.cash += rev - cost;
  S.totPax += pax;
  S.last = { rev, cost, profit: rev - cost, pax };
  S.yr.rev += rev; S.yr.cost += cost; S.yr.pax += pax;

  const avgAge = S.planes.length ? S.planes.reduce((s, p) => s + p.age, 0) / S.planes.length : 0;
  const lf = lfN ? lfSum / lfN : 0.7;
  const target = 25 + 55 * S.svc - Math.min(10, avgAge / 730) + 8 * (lf - 0.7);
  S.rep = Math.max(0, Math.min(100, S.rep + (target - S.rep) * 0.02));

  S.negDays = S.cash < 0 ? S.negDays + 1 : 0;
  if (S.negDays === 1) log(S, 'Cash is negative! Fix it within 30 days or the airline goes bankrupt', 'bad');
  if (S.negDays >= 30) { S.over = true; log(S, 'Bankruptcy', 'bad'); }
  if (!S.won && netWorth(S) >= WIN_NW) { S.won = true; log(S, 'You reached $1B net worth!', 'good'); }
  if (S.day % 7 === 0) { S.hist.push({ day: S.day, cash: S.cash, nw: netWorth(S) }); if (S.hist.length > 400) S.hist.shift(); }
  if (S.day % 365 === 0) {
    log(S, `Year ${S.day / 365} results: revenue ${fmt(S.yr.rev)}, profit ${fmt(S.yr.rev - S.yr.cost)}`, S.yr.rev > S.yr.cost ? 'good' : 'bad');
    S.yr = { rev: 0, cost: 0, pax: 0 };
  }
}

function fmt(v) {
  const a = Math.abs(v), s = v < 0 ? '-' : '';
  if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return s + '$' + Math.round(a / 1e3) + 'K';
  return s + '$' + Math.round(a);
}

if (typeof module !== 'undefined') module.exports = { MAX_PRICE, MODELS, MODEL, CITIES, dist, refFare, makeRoute, routeEval, envOf, newState, buyPlane, openRoute, assign, tick, netWorth, routePlanes, legsPerDay, routeFee, fmt, takeLoan };
