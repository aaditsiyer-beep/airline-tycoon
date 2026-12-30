// ---- Airline Tycoon UI: map rendering, input, panels ----
const $ = s => document.querySelector(s);
const SAVE_KEY = 'airline-tycoon-save-v1';
const DAY_MS = 1200, SPEEDS = [0, 1, 3, 10];
let S = null, speed = 1, acc = 0, lastT = 0;
const ui = { tab: 'net', sel: null, pair: null, hold: false, hover: -1 };

const canvas = $('#map'), ctx = canvas.getContext('2d');
const proj = d3.geoNaturalEarth1();
const path = d3.geoPath(proj, ctx);
const grat = d3.geoGraticule10();
const countries = topojson.feature(LAND_TOPO, LAND_TOPO.objects.countries).features;
const borders = topojson.mesh(LAND_TOPO, LAND_TOPO.objects.countries, (a, b) => a !== b);
const PASTELS = ['#ffd27a', '#b8f0a0', '#9de4ff', '#ffb3c7', '#d0b8ff', '#ffe98a', '#a8f0d8', '#ffc59a'];
const countryFill = (() => {
  const nb = topojson.neighbors(LAND_TOPO.objects.countries.geometries), col = [];
  nb.forEach((ns, i) => { const used = new Set(ns.map(n => col[n])); let c = (i * 3) % PASTELS.length; while (used.has(c)) c = (c + 1) % PASTELS.length; col[i] = c; });
  return col.map(c => PASTELS[c]);
})();
let W = 0, H = 0, dpr = 1, baseScale = 1, baseT = [0, 0];
const view = { k: 1, x: 0, y: 0, min: 1 };
let cityPx = [];
const interps = new Map();

function fit() {
  dpr = window.devicePixelRatio || 1;
  const r = canvas.getBoundingClientRect();
  W = r.width; H = r.height;
  canvas.width = W * dpr; canvas.height = H * dpr;
  // Fit the world to the window height (cropping the sides) so the map is as large as possible; k < 1 shows the whole world.
  proj.clipExtent(null).scale(150).translate([W / 2, H / 2]).fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' });
  const contain = proj.scale(), ty = proj.translate()[1];
  const bh = d3.geoPath(proj).bounds({ type: 'Sphere' }), hh = bh[1][1] - bh[0][1];
  baseScale = Math.min(contain * 2.4, contain * (H - 8) / hh);
  view.min = contain / baseScale;
  baseT = [W / 2, ty];
  applyView();
}
function applyView() { proj.scale(baseScale * view.k).translate([baseT[0] + view.x, baseT[1] + view.y]).clipExtent([[-30, -30], [W + 30, H + 30]]); }
function zoomAt(f, mx, my) {
  const k2 = Math.max(view.min || 1, Math.min(600, view.k * f));
  const geo = proj.invert([mx, my]);
  view.k = k2; applyView();
  if (geo) { const p = proj(geo); view.x += mx - p[0]; view.y += my - p[1]; }
  applyView();
}

