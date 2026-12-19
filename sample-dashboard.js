// The live sample for Custom Solutions. Everything here is made up and runs in the
// browser: nothing is saved or sent. Almost every number is worked out from the job
// list and the time on the clock (minutes after midnight), so all screens agree.
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var money = function (n) { n = Math.round(n); return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US'); };
var plural = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };
var clock = function (t) { t = Math.round(t); var h = Math.floor(t / 60), m = t % 60; return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); };
var add = function (list, f) { return list.reduce(function (t, x) { return t + f(x); }, 0); };
var up5 = function (t) { return Math.ceil(t / 5) * 5; };

// ---------- The made-up business ----------
var TRADES = {
  plumbing: { label: 'Plumbing', worker: 'plumber', name: 'Northside Plumbing (sample)', urgent: 'Burst pipe under sink',
    types: [['Replace kitchen faucet', [0, 1]], ['Repair sump pump', [2]], ['Replace toilet', [3, 1]], ['Check low water pressure', []], ['Repair floor drain', [4]], ['Install water heater', [5, 1]], ['Clear main drain', [4]], ['Repair shower valves', [6]]],
    parts: ['Kitchen faucet', 'Shutoff valve', 'Sump pump', 'Toilet kit', 'Drain fitting', 'Water heater', 'Shower cartridge', 'Copper pipe, 10 ft'],
    checks: ['Shut off the water', 'Finish the work and test it', 'Check for leaks and clean up'], extra: 'yearly leak check' },
  electrical: { label: 'Electrical', worker: 'electrician', name: 'Northside Electric (sample)', urgent: 'Power out in half the building',
    types: [['Replace light fixtures', [0, 1]], ['Repair outdoor outlet', [2]], ['Install ceiling fan', [3, 1]], ['Safety inspection', []], ['Add garage circuit', [4]], ['Upgrade electrical panel', [5, 1]], ['Replace breaker', [4]], ['Install smoke alarms', [6]]],
    parts: ['LED fixture', 'Wire connectors, pack', 'Weatherproof outlet', 'Ceiling fan', '20-amp breaker', 'Electrical panel', 'Smoke alarm', 'Copper wire, 50 ft'],
    checks: ['Turn off the power', 'Finish the work and test it', 'Label the circuit and clean up'], extra: 'yearly safety check' },
  landscaping: { label: 'Landscaping', worker: 'crew', name: 'Northside Landscaping (sample)', urgent: 'Tree limb across the driveway',
    types: [['Plant front border', [0, 1]], ['Repair sprinkler line', [2]], ['Lay stepping stones', [3, 1]], ['Seasonal walk-through', []], ['Repair retaining wall', [4]], ['Build small patio', [5, 1]], ['Replace edging blocks', [4]], ['Feed and trim hedges', [6]]],
    parts: ['Shrub, 3 gallon', 'Topsoil, bag', 'Sprinkler head', 'Stepping stone', 'Landscape block', 'Paver pallet', 'Plant feed', 'Saw chain'],
    checks: ['Mark the work area', 'Finish the work', 'Clear debris and water in'], extra: 'spring cleanup' }
};
var COLORS = [['#2563EB', 'Blue'], ['#0F6B50', 'Green'], ['#B42318', 'Red'], ['#A14A00', 'Orange'], ['#334155', 'Slate'], ['#0E6E83', 'Teal']];
var TECHS = ['Ana', 'Marcus', 'Jo', 'Devin'];
var SHOP = { x: 50, y: 34 }, GOAL = 8000, CALL = 620, DAY0 = 420, DAY1 = 1080, EXTRA = 120;
// tech, customer, address, work type, start, minutes, price, map x, map y
var START = [
  ['Ana', 'Oak Street Cafe', '12 Oak St', 0, 480, 60, 340, 22, 14], ['Ana', 'M. Olsen', '48 Birch Ave', 1, 585, 75, 560, 36, 14],
  ['Ana', 'D. Brooks', '7 Canal Rd', 2, 705, 60, 430, 36, 52], ['Ana', 'K. Adams', '31 Mill Ln', 3, 840, 45, 150, 22, 52],
  ['Marcus', 'Elm Street Garage', '90 Elm St', 4, 480, 90, 720, 78, 14], ['Marcus', 'T. Nguyen', '15 Harbor Way', 5, 615, 150, 1850, 64, 52],
  ['Marcus', 'R. Patel', '62 Fifth St', 6, 825, 60, 275, 78, 34], ['Marcus', 'Corner Bakery', '3 Market Sq', 6, 930, 45, 210, 64, 14],
  ['Jo', 'Lakeview Apartments, Unit 4', '200 Lake Dr', 7, 495, 105, 620, 22, 34], ['Jo', 'S. Romero', '19 Pine Ct', 3, 645, 45, 185, 10, 52],
  ['Jo', 'Lakeview Apartments, Unit 9', '200 Lake Dr', 7, 780, 75, 390, 22, 34],
  ['Devin', 'Riverside Gym', '5 River Rd', 4, 510, 120, 980, 90, 52], ['Devin', 'J. Kim', '77 Summit St', 2, 690, 60, 410, 90, 14],
  ['Devin', 'P. Walsh', '28 Cedar St', 1, 855, 90, 690, 78, 52],
  ['', 'Hillside Dental', '41 Hill St', 'u', 0, 90, 840, 50, 52]
];
var BILLS = [['Riverside Gym', 1240, 38], ['P. Walsh', 415, 16], ['Corner Bakery', 290, 9], ['Elm Street Garage', 865, -6], ['S. Romero', 310, -12]];
var WEEKS = [28400, 30100, 27900, 31800, 30600, 33200, 29800, 32500, 34100, 33000, 35200], EARLIER = 22900, WEEKGOAL = 36000;
var STOCK = [6, 14, 3, 4, 9, 2, 8, 12], PAR = [6, 20, 4, 4, 12, 3, 10, 12], TOMORROW = [2, 4, 2, 1, 2, 1, 3, 2], COST = [95, 12, 140, 118, 22, 610, 34, 28];
var PERHOUR = [142, 168, 131, 88, 154, 236, 187, 149];

var S, undo = [], playing = null, held = false, tourAt = -1, chartDraw = null;
function fresh() {
  var keep = S || { trade: 'plumbing', name: '', color: COLORS[0][0] };
  S = { T: 605, view: 'today', trade: keep.trade, name: keep.name, color: keep.color, tech: 'Ana', price: 0, days: 30, reminded: {}, ordered: 0, log: [], sched: 'all',
    jobs: START.map(function (a, i) { return { id: i, tech: a[0], cust: a[1], addr: a[2], type: a[3], start: a[4], dur: a[5], price: a[6], x: a[7], y: a[8], checks: [false, false, false] }; }) };
  undo = [];
}
var trade = function () { return TRADES[S.trade]; };
var work = function (j) { return j.type === 'u' ? trade().urgent : trade().types[j.type][0]; };
var partsOf = function (j) { return j.type === 'u' ? [7, 1] : trade().types[j.type][1]; };