// ---------- drawing ----------
function draw(t) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  applyView();
  ctx.beginPath(); path({ type: 'Sphere' });
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd3ff'); g.addColorStop(1, '#4fb8f0');
  ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); path(grat); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.stroke();
  countries.forEach((f, i) => { ctx.beginPath(); path(f); ctx.fillStyle = f.id === '010' ? '#ffffff' : countryFill[i]; ctx.fill(); });
  ctx.beginPath(); path(borders); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();

  cityPx = CITIES.map(c => proj([c.lon, c.lat]));
  if (!S) return;

  // routes
  for (const r of S.routes) {
    const ps = routePlanes(S, r);
    const A = CITIES[r.a], B = CITIES[r.b];
    const sel = ui.pair && ((ui.pair[0] === r.a && ui.pair[1] === r.b) || (ui.pair[0] === r.b && ui.pair[1] === r.a));
    ctx.beginPath(); path({ type: 'LineString', coordinates: [[A.lon, A.lat], [B.lon, B.lat]] });
    const good = r.last ? r.last.profit >= 0 : true;
    ctx.strokeStyle = !ps.length ? 'rgba(90,100,130,.55)' : good ? '#13a463' : '#e8465f';
    ctx.lineWidth = sel ? 3.5 : 1 + Math.min(2, ps.length * 0.5);
    ctx.setLineDash(ps.length ? [] : [4, 4]); ctx.stroke(); ctx.setLineDash([]);
  }
  // pending pair
  if (ui.pair && !findRoute(S, ui.pair[0], ui.pair[1])) {
    const A = CITIES[ui.pair[0]], B = CITIES[ui.pair[1]];
    ctx.beginPath(); path({ type: 'LineString', coordinates: [[A.lon, A.lat], [B.lon, B.lat]] });
    ctx.strokeStyle = '#ff4f7b'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
  }
  // planes
  for (const r of S.routes) {
    const ps = routePlanes(S, r); if (!ps.length) continue;
    let f = interps.get(r.id);
    if (!f) { f = d3.geoInterpolate([CITIES[r.a].lon, CITIES[r.a].lat], [CITIES[r.b].lon, CITIES[r.b].lat]); interps.set(r.id, f); }
    const legSec = 3 + r.d / 1200;
    for (const p of ps) {
      const u = ((t / 1000) / legSec + p.id * 0.37) % 2, fwd = u < 1, fr = fwd ? u : 2 - u;
      const q = proj(f(fr)), q2 = proj(f(Math.min(1, fr + 0.01 * (fwd ? 1 : -1) + (fwd ? 0 : 0))));
      if (!q || !q2) continue;
      const q1 = proj(f(Math.max(0, fr - 0.01))), q3 = proj(f(Math.min(1, fr + 0.01)));
      if (!q1 || !q3) continue;
      let ang = Math.atan2(q3[1] - q1[1], q3[0] - q1[0]); if (!fwd) ang += Math.PI;
      ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang);
      ctx.fillStyle = '#ff4f1f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 3;
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 3.5); ctx.closePath(); ctx.stroke(); ctx.fill();
      ctx.restore();
    }
  }
  // cities
  const served = new Set(); S.routes.forEach(r => { if (routePlanes(S, r).length) { served.add(r.a); served.add(r.b); } });
  ctx.font = '700 11px Nunito, system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const labels = [];
  CITIES.forEach((c, i) => {
    const p = cityPx[i]; if (!p) return;
    const rad = (2 + Math.sqrt(c.pop) * 0.5) * Math.min(1, 0.55 + view.k * 0.25) + Math.max(0, Math.min(5, Math.log2(view.k) * 0.6));
    const isHub = i === S.hub, isSel = ui.sel === i || (ui.pair && ui.pair.includes(i)), isServed = served.has(i);
    ctx.beginPath(); ctx.arc(p[0], p[1], rad + (i === ui.hover ? 2 : 0), 0, 6.283);
    ctx.fillStyle = isHub ? '#ffb400' : isServed ? '#13a463' : '#fff'; ctx.fill();
    ctx.strokeStyle = '#1f2d4d'; ctx.lineWidth = 1.5; ctx.stroke();
    if (isSel || isHub) { ctx.beginPath(); ctx.arc(p[0], p[1], rad + 4.5, 0, 6.283); ctx.strokeStyle = isSel ? '#ff4f7b' : '#ffb400'; ctx.lineWidth = 2.5; ctx.stroke(); }
    if (view.k > 2.2 || c.pop >= 14 || isServed || isHub || isSel || i === ui.hover) {
      const pri = (isHub || isSel || i === ui.hover ? 3e3 : 0) + (isServed ? 2e3 : 0) + c.pop;
      labels.push({ txt: view.k > 3.5 ? c.name : c.code, x: p[0] + rad + 4, y: p[1], pri, force: isHub || isSel || i === ui.hover });
    }
  });
  labels.sort((x, y) => y.pri - x.pri);
  const placed = [];
  for (const l of labels) {
    const w = ctx.measureText(l.txt).width, box = [l.x - 2, l.y - 7, l.x + w + 2, l.y + 7];
    if (!l.force && (box[2] < 0 || box[0] > W || box[3] < 0 || box[1] > H || placed.some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]))) continue;
    placed.push(box);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(l.txt, l.x, l.y);
    ctx.fillStyle = '#1f2d4d'; ctx.fillText(l.txt, l.x, l.y);
  }
}

// ---------- panels ----------
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const code = i => CITIES[i].code;
const dateStr = day => new Date(Date.UTC(2027, 0, 1 + day)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
function autoPrice(r, planes) {
  const env = envOf(S);
  let best = MIN_PRICE, bestP = -Infinity;
  for (let p = MIN_PRICE; p <= MAX_PRICE + 1e-9; p += 0.02) {
    const e = routeEval(env, r, p, planes);
    if (e.profit > bestP) { bestP = e.profit; best = p; }
  }
  return Math.round(best * 100) / 100;
}
function evalHtml(r, planes) {
  const e = routeEval(envOf(S), r, r.price, planes);
  const cls = e.profit >= 0 ? 'good' : 'bad';
  return `<div class="grid">
    <span>Fare</span><b>${fmt(e.fare)}</b>
    <span>Demand / day each way</span><b>${Math.round(e.dem)}</b>
    <span>Seats / day each way</span><b>${Math.round(e.cap)}</b>
    <span>Load factor</span><b>${planes.length ? Math.round(e.lf * 100) + '%' : '-'}</b>
    <span>Competition</span><b>${Math.round(r.comp * 100)}%</b>
    <span>Daily profit</span><b class="${cls}">${planes.length ? fmt(e.profit) : '-'}</b></div>`;
}

function routePanel() {
  const [a, b] = ui.pair, r = findRoute(S, a, b);
  const d = dist(a, b), hdr = `<h3>${code(a)} &#8644; ${code(b)}</h3><p class="mut">${CITIES[a].name} - ${CITIES[b].name} &middot; ${Math.round(d).toLocaleString()} km &middot; reference fare ${fmt(refFare(d))}</p>`;
  if (!r) {
    const tmp = makeRoute(a, b), fee = routeFee(d);
    const can = S.cash >= fee && d >= 150;
    return `<div class="card">${hdr}<div class="grid"><span>Demand / day each way</span><b>${Math.round(routeEval(envOf(S), tmp, 1, []).dem)}</b><span>Rivals on route</span><b>${Math.round(tmp.comp * 100)}%</b><span>Licence &amp; setup fee</span><b>${fmt(fee)}</b></div>
      <button class="btn pri" data-act="open" ${can ? '' : 'disabled'}>${d < 150 ? 'Too close' : 'Open route'}</button> <button class="btn" data-act="clear">Cancel</button></div>`;
  }
  const ps = routePlanes(S, r);
  const idle = S.planes.filter(p => !p.route && MODEL[p.m].range >= r.d);
  const buyable = MODELS.filter(m => m.range >= r.d);
  return `<div class="card">${hdr}
    <label class="row">Fare <input type="range" min="${MIN_PRICE * 100}" max="${MAX_PRICE * 100}" value="${Math.round(r.price * 100)}" data-bind="price"><b id="pv">${Math.round(r.price * 100)}%</b></label>
    <button class="btn sm" data-act="auto">Auto-price</button>
    <div id="prev">${evalHtml(r, ps)}</div>
    <h4>Aircraft on route (${ps.length})</h4>
    ${ps.map(p => `<div class="line"><span>#${p.id} ${MODEL[p.m].name}</span><button class="btn sm" data-act="unassign" data-id="${p.id}">Remove</button></div>`).join('') || '<p class="mut">None yet: assign an aircraft to start flying.</p>'}
    ${idle.length ? `<h4>Idle aircraft in range</h4>` + idle.map(p => `<div class="line"><span>#${p.id} ${MODEL[p.m].name}</span><button class="btn sm pri" data-act="assign" data-id="${p.id}">Assign</button></div>`).join('') : ''}
    <h4>Buy &amp; assign</h4>
    <div class="chips">${buyable.map(m => `<button class="btn sm" data-act="buyassign" data-id="${m.id}" ${S.cash >= m.price ? '' : 'disabled'} title="${m.seats} seats, ${m.range} km range">${m.name} ${fmt(m.price)}</button>`).join('')}</div>
    <p class="mut">Lifetime profit: <b class="${r.tot >= 0 ? 'good' : 'bad'}">${fmt(r.tot)}</b></p>
    <button class="btn warn" data-act="close">Close route</button> <button class="btn" data-act="clear">Done</button></div>`;
}
function cityPanel() {
  const i = ui.sel, c = CITIES[i];
  const rs = S.routes.filter(r => r.a === i || r.b === i);
  return `<div class="card"><h3>${c.name} (${c.code})</h3><p class="mut">Metro population ${c.pop}M${c.tour > 1 ? ' &middot; tourist destination' : ''}${i === S.hub ? ' &middot; your hub' : ''}</p>
    <p>${rs.length ? `${rs.length} route(s) from here.` : 'No routes here yet.'} Click another city on the map to plan a route.</p></div>`;
}
function networkTab() {
  let h = '';
  if (ui.pair) h += routePanel(); else if (ui.sel != null) h += cityPanel();
  else h += `<div class="card"><p>Click a city, then a second city to plan a route. Pinch or scroll to zoom, drag to pan.</p></div>`;
  h += `<h4>Your routes (${S.routes.length})</h4>`;
  if (!S.routes.length) h += '<p class="mut">No routes yet.</p>';
  h += S.routes.slice().sort((x, y) => (y.last ? y.last.profit : 0) - (x.last ? x.last.profit : 0)).map(r => {
    const n = routePlanes(S, r).length, p = r.last ? r.last.profit : 0;
    return `<div class="line link" data-act="pick" data-a="${r.a}" data-b="${r.b}"><span>${code(r.a)} &#8644; ${code(r.b)} <i class="mut">${n} plane${n === 1 ? '' : 's'}</i></span><b class="${p >= 0 ? 'good' : 'bad'}">${n ? fmt(p) + '/d' : 'idle'}</b></div>`;
  }).join('');
  return h;
}
function fleetTab() {
  let h = `<h4>Your fleet (${S.planes.length}) &middot; value ${fmt(fleetValue(S))}</h4>`;
  if (!S.planes.length) h += '<p class="mut">No aircraft. Buy one below.</p>';
  h += S.planes.map(p => {
    const r = S.routes.find(r => r.id === p.route);
    return `<div class="line"><span>#${p.id} ${MODEL[p.m].name} <i class="mut">${(p.age / 365).toFixed(1)}y &middot; ${r ? code(r.a) + '-' + code(r.b) : 'idle'}</i></span><button class="btn sm" data-act="sell" data-id="${p.id}">Sell ${fmt(planeValue(p) * 0.85)}</button></div>`;
  }).join('');
  h += `<h4>Aircraft market</h4>` + MODELS.map(m => `<div class="card shop"><div><b>${m.name}</b><br><span class="mut">${m.seats} seats &middot; ${m.range.toLocaleString()} km &middot; ${m.speed} km/h</span></div><button class="btn pri" data-act="buy" data-id="${m.id}" ${S.cash >= m.price ? '' : 'disabled'}>${fmt(m.price)}</button></div>`).join('');
  return h;
}
function chart() {
  const hs = S.hist; if (hs.length < 2) return '<p class="mut">The chart appears after a few weeks of play.</p>';
  const w = 320, h = 90, xs = hs.map(p => p.day), ys = hs.map(p => p.nw);
  const x0 = xs[0], x1 = xs[xs.length - 1], y0 = Math.min(...ys), y1 = Math.max(...ys), yr = (y1 - y0) || 1;
  const pts = hs.map(p => `${((p.day - x0) / (x1 - x0 || 1) * w).toFixed(1)},${(h - 4 - (p.nw - y0) / yr * (h - 8)).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" class="chart"><polyline points="${pts}" fill="none" stroke="#ff4f7b" stroke-width="2" stroke-linejoin="round"/></svg><div class="mut small"><span>${fmt(y0)}</span><span style="float:right">${fmt(y1)}</span> net worth over time</div>`;
}
function financeTab() {
  const L = S.last;
  return `<h4>Net worth</h4>${chart()}
    <div class="grid"><span>Cash</span><b>${fmt(S.cash)}</b><span>Loans</span><b>${fmt(S.loans)}</b><span>Fleet value</span><b>${fmt(fleetValue(S))}</b><span>Net worth</span><b>${fmt(netWorth(S))}</b>
    <span>Revenue / day</span><b>${fmt(L.rev)}</b><span>Costs / day</span><b>${fmt(L.cost)}</b><span>Profit / day</span><b class="${L.profit >= 0 ? 'good' : 'bad'}">${fmt(L.profit)}</b>
    <span>Passengers / day</span><b>${Math.round(L.pax).toLocaleString()}</b><span>This year's profit</span><b>${fmt(S.yr.rev - S.yr.cost)}</b></div>
    <h4>Service level</h4>
    <label class="row"><input type="range" min="0" max="100" value="${Math.round(S.svc * 100)}" data-bind="svc"><b id="sv">${Math.round(S.svc * 100)}%</b></label>
    <p class="mut small">Better service lifts reputation (and demand) but raises costs.</p>
    <h4>Bank (limit ${fmt(loanLimit(S))}, 8% interest)</h4>
    <button class="btn" data-act="loan" ${S.loans + 10e6 <= loanLimit(S) ? '' : 'disabled'}>Borrow $10M</button> <button class="btn" data-act="repay" ${S.loans > 0 && S.cash >= Math.min(10e6, S.loans) ? '' : 'disabled'}>Repay $10M</button>
    <h4>News</h4>${S.log.slice(0, 14).map(l => `<div class="news ${l.kind}"><i>${dateStr(l.day)}</i> ${esc(l.txt)}</div>`).join('') || '<p class="mut">Quiet so far.</p>'}
    <p style="margin-top:14px"><button class="btn" data-act="save">Save game</button> <button class="btn warn" data-act="reset">New game</button></p>`;
}
function renderPanel() {
  if (!S) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === ui.tab));
  $('#panel').innerHTML = ui.tab === 'net' ? networkTab() : ui.tab === 'fleet' ? fleetTab() : financeTab();
}
function renderTop() {
  if (!S) return;
  $('#t-name').textContent = S.name;
  $('#t-cash').textContent = fmt(S.cash); $('#t-cash').className = S.cash < 0 ? 'bad' : '';
  $('#t-nw').textContent = fmt(netWorth(S));
  $('#t-date').textContent = dateStr(S.day);
  $('#t-rep').textContent = Math.round(S.rep);
  $('#t-fuel').textContent = Math.round(S.fuel * 100) + '%';
  $('#t-prof').textContent = fmt(S.last.profit) + '/d'; $('#t-prof').className = S.last.profit >= 0 ? 'good' : 'bad';
  document.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === speed));
}
function toast(txt, kind) {
  const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = txt;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 5000);
}
function act(err) { if (err) toast(err, 'bad'); renderTop(); renderPanel(); }