// ---------- Working out the day ----------
function hit(at) { return at !== undefined && at <= S.T; }
function end(j) { return j.doneAt !== undefined ? Math.min(j.doneAt, j.start + j.dur) : j.start + j.dur; }
function ends(j) { return hit(j.doneAt) ? j.doneAt : j.start + j.dur; }
function seen() { return S.jobs.filter(function (j) { return j.type !== 'u' || S.T >= CALL; }); }
function lane(t) { return seen().filter(function (j) { return j.tech === t; }).sort(function (a, b) { return a.start - b.start; }); }
function trip(a, b) { return Math.max(5, Math.round((Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) * .3)); }
function legs(t) { // each job with when its drive starts
  var at = SHOP, free = DAY0;
  return lane(t).map(function (j) { var go = Math.max(free, j.start - trip(at, j)), o = { j: j, from: at, go: go, clash: free + trip(at, j) > j.start && free > DAY0, can: free + trip(at, j) }; at = j; free = ends(j); return o; });
}
function status(j) {
  if (!j.tech) return 'new';
  if (S.T >= ends(j)) return 'done';
  if (S.T >= j.start) return 'working';
  var l = legs(j.tech).filter(function (o) { return o.j === j; })[0];
  return l && S.T >= l.go ? 'driving' : 'booked';
}
var SAY = { 'new': 'Needs someone', done: 'Finished', working: 'Working', driving: 'On the way', booked: 'Booked' };
function between(a, b, f) { // drive across first, then up or down, so vans stay on roads
  var dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y), d = Math.max(0, Math.min(1, f)) * (dx + dy);
  return d < dx ? { x: a.x + Math.sign(b.x - a.x) * d, y: a.y } : { x: b.x, y: a.y + Math.sign(b.y - a.y) * (d - dx) };
}
function place(t) {
  var L = legs(t), at = SHOP, last = DAY0;
  for (var i = 0; i < L.length; i++) {
    if (S.T < L[i].go) return at;
    if (S.T < L[i].j.start) return between(at, L[i].j, (S.T - L[i].go) / (L[i].j.start - L[i].go));
    if (S.T < ends(L[i].j)) return L[i].j;
    at = L[i].j; last = ends(at);
  }
  return between(at, SHOP, (S.T - last) / trip(at, SHOP));
}
var worth = function (j) { return j.price + (hit(j.extraAt) ? EXTRA : 0); };
var done = function () { return seen().filter(function (j) { return status(j) === 'done'; }); };
var unbilled = function () { return done().filter(function (j) { return !hit(j.billedAt); }); };
var earned = function () { return add(done(), worth); };
var overdue = function () { return BILLS.filter(function (b) { return b[2] > 0; }); };
function clashes() { var r = []; TECHS.forEach(function (t) { legs(t).forEach(function (o) { if (o.clash && status(o.j) === 'booked') r.push(o); }); }); return r; }
function current(t) { var l = lane(t); return l.filter(function (j) { return /working|driving/.test(status(j)); })[0] || l.filter(function (j) { return status(j) === 'booked'; })[0] || l[l.length - 1]; }

// Try every open place in one person's day and keep the one that disrupts it least.
function fit(job, t, jobs) {
  var old = S.jobs; if (jobs) S.jobs = jobs;
  var L = lane(t).filter(function (j) { return j.id !== job.id; }), free = S.T, at = place(t), rest = [];
  L.forEach(function (j) { var s = status(j); if (s === 'working' || s === 'driving') { free = ends(j); at = j; } else if (s === 'booked') rest.push(j); });
  S.jobs = old;
  var best = null, urgent = job.type === 'u';
  for (var p = 0; p <= rest.length; p++) {
    var cur = free, loc = at, moves = [], start = 0, push = 0;
    for (var i = 0; i <= rest.length; i++) {
      if (i === p) { start = Math.max(up5(cur + trip(loc, job)), urgent ? 0 : job.start); cur = start + job.dur; loc = job; }
      if (i < rest.length) { var k = rest[i], to = Math.max(k.start, up5(cur + trip(loc, k))); if (to > k.start) { moves.push({ id: k.id, cust: k.cust, from: k.start, to: to }); push += to - k.start; } cur = to + k.dur; loc = k; }
    }
    var cost = (urgent ? (start - S.T) * 1.5 : Math.abs(start - job.start)) + push + Math.max(0, cur - 1035) * 2;
    if (!best || cost < best.cost) best = { tech: t, id: job.id, start: start, moves: moves, over: cur, cost: cost };
  }
  return best;
}
function apply(p, jobs) {
  (jobs || S.jobs).forEach(function (j) { if (j.id === p.id) { j.tech = p.tech; j.start = p.start; } p.moves.forEach(function (m) { if (m.id === j.id) j.start = m.to; }); });
}
var clone = function () { return JSON.parse(JSON.stringify(S.jobs)); };
function save() { undo.push(clone()); if (undo.length > 20) undo.shift(); }
function coverFor(t) { // share one person's remaining jobs among the others
  var jobs = clone(), left = lane(t).filter(function (j) { return status(j) === 'booked'; }), plan = [];
  left.forEach(function (j) {
    var me = jobs.filter(function (k) { return k.id === j.id; })[0]; me.tech = '';
    var b = TECHS.filter(function (x) { return x !== t; }).map(function (x) { return fit(me, x, jobs); }).sort(function (a, c) { return a.cost - c.cost; })[0];
    apply(b, jobs); plan.push({ cust: j.cust, from: j.start, to: b.start, tech: b.tech, moves: b.moves });
  });
  return { jobs: jobs, plan: plan };
}
function history() {
  var f = [];
  seen().forEach(function (j) {
    if (!j.tech) { f.push([CALL, 'Urgent call from ' + j.cust]); return; }
    if (j.type === 'u') f.push([Math.min(S.T, j.gaveAt || CALL), j.tech + ' takes the urgent call']);
    if (S.T >= j.start) f.push([j.start, j.tech + ' arrived at ' + j.cust]);
    if (status(j) === 'done') f.push([ends(j), j.tech + ' finished at ' + j.cust + ' (' + money(worth(j)) + ')']);
    if (hit(j.extraAt)) f.push([j.extraAt, j.cust + ' added a ' + trade().extra + ' (' + money(EXTRA) + ')']);
    if (hit(j.billedAt) && j.billedAt !== j.paidAt) f.push([j.billedAt, 'Bill approved for ' + j.cust]);
    if (hit(j.paidAt)) f.push([j.paidAt, j.cust + ' paid ' + money(worth(j))]);
    if (hit(j.ratedAt)) f.push([j.ratedAt, j.cust + ' gave ' + j.tech + ' ' + plural(j.stars, 'star')]);
  });
  S.log.forEach(function (l) { if (l[0] <= S.T) f.push(l); });
  return f.sort(function (a, b) { return b[0] - a[0]; });
}