// ---------- input ----------
let drag = null;
const ptrs = new Map();
let pinch = null;
const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const pinchState = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 }; };
canvas.addEventListener('pointerdown', e => {
  ptrs.set(e.pointerId, local(e)); canvas.setPointerCapture(e.pointerId);
  if (ptrs.size === 2) { pinch = pinchState(); drag = null; $('#tip').style.display = 'none'; }
  else if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
});
canvas.addEventListener('pointermove', e => {
  const [mx, my] = local(e);
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [mx, my]);
  if (pinch && ptrs.size >= 2) {
    const n = pinchState();
    applyView(); zoomAt(n.d / pinch.d, n.cx, n.cy);
    view.x += n.cx - pinch.cx; view.y += n.cy - pinch.cy;
    pinch = n; return;
  }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) { view.x = drag.vx + dx; view.y = drag.vy + dy; return; }
  }
  const i = hit(mx, my); ui.hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : drag ? 'grabbing' : 'grab';
  const tip = $('#tip');
  if (i >= 0) { tip.style.display = 'block'; tip.style.left = (mx + 14) + 'px'; tip.style.top = (my + 14) + 'px'; tip.textContent = `${CITIES[i].name} (${CITIES[i].code}) - ${CITIES[i].pop}M`; } else tip.style.display = 'none';
});
function endPtr(e, click) {
  const wasPinch = !!pinch, d = drag;
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (wasPinch) { drag = null; return; }
  drag = null;
  if (!click || !d || d.moved || !S) return;
  const [mx, my] = local(e), i = hit(mx, my);
  if (i < 0) { ui.sel = null; ui.pair = null; } else clickCity(i);
  ui.tab = 'net'; renderPanel();
}
canvas.addEventListener('pointerup', e => endPtr(e, true));
canvas.addEventListener('pointercancel', e => endPtr(e, false));
// Wheel: pinch on a trackpad arrives as ctrl+wheel (zoom), two-finger scroll has small deltas (pan), a mouse wheel zooms.
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const [mx, my] = local(e);
  const mouseWheel = e.deltaMode !== 0 || (Math.abs(e.deltaY) >= 50 && e.deltaX === 0 && Number.isInteger(e.deltaY));
  if (e.ctrlKey) zoomAt(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.012), mx, my);
  else if (mouseWheel) zoomAt(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0025), mx, my);
  else { view.x -= e.deltaX; view.y -= e.deltaY; }
}, { passive: false });
// Safari trackpad pinch
let gScale = 1;
canvas.addEventListener('gesturestart', e => { e.preventDefault(); gScale = 1; });
canvas.addEventListener('gesturechange', e => { e.preventDefault(); const [mx, my] = local(e); zoomAt(e.scale / gScale, mx, my); gScale = e.scale; });
canvas.addEventListener('gestureend', e => e.preventDefault());
function hit(mx, my) {
  let best = -1, bd = 14;
  cityPx.forEach((p, i) => { if (!p) return; const d = Math.hypot(p[0] - mx, p[1] - my); if (d < bd) { bd = d; best = i; } });
  return best;
}
function clickCity(i) {
  if (ui.sel != null && ui.sel !== i && !ui.pair) { ui.pair = [ui.sel, i]; return; }
  if (ui.pair) { ui.pair = null; ui.sel = i; return; }
  ui.sel = i;
}
$('#zin').onclick = () => zoomAt(1.5, W / 2, H / 2);
$('#zout').onclick = () => zoomAt(1 / 1.5, W / 2, H / 2);
$('#zreset').onclick = () => { view.k = 1; view.x = 0; view.y = 0; };
$('#ptoggle').onclick = () => { const a = document.querySelector('aside'); a.hidden = !a.hidden; $('#ptoggle').textContent = a.hidden ? 'Show panel' : 'Hide panel'; fit(); };
document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { speed = +b.dataset.speed; renderTop(); });
document.querySelectorAll('.tab').forEach(t => t.onclick = () => { ui.tab = t.dataset.tab; renderPanel(); });
window.addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Space') { e.preventDefault(); speed = speed ? 0 : 1; renderTop(); } });

const panel = $('#panel');
panel.addEventListener('pointerdown', e => { if (e.target.matches('input[type=range]')) ui.hold = true; });
window.addEventListener('pointerup', () => { ui.hold = false; });
panel.addEventListener('input', e => {
  const t = e.target, v = +t.value;
  if (t.dataset.bind === 'price') {
    const r = findRoute(S, ...ui.pair); r.price = v / 100; $('#pv').textContent = v + '%'; $('#prev').innerHTML = evalHtml(r, routePlanes(S, r));
  } else if (t.dataset.bind === 'svc') { S.svc = v / 100; $('#sv').textContent = v + '%'; }
});
panel.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const a = el.dataset.act, id = el.dataset.id;
  const r = ui.pair ? findRoute(S, ...ui.pair) : null;
  switch (a) {
    case 'open': return act(openRoute(S, ...ui.pair));
    case 'clear': ui.pair = null; ui.sel = null; return act();
    case 'close': if (r) { closeRoute(S, r.id); interps.delete(r.id); } ui.pair = null; return act();
    case 'auto': r.price = autoPrice(r, routePlanes(S, r)); return act();
    case 'assign': return act(assign(S, +id, r.id));
    case 'unassign': S.planes.find(p => p.id === +id).route = null; return act();
    case 'buyassign': { const err = buyPlane(S, id); if (!err) assign(S, S.planes[S.planes.length - 1].id, r.id); return act(err); }
    case 'buy': return act(buyPlane(S, id));
    case 'sell': return act(sellPlane(S, +id));
    case 'pick': ui.pair = [+el.dataset.a, +el.dataset.b]; ui.sel = null; return act();
    case 'loan': return act(takeLoan(S, 10e6));
    case 'repay': return act(repayLoan(S, 10e6));
    case 'save': save(); return toast('Game saved', 'good');
    case 'reset': if (el.dataset.sure) { try { localStorage.removeItem(SAVE_KEY); } catch (_) {} showStart(); } else { el.dataset.sure = '1'; el.textContent = 'Click again to confirm'; } return;
  }
});