// ---------- Drawing helpers ----------
function put(el, html) { // only touch the page when something changed, and keep the keyboard's place
  if (typeof el === 'string') el = $(el);
  if (!el || el._h === html) return;
  var k = document.activeElement && el.contains(document.activeElement) && document.activeElement.getAttribute('data-k');
  el._h = html; el.innerHTML = html;
  if (k) { var n = el.querySelector('[data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true }); }
}
function btn(text, act, arg, cls) { return '<button type="button" class="b ' + (cls || '') + '" data-do="' + act + '"' + (arg !== undefined ? ' data-a="' + esc(arg) + '"' : '') + ' data-k="' + esc(act + (arg === undefined ? '' : arg)) + '">' + text + '</button>'; }
function say(t) { put('toast', '<div>' + t + '</div>'); clearTimeout(say.t); say.t = setTimeout(function () { put('toast', ''); }, 5000); }
var X = function (n) { return n * 10; }, Y = function (n) { return n * 9.4 - 10; };
function land() {
  var h = '<rect width="1000" height="600" fill="var(--land)"/><path d="M0 250C90 235 120 265 160 250S60 60 130 0H0Z" fill="var(--water)"/><rect x="528" y="158" width="84" height="116" rx="12" fill="var(--park)"/><rect x="812" y="342" width="62" height="102" rx="12" fill="var(--park)"/>';
  [[128, 150, 64], [248, 150, 88], [388, 150, 88], [668, 150, 84], [808, 150, 64], [128, 336, 64], [248, 336, 88], [388, 336, 88], [528, 336, 84], [668, 336, 84]].forEach(function (b) { for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) h += '<rect x="' + (b[0] + c * b[2] / 2) + '" y="' + (b[1] + 12 + r * 52) + '" width="' + (b[2] / 2 - 9) + '" height="42" rx="4" fill="var(--block)"/>'; });
  var d = ''; [10, 22, 36, 50, 64, 78, 90].forEach(function (x) { d += 'M' + X(x) + ' 40V560'; }); [14, 34, 52].forEach(function (y) { d += 'M40 ' + Y(y) + 'H960'; });
  return h + '<path d="' + d + '" stroke="var(--road)" stroke-width="17" stroke-linecap="round"/><g transform="translate(' + X(50) + ' ' + Y(34) + ')"><rect x="-21" y="-21" width="42" height="42" rx="9" fill="var(--ink)"/><path d="M-11 1L0-10 11 1V11H-11Z" fill="var(--card)"/></g>';
}
function pins(list, quiet) {
  return list.map(function (j) { var s = status(j); return '<g class="pin ' + s + '" transform="translate(' + X(j.x) + ' ' + Y(j.y) + ')" data-do="job" data-a="' + j.id + '" data-tip="' + esc(j.cust + '\n' + work(j) + '\n' + SAY[s] + (j.tech ? ', ' + j.tech + ' at ' + clock(j.start) : '')) + '">' + (s === 'new' ? '<circle class="pulse" r="18"/>' : '') + '<circle r="13"/>' + (s === 'new' && !quiet ? '<text y="42" text-anchor="middle">Urgent: ' + esc(j.cust) + '</text>' : '') + '</g>'; }).join('');
}
function van(t) { var p = place(t); return 'transform:translate(' + X(p.x).toFixed(1) + 'px,' + (Y(p.y) - 22).toFixed(1) + 'px)'; }
function vanArt(t) { return '<rect x="-37" y="-15" width="74" height="30" rx="8"/><text y="6">' + t + '</text>'; }
function route(t) { var L = legs(t).filter(function (o) { return status(o.j) === 'driving'; })[0]; if (!L) return ''; var p = place(t); return '<path class="route" d="M' + X(p.x) + ' ' + Y(p.y) + (p.y === L.from.y ? 'H' + X(L.j.x) : '') + 'V' + Y(L.j.y) + '"/>'; }
function tiles() {
  var e = earned(), d = done().length, n = seen().length, u = unbilled(), o = overdue();
  return [['Earned today', money(e), '<div class="meter"><i style="width:' + Math.min(100, e / GOAL * 100) + '%"></i></div><span>' + (e >= GOAL ? 'Past the ' + money(GOAL) + ' goal' : money(GOAL - e) + ' to go to reach ' + money(GOAL)) + '</span>'],
    ['Jobs finished', d + ' of ' + n, '<span>' + plural(seen().filter(function (j) { return status(j) === 'working'; }).length, 'job') + ' being worked on now</span>'],
    ['Ready to bill', money(add(u, worth)), '<span>' + (u.length ? 'From ' + plural(u.length, 'finished job') : 'Every finished job is billed') + '</span>'],
    ['Overdue', money(add(o, function (b) { return b[1]; })), '<span>' + plural(o.length, 'customer') + ', oldest ' + o[0][2] + ' days</span>']
  ].map(function (t) { return '<div><dt>' + t[0] + '</dt><dd><b>' + t[1] + '</b>' + t[2] + '</dd></div>'; }).join('');
}
function needs() {
  var r = [];
  seen().forEach(function (j) { if (!j.tech) r.push(['Urgent: ' + esc(j.cust), work(j) + '. Called at ' + clock(CALL), btn('Find the best fit', 'fit', j.id, 'warn'), 1]); });
  clashes().forEach(function (o) { r.push([o.j.tech + ' will be late to ' + esc(o.j.cust), 'Booked for ' + clock(o.j.start) + ', can arrive ' + clock(up5(o.can)), btn('Fix the times', 'retime', o.j.tech), 1]); });
  var u = unbilled(); if (u.length) r.push([money(add(u, worth)) + ' is ready to bill', plural(u.length, 'finished job') + ' with no bill yet', btn('Review bills', 'bill')]);
  BILLS.forEach(function (b, i) { if (b[2] > 14 && !hit(S.reminded[i])) r.push([esc(b[0]) + ' is ' + b[2] + ' days late', money(b[1]) + ' unpaid', btn('Draft a reminder', 'remind', i)]); });
  var s = short(); if (s.length && !hit(S.ordered || undefined)) r.push([plural(s.length, 'part') + ' will run short tomorrow', s.slice(0, 2).map(function (p) { return p.name; }).join(', ') + (s.length > 2 ? ' and ' + (s.length - 2) + ' more' : ''), btn('Draft the order', 'order')]);
  return r;
}
function needsHtml() { var n = needs(); return n.length ? n.map(function (x) { return '<li' + (x[3] ? ' class="hot"' : '') + '><div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>' + x[2] + '</li>'; }).join('') : '<li><div><b>All caught up</b><span>Nothing needs a decision right now.</span></div></li>'; }
function feedHtml(n) { return history().slice(0, n || 40).map(function (f) { return '<li><time>' + clock(f[0]) + '</time><span>' + esc(f[1]) + '</span></li>'; }).join('') || '<li><time></time><span class="m">The day hasn’t started yet.</span></li>'; }
function parts() {
  return trade().parts.map(function (name, i) {
    var uses = function (j) { return partsOf(j).indexOf(i) >= 0 ? 1 : 0; }, used = add(done(), uses), today = add(seen(), uses) - used, left = STOCK[i] - used;
    return { name: name, i: i, left: left, today: today, tom: TOMORROW[i], after: left - today - TOMORROW[i], order: Math.max(0, PAR[i] - (left - today)), cost: COST[i] };
  });
}
function short() { return parts().filter(function (p) { return p.after < 1; }); }

// ---------- Screens ----------
var VIEWS = { today: 'Today', plan: 'Schedule', money: 'Money', parts: 'Parts', linked: 'Linked screens' };
var head = function (t, s, x) { return '<div class="head"><div><h1>' + t + '</h1><p class="m" id="sub">' + s + '</p></div>' + (x || '') + '</div>'; };
var SHELL = {
  today: function () { return head('Thursday at a glance', 'Press Play the day, or drag the clock, and watch everything move.') + '<dl class="tiles" id="tiles"></dl><div class="two"><section class="card mapcard" aria-label="Live map"><svg viewBox="0 0 1000 600" role="img" aria-label="Map of today’s jobs and vans. The same details are in the team list and schedule.">' + land() + '<g id="routes"></g><g id="pins"></g><g id="vans">' + TECHS.map(function (t) { return '<g class="van" data-van="' + t + '" data-do="job" data-cur="' + t + '">' + vanArt(t) + '</g>'; }).join('') + '</g></svg><p class="mapkey"><span><i></i>Booked</span><span><i class="k2"></i>Under way</span><span><i class="k3"></i>Finished</span><span><i class="k4"></i>Urgent</span></p></section><section class="card"><h2>Needs a decision</h2><ul class="list" id="needs"></ul></section></div><div class="two even"><section class="card"><h2>The team right now</h2><ul class="list team" id="team"></ul></section><section class="card"><h2>What’s happened</h2><ul class="feed" id="feed" tabindex="0" aria-label="What’s happened"></ul></section></div>'; },
  plan: function () { return head('Schedule', 'Drag a job to another time or person. Drive time is checked for you.', '<div class="row">' + btn('Undo', 'undo') + btn('Someone has to leave early', 'early') + '</div>') + '<section class="card sched" tabindex="0" aria-label="Today’s schedule"><div class="board" id="board"><div class="hours">' + [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5].map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div><div id="lanes"></div><div class="nowline" id="nowline"></div></div></section><section class="card"><h2>Schedule check</h2><ul class="list" id="check"></ul></section>'; },
  money: function () { return head('Money', 'Where the business stands, and what happens if you change something.', btn('Download today’s jobs', 'csv')) + '<dl class="tiles" id="tiles"></dl><section class="card fore"><h2>Cash for the next 10 weeks</h2><div class="row" style="gap:1rem 2rem"><label class="sl"><span>Raise prices by <b id="pv"></b></span><input type="range" id="price" min="0" max="15" step="1"></label><label class="sl"><span>Customers pay within <b id="dv"></b></span><input type="range" id="days" min="10" max="45" step="1"></label></div><div id="cash"></div></section><div class="two even"><section class="card"><h2>Sales by week</h2><div id="weeks"></div></section><section class="card"><h2>What each hour of work brings in</h2><ul class="hb" id="hourly"></ul></section></div><section class="card"><h2>Unpaid bills</h2><div class="scroll" tabindex="0" role="region" aria-label="Unpaid bills"><table id="bills"></table></div></section>'; },
  parts: function () { return head('Parts', 'Stock goes down as jobs finish, and tomorrow’s jobs are already counted.', btn('Draft the order', 'order', undefined, 'pri')) + '<section class="card"><div class="scroll" tabindex="0" role="region" aria-label="Parts"><table id="partst"></table></div></section>'; },
  linked: function () { return head('One business, three screens', 'Use the two phones and watch the owner’s screen change.', '<label class="row"><b>Follow</b> <select class="s" id="techpick">' + TECHS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>') + '<div class="linked"><section><div class="who"><h2>What the ' + trade().worker + ' sees</h2></div><div class="phone" id="tphone"></div></section><section><div class="who"><h2>What the customer sees</h2></div><div class="phone" id="cphone"></div></section><section class="two" style="grid-template-columns:1fr"><div class="who" style="margin:0"><h2>What you see</h2></div><dl class="tiles" id="tiles"></dl><div class="card"><h2>What’s happened</h2><ul class="feed" id="feed" tabindex="0" aria-label="What’s happened"></ul></div></section></div>'; }
};
var FILL = {
  today: function () {
    put('tiles', tiles()); put('needs', needsHtml()); put('feed', feedHtml()); put('pins', pins(seen())); put('routes', TECHS.map(route).join(''));
    document.querySelectorAll('[data-van]').forEach(function (g) { var t = g.dataset.van, c = current(t); g.style.cssText = van(t); g.dataset.a = c.id; g.dataset.tip = t + '\n' + doing(t); });
    put('team', TECHS.map(function (t) { var c = current(t); return '<li><span class="av" aria-hidden="true">' + t.slice(0, 2) + '</span><div><b>' + t + '</b><span>' + esc(doing(t)) + '</span></div>' + btn('See job', 'job', c.id) + '</li>'; }).join(''));
  },
  plan: function () {
    var pc = function (m) { return m / 660 * 100; }, bad = clashes().map(function (o) { return o.j.id; });
    var block = function (j) { var s = status(j), b = s === 'booked'; return '<button type="button" class="job ' + s + (bad.indexOf(j.id) >= 0 ? ' clash' : '') + '" style="left:' + pc((s === 'new' ? S.T : j.start) - 420) + '%;width:' + pc((s === 'done' ? Math.max(20, ends(j) - j.start) : j.dur) - 3) + '%" data-do="job" data-a="' + j.id + '" data-k="b' + j.id + '"' + (b ? ' data-drag="' + j.id + '"' : '') + ' data-tip="' + esc(j.cust + '\n' + work(j) + '\n' + (s === 'new' ? 'Needs someone' : clock(j.start) + ' to ' + clock(ends(j)) + ', ' + SAY[s].toLowerCase())) + '"><b>' + esc(j.cust) + '</b><span>' + work(j) + '</span><span>' + (s === 'new' ? 'Urgent' : clock(j.start)) + '</span></button>'; };
    var un = seen().filter(function (j) { return !j.tech; });
    put('lanes', (un.length ? '<div class="lane un"><b>No one yet</b><div class="track">' + un.map(block).join('') + '</div></div>' : '') + TECHS.map(function (t) { return '<div class="lane" data-lane="' + t + '"><b>' + t + '</b><div class="track">' + lane(t).map(block).join('') + '</div></div>'; }).join(''));
    $('nowline').style.left = 'calc(8rem + (100% - 8rem) * ' + Math.max(0, Math.min(1, (S.T - 420) / 660)) + ')';
    var n = needs().filter(function (x) { return x[3]; });
    put('check', n.length ? n.map(function (x) { return '<li class="hot"><div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>' + x[2] + '</li>'; }).join('') : '<li><div><b>Everyone can get to every job on time</b><span>' + plural(Math.round(add(TECHS, function (t) { return add(legs(t), function (o) { return trip(o.from, o.j); }); })), 'minute') + ' of driving planned today</span></div></li>');
  },
  money: function () { put('tiles', tiles()); drawCash(); drawWeeks();
    var r = trade().types.map(function (t, i) { return [t[0], PERHOUR[i]]; }).sort(function (a, b) { return b[1] - a[1]; });
    put('hourly', r.map(function (x) { return '<li><span>' + x[0] + '</span><i style="width:' + x[1] / r[0][1] * 100 + '%"></i><b>' + money(x[1]) + '</b></li>'; }).join('') + '<li style="display:block" class="m">After parts, over the last 90 days.</li>');
    put('bills', '<thead><tr><th scope="col">Customer</th><th scope="col">Due</th><th scope="col" class="n">Amount</th><th scope="col"><span class="vh">Action</span></th></tr></thead><tbody>' + BILLS.map(function (b, i) { return '<tr><th scope="row">' + esc(b[0]) + '</th><td' + (b[2] > 0 ? ' class="late"' : '') + '>' + (b[2] > 0 ? b[2] + ' days late' : 'In ' + -b[2] + ' days') + '</td><td class="n">' + money(b[1]) + '</td><td class="n">' + (b[2] <= 0 ? '' : hit(S.reminded[i]) ? 'Reminder approved' : btn('Draft a reminder', 'remind', i)) + '</td></tr>'; }).join('') + '</tbody>');
  },
  parts: function () { put('partst', '<thead><tr><th scope="col">Part</th><th scope="col" class="n">In stock</th><th scope="col" class="n">Rest of today</th><th scope="col" class="n">Tomorrow</th><th scope="col" class="n">Left after</th><th scope="col">What to do</th></tr></thead><tbody>' + parts().map(function (p) { return '<tr><th scope="row">' + p.name + '</th><td class="n">' + p.left + '</td><td class="n">' + p.today + '</td><td class="n">' + p.tom + '</td><td class="n' + (p.after < 1 ? ' late' : '') + '">' + p.after + '</td><td>' + (p.after >= 1 ? '<span class="m">Enough</span>' : hit(S.ordered || undefined) ? 'Order approved' : '<span class="late">Order ' + p.order + '</span>') + '</td></tr>'; }).join('') + '</tbody>'); },
  linked: function () { put('tiles', tiles()); put('feed', feedHtml()); var j = current(S.tech); put('tphone', techPhone(j)); put('cphone', custPhone(j));
    var v = document.querySelector('#cphone .van'); if (v) v.style.cssText = van(S.tech); sig(); }
};
function doing(t) { var j = current(t), s = status(j); return s === 'working' ? 'At ' + j.cust + ' until ' + clock(ends(j)) : s === 'driving' ? 'Driving to ' + j.cust + ', there at ' + clock(j.start) : s === 'booked' ? 'Free until ' + clock(j.start) + ', then ' + j.cust : 'Finished for the day'; }

// Money charts
function cash(price, days) {
  var past = WEEKS.slice(-7).concat([35000]), avg = 33700, out = [], bal = 12500;
  var total = function (x) { var i = x + past.length, s = 0; for (var k = 0; k < i; k++) { var v = (k < past.length ? past[k] : avg * (1 + price / 100)); s += v * Math.min(1, i - k); } return s; };
  var lag = function (w) { return 30 / 7 + (days - 30) / 7 * Math.min(1, w / 4); };
  for (var w = 0; w <= 10; w++) { if (w) { bal += total(w - lag(w)) - total(w - 1 - lag(w - 1)); bal -= (w % 2 ? 36500 : 27000) + (w === 5 ? 12000 : 0); } out.push(bal); }
  return out;
}
function drawCash() {
  var A = cash(0, 30), B = cash(S.price, S.days), changed = S.price || S.days !== 30, W = Math.max(330, Math.min(1100, $('cash').clientWidth || 900)), H = 250, L = 52, all = A.concat(B, [0]), hi = Math.max.apply(null, all) * 1.12, lo = Math.min.apply(null, all.concat([0])) * 1.15;
  var x = function (i) { return L + i * (W - L - 16) / 10; }, y = function (v) { return 12 + (hi - v) / (hi - lo) * (H - 44); }, path = function (a) { return a.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(''); };
  var step = hi > 90000 ? 50000 : 20000, g = ''; for (var v = Math.ceil(lo / step) * step; v < hi; v += step) g += '<path d="M' + L + ' ' + y(v) + 'H' + (W - 10) + '" stroke="var(--' + (v ? 'line' : 'ctl') + ')"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (v < 0 ? '−' : '') + '$' + (v ? Math.abs(v) / 1000 + 'k' : 0) + '</text>';
  var min = Math.min.apply(null, B), at = B.indexOf(min);
  put('cash', '<p class="mapkey" style="padding:.6rem 0;border:0"><span><i style="border-radius:2px;height:4px;vertical-align:middle;background:var(--acc-ink)"></i>' + (changed ? 'With your changes' : 'If nothing changes') + '</span>' + (changed ? '<span><i style="border-radius:2px;height:4px;vertical-align:middle;border-color:var(--ctl)"></i>If nothing changes</span>' : '') + '</p><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Cash forecast. Lowest point ' + money(min) + ' in week ' + at + '. Week 10: ' + money(B[10]) + '.">' + g + (changed ? '<path d="' + path(A) + '" fill="none" stroke="var(--ctl)" stroke-width="2" stroke-dasharray="6 5"/>' : '') + '<path d="' + path(B) + 'L' + x(10) + ' ' + y(0) + 'L' + x(0) + ' ' + y(0) + 'Z" fill="var(--acc-ink)" opacity=".1"/><path d="' + path(B) + '" fill="none" stroke="var(--acc-ink)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="' + x(at) + '" cy="' + y(min) + '" r="6" fill="var(--acc-ink)" stroke="var(--card)" stroke-width="2"/>' +
    B.map(function (v, i) { return '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + (i ? (W < 500 && i % 2 ? '' : i) : 'Now') + '</text><rect x="' + (x(i) - (W - L) / 20) + '" y="0" width="' + (W - L) / 10 + '" height="' + (H - 20) + '" fill="transparent" data-tip="' + (i ? 'Week ' + i : 'Now') + ': ' + money(v) + (changed && i ? '\nNo changes: ' + money(A[i]) : '') + '"/>'; }).join('') + '</svg><p class="verdict' + (min < 8000 ? ' low' : '') + '" aria-live="polite"><b>' + (min < 0 ? 'Cash runs out in week ' + B.findIndex(function (v) { return v < 0; }) + '.' : min < 8000 ? 'Cash gets tight in week ' + at + ', down to ' + money(min) + '.' : 'Cash never drops below ' + money(min) + '.') + '</b> ' + (changed ? 'Week 10 ends ' + money(Math.abs(B[10] - A[10])) + (B[10] >= A[10] ? ' higher' : ' lower') + ' than if nothing changes.' : 'A $12,000 tax payment is due in week 5. Try the sliders.') + '</p>');
  put('pv', S.price + '%'); put('dv', plural(S.days, 'day'));
}
function drawWeeks() { var v = WEEKS.concat([EARLIER + earned()]), hi = 40000; put('weeks', '<div class="bars" role="img" aria-label="Weekly sales for 12 weeks. This week so far: ' + money(v[11]) + '. Goal: ' + money(WEEKGOAL) + '.">' + v.map(function (n, i) { return '<i' + (i === 11 ? ' class="on"' : '') + ' style="height:' + n / hi * 100 + '%" data-tip="' + (i === 11 ? 'This week so far' : plural(11 - i, 'week') + ' ago') + ': ' + money(n) + '"></i>'; }).join('') + '<div class="goal" style="bottom:' + WEEKGOAL / hi * 100 + '%"><span>Goal ' + money(WEEKGOAL) + '</span></div></div><div class="axis"><span>11 weeks ago</span><b>This week: ' + money(v[11]) + '</b></div>'); }

// Phones
function techPhone(j) {
  var s = status(j), next = lane(S.tech).filter(function (k) { return k.start > j.start; })[0], ready = j.checks.every(Boolean) && j.signed;
  return '<header><b>' + (s === 'working' ? 'You’re on a job' : s === 'driving' ? 'Drive to your next job' : s === 'booked' ? 'Coming up next' : 'All done for today') + '</b>' + S.tech + '</header><div class="in"><div><h3>' + esc(j.cust) + '</h3><p>' + work(j) + '</p><p class="m">' + esc(j.addr) + '<br>' + (s === 'working' ? 'Started ' + clock(j.start) : s === 'done' ? 'Finished ' + clock(ends(j)) : 'Arrive by ' + clock(j.start)) + '</p></div>' +
    (s === 'working' ? (hit(j.extraAt) ? '<p class="box"><b>The customer just added a ' + trade().extra + '.</b></p>' : '') + '<div>' + trade().checks.map(function (c, i) { return '<label class="chk"><input type="checkbox" data-chk="' + i + '" data-job="' + j.id + '" data-k="c' + i + '"' + (j.checks[i] ? ' checked' : '') + '>' + c + '</label>'; }).join('') + '</div><div><p class="m">Customer signature</p>' + (j.signed ? '<p><b>Signed</b></p>' : '<canvas class="sig" data-job="' + j.id + '" width="540" height="176" aria-label="Signature box"></canvas>' + btn('Sign with a sample signature', 'sign', j.id)) + '</div>' + btn(ready ? 'Finish job' : 'Check each step and sign to finish', 'finish', j.id, 'pri').replace('<button', ready ? '<button' : '<button disabled') :
    s === 'done' ? '<p>Your hours and parts were recorded for you.</p>' : btn(s === 'driving' ? 'I’ve arrived' : 'Skip to this job', 'arrive', j.id, 'pri')) +
    (next ? '<div class="box"><b>Next: ' + clock(next.start) + '</b><span>' + esc(next.cust) + '<br><span class="m">' + work(next) + '</span></span></div>' : '') + '</div>';
}
function custPhone(now) {
  var mine = lane(S.tech).filter(function (k) { return status(k) === 'done'; }), last = mine[mine.length - 1];
  var j = last && !hit(last.ratedAt) && last.doneAt !== undefined ? last : now, s = status(j), n = { booked: 0, driving: 1, working: 2, done: 3 }[s], T = trade();
  var body = s === 'driving' ? '<div class="mini"><svg viewBox="0 0 1000 600" role="img" aria-label="Map showing ' + S.tech + ' on the way">' + land() + route(S.tech) + pins([j], true) + '<g class="van">' + vanArt(S.tech) + '</g></svg></div>' :
    s === 'working' ? (hit(j.extraAt) ? '<p class="box"><b>' + T.extra[0].toUpperCase() + T.extra.slice(1) + ' added</b><span>' + money(EXTRA) + ' will be on your bill.</span></p>' : j.noExtra ? '' : '<div class="box"><b>While ' + S.tech + ' is here</b><span>Add a ' + T.extra + ' for ' + money(EXTRA) + '?</span>' + btn('Add it', 'extra', j.id, 'pri') + btn('No, thanks', 'noextra', j.id) + '</div>') :
    s === 'done' ? '<div class="box"><b>Your total: ' + money(worth(j)) + '</b>' + (hit(j.paidAt) ? '<span>Paid. Thank you!</span>' : btn('Pay now (pretend)', 'pay', j.id, 'pri')) + '</div><div><p><b>How did ' + S.tech + ' do?</b></p><div class="stars">' + [1, 2, 3, 4, 5].map(function (k) { return '<button type="button" data-do="rate" data-a="' + j.id + ',' + k + '" data-k="s' + k + '" aria-label="' + plural(k, 'star') + '"' + (j.stars >= k ? ' class="on"' : '') + '>★</button>'; }).join('') + '</div></div>' : '<p>We’ll show you a live map when ' + S.tech + ' is on the way.</p>';
  return '<header><b>' + (s === 'driving' ? S.tech + ' is ' + plural(Math.max(1, Math.ceil(j.start - S.T)), 'minute') + ' away' : s === 'working' ? S.tech + ' is working on it' : s === 'done' ? 'All finished' : S.tech + ' is due at ' + clock(j.start)) + '</b>' + esc(biz()) + '</header><div class="in"><ol class="steps4">' + ['Booked', 'On the way', 'Working', 'Finished'].map(function (l, i) { return '<li' + (i <= n ? ' class="on"' : '') + '>' + l + '</li>'; }).join('') + '</ol><div><h3>' + work(j) + '</h3><p class="m">For ' + esc(j.cust) + '<br>' + esc(j.addr) + '</p></div>' + body + '</div>';
}
function sig() {
  var c = document.querySelector('canvas.sig'); if (!c || c._on) return; c._on = true;
  var g = c.getContext('2d'), on = false, len = 0, last; g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = '#101828';
  var at = function (e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 540, (e.clientY - r.top) / r.height * 176]; };
  c.onpointerdown = function (e) { on = true; last = at(e); c.setPointerCapture(e.pointerId); };
  c.onpointermove = function (e) { if (!on) return; var p = at(e); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); len += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; };
  c.onpointerup = function () { on = false; if (len > 150) { S.jobs[+c.dataset.job].signed = true; draw(); } };
}

// ---------- Dialogs ----------
function open(html) { pause(); var d = $('dlg'); put(d, '<button type="button" class="x" data-do="close" aria-label="Close">×</button>' + html); if (!d.open) d.showModal(); }
function shut() { $('dlg').close(); }
var foot = function (a) { return '<div class="foot">' + a + '</div>'; };
function jobDlg(j) {
  var s = status(j), p = partsOf(j), pc = add(p, function (i) { return COST[i]; }), lab = j.dur / 60 * 45;
  open('<h2 id="dlg-t">' + esc(j.cust) + '</h2><p class="m">' + work(j) + ', ' + esc(j.addr) + '</p><div class="stack"><dl class="kv"><dt>Status</dt><dd><b>' + SAY[s] + '</b></dd>' + (j.tech ? '<dt>Who</dt><dd>' + j.tech + '</dd><dt>Time</dt><dd>' + clock(j.start) + ' to ' + clock(ends(j)) + '</dd>' : '') + '<dt>Price</dt><dd>' + money(worth(j)) + '</dd><dt>Parts</dt><dd>' + (p.map(function (i) { return trade().parts[i] + ' (' + money(COST[i]) + ')'; }).join(', ') || 'None') + '</dd><dt>Labor</dt><dd>' + money(lab) + '</dd><dt>Left over</dt><dd><b>' + money(worth(j) - pc - lab) + '</b></dd></dl>' +
    (s === 'booked' ? '<div class="row"><label class="f">Who<select id="mwho">' + TECHS.map(function (t) { return '<option' + (t === j.tech ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label><label class="f">Start<select id="mat">' + slots(j).map(function (t) { return '<option value="' + t + '"' + (t === j.start ? ' selected' : '') + '>' + clock(t) + '</option>'; }).join('') + '</select></label></div>' : '') + '</div>' +
    foot(s === 'new' ? btn('Find the best fit', 'fit', j.id, 'pri') : s === 'booked' ? btn('Cancel', 'close') + btn('Save', 'move', j.id, 'pri') : btn('Close', 'close')));
}
function slots(j) { var r = []; for (var t = Math.ceil(S.T / 15) * 15; t <= 1020; t += 15) r.push(t); if (r.indexOf(j.start) < 0) r.push(j.start); return r.sort(function (a, b) { return a - b; }); }
function fitDlg(j) {
  var o = TECHS.map(function (t) { return fit(j, t); }).sort(function (a, b) { return a.cost - b.cost; });
  open('<h2 id="dlg-t">Who should go to ' + esc(j.cust) + '?</h2><p class="m">' + work(j) + '. Compared on where everyone is, how far they’d drive, and who else would have to wait.</p><div class="stack">' + o.map(function (p, i) { return '<div class="opt' + (i ? '' : ' best') + '"><div><b>' + p.tech + ', there at ' + clock(p.start) + (i ? '' : ' (best fit)') + '</b><ul>' + (p.moves.map(function (m) { return '<li>' + esc(m.cust) + ' moves from ' + clock(m.from) + ' to ' + clock(m.to) + '</li>'; }).join('') || '<li>No one else has to wait</li>') + (p.over > 1035 ? '<li>' + p.tech + ' would finish late, at ' + clock(p.over) + '</li>' : '') + '</ul></div>' + btn('Send ' + p.tech, 'give', j.id + ',' + p.tech, i ? '' : 'pri') + '</div>'; }).join('') + '</div>');
}
function billDlg() {
  var u = unbilled(); if (!u.length) return say('Every finished job is already billed.');
  open('<h2 id="dlg-t">' + plural(u.length, 'bill') + ' ready for your OK</h2><p class="m">Made from the finished jobs. In this sample, nothing is sent.</p><div class="stack"><table><tbody>' + u.map(function (j) { return '<tr><th scope="row">' + esc(j.cust) + '<br><span class="m" style="font-weight:400">' + work(j) + (hit(j.extraAt) ? ' and ' + trade().extra : '') + '</span></th><td class="n">' + money(worth(j)) + '</td></tr>'; }).join('') + '<tr><th scope="row">Total</th><td class="n"><b>' + money(add(u, worth)) + '</b></td></tr></tbody></table></div>' + foot(btn('Not yet', 'close') + btn('Approve ' + (u.length === 1 ? 'it' : 'all ' + u.length), 'okbill', undefined, 'pri')));
}
function remindDlg(i) {
  var b = BILLS[i];
  open('<h2 id="dlg-t">Reminder for ' + esc(b[0]) + '</h2><p class="m">Drafted for you. Change anything, then approve it. In this sample, nothing is sent.</p><div class="stack"><label class="f">Message<textarea rows="8">Hi,\n\nThis is a friendly reminder that ' + money(b[1]) + ' is ' + b[2] + ' days past due.' + (b[2] > 30 ? ' If it’s easier, you can pay in two parts.' : '') + '\n\nIf you’ve already sent it, thank you, and please ignore this.\n\n' + esc(biz()) + '</textarea></label></div>' + foot(btn('Not yet', 'close') + btn('Approve', 'okremind', i, 'pri')));
}
function orderDlg() {
  if (hit(S.ordered || undefined)) return say('The order is already approved.');
  var l = short().filter(function (p) { return p.order; }); if (!l.length) return say('You have enough of everything.');
  open('<h2 id="dlg-t">Order for tomorrow</h2><p class="m">Enough to cover booked jobs and refill the shelves. In this sample, nothing is ordered.</p><div class="stack"><table><thead><tr><th scope="col">Part</th><th scope="col" class="n">Order</th><th scope="col" class="n">Cost</th></tr></thead><tbody>' + l.map(function (p) { return '<tr><th scope="row">' + p.name + '</th><td class="n">' + p.order + '</td><td class="n">' + money(p.order * p.cost) + '</td></tr>'; }).join('') + '<tr><th scope="row">Total</th><td></td><td class="n"><b>' + money(add(l, function (p) { return p.order * p.cost; })) + '</b></td></tr></tbody></table></div>' + foot(btn('Not yet', 'close') + btn('Approve', 'okorder', undefined, 'pri')));
}
function coverRows(c) { return c.plan.map(function (p) { return '<li>' + esc(p.cust) + ': ' + p.tech + ' at ' + clock(p.to) + (p.to !== p.from ? ' (was ' + clock(p.from) + ')' : ', same time') + '</li>'; }).join(''); }
function earlyDlg() {
  open('<h2 id="dlg-t">Who has to leave early?</h2><p class="m">They finish what they’re on. Everyone else picks up the rest, with drive time worked out.</p><div class="stack">' + TECHS.map(function (t) { var c = coverFor(t); return '<div class="opt"><div><b>' + t + '</b><ul>' + (coverRows(c) || '<li>No jobs left to cover</li>') + '</ul></div>' + (c.plan.length ? btn('Use this plan', 'cover', t) : '') + '</div>'; }).join('') + '</div>');
}
function yoursDlg() {
  open('<h2 id="dlg-t">Make it yours</h2><p class="m">See how it could look for your business. This stays on your device and is gone when you leave.</p><div class="stack"><label class="f">Business name<input id="yname" maxlength="32" autocomplete="off" value="' + esc(S.name) + '" placeholder="Type your business name"></label><label class="f">Kind of work<select id="ytrade">' + Object.keys(TRADES).map(function (k) { return '<option value="' + k + '"' + (k === S.trade ? ' selected' : '') + '>' + TRADES[k].label + '</option>'; }).join('') + '</select></label><div class="f">Color<div class="sw">' + COLORS.map(function (c) { return '<button type="button" data-do="color" data-a="' + c[0] + '" aria-label="' + c[1] + '" aria-pressed="' + (c[0] === S.color) + '" style="background:' + c[0] + '"></button>'; }).join('') + '</div></div></div>' + foot(btn('Done', 'close', undefined, 'pri')));
}

// ---------- The assistant ----------
var ASK = ['What needs me right now?', 'What if Marcus has to leave early?', 'Which jobs make the most money?', 'Who owes us money?', 'Where is everyone?', 'Will we hit today’s goal?'];
var talk = [];
function answer(q) {
  var l = q.toLowerCase(), who = TECHS.filter(function (t) { return new RegExp('\\b' + t.toLowerCase() + '\\b').test(l); })[0];
  var j = seen().filter(function (k) { return k.cust.toLowerCase().split(/[ ,.]+/).some(function (w) { return w.length > 3 && !/^(street|apartments|unit|corner)$/.test(w) && l.indexOf(w) >= 0; }); })[0];
  if (/early|sick|leave|call(s|ed)? (in|out)|cover/.test(l)) { who = who || 'Marcus'; var c = coverFor(who); return c.plan.length ? '<p>' + who + ' can finish the current job. The other ' + plural(c.plan.length, 'job') + ' can go like this:</p><ul>' + coverRows(c) + '</ul>' + btn('Use this plan', 'cover', who, 'pri') : '<p>' + who + ' has no jobs left to cover.</p>'; }
  if (/owe|unpaid|overdue|late|bill/.test(l)) { var o = overdue(); return '<p><b>' + money(add(o, function (b) { return b[1]; })) + '</b> is overdue from ' + plural(o.length, 'customer') + '. ' + esc(o[0][0]) + ' is the oldest, at ' + o[0][2] + ' days.</p>' + (unbilled().length ? '<p>Another ' + money(add(unbilled(), worth)) + ' is finished but not billed.</p>' + btn('Review bills', 'bill') : '') + (hit(S.reminded[0]) ? '' : btn('Draft a reminder', 'remind', 0)); }
  if (/most money|profit|best job|make the most|worth/.test(l)) { var i = PERHOUR.indexOf(Math.max.apply(null, PERHOUR)), k = PERHOUR.indexOf(Math.min.apply(null, PERHOUR)), ty = trade().types; return '<p><b>' + ty[i][0] + '</b> brings in the most: ' + money(PERHOUR[i]) + ' for each hour of work, after parts.</p><p>' + ty[k][0] + ' brings in the least, at ' + money(PERHOUR[k]) + '.</p>' + btn('See all of them', 'go', 'money'); }
  if (/goal|hit|target|today.*(make|earn)/.test(l)) { var e = earned(), r = add(seen().filter(function (x) { return x.tech && status(x) !== 'done'; }), worth); return '<p>' + (e + r >= GOAL ? 'Yes, if everything booked gets done.' : 'Not with what’s booked.') + ' You’ve earned ' + money(e) + ' and have ' + money(r) + ' still booked, for <b>' + money(e + r) + '</b> against a goal of ' + money(GOAL) + '.</p>'; }
  if (/where|everyone|team/.test(l) && !who && !j) return '<ul>' + TECHS.map(function (t) { return '<li><b>' + t + ':</b> ' + esc(doing(t)) + '</li>'; }).join('') + '</ul>' + btn('Show the map', 'go', 'today');
  if (/part|stock|order/.test(l)) { var s = short(); return s.length && !hit(S.ordered || undefined) ? '<p>Tomorrow’s jobs will leave you short of ' + s.map(function (p) { return p.name.toLowerCase(); }).join(', ') + '.</p>' + btn('Draft the order', 'order') : '<p>You’re covered for tomorrow.</p>'; }
  if (/need|attention|urgent|first|do now/.test(l)) { var n = needs(); return n.length ? '<p>' + plural(n.length, 'thing') + ', most urgent first:</p>' + n.map(function (x) { return '<div><b>' + x[0] + '</b><br><span class="m">' + x[1] + '</span></div>' + x[2]; }).join('') : '<p>Nothing right now.</p>'; }
  if (who) return '<p><b>' + who + ':</b> ' + esc(doing(who)) + '.</p>' + btn('See the job', 'job', current(who).id);
  if (j) { var st = status(j); return '<p><b>' + esc(j.cust) + ':</b> ' + SAY[st].toLowerCase() + (j.tech ? ', ' + j.tech + ' at ' + clock(j.start) : '') + '.</p>' + btn('See the job', 'job', j.id); }
  return '<p>This sample can’t answer that one. Try a question from the list, or ask about a customer or someone on the team.</p>';
}
function chat() { pause(); var d = $('chat'); if (!d.open) d.showModal(); put(d, '<button type="button" class="x" data-do="closechat" aria-label="Close">×</button><h2 id="chat-t">Assistant</h2><p class="m">The answers come from the sample’s live data, using set rules. A real one could use AI, and would ask before acting.</p><div class="log" id="log" aria-live="polite">' + talk.map(function (t) { return '<div class="' + t[0] + '">' + t[1] + '</div>'; }).join('') + '</div><div class="sugg">' + ASK.map(function (q) { return btn(q, 'q', q); }).join('') + '</div><form class="row" id="askf" style="flex-wrap:nowrap"><input class="b" style="flex:1;min-width:0;font-weight:400" id="askq" data-k="askq" autocomplete="off" aria-label="Ask a question" placeholder="Ask about a job or person"><button class="b pri">Ask</button></form>'); $('log').scrollTop = 1e6; }
function ask(q) { talk.push(['q', esc(q)], ['a', answer(q)]); chat(); $('askq').focus(); }

// ---------- The tour ----------
var TOUR = [
  ['Every van, job and bill in one place', 'It’s 10:05 on a Thursday. The map, team and money are all worked out from the same live day.', function () { fresh(); go('today'); }],
  ['An urgent call comes in', 'The sample compares everyone’s location, drive time and later jobs, and suggests who to send. Press Find the best fit.', function () { S.T = CALL + 5; go('today'); }],
  ['The schedule checks itself', 'Drag a job on top of another one. You’ll be told who will be late, and one button fixes it.', function () { var u = S.jobs[14]; if (!u.tech) give(u, TECHS.map(function (t) { return fit(u, t); }).sort(function (a, b) { return a.cost - b.cost; })[0]); go('plan'); }],
  ['Everyone gets their own screen', 'On the first phone, check off the steps, sign and finish. The customer’s phone and your totals change right away.', function () { S.T = Math.max(S.T, 640); S.tech = 'Ana'; go('linked'); }],
  ['See what’s coming', 'Move the sliders to see what a price change or faster payments would do to your cash.', function () { S.days = 20; S.price = 4; go('money'); }],
  ['Ask, then decide', 'Open the assistant and ask what happens if Marcus leaves early. It makes the plan, and you approve it.', function () { go('plan'); }],
  ['Now make it yours', 'Press Make it yours and type in your business name. Yours would be built around how you already work.', function () { go('today'); }]
];
function tour(i) { tourAt = i; var t = $('tour'); if (i < 0 || i >= TOUR.length) { t.hidden = true; tourAt = -1; return; } pause(); TOUR[i][2](); t.hidden = false; put(t, '<h2>' + TOUR[i][0] + '</h2><p>' + TOUR[i][1] + '</p><div class="row"><span class="m">' + (i + 1) + ' of ' + TOUR.length + '</span><span class="row">' + btn('End', 'endtour') + (i ? btn('Back', 'step', i - 1) : '') + (i < TOUR.length - 1 ? btn('Next', 'step', i + 1, 'pri') : '') + '</span></div>'); }

// ---------- Running it ----------
function biz() { return S.name || trade().name; }
function brand() { document.documentElement.style.setProperty('--accent', S.color); put('bizname', esc(biz())); put('logo', esc(biz().replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?')); }
function go(v) { S.view = v; var m = $('view'); m._h = null; put(m, SHELL[v]()); put('nav', Object.keys(VIEWS).map(function (k) { return '<button type="button" data-do="go" data-a="' + k + '" data-k="n' + k + '"' + (k === v ? ' aria-current="page"' : '') + '>' + VIEWS[k] + '</button>'; }).join('')); if ($('price')) { $('price').value = S.price; $('days').value = S.days; } if ($('techpick')) $('techpick').value = S.tech; draw(); }
function draw() { $('time').value = S.T; put('now', clock(S.T)); $('time').setAttribute('aria-valuetext', clock(S.T)); FILL[S.view](); }
function pause() { clearInterval(playing); playing = null; put('play', 'Play the day'); }
function setTime(t) { var was = S.T; S.T = Math.max(DAY0, Math.min(DAY1, t)); draw(); if (was < CALL && S.T >= CALL && !S.jobs[14].tech && playing) { pause(); say('<b>Urgent call from Hillside Dental.</b> The clock is paused so you can decide who to send.'); } if (S.T >= DAY1) pause(); }
function play() { if (playing) return pause(); if (S.T >= DAY1) S.T = DAY0; put('play', 'Pause'); playing = setInterval(function () { if (!held) setTime(S.T + 2); }, 400); }
function give(j, p) { save(); apply(p); j.gaveAt = S.T; }
var job = function (a) { return S.jobs[+a]; };
var DO = {
  go: function (a) { closeAll(); go(a); window.scrollTo(0, 0); }, play: play, reset: function () { pause(); fresh(); talk = []; go('today'); say('Back to 10:05 AM.'); },
  tour: function () { tour(0); }, step: function (a) { closeAll(); tour(+a); window.scrollTo(0, 0); }, endtour: function () { tour(-1); }, yours: yoursDlg, ask: chat, closechat: function () { $('chat').close(); }, close: shut,
  job: function (a) { closeAll(); jobDlg(job(a)); }, fit: function (a) { closeAll(); fitDlg(job(a)); },
  give: function (a) { a = a.split(','); var j = job(a[0]), p = fit(j, a[1]); give(j, p); shut(); draw(); say('<b>' + a[1] + ' is going to ' + esc(j.cust) + '.</b> Arrival: ' + clock(p.start) + '. ' + (p.moves.length ? plural(p.moves.length, 'later job') + ' moved.' : 'No other jobs moved.')); },
  retime: function (t) { save(); var free = S.T, at = null; legs(t).forEach(function (o) { if (status(o.j) === 'booked') { var s = up5(free + trip(at || o.from, o.j)); if (s > o.j.start) o.j.start = s; } free = Math.max(free, ends(o.j)); at = o.j; }); draw(); say(t + '’s times now leave room for every drive.'); },
  move: function (a) { var j = job(a); save(); j.tech = $('mwho').value; j.start = +$('mat').value; shut(); draw(); say(esc(j.cust) + ' is now with ' + j.tech + ' at ' + clock(j.start) + '.'); },
  undo: function () { if (!undo.length) return say('There’s nothing to undo.'); S.jobs = undo.pop(); draw(); say('Undone.'); },
  early: earlyDlg, cover: function (t) { var c = coverFor(t); save(); S.jobs = c.jobs; S.log.push([S.T, t + '’s later jobs were shared out']); closeAll(); go('plan'); say('<b>' + plural(c.plan.length, 'job') + ' covered.</b> Undo is at the top of the schedule.'); },
  bill: function () { closeAll(); billDlg(); }, okbill: function () { unbilled().forEach(function (j) { j.billedAt = S.T; }); shut(); draw(); say('Bills approved. In this sample, nothing was sent.'); },
  remind: function (a) { closeAll(); remindDlg(+a); }, okremind: function (a) { S.reminded[a] = S.T; S.log.push([S.T, 'Reminder approved for ' + BILLS[a][0]]); shut(); draw(); say('Reminder approved. In this sample, nothing was sent.'); },
  order: function () { closeAll(); orderDlg(); }, okorder: function () { S.ordered = S.T; S.log.push([S.T, 'Parts order approved']); shut(); draw(); say('Order approved. In this sample, nothing was ordered.'); },
  color: function (a) { S.color = a; brand(); document.querySelectorAll('.sw button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.a === a); }); },
  q: ask, sign: function (a) { job(a).signed = true; draw(); },
  arrive: function (a) { S.T = Math.max(S.T, job(a).start); draw(); }, finish: function (a) { var j = job(a); j.doneAt = S.T; S.T = Math.min(DAY1, S.T + 1); draw(); say('<b>' + money(worth(j)) + ' is ready to bill.</b> The owner’s total changed, and the customer can now pay.'); },
  extra: function (a) { job(a).extraAt = S.T; draw(); say('The extra work was added for the ' + trade().worker + ' and the bill.'); }, noextra: function (a) { job(a).noExtra = true; draw(); },
  pay: function (a) { var j = job(a); j.paidAt = S.T; if (!hit(j.billedAt)) j.billedAt = S.T; draw(); }, rate: function (a) { a = a.split(','); var j = job(a[0]); j.stars = +a[1]; draw(); clearTimeout(DO.t); DO.t = setTimeout(function () { j.ratedAt = S.T; draw(); }, 1800); },
  csv: function () { var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }, rows = [['Customer', 'Work', 'Who', 'Start', 'Status', 'Price']].concat(seen().map(function (j) { return [j.cust, work(j), j.tech || 'No one yet', j.tech ? clock(j.start) : '', SAY[status(j)], worth(j)]; })); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' })); a.download = 'sample-jobs.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }
};
function closeAll() { if ($('dlg').open) shut(); if ($('chat').open) $('chat').close(); }

var drag = null, skip = false;
document.addEventListener('click', function (e) { var b = e.target.closest('[data-do]'); if (skip) { skip = false; return; } if (b && !b.disabled) DO[b.dataset.do](b.dataset.a); else if (e.target.tagName === 'DIALOG') e.target.close(); });
document.addEventListener('pointerdown', function (e) { skip = false; held = true; var b = e.target.closest('[data-drag]'); if (b && e.button === 0) { var r = b.getBoundingClientRect(); drag = { b: b, j: job(b.dataset.drag), x: e.clientX, y: e.clientY, off: e.clientX - r.left, on: false }; b.setPointerCapture(e.pointerId); } });
document.addEventListener('pointermove', function (e) {
  tip(e.target, e.clientX, e.clientY); if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on && Math.hypot(dx, dy) < 6) return; drag.on = true; drag.b.classList.add('drag'); drag.b.parentElement.style.zIndex = 4; drag.b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  document.querySelectorAll('[data-lane]').forEach(function (l) { var r = l.getBoundingClientRect(), o = e.clientY >= r.top && e.clientY < r.bottom; l.classList.toggle('over', o); if (o) { var k = l.querySelector('.track').getBoundingClientRect(); drag.to = l.dataset.lane; drag.at = Math.round((DAY0 + (e.clientX - drag.off - k.left) / k.width * 660) / 15) * 15; } });
  if (drag.at !== undefined) tipAt(drag.to + ', ' + clock(Math.max(S.T, Math.min(1020, drag.at))), e.clientX, e.clientY);
});
function drop(e) { held = false; if (!drag) return; var d = drag; drag = null; $('tip').hidden = true; if (!d.on) return; skip = e.type === 'pointerup'; setTimeout(function () { skip = false; }, 0); $('lanes')._h = null; if (e.type === 'pointerup' && d.to) { save(); d.j.tech = d.to; d.j.start = Math.max(Math.ceil(S.T / 15) * 15, Math.min(1020, d.at)); } draw(); if (clashes().length) say('<b>That doesn’t leave enough time.</b> See the schedule check below the board.'); }
document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
function tipAt(t, x, y) { var p = $('tip'); p.textContent = t; p.hidden = false; p.style.left = Math.min(x + 14, innerWidth - p.offsetWidth - 8) + 'px'; p.style.top = (y + 20 + p.offsetHeight > innerHeight ? y - p.offsetHeight - 12 : y + 20) + 'px'; }
function tip(el, x, y) { var t = el.closest && el.closest('[data-tip]'); if (t && !drag) tipAt(t.dataset.tip, x, y); else if (!drag) $('tip').hidden = true; }
document.addEventListener('input', function (e) {
  var t = e.target; if (t.id === 'time') { pause(); setTime(+t.value); } else if (t.id === 'price' || t.id === 'days') { S[t.id] = +t.value; drawCash(); }
  else if (t.id === 'yname') { S.name = t.value.trim(); brand(); } else if (t.dataset.chk) { job(t.dataset.job).checks[+t.dataset.chk] = t.checked; draw(); }
});
document.addEventListener('change', function (e) { var t = e.target; if (t.id === 'techpick') { S.tech = t.value; draw(); } else if (t.id === 'ytrade') { S.trade = t.value; brand(); go(S.view); } });
document.addEventListener('submit', function (e) { e.preventDefault(); var q = $('askq').value.trim(); if (q) ask(q); });
$('dlg').addEventListener('close', function () { $('dlg')._h = null; draw(); });
$('chat').addEventListener('close', function () { $('chat')._h = null; });
var rs; window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(draw, 150); });
fresh(); brand(); go('today');
})();