// ---------- save / start ----------
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (_) {} }
function loadSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (_) { return null; } }
function begin(state) {
  S = state; speed = 1; interps.clear(); ui.sel = null; ui.pair = null; ui.tab = 'net'; acc = 0;
  $('#modal').style.display = 'none';
  const c = cityPx[S.hub] ? CITIES[S.hub] : null;
  if (c) { view.k = 2.2; applyView(); const p = proj([c.lon, c.lat]); view.x += W / 2 - p[0]; view.y += H / 2 - p[1]; }
  renderTop(); renderPanel();
  log(S, `${S.name} takes off from ${CITIES[S.hub].name}. Buy an aircraft and open your first route!`, 'good');
  if (S.log.length === 1) toast('Welcome! Buy an aircraft in the Fleet tab, then click two cities to open a route.', 'good');
}
function showStart() {
  S = null; speed = 0;
  const hubs = CITIES.map((c, i) => [c, i]).filter(([c]) => c.pop >= 5).sort((a, b) => a[0].name.localeCompare(b[0].name));
  const sv = loadSave();
  $('#modal').style.display = 'flex';
  $('#modal').innerHTML = `<div class="dlg"><h1>Airline Tycoon</h1><p class="mut">Build an airline on the real world map. Open routes, buy aircraft, set fares, and grow to $1 billion net worth.</p>
    <label>Airline name<input id="nm" value="Skyward Air" maxlength="28"></label>
    <label>Home hub<select id="hb">${hubs.map(([c, i]) => `<option value="${i}" ${c.code === 'JFK' ? 'selected' : ''}>${c.name} (${c.code})</option>`).join('')}</select></label>
    <p><button class="btn pri big" id="go">Start with ${fmt(START_CASH)}</button> ${sv && !sv.over ? '<button class="btn big" id="cont">Continue saved game</button>' : ''}</p></div>`;
  $('#go').onclick = () => begin(newState($('#nm').value.trim() || 'Skyward Air', +$('#hb').value));
  if (sv && $('#cont')) $('#cont').onclick = () => { S = sv; speed = 1; $('#modal').style.display = 'none'; renderTop(); renderPanel(); };
}
function gameOver() {
  speed = 0; try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  $('#modal').style.display = 'flex';
  $('#modal').innerHTML = `<div class="dlg"><h1>Bankrupt</h1><p>${esc(S.name)} ran out of cash after ${(S.day / 365).toFixed(1)} years and carried ${Math.round(S.totPax).toLocaleString()} passengers.</p><p><button class="btn pri big" id="again">Try again</button></p></div>`;
  $('#again').onclick = showStart;
}

// ---------- main loop ----------
let seenLog = 0;
function frame(t) {
  const dt = Math.min(100, t - lastT); lastT = t;
  if (S && !S.over && speed) {
    acc += dt * speed;
    let ticked = false;
    while (acc >= DAY_MS) { acc -= DAY_MS; tick(S); ticked = true; if (S.over) break; }
    if (ticked) {
      renderTop();
      if (!ui.hold && !(document.activeElement && document.activeElement.tagName === 'INPUT')) renderPanel();
      if (S.day % 30 === 0) save();
      const fresh = S.log.filter(l => l.day === S.day);
      fresh.forEach(l => toast(l.txt, l.kind));
      if (S.over) gameOver();
    }
  }
  draw(t);
  requestAnimationFrame(frame);
}
window.addEventListener('resize', fit);
fit(); showStart(); requestAnimationFrame(frame);
