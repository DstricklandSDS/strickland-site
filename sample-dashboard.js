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
    checks: ['Mark the work area', 'Finish the work', 'Clear debris and water in'], extra: 'spring cleanup' },
  hvac: { label: 'Heating and cooling', worker: 'technician', name: 'Northside Heating & Air (sample)', urgent: 'No heat, house getting cold',
    types: [['Replace thermostat', [0, 1]], ['Repair furnace igniter', [2]], ['Replace blower motor', [3, 1]], ['Seasonal tune-up', []], ['Clear condensate line', [4]], ['Install new furnace', [5, 1]], ['Recharge air conditioner', [6]], ['Seal leaky ductwork', [7]]],
    parts: ['Smart thermostat', 'Furnace filter', 'Igniter', 'Blower motor', 'Drain line kit', 'Furnace, 80,000 BTU', 'Refrigerant, 5 lb', 'Duct sealant'],
    checks: ['Turn off the system', 'Finish the work and run a cycle', 'Check airflow and clean up'], extra: 'yearly tune-up plan', mark: 'snow' },
  cleaning: { label: 'Cleaning', worker: 'cleaner', name: 'Northside Cleaning Co. (sample)', urgent: 'Flooded office carpet before a meeting',
    types: [['Deep-clean kitchen', [0, 1]], ['Shampoo carpets', [2]], ['Clean windows, inside and out', [3, 1]], ['Walk-through estimate', []], ['Strip and wax floors', [4]], ['Move-out clean, full house', [5, 1]], ['Clean office suite', [6]], ['Wash outside walls', [7]]],
    parts: ['Degreaser, gallon', 'Microfiber cloths, pack', 'Carpet shampoo', 'Glass cleaner', 'Floor wax, gallon', 'Move-out supply kit', 'Trash liners, case', 'Pressure-wash soap'],
    checks: ['Walk through with the customer', 'Finish each room', 'Final check and photos'], extra: 'monthly upkeep visit', mark: 'spark' },
  painting: { label: 'Painting', worker: 'painter', name: 'Northside Painting (sample)', urgent: 'Water stain on the ceiling before a showing',
    types: [['Paint one bedroom', [0, 1]], ['Patch and paint drywall', [2]], ['Paint front door and trim', [3, 1]], ['Color consult', []], ['Stain the deck', [4]], ['Paint whole house outside', [5, 1]], ['Paint kitchen cabinets', [6]], ['Touch up a hallway', [7]]],
    parts: ['Wall paint, gallon', 'Painter’s tape', 'Drywall patch kit', 'Trim paint, quart', 'Deck stain, gallon', 'Outside paint, 5 gallons', 'Cabinet paint kit', 'Roller covers, pack'],
    checks: ['Cover floors and furniture', 'Finish the coats', 'Remove tape and clean up'], extra: 'touch-up visit in a year', mark: 'brush' }
};
TRADES.plumbing.mark = 'drop'; TRADES.electrical.mark = 'bolt'; TRADES.landscaping.mark = 'leaf';
// Simple drawn logos, white on the business color. 'own' is a picture the visitor picks; it stays in the page.
var MARKS = {
  drop: ['Water drop', '<path d="M20 6C14 14 10 19.5 10 24.5a10 10 0 0 0 20 0C30 19.5 26 14 20 6Z" fill="#fff"/><path d="M15 25a5 5 0 0 0 5 5" stroke="var(--lg)" stroke-width="2.4" fill="none" stroke-linecap="round"/>'],
  bolt: ['Lightning bolt', '<path d="M22.5 5 11 22.5h7.5L16.5 35 29 16.5h-7.6Z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>'],
  leaf: ['Leaf', '<path d="M31 8C17 8 9 15 9 25c0 2.5.6 4.6 1.6 6.3C14 22 20 17 25 15c-5 3.5-9.6 9-12.2 17.4C14.6 33.4 16.6 34 19 34c9 0 13-9 12-26Z" fill="#fff"/>'],
  house: ['House', '<path d="M8 19.5 20 9l12 10.5" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 18v13.5h6.5V25h3v6.5H28V18" fill="#fff"/>'],
  wrench: ['Wrench', '<path d="M27.8 8.2a7 7 0 0 0-8.9 8.9L9 27a2.9 2.9 0 0 0 4 4l9.9-9.9a7 7 0 0 0 8.9-8.9l-4 4-3.2-.8-.8-3.2Z" fill="#fff"/>'],
  sun: ['Sun', '<circle cx="20" cy="20" r="6.5" fill="#fff"/><path d="M20 6v4M20 30v4M6 20h4M30 20h4M10.1 10.1l2.8 2.8M27.1 27.1l2.8 2.8M10.1 29.9l2.8-2.8M27.1 12.9l2.8-2.8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
  snow: ['Snowflake', '<path d="M20 6v28M8 13l24 14M8 27l24-14M16 8l4 4 4-4M16 32l4-4 4 4" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
  spark: ['Sparkle', '<path d="M18 6c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11Z" fill="#fff"/><path d="M29 24c.5 3 2 4.5 5 5-3 .5-4.5 2-5 5-.5-3-2-4.5-5-5 3-.5 4.5-2 5-5Z" fill="#fff"/>'],
  brush: ['Paint roller', '<rect x="8" y="7" width="21" height="9" rx="2.5" fill="#fff"/><path d="M29 11.5h3v8H20v5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linejoin="round"/><rect x="17.5" y="24" width="5" height="10" rx="1.5" fill="#fff"/>'],
  initials: ['Initials', '']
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

var TYPEPRICE = [340, 560, 430, 150, 650, 1850, 275, 390], TYPEMIN = [60, 75, 60, 45, 90, 150, 60, 75];
var AREAS = [['Lakeside', 10, 14], ['North End', 50, 14], ['Eastside', 90, 34]];
var FEATURES = { map: 'Live map of the team', schedule: 'Schedule that checks drive time', booking: 'Online booking', worker: 'Phone screen for workers', customer: 'Phone updates for customers', billing: 'Bills and reminders', cash: 'Cash forecast', parts: 'Parts and reordering', quotes: 'Quotes customers accept on their phone', report: 'End-of-day report', assistant: 'Assistant that answers questions' };
var MINE = {}, NOTE = '', COSTS = { bills: '', price: '', mix: '', hours: '', rate: '' }, SHARE = false;
var S, undo = [], playing = null, held = false, tourAt = -1, chartDraw = null;
function fresh() {
  var keep = S || { trade: 'plumbing', name: '', color: COLORS[0][0], mark: '', q: null, qs: null, pb: null };
  S = { T: 605, view: 'today', trade: keep.trade, name: keep.name, color: keep.color, mark: keep.mark, q: keep.q || sampleQuote(), qs: keep.qs || pastQuotes(), pb: keep.pb || { labor: LABOR, markup: 45 }, tech: 'Ana', price: 0, days: 30, reminded: {}, ordered: 0, log: [], bk: { type: 0, area: 0, slot: null, name: '', id: null },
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
function seen() { return S.jobs.filter(function (j) { return (j.type !== 'u' || S.T >= CALL) && (j.bookedAt === undefined || hit(j.bookedAt)); }); }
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
// Times a customer can book without moving anyone else, with the person who drives least.
function openings(x, y, mins) {
  var out = [], here = { x: x, y: y };
  for (var t = Math.ceil((S.T + 30) / 30) * 30; t + mins <= 1035; t += 30) {
    var best = null;
    TECHS.forEach(function (who) {
      var L = lane(who).filter(function (j) { return status(j) !== 'done'; }), prev = null, next = null;
      L.forEach(function (j) { if (j.start <= t) prev = j; else if (!next) next = j; });
      var from = prev || place(who), free = prev ? ends(prev) : S.T, drive = trip(from, here);
      if (free + drive > t || (next && t + mins + trip(here, next) > next.start)) return;
      if (!best || drive < best.drive) best = { t: t, who: who, drive: drive };
    });
    if (best) out.push(best);
  }
  return out;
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
    if (j.bookedAt !== undefined) f.push([j.bookedAt, j.cust + ' booked online for ' + clock(j.start)]);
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
function say(t) { put('toast', '<div>' + t + '</div>'); clearTimeout(say.t); say.t = setTimeout(function () { put('toast', ''); }, t.indexOf('<button') < 0 ? 5000 : 10000); }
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
  r = r.concat(quoteNeeds());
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
var VIEWS = { start: 'Start', today: 'Today', plan: 'Schedule', book: 'Booking', quote: 'Quotes', money: 'Money', parts: 'Parts', linked: 'Phones', eod: 'End of day' };
var pick = function (f) { return '<span data-pick="' + f + '"></span>'; };
var BOARD = '<section class="card sched" tabindex="0" aria-label="Today’s schedule"><div class="board" id="board"><div class="hours">' + [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5].map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div><div id="lanes"></div><div class="nowline" id="nowline"></div></div></section><section class="card"><h2>Schedule check</h2><ul class="list" id="check"></ul></section>';
function mapCard() { return '<section class="card mapcard" id="map" aria-label="Live map"><svg viewBox="0 0 1000 600" role="img" aria-label="Map of today’s jobs and vans. The same details are in the team list and schedule.">' + land() + '<g id="routes"></g><g id="pins"></g><g id="vans">' + TECHS.map(function (t) { return '<g class="van" data-van="' + t + '" data-do="job" data-cur="' + t + '">' + vanArt(t) + '</g>'; }).join('') + '</g></svg><p class="mapkey"><span><i></i>Booked</span><span><i class="k2"></i>Under way</span><span><i class="k3"></i>Finished</span><span><i class="k4"></i>Urgent</span></p></section>'; }
function drawMap() { put('pins', pins(seen())); put('routes', TECHS.map(route).join('')); document.querySelectorAll('[data-van]').forEach(function (g) { var t = g.dataset.van, c = current(t); g.style.cssText = van(t); g.dataset.a = c.id; g.dataset.tip = t + '\n' + doing(t); }); }
var head = function (t, s, x) { return '<div class="head"><div><h1>' + t + '</h1><p class="m" id="sub">' + s + '</p></div>' + (x || '') + '</div>'; };
var field = function (k, label, pre) { return '<label class="f">' + label + '<span class="num">' + (pre || '') + '<input type="number" inputmode="decimal" min="0" data-cost="' + k + '" placeholder="0" value="' + esc(COSTS[k]) + '"></span></label>'; };
var SHELL = {
  start: function () { return '<div class="open"><div><h1>What gets in the way of a good day?</h1><p class="m">Pick the one that sounds like you. Each story takes about a minute.</p><div class="probs">' + [['mess', 'My schedule falls apart', 'One emergency, and the whole day has to move.'], ['bills', 'I forget to bill people', 'The work gets done, and the money comes in late or never.'], ['ahead', 'I can’t see what’s coming', 'I find out cash is tight when it’s already tight.'], ['slow', 'My quotes take too long', 'By the time I send a price, they’ve called someone else.']].map(function (p) { return '<button type="button" data-do="story" data-a="' + p[0] + '"><b>' + p[1] + '</b><span>' + p[2] + '</span></button>'; }).join('') + '</div><div class="row">' + btn('Show me everything', 'story', 'all') + btn('Let me explore', 'go', 'today') + '</div></div>' + mapCard() + '</div>' +
    '<section class="card" id="costs"><h2>What is it costing you?</h2><p class="m">Type in your own numbers. Rough guesses are fine, and you can leave any of them blank.</p><div class="calc"><div class="fields">' + field('bills', 'Finished jobs you don’t bill, each month') + field('mix', 'Jobs lost to mix-ups, each month') + field('price', 'What a typical job brings in', '$') + field('hours', 'Hours a week on scheduling and paperwork') + field('rate', 'What an hour of your time is worth', '$') + '</div><div id="sum" aria-live="polite"></div></div></section>'; },
  book: function () { return head('Online booking', 'Book a visit on the customer’s phone and watch it land on your schedule.', '<div class="row">' + pick('booking') + btn('Undo', 'undo') + '</div>') + '<div class="booking"><section><div class="who"><h2>What the customer sees</h2></div><div class="phone" id="bphone"></div></section><div class="col"><div class="who" style="margin:0"><h2>What you see</h2></div>' + BOARD + '</div></div>'; },
  today: function () { return head('Thursday at a glance', 'Press Play the day, or drag the clock, and watch everything move.', pick('map')) + '<dl class="tiles" id="tiles"></dl><div class="two">' + mapCard() + '<section class="card"><h2>Needs a decision</h2><ul class="list" id="needs"></ul></section></div><div class="two even"><section class="card"><h2>The team right now</h2><ul class="list team" id="team"></ul></section><section class="card"><h2>What’s happened</h2><ul class="feed" id="feed" tabindex="0" aria-label="What’s happened"></ul></section></div>'; },
  plan: function () { return head('Schedule', 'Drag a job to another time or person. Drive time is checked for you.', '<div class="row">' + pick('schedule') + btn('Undo', 'undo') + btn('Someone has to leave early', 'early') + '</div>') + BOARD; },
  money: function () { return head('Money', 'Where the business stands, and what happens if you change something.', '<div class="row">' + pick('billing') + btn('Download today’s jobs', 'csv') + '</div>') + '<dl class="tiles" id="tiles"></dl><section class="card fore"><div class="head" style="margin-bottom:.75rem"><h2>Cash for the next 10 weeks</h2>' + pick('cash') + '</div><div class="row" style="gap:1rem 2rem"><label class="sl"><span>Raise prices by <b id="pv"></b></span><input type="range" id="price" min="0" max="15" step="1"></label><label class="sl"><span>Customers pay within <b id="dv"></b></span><input type="range" id="days" min="10" max="45" step="1"></label></div><div id="cash"></div></section><div class="two even"><section class="card"><h2>Sales by week</h2><div id="weeks"></div></section><section class="card"><h2>What each hour of work brings in</h2><ul class="hb" id="hourly"></ul></section></div><section class="card"><h2>Unpaid bills</h2><div class="scroll" tabindex="0" role="region" aria-label="Unpaid bills"><table id="bills"></table></div></section>'; },
  parts: function () { return head('Parts', 'Stock goes down as jobs finish, and tomorrow’s jobs are already counted.', '<div class="row">' + pick('parts') + btn('Draft the order', 'order', undefined, 'pri') + '</div>') + '<section class="card"><div class="scroll" tabindex="0" role="region" aria-label="Parts"><table id="partst"></table></div></section>'; },
  quote: function () { return head('Quotes', 'Add lines and the totals keep up. Send it, and the customer can add options and accept.', '<div class="row">' + pick('quotes') + btn('Start a blank quote', 'qnew') + '</div>') + '<div class="qwrap"><div class="col"><section class="card"><h2>Quote ' + qno() + '</h2><div id="qed"></div><div class="margin" id="qmargin" aria-live="polite"></div></section><section class="card"><h2>Price book</h2><div id="qpb"></div></section><section class="card"><h2>Recent quotes</h2><div class="scroll" tabindex="0" role="region" aria-label="Recent quotes"><table id="qlist"></table></div></section></div><section class="qside"><div class="seg" role="group" aria-label="Show the quote as">' + btn('Paper', 'qshow', 'paper') + btn('Customer’s phone', 'qshow', 'phone') + '</div><div id="qdoc"></div><div class="row">' + btn('Send to customer', 'qsend', undefined, 'pri').replace('<button', '<button id="qsend"') + btn('Print or save as PDF', 'print', 'quote') + btn('Copy the text', 'qcopy') + '<a class="b" id="qmail" href="mailto:">Email it</a></div><p class="m small">Email opens your own email app with the quote filled in. In this sample, Send to customer sends nothing.</p></section></div>'; },
  eod: function () { return head('End of day', 'Worked out from the live day. It keeps up as the clock moves.', '<div class="row">' + pick('report') + '<span id="eodskip"></span>' + btn('Print or save as PDF', 'print', 'eod') + '<a class="b" id="eodmail" href="mailto:">Email it to me</a></div>') + '<article class="card doc report" id="eod" aria-label="End-of-day report"></article>'; },
  linked: function () { return head('One business, three screens', 'Use the two phones and watch the owner’s screen change.', '<label class="row"><b>Follow</b> <select class="s" id="techpick">' + TECHS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>') + '<div class="linked"><section><div class="who"><h2>What the ' + trade().worker + ' sees</h2>' + pick('worker') + '</div><div class="phone" id="tphone"></div></section><section><div class="who"><h2>What the customer sees</h2>' + pick('customer') + '</div><div class="phone" id="cphone"></div></section><section class="two" style="grid-template-columns:1fr"><div class="who" style="margin:0"><h2>What you see</h2></div><dl class="tiles" id="tiles"></dl><div class="card"><h2>What’s happened</h2><ul class="feed" id="feed" tabindex="0" aria-label="What’s happened"></ul></div></section></div>'; }
};
function costSum() {
  var n = function (k) { return Math.max(0, parseFloat(COSTS[k]) || 0); };
  var o = [['Work you didn’t bill', n('bills') * n('price') * 12], ['Jobs lost to mix-ups', n('mix') * n('price') * 12], ['Your time', n('hours') * n('rate') * 50]];
  return { rows: o, total: add(o, function (x) { return x[1]; }), half: (n('bills') || n('mix')) && !n('price') ? 'what a typical job brings in' : n('hours') && !n('rate') ? 'what an hour of your time is worth' : '' };
}
function drawCosts() {
  var c = costSum();
  put('sum', c.total ? '<p class="m">About</p><p class="big">' + money(c.total) + '</p><p class="m">a year, from your numbers</p><dl class="kv">' + c.rows.filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + money(x[1]) + '</dd>'; }).join('') + '</dl><p class="m">' + (c.half ? 'Add ' + c.half + ' to see the rest. ' : '') + 'A rough guide, not a promise of savings. Time is counted over 50 weeks.</p>' + btn('Plan my version', 'mine', undefined, 'pri') : '<p class="m">' + (c.half ? 'Now add ' + c.half + '.' : 'Your yearly total will show here.') + '</p>');
}
function bookPhone() {
  var b = S.bk, T = trade(), a = AREAS[b.area], j = b.id !== null && S.jobs[b.id];
  if (j && j.bookedAt !== undefined) return '<header>' + logo('sm') + '<div><b>You’re booked</b>' + esc(biz()) + '</div></header><div class="in"><div><h3>' + work(j) + '</h3><p>Today at ' + clock(j.start) + '<br>' + j.tech + ' will be there.</p></div><p class="m">You’ll get a live map when ' + j.tech + ' is on the way.</p>' + btn('Book another', 'again', undefined, 'pri') + '</div>';
  var o = openings(a[1], a[2], TYPEMIN[b.type]); if (!o.some(function (x) { return x.t === b.slot; })) b.slot = null;
  return '<header>' + logo('sm') + '<div><b>Book a visit</b>' + esc(biz()) + '</div></header><div class="in"><label class="f">What do you need?<select data-bk="type" data-k="bktype">' + T.types.map(function (t, i) { return '<option value="' + i + '"' + (i === b.type ? ' selected' : '') + '>' + t[0] + '</option>'; }).join('') + '</select></label><label class="f">Where are you?<select data-bk="area" data-k="bkarea">' + AREAS.map(function (x, i) { return '<option value="' + i + '"' + (i === b.area ? ' selected' : '') + '>' + x[0] + '</option>'; }).join('') + '</select></label><div class="f" role="group" aria-label="Open times today">Open times today<div class="slots">' + (o.map(function (x) { return '<button type="button" data-do="slot" data-a="' + x.t + '" data-k="sl' + x.t + '" aria-pressed="' + (x.t === b.slot) + '">' + clock(x.t) + '</button>'; }).join('') || '<p class="m" style="font-weight:400">Nothing left today for this job. Try a shorter one, or press Start over.</p>') + '</div></div><label class="f">Your name<input id="bkname" data-k="bkname" maxlength="32" autocomplete="off" placeholder="Made-up is fine"></label><p class="m">From ' + money(TYPEPRICE[b.type]) + (tripFee(b.area) ? ', plus a ' + money(tripFee(b.area)) + ' trip fee' : ', no trip fee') + ', about ' + TYPEMIN[b.type] + ' minutes</p>' + btn(b.slot ? 'Book ' + clock(b.slot) : 'Pick a time', 'bookit', undefined, 'pri').replace('<button', b.slot ? '<button' : '<button disabled') + '</div>';
}
var FILL = {
  start: function () { drawMap(); drawCosts(); },
  book: function () { FILL.plan(); put('bphone', bookPhone()); var n = $('bkname'); if (n && n.value !== S.bk.name) n.value = S.bk.name; },
  today: function () {
    put('tiles', tiles()); put('needs', needsHtml()); put('feed', feedHtml()); drawMap();
    put('team', TECHS.map(function (t) { var c = current(t); return '<li><span class="av" aria-hidden="true">' + t.slice(0, 2) + '</span><div><b>' + t + '</b><span>' + esc(doing(t)) + '</span></div>' + btn('See job', 'job', c.id) + '</li>'; }).join(''));
  },
  plan: function () {
    var pc = function (m) { return m / 660 * 100; }, bad = clashes().map(function (o) { return o.j.id; });
    var block = function (j) { var s = status(j), b = s === 'booked'; return '<button type="button" class="job ' + s + (bad.indexOf(j.id) >= 0 ? ' clash' : '') + (j.bookedAt !== undefined ? ' online' : '') + '" style="left:' + pc((s === 'new' ? S.T : j.start) - 420) + '%;width:' + pc((s === 'done' ? Math.max(20, ends(j) - j.start) : j.dur) - 3) + '%" data-do="job" data-a="' + j.id + '" data-k="b' + j.id + '"' + (b ? ' data-drag="' + j.id + '"' : '') + ' data-tip="' + esc(j.cust + '\n' + work(j) + '\n' + (s === 'new' ? 'Needs someone' : clock(j.start) + ' to ' + clock(ends(j)) + ', ' + SAY[s].toLowerCase())) + '"><b>' + esc(j.cust) + '</b><span>' + work(j) + '</span><span>' + (s === 'new' ? 'Urgent' : clock(j.start)) + '</span></button>'; };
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
  quote: function () { put('qed', quoteEd()); drawQuoteOut(); put('qpb', priceBook());
    put('qlist', '<thead><tr><th scope="col">Quote</th><th scope="col">Customer</th><th scope="col" class="n">Total</th><th scope="col">Status</th><th scope="col"><span class="vh">Open</span></th></tr></thead><tbody>' + allQ().slice().sort(function (a, b) { return b.no - a.no; }).map(function (q) { var st = qstat(q); return '<tr' + (q === S.q ? ' class="cur"' : '') + '><th scope="row">Q-' + q.no + '</th><td>' + esc(q.cust || 'No name yet') + '</td><td class="n">' + money(qsum(q).total) + '</td><td><span class="chip st-' + st.toLowerCase() + '">' + st + '</span></td><td class="n">' + (q === S.q ? '<span class="m">Open now</span>' : btn('Open', 'qopen', q.no)) + '</td></tr>'; }).join('') + '</tbody>'); },
  eod: function () { put('eod', reportHtml()); put('eodskip', S.T < DAY1 ? btn('Skip to closing time', 'closeday', undefined, 'pri') : ''); var m = $('eodmail'); if (m) m.href = 'mailto:?subject=' + encodeURIComponent('End of day: ' + biz()) + '&body=' + encodeURIComponent(reportText()); },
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
  return '<header>' + logo('sm') + '<div><b>' + (s === 'working' ? 'You’re on a job' : s === 'driving' ? 'Drive to your next job' : s === 'booked' ? 'Coming up next' : 'All done for today') + '</b>' + S.tech + '</div></header><div class="in"><div><h3>' + esc(j.cust) + '</h3><p>' + work(j) + '</p><p class="m">' + esc(j.addr) + '<br>' + (s === 'working' ? 'Started ' + clock(j.start) : s === 'done' ? 'Finished ' + clock(ends(j)) : 'Arrive by ' + clock(j.start)) + '</p></div>' +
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
  return '<header>' + logo('sm') + '<div><b>' + (s === 'driving' ? S.tech + ' is ' + plural(Math.max(1, Math.ceil(j.start - S.T)), 'minute') + ' away' : s === 'working' ? S.tech + ' is working on it' : s === 'done' ? 'All finished' : S.tech + ' is due at ' + clock(j.start)) + '</b>' + esc(biz()) + '</div></header><div class="in"><ol class="steps4">' + ['Booked', 'On the way', 'Working', 'Finished'].map(function (l, i) { return '<li' + (i <= n ? ' class="on"' : '') + '>' + l + '</li>'; }).join('') + '</ol><div><h3>' + work(j) + '</h3><p class="m">For ' + esc(j.cust) + '<br>' + esc(j.addr) + '</p></div>' + body + '</div>';
}
function sig() {
  var c = document.querySelector('canvas.sig'); if (!c || c._on) return; c._on = true;
  var g = c.getContext('2d'), on = false, len = 0, last; g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = '#101828';
  var at = function (e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 540, (e.clientY - r.top) / r.height * 176]; };
  c.onpointerdown = function (e) { on = true; last = at(e); c.setPointerCapture(e.pointerId); };
  c.onpointermove = function (e) { if (!on) return; var p = at(e); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); len += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; };
  c.onpointerup = function () { on = false; if (len > 150) { S.jobs[+c.dataset.job].signed = true; draw(); } };
}

// ---------- Quotes ----------
// A quote is a list of lines. Names come from the kind of work, so they follow a change of trade.
var LABOR = 95, WAGE = 45;
function sampleQuote() { return { no: 1042, cust: 'Lakeview Apartments, Unit 12', addr: '200 Lake Dr', area: 0, note: 'Includes cleanup and hauling away anything we replace. Most of the work is done in one visit.', disc: 0, tax: 6, show: 'paper', picks: {}, n: 4,
  when: 0, tiers: false, tier: 1, lines: [{ id: 0, t: 'w', i: 5, qty: 1, price: 1850 }, { id: 1, t: 'p', i: 1, qty: 2, price: 18, auto: true }, { id: 2, t: 'l', qty: 1.5, price: LABOR, auto: true }, { id: 3, t: 'x', qty: 1, price: EXTRA, opt: true }] }; }
// The sample business's pricing rules. Parts and labor marked auto follow the price book.
var WHEN = [['Regular hours', 0], ['Same day', .15], ['Evening or weekend', .35]];
var TIERS = [['Standard', 1, 'The work as described, with a 1-year warranty'], ['Better', 1.18, 'Better parts and a 3-year warranty'], ['Best', 1.35, 'Top parts, priority service and a 5-year warranty']];
function tripFee(area) { var a = AREAS[+area || 0]; return Math.max(0, Math.round((trip(SHOP, { x: a[1], y: a[2] }) * 2 - 15) * 1.5 / 5) * 5); }
function unit(l) { return !l.auto ? +l.price || 0 : l.t === 'p' ? Math.round(COST[l.i] * (1 + S.pb.markup / 100)) : l.t === 'l' ? +S.pb.labor || 0 : +l.price || 0; }
function busy() { var m = add(seen().filter(function (j) { return j.tech; }), function (j) { return j.dur; }); return Math.min(99, Math.round(m / (TECHS.length * (DAY1 - DAY0 - 60)) * 100)); }
var cap = function (s) { return s[0].toUpperCase() + s.slice(1); };
function lineName(l) { return l.name || (l.t === 'w' ? trade().types[l.i][0] : l.t === 'p' ? trade().parts[l.i] : l.t === 'l' ? 'Labor, per hour' : l.t === 'x' ? cap(trade().extra) : ''); }
function lineCost(l) { var c = l.t === 'w' ? add(trade().types[l.i][1], function (i) { return COST[i]; }) + TYPEMIN[l.i] / 60 * WAGE : l.t === 'p' ? COST[l.i] : l.t === 'l' ? WAGE : l.t === 'x' ? 35 : 0; return c * (+l.qty || 0); }
var amt = function (l) { return (+l.qty || 0) * unit(l); };
var chosen = function (l) { return !l.opt || S.q.picks[l.id]; };
var qno = function () { return 'Q-' + S.q.no; };
// Two earlier quotes, so the list has something in it. Both were sent before today started.
function pastQuotes() { return [
  { no: 1041, cust: 'R. Patel', addr: '62 Fifth St', area: 2, note: '', disc: 0, tax: 6, show: 'paper', picks: {}, n: 3, sentAt: 0, lines: [{ id: 0, t: 'w', i: 6, qty: 1, price: 275 }, { id: 1, t: 'l', qty: 1, price: LABOR }, { id: 2, t: 'x', qty: 1, price: EXTRA, opt: true }] },
  { no: 1040, cust: 'Oak Street Cafe', addr: '12 Oak St', area: 0, note: '', disc: 5, tax: 6, show: 'paper', picks: {}, n: 2, sentAt: 0, acceptedAt: 0, booked: true, lines: [{ id: 0, t: 'w', i: 0, qty: 1, price: 340 }, { id: 1, t: 'p', i: 1, qty: 1, price: 18 }] }
]; }
var allQ = function () { return [S.q].concat(S.qs); };
var when = function (t) { return t < DAY0 ? 'yesterday' : 'at ' + clock(t); };
function qstat(q) { return hit(q.acceptedAt) ? (q.booked ? 'Booked' : 'Accepted') : hit(q.sentAt) ? 'Waiting' : 'Draft'; }
function qsum(q, tier) {
  q = q || S.q; var L = q.lines.filter(function (l) { return !l.opt || q.picks[l.id]; }), base = add(L, amt), of = function (ts) { return L.filter(function (l) { return ts.indexOf(l.t) >= 0; }); };
  var k = q.tiers ? TIERS[tier === undefined ? +q.tier || 0 : tier][1] : 1, up = add(of('wp'), amt) * (k - 1), rush = add(of('wl'), amt) * WHEN[+q.when || 0][1], fee = L.length ? tripFee(q.area) : 0;
  var sub = base + up + rush + fee, off = sub * Math.max(0, Math.min(100, +q.disc || 0)) / 100, tax = (sub - off) * Math.max(0, +q.tax || 0) / 100, cost = add(L, lineCost) + add(of('wp'), lineCost) * (k - 1) * .55 + (fee ? trip(SHOP, { x: AREAS[+q.area || 0][1], y: AREAS[+q.area || 0][2] }) * 2 / 60 * WAGE : 0);
  return { base: base, up: up, rush: rush, fee: fee, sub: sub, off: off, tax: tax, total: sub - off + tax, left: sub - off - cost, cost: cost, opts: q.lines.filter(function (l) { return l.opt; }) };
}
function totRows(q, t) { // the lines between the items and the total, the same on paper, phone and email
  var r = [['Work and parts', t.base]];
  if (t.up) r.push([TIERS[+q.tier || 0][0] + ' choice', t.up]); if (t.rush) r.push([WHEN[+q.when || 0][0] + ' rate', t.rush]); if (t.fee) r.push(['Trip fee, ' + AREAS[+q.area || 0][0], t.fee]);
  if (t.off) r.push(['Discount (' + q.disc + '%)', -t.off]); if (t.tax) r.push(['Tax (' + q.tax + '%)', t.tax]); return r;
}
var cents = function (n) { return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
var qin = function (k, label, v, extra) { return '<label class="f">' + label + '<input data-q="' + k + '" data-k="q' + k + '" value="' + esc(v) + '" autocomplete="off"' + (extra || '') + '></label>'; };
function quoteEd() {
  var q = S.q, T = trade(), done = hit(q.acceptedAt);
  var rows = q.lines.map(function (l) { return '<div class="qr' + (l.opt ? ' isopt' : '') + '"><input class="qn" data-ql="name" data-id="' + l.id + '" data-k="qn' + l.id + '" value="' + esc(lineName(l)) + '" placeholder="Describe the work" aria-label="Item"' + (done ? ' disabled' : '') + '><input type="number" inputmode="decimal" min="0" step="0.5" data-ql="qty" data-id="' + l.id + '" data-k="qq' + l.id + '" value="' + esc(l.qty) + '" aria-label="Quantity for ' + esc(lineName(l) || 'this line') + '"' + (done ? ' disabled' : '') + '><span class="num">$<input type="number" inputmode="decimal" min="0" data-ql="price" data-id="' + l.id + '" data-k="qp' + l.id + '" value="' + esc(l.auto ? unit(l) : l.price) + '"' + (l.auto ? ' class="auto" title="From the price book"' : '') + ' aria-label="Price each for ' + esc(lineName(l) || 'this line') + '"' + (done ? ' disabled' : '') + '></span><b class="n" data-lt="' + l.id + '">' + cents(amt(l)) + '</b><label class="qo"><input type="checkbox" data-ql="opt" data-id="' + l.id + '" data-k="qo' + l.id + '"' + (l.opt ? ' checked' : '') + (done ? ' disabled' : '') + '>Optional</label>' + (done ? '<span></span>' : '<button type="button" class="x2" data-do="qdel" data-a="' + l.id + '" data-k="qd' + l.id + '" aria-label="Remove ' + esc(lineName(l) || 'this line') + '">×</button>') + '</div>'; }).join('');
  return (done ? '<div class="banner ok"><div><b>Accepted ' + when(q.acceptedAt) + '</b><span>' + esc(q.cust || 'The customer') + ' said yes to ' + money(qsum().total) + '. The quote is locked.</span></div>' + (q.booked ? '<span class="chip ok">Work booked</span>' : btn('Book the work', 'qbook', undefined, 'pri')) + '</div>' : hit(q.sentAt) ? '<div class="banner"><div><b>Sent ' + when(q.sentAt) + '</b><span>Waiting for ' + esc(q.cust || 'the customer') + '. Switch to their phone to accept it.</span></div></div>' : '') +
    '<div class="qcust">' + qin('cust', 'Customer', q.cust, ' maxlength="40" placeholder="Name or business"' + (done ? ' disabled' : '')) + qin('addr', 'Address', q.addr, ' maxlength="40" placeholder="Street address"' + (done ? ' disabled' : '')) + '</div>' +
    '<div class="ql" role="group" aria-label="Lines on the quote">' + (rows ? '<div class="qr qh" aria-hidden="true"><span>Item</span><span>Qty</span><span>Price each</span><span class="n">Amount</span><span></span><span></span></div>' + rows : '<div class="empty"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="5" width="22" height="30" rx="3"/><path d="M14 13h12M14 19h12M14 25h7"/></svg><b>No lines yet</b><span>Add a job, a part, an hour of labor, or a line of your own.</span></div>') + '</div>' +
    (done ? '' : '<div class="qadd"><select class="s" data-qadd="w" data-k="qaw" aria-label="Add a job"><option value="">+ Add a job</option>' + T.types.map(function (t, i) { return '<option value="' + i + '">' + t[0] + ' (' + money(TYPEPRICE[i]) + ')</option>'; }).join('') + '</select><select class="s" data-qadd="p" data-k="qap" aria-label="Add a part"><option value="">+ Add a part</option>' + T.parts.map(function (p, i) { return '<option value="' + i + '">' + p + '</option>'; }).join('') + '</select>' + btn('+ Labor hour', 'qadd', 'l') + btn('+ Your own line', 'qadd', 'c') + '</div>') +
    '<div class="qset qprice"><label class="f">Where<select data-q="area" data-k="qarea"' + (done ? ' disabled' : '') + '>' + AREAS.map(function (a, i) { var f = tripFee(i); return '<option value="' + i + '"' + (i === +q.area ? ' selected' : '') + '>' + a[0] + (f ? ' (+' + money(f) + ' trip)' : ' (no trip fee)') + '</option>'; }).join('') + '</select></label><label class="f">When<select data-q="when" data-k="qwhen"' + (done ? ' disabled' : '') + '>' + WHEN.map(function (w, i) { return '<option value="' + i + '"' + (i === +q.when ? ' selected' : '') + '>' + w[0] + (w[1] ? ' (+' + Math.round(w[1] * 100) + '%)' : '') + '</option>'; }).join('') + '</select></label><label class="chk wide"><input type="checkbox" data-q="tiers" data-k="qtiers"' + (q.tiers ? ' checked' : '') + (done ? ' disabled' : '') + '>Offer three choices: Standard, Better and Best</label><p class="m small wide">The team is ' + busy() + '% booked today' + (busy() > 70 ? ', so a same-day job is worth the extra.' : '.') + '</p></div>' +
    '<div class="qset"><label class="f">Discount<span class="num"><input type="number" inputmode="decimal" min="0" max="100" data-q="disc" data-k="qdisc" value="' + esc(q.disc) + '"' + (done ? ' disabled' : '') + '>%</span></label><label class="f">Tax<span class="num"><input type="number" inputmode="decimal" min="0" max="20" step="0.25" data-q="tax" data-k="qtax" value="' + esc(q.tax) + '"' + (done ? ' disabled' : '') + '>%</span></label><label class="f wide">Note for the customer<textarea rows="2" maxlength="300" data-q="note" data-k="qnote"' + (done ? ' disabled' : '') + '>' + esc(q.note) + '</textarea></label></div>';
}
function quoteText() {
  var q = S.q, t = qsum(), out = [biz(), 'Quote ' + qno() + ' (sample)', '', 'For: ' + (q.cust || 'Customer') + (q.addr ? ', ' + q.addr : ''), ''];
  q.lines.filter(chosen).forEach(function (l) { out.push(lineName(l) + (l.qty != 1 ? ' x ' + l.qty : '') + ': ' + cents(amt(l))); });
  out.push(''); if (q.tiers) out.push('Your choice: ' + TIERS[+q.tier || 0][0] + ' (' + TIERS[+q.tier || 0][2] + ')'); totRows(q, t).forEach(function (r) { out.push(r[0] + ': ' + (r[1] < 0 ? '−' + cents(-r[1]).slice(1) : cents(r[1]))); }); out.push('Total: ' + cents(t.total));
  var o = t.opts.filter(function (l) { return !chosen(l); }); if (o.length) out.push('', 'Options you can add:', o.map(function (l) { return '- ' + lineName(l) + ': ' + cents(amt(l)); }).join('\r\n'));
  if (q.note) out.push('', q.note); out.push('', 'Valid for 30 days. This is a sample quote from a made-up business.');
  return out.join('\r\n');
}
function quoteDoc() {
  var q = S.q, t = qsum(), L = q.lines.filter(chosen), o = t.opts.filter(function (l) { return !chosen(l); });
  var row = function (l) { return '<tr><th scope="row">' + esc(lineName(l) || 'Untitled line') + '<span class="each">' + esc(l.qty) + ' × ' + cents(unit(l)) + '</span></th><td class="n">' + esc(l.qty) + '</td><td class="n">' + cents(unit(l)) + '</td><td class="n">' + cents(amt(l)) + '</td></tr>'; };
  return '<article class="doc" id="qpaper" aria-label="The quote">' + (hit(q.acceptedAt) ? '<span class="stamp">Accepted</span>' : '') + '<header class="dh">' + logo('big') + '<div><b>' + esc(biz()) + '</b><span>Sample business. Made-up details.</span></div><div class="dn"><b>Quote</b><span>' + qno() + '</span><span>Valid for 30 days</span></div></header>' +
    '<div class="dto"><span>Prepared for</span><b>' + esc(q.cust || 'Customer name') + '</b><span>' + esc(q.addr || 'Address') + '</span></div>' +
    (L.length ? '<table class="qt"><thead><tr><th scope="col">Item</th><th scope="col" class="n">Qty</th><th scope="col" class="n">Price</th><th scope="col" class="n">Amount</th></tr></thead><tbody>' + L.map(row).join('') + '</tbody></table>' : '<p class="empty slim">Lines you add show up here.</p>') +
    (o.length ? '<p class="dopt"><b>Options you can add</b>' + o.map(function (l) { return '<span>' + esc(lineName(l)) + ' <b>+' + cents(amt(l)) + '</b></span>'; }).join('') + '</p>' : '') +
    (q.tiers ? '<div class="tiers" role="list" aria-label="Three choices">' + TIERS.map(function (x, i) { return '<div role="listitem" class="' + (i === +q.tier ? 'on' : '') + '"><b>' + x[0] + '</b><span>' + x[2] + '</span><strong>' + money(qsum(q, i).total) + '</strong>' + (i === +q.tier ? '<em>' + (hit(q.acceptedAt) ? 'Chosen' : 'Selected') + '</em>' : '') + '</div>'; }).join('') + '</div>' : '') +
    '<dl class="tot">' + totRows(q, t).map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + (r[1] < 0 ? '−' + cents(-r[1]).slice(1) : cents(r[1])) + '</dd>'; }).join('') + '<dt class="gt">Total</dt><dd class="gt">' + cents(t.total) + '</dd></dl>' +
    (q.note ? '<p class="dnote">' + esc(q.note) + '</p>' : '') + '<footer>' + (hit(q.acceptedAt) ? 'Accepted ' + when(q.acceptedAt) + '. Thank you for your business.' : 'To accept, tap Accept on your phone or reply to this quote.') + ' Sample quote: nothing here is real.</footer></article>';
}
function quotePhone() {
  var q = S.q, t = qsum(), sent = hit(q.sentAt), ok = hit(q.acceptedAt);
  return '<div class="phone qphone"><header>' + logo('sm') + '<div><b>' + (ok ? 'Quote accepted' : 'Your quote is ready') + '</b>' + esc(biz()) + '</div></header><div class="in">' + (sent ? '' : '<p class="box m">This is what ' + esc(q.cust || 'the customer') + ' will see. Press Send to customer first.</p>') +
    '<div><p class="m">' + qno() + ' for ' + esc(q.cust || 'you') + '</p><p class="big">' + cents(t.total) + '</p><p class="m">' + (t.tax ? 'Including ' + money(t.tax) + ' tax' : 'No tax added') + (t.fee ? ' and a ' + money(t.fee) + ' trip fee' : '') + (t.rush ? '. ' + WHEN[+q.when][0] + ' rate included' : '') + '</p></div>' + (q.tiers ? '<div role="radiogroup" aria-label="Pick one" class="ptiers">' + TIERS.map(function (x, i) { return '<label class="chk"><input type="radio" name="qtier" data-qtier="' + i + '" data-k="qt' + i + '"' + (i === +q.tier ? ' checked' : '') + (ok || !sent ? ' disabled' : '') + '><span><b>' + x[0] + ', ' + money(qsum(q, i).total) + '</b><span class="m">' + x[2] + '</span></span></label>'; }).join('') + '</div>' : '') + '<ul class="plines">' + q.lines.filter(function (l) { return !l.opt; }).map(function (l) { return '<li><span>' + esc(lineName(l) || 'Untitled line') + '</span><b>' + cents(amt(l)) + '</b></li>'; }).join('') + '</ul>' +
    (t.opts.length ? '<div><p><b>Want to add anything?</b></p>' + t.opts.map(function (l) { return '<label class="chk"><input type="checkbox" data-qpick="' + l.id + '" data-k="qk' + l.id + '"' + (q.picks[l.id] ? ' checked' : '') + (ok || !sent ? ' disabled' : '') + '>' + esc(lineName(l)) + ' <span class="m">+' + money(amt(l)) + '</span></label>'; }).join('') + '</div>' : '') +
    (ok ? '<div class="box"><b>Thank you!</b><span>We’ll be in touch to set a time.</span></div>' : btn('Accept ' + cents(t.total), 'qaccept', undefined, 'pri').replace('<button', sent && t.total > 0 ? '<button' : '<button disabled') + btn('Ask a question', 'qq')) + '</div></div>';
}
function drawQuoteOut() {
  var q = S.q, t = qsum();
  put('qdoc', q.show === 'phone' ? quotePhone() : quoteDoc());
  put('qmargin', '<div><span>Left over after parts and labor</span><b class="' + (t.left < 0 ? 'late' : '') + '">' + money(t.left) + (t.sub - t.off > 0 ? ' <small>(' + Math.round(t.left / (t.sub - t.off) * 100) + '%)</small>' : '') + '</b></div><div><span>Customer pays</span><b>' + money(t.total) + '</b></div><p class="m">Only you see this box. Parts at cost, labor at ' + money(WAGE) + ' an hour.</p>');
  document.querySelectorAll('[data-do=qshow]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.a === q.show)); });
  var m = $('qmail'); if (m) m.href = 'mailto:?subject=' + encodeURIComponent('Quote ' + qno() + ' from ' + biz()) + '&body=' + encodeURIComponent(quoteText());
  var s = $('qsend'); if (s) { s.disabled = hit(q.sentAt) || !q.lines.length; s.textContent = hit(q.sentAt) ? 'Sent' : 'Send to customer'; }
}
function priceBook() {
  var n = function (k, label, pre, post) { return '<label class="f">' + label + '<span class="num">' + (pre || '') + '<input type="number" inputmode="decimal" min="0" data-pb="' + k + '" data-k="pb' + k + '" value="' + esc(S.pb[k]) + '">' + (post || '') + '</span></label>'; };
  return '<p class="m">The sample business’s own prices. Change one, and every quote line marked as coming from the book updates at once.</p><div class="qset">' + n('labor', 'Labor rate', '$', '/hr') + n('markup', 'Markup on parts', '', '%') + '</div>' +
    '<div class="pbk"><div><h3>Trip fee</h3><ul>' + AREAS.map(function (a, i) { return '<li><span>' + a[0] + '</span><b>' + (tripFee(i) ? money(tripFee(i)) : 'None') + '</b></li>'; }).join('') + '</ul><p class="m small">From drive time on the map.</p></div><div><h3>Timing</h3><ul>' + WHEN.map(function (w) { return '<li><span>' + w[0] + '</span><b>' + (w[1] ? '+' + Math.round(w[1] * 100) + '%' : 'Base') + '</b></li>'; }).join('') + '</ul><p class="m small">On jobs and labor.</p></div><div><h3>Choices</h3><ul>' + TIERS.map(function (x) { return '<li><span>' + x[0] + '</span><b>' + (x[1] > 1 ? '+' + Math.round((x[1] - 1) * 100) + '%' : 'Base') + '</b></li>'; }).join('') + '</ul><p class="m small">On jobs and parts.</p></div></div>';
}
function syncEd() { var e = $('qed'); if (e) e._h = quoteEd(); } // the page already shows what was typed

// ---------- End of day ----------
function drove() { return add(TECHS, function (t) { return add(legs(t).filter(function (o) { return o.j.start <= S.T; }), function (o) { return trip(o.from, o.j); }); }); }
function tomorrow() {
  var r = [], close = S.T >= DAY1, left = seen().filter(function (j) { return j.tech && status(j) !== 'done'; });
  seen().forEach(function (j) { if (!j.tech) r.push(close ? ['Call ' + esc(j.cust) + ' first thing', work(j) + '. Nobody was sent today', '', 1] : ['Urgent: ' + esc(j.cust) + ' still needs someone', work(j), btn('Find the best fit', 'fit', j.id, 'warn'), 1]); });
  if (close && left.length) r.push(['Rebook ' + plural(left.length, 'unfinished job'), left.map(function (j) { return esc(j.cust); }).join(', '), btn('Open the schedule', 'go', 'plan'), 1]);
  var u = unbilled(); if (u.length) r.push(['Send ' + plural(u.length, 'bill') + ' for ' + money(add(u, worth)), 'Finished today, not billed yet', btn('Review bills', 'bill')]);
  BILLS.forEach(function (b, i) { if (b[2] > 14 && !hit(S.reminded[i])) r.push(['Follow up with ' + esc(b[0]), money(b[1]) + ', ' + b[2] + ' days late', btn('Draft a reminder', 'remind', i)]); });
  var s = short(); if (s.length && !hit(S.ordered || undefined)) r.push(['Order parts before the first job', s.map(function (p) { return p.name; }).join(', '), btn('Draft the order', 'order')]);
  r = r.concat(quoteNeeds());
  seen().forEach(function (j) { if (hit(j.ratedAt) && j.stars < 4) r.push(['Call ' + esc(j.cust) + ' back', 'Gave ' + j.tech + ' ' + plural(j.stars, 'star'), '']); });
  return r;
}
function quoteNeeds() {
  var r = [];
  allQ().forEach(function (q) { var st = qstat(q), who = esc(q.cust || 'A customer'), tot = money(qsum(q).total);
    if (st === 'Accepted') r.push([who + ' accepted quote Q-' + q.no, tot + ', not booked yet', btn('Book the work', 'qbook', q.no)]);
    else if (st === 'Waiting') r.push(['No answer yet on quote Q-' + q.no, who + ', ' + tot + ', sent ' + when(q.sentAt), btn('Open the quote', 'qopen', q.no)]); });
  return r;
}
function highlights() {
  var d = done(), h = [], big = d.slice().sort(function (a, b) { return worth(b) - worth(a); })[0], u = S.jobs[14], on = seen().filter(function (j) { return j.bookedAt !== undefined; }), ex = d.filter(function (j) { return hit(j.extraAt); }), rated = seen().filter(function (j) { return hit(j.ratedAt); });
  if (big) h.push('Biggest job: <b>' + esc(work(big)) + '</b> for ' + esc(big.cust) + ', ' + money(worth(big)) + ' (' + big.tech + ')');
  if (d.length > 2) { var by = {}; d.forEach(function (j) { var k = Math.floor(ends(j) / 60); by[k] = (by[k] || 0) + worth(j); }); var bh = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; })[0]; h.push('Busiest hour: <b>' + clock(bh * 60) + ' to ' + clock(bh * 60 + 60) + '</b>, with ' + money(by[bh]) + ' of work finished'); }
  if (S.T >= CALL) h.push(u.tech ? 'The urgent call from ' + esc(u.cust) + ' went to <b>' + u.tech + '</b>, there by ' + clock(u.start) : 'The urgent call from ' + esc(u.cust) + ' hasn’t been sent to anyone yet');
  if (on.length) h.push('<b>' + plural(on.length, 'customer') + '</b> booked online');
  if (ex.length) h.push('<b>' + plural(ex.length, 'extra') + '</b> added on site, worth ' + money(ex.length * EXTRA));
  if (rated.length) h.push('Customer rating: <b>' + (add(rated, function (j) { return j.stars; }) / rated.length).toFixed(1) + ' stars</b> from ' + plural(rated.length, 'review'));
  var won = allQ().filter(function (q) { return hit(q.acceptedAt) && q.acceptedAt >= DAY0; }); if (won.length) h.push('<b>' + plural(won.length, 'quote') + '</b> accepted, worth ' + money(add(won, function (q) { return qsum(q).total; })));
  return h;
}
function lead() {
  var d = done(), n = seen().length, e = earned();
  if (!d.length) return 'No jobs are finished yet. Press Play the day, or skip to closing time.';
  return 'The team finished <b>' + d.length + ' of ' + plural(n, 'job') + '</b> and earned <b>' + money(e) + '</b>, ' + Math.round(e / GOAL * 100) + '% of the ' + money(GOAL) + ' goal' + (S.T >= DAY1 ? '.' : ' so far.');
}
function reportText() {
  var t = [biz() + ': end of day' + (S.T < DAY1 ? ' (so far, at ' + clock(S.T) + ')' : ''), '', lead().replace(/<[^>]+>/g, ''), '', 'Tomorrow:'];
  var r = tomorrow(); t.push(r.length ? r.map(function (x) { return '- ' + (x[0] + ': ' + x[1]).replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, function (m, c) { return String.fromCharCode(c); }); }).join('\r\n') : '- Nothing carried over');
  t.push('', 'Sample report from a made-up business.'); return t.join('\r\n');
}
function reportHtml() {
  var close = S.T >= DAY1, d = done(), e = earned(), billed = d.filter(function (j) { return hit(j.billedAt); }), paid = d.filter(function (j) { return hit(j.paidAt); });
  var per = TECHS.map(function (t) { var m = d.filter(function (j) { return j.tech === t; }); return { t: t, n: m.length, e: add(m, worth) }; }), top = Math.max.apply(null, per.map(function (p) { return p.e; }).concat([1]));
  var hrs = []; for (var h = 7; h < 18; h++) hrs.push(add(d.filter(function (j) { return Math.floor(ends(j) / 60) === h; }), worth));
  var hi = Math.max.apply(null, hrs.concat([1])), r = tomorrow(), hl = highlights();
  return '<header class="dh">' + logo('big') + '<div><b>' + esc(biz()) + '</b><span>Thursday, end of day</span></div><div class="dn"><span class="chip' + (close ? ' ok' : '') + '">' + (close ? 'Closed at ' + clock(DAY1) : 'So far, at ' + clock(S.T)) + '</span></div></header><p class="lead">' + lead() + '</p>' +
    '<dl class="tiles"><div><dt>Earned</dt><dd><b>' + money(e) + '</b><div class="meter"><i style="width:' + Math.min(100, e / GOAL * 100) + '%"></i></div><span>Goal ' + money(GOAL) + '</span></dd></div><div><dt>Jobs finished</dt><dd><b>' + d.length + ' of ' + seen().length + '</b><span>' + (d.length === seen().length ? 'Every job is done' : plural(seen().length - d.length, 'job') + ' still open') + '</span></dd></div><div><dt>Billed or paid</dt><dd><b>' + money(add(billed, worth)) + '</b><span>' + (paid.length ? money(add(paid, worth)) + ' paid on the spot' : unbilled().length ? money(add(unbilled(), worth)) + ' still to bill' : 'Nothing waiting to bill') + '</span></dd></div><div><dt>Time on the road</dt><dd><b>' + (Math.floor(drove() / 60) ? Math.floor(drove() / 60) + 'h ' : '') + drove() % 60 + 'm</b><span>Across the whole team</span></dd></div></dl>' +
    '<div class="two even"><section><h2>By person</h2>' + (d.length ? '<ul class="hb">' + per.map(function (p) { return '<li><span>' + p.t + ' <span class="m">' + plural(p.n, 'job') + '</span></span><i style="width:' + Math.max(1, p.e / top * 100) + '%"></i><b>' + money(p.e) + '</b></li>'; }).join('') + '</ul>' : '<p class="empty slim">Each person’s jobs and earnings show here once a job is finished.</p>') + '</section>' +
    '<section><h2>Earned by hour</h2>' + (d.length ? '<div class="bars sm" role="img" aria-label="Money earned in each hour, from 7 AM to 5 PM.">' + hrs.map(function (v, i) { return '<i style="height:' + Math.max(v ? 3 : 0, v / hi * 100) + '%" data-tip="' + clock((i + 7) * 60) + ' to ' + clock((i + 8) * 60) + ': ' + money(v) + '"></i>'; }).join('') + '</div><div class="axis"><span>7 AM</span><span>12 PM</span><span>5 PM</span></div>' : '<p class="empty slim">Nothing finished yet.</p>') + '</section></div>' +
    '<div class="two even"><section><h2>Needs attention tomorrow</h2><ul class="list">' + (r.length ? r.map(function (x) { return '<li' + (x[3] ? ' class="hot"' : '') + '><div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>' + x[2] + '</li>'; }).join('') : '<li class="calm"><div><b>Nothing carried over</b><span>Tomorrow starts clean.</span></div></li>') + '</ul></section>' +
    '<section><h2>Highlights</h2>' + (hl.length ? '<ul class="hl">' + hl.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '<p class="empty slim">Highlights show up as the day goes on.</p>') + '</section></div><footer>Sample report. The business, people and numbers are made up.</footer>';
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
  open('<h2 id="dlg-t">Make it yours</h2><p class="m">See how it could look for your business. This stays on your device and is gone when you leave.</p><div class="stack"><label class="f">Business name<input id="yname" maxlength="32" autocomplete="off" value="' + esc(S.name) + '" data-k="yname" placeholder="Type your business name"></label><label class="f">Kind of work<select id="ytrade">' + Object.keys(TRADES).map(function (k) { return '<option value="' + k + '"' + (k === S.trade ? ' selected' : '') + '>' + TRADES[k].label + '</option>'; }).join('') + '</select></label><div class="f">Color<div class="sw">' + COLORS.map(function (c) { return '<button type="button" data-do="color" data-a="' + c[0] + '" aria-label="' + c[1] + '" aria-pressed="' + (c[0] === S.color) + '" style="background:' + c[0] + '"></button>'; }).join('') + '</div></div><div class="f">Logo<div class="marks" role="group" aria-label="Logo">' + Object.keys(MARKS).map(function (k) { return '<button type="button" data-do="mark" data-a="' + k + '" data-k="mk' + k + '" aria-pressed="' + (markOf() === k) + '" aria-label="' + MARKS[k][0] + (k === trade().mark ? ' (the sample’s own)' : '') + '">' + logo('', k) + '</button>'; }).join('') + (LOGO ? '<button type="button" data-do="mark" data-a="own" data-k="mkown" aria-pressed="' + (S.mark === 'own') + '" aria-label="Your picture">' + logo('', 'own') + '</button>' : '') + '</div><label class="up"><input type="file" id="ylogo" accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"><span class="b">' + (LOGO ? 'Use a different picture' : 'Use your own logo') + '</span><span class="m">Stays on this device. Nothing is uploaded.</span></label></div><div class="f">Preview<div class="pv">' + logo('big') + '<div><b>' + esc(biz()) + '</b><span class="m">Shown on every screen, quote and report</span></div></div></div></div>' + foot(btn('Done', 'close', undefined, 'pri')));
}

function request() {
  var c = costSum(), L = Object.keys(MINE).filter(function (k) { return MINE[k]; }).map(function (k) { return '- ' + FEATURES[k]; });
  return 'mailto:support@stricklanddigitalstudios.com?subject=' + encodeURIComponent('Custom project request') + '&body=' + encodeURIComponent(['Hi,', '', 'I tried the live sample and would like to ask about a custom project.', '', 'Parts I liked:', L.join('\r\n') || '- Not sure yet', '', 'What I’d like to fix or add: ' + NOTE].concat(SHARE && c.total ? ['My rough estimate of what it costs me now: ' + money(c.total) + ' a year'] : [], ['', 'Full name:', 'Phone number:', 'Business name, and city and state: ' + S.name, 'What the business does, and how many people work in it:', 'Tools it would need to work with:', 'When I need it, and why:', 'Budget I have in mind (not sure is fine):', '', 'I understand that sending this doesn’t commit either of us to anything.']).join('\r\n'));
}
function mineDlg() {
  var c = costSum();
  open('<h2 id="dlg-t">My version</h2><p class="m">Tick what would help most. We’d start with one or two of these and add more later.</p><div class="stack"><div class="ticks">' + Object.keys(FEATURES).map(function (k) { return '<label class="chk"><input type="checkbox" data-mine="' + k + '"' + (MINE[k] ? ' checked' : '') + '>' + FEATURES[k] + '</label>'; }).join('') + '</div><label class="f">Anything else you’d want?<textarea id="note" rows="3" maxlength="400">' + esc(NOTE) + '</textarea></label>' + (c.total ? '<label class="chk"><input type="checkbox" id="share"' + (SHARE ? ' checked' : '') + '>Include my estimate of ' + money(c.total) + ' a year</label>' : '') + '<p class="m">The button opens an email with your choices filled in. Nothing is sent until you send it. Our <a href="privacy.html" target="_top">privacy page</a> says how we use what you send.</p></div>' + foot(btn('Keep looking', 'close') + '<a class="b pri" id="mail" href="' + esc(request()) + '">Email my request</a>'));
}
// ---------- iPhone and iPad ----------
// The frame holds this same page. The day carries over each way, so nothing starts again.
var device = '';
window.handoff = function () { pause(); return JSON.stringify({ S: S, MINE: MINE, NOTE: NOTE, COSTS: COSTS, SHARE: SHARE, undo: undo, LOGO: LOGO }); };
window.takeover = function (j) { var d = JSON.parse(j), v = d.S.view; S = d.S; MINE = d.MINE; NOTE = d.NOTE; COSTS = d.COSTS; SHARE = d.SHARE; undo = d.undo; LOGO = d.LOGO || ''; brand(); S.demo = S.demo && v === 'start'; go(v); };
function real() { return matchMedia('(pointer: coarse)').matches && innerWidth < 1400; } // already on a tablet
function marks() { document.querySelectorAll('#views button').forEach(function (b) { var a = b.dataset.a; b.setAttribute('aria-pressed', String(a === device)); if (a === 'ipad') b.hidden = real(); if (!a) b.textContent = real() ? 'iPad' : 'Full window'; }); }
function fitBench() {
  if (!device) return;
  var b = $('bench'), phone = device === 'iphone', w = phone ? 390 : 1180, h = phone ? 844 : 820, edge = phone ? 12 : 18, room = innerHeight - document.querySelector('.strip').offsetHeight;
  b.style.height = room + 'px'; var f = b.firstChild;
  f.style.cssText = 'width:' + w + 'px;height:' + h + 'px;padding:' + edge + 'px;box-sizing:content-box;border-radius:' + (phone ? 54 : 34) + 'px;transform:translate(-50%,-50%) scale(' + Math.min(1, (room - 32) / (h + edge * 2), (innerWidth - 32) / (w + edge * 2)) + ')';
  f.firstChild.style.borderRadius = (phone ? 42 : 16) + 'px';
}
function show(d) {
  var b = $('bench'), f = b.querySelector('iframe');
  if (d === device) return;
  if (!d) { var back = f.contentWindow.handoff && f.contentWindow.handoff(); device = ''; b.hidden = true; b.textContent = ''; document.documentElement.classList.remove('benched'); if (back) takeover(back); marks(); return; }
  tour(-1); closeAll(); window.scrollTo(0, 0); device = d;
  if (!f) { pause(); document.documentElement.classList.add('benched'); b.hidden = false; b.innerHTML = '<div><iframe src="sample-dashboard.html" title="The live sample at device size"></iframe></div>'; }
  fitBench(); marks();
}
window.addEventListener('resize', function () { fitBench(); marks(); });

function count() { var n = Object.keys(MINE).filter(function (k) { return MINE[k]; }).length; put('mine', 'My version' + (n ? ' (' + n + ')' : '')); document.querySelectorAll('[data-pick]').forEach(function (e) { var f = e.dataset.pick; put(e, '<button type="button" class="b add" data-do="pick" data-a="' + f + '" data-k="pk' + f + '" aria-pressed="' + !!MINE[f] + '">' + (MINE[f] ? '✓ In my version' : '+ Add to my version') + '<span class="vh">: ' + FEATURES[f] + '</span></button>'); }); }

// ---------- The assistant ----------
var ASK = ['How did today go?', 'What needs me right now?', 'What if Marcus has to leave early?', 'Which jobs make the most money?', 'Who owes us money?', 'Where is everyone?', 'Will we hit today’s goal?'];
var talk = [];
function answer(q) {
  var l = q.toLowerCase(), who = TECHS.filter(function (t) { return new RegExp('\\b' + t.toLowerCase() + '\\b').test(l); })[0];
  var j = seen().filter(function (k) { return k.cust.toLowerCase().split(/[ ,.]+/).some(function (w) { return w.length > 3 && !/^(street|apartments|unit|corner)$/.test(w) && l.indexOf(w) >= 0; }); })[0];
  if (/how.*(day|today).*(go|going)|end of (the )?day|wrap|report|summary/.test(l)) { var r = tomorrow(); return '<p>' + lead() + '</p>' + (r.length ? '<p>' + plural(r.length, 'thing') + ' for tomorrow, starting with: ' + r[0][0] + '.</p>' : '<p>Nothing carries over to tomorrow.</p>') + btn('See the end-of-day report', 'go', 'eod'); }
  if (/quote|estimate/.test(l)) { var qt = qsum(), wait = allQ().filter(function (q) { return qstat(q) === 'Waiting'; }); return (wait.length ? '<p>' + plural(wait.length, 'quote') + ' waiting for an answer: ' + wait.map(function (q) { return 'Q-' + q.no + ' (' + esc(q.cust || 'no name') + ')'; }).join(', ') + '.</p>' : '') + '<p>Quote ' + qno() + ' for ' + esc(S.q.cust || 'a customer') + ' comes to <b>' + money(qt.total) + '</b>, with ' + money(qt.left) + ' left over after parts and labor. ' + (hit(S.q.acceptedAt) ? 'It was accepted ' + when(S.q.acceptedAt) + '.' : hit(S.q.sentAt) ? 'It was sent ' + when(S.q.sentAt) + ' and is waiting for an answer.' : 'It hasn’t been sent yet.') + '</p>' + btn('Open the quote', 'go', 'quote'); }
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
function chat() { pause(); var d = $('chat'); if (!d.open) d.showModal(); put(d, '<button type="button" class="x" data-do="closechat" aria-label="Close">×</button><h2 id="chat-t">Assistant</h2><p class="m">The answers come from the sample’s live data, using set rules. A real one could use AI, and would ask before acting.</p>' + pick('assistant') + '<div class="log" id="log" aria-live="polite">' + talk.map(function (t) { return '<div class="' + t[0] + '">' + t[1] + '</div>'; }).join('') + '</div><div class="sugg">' + ASK.map(function (q) { return btn(q, 'q', q); }).join('') + '</div><form class="row" id="askf" style="flex-wrap:nowrap"><input class="b" style="flex:1;min-width:0;font-weight:400" id="askq" data-k="askq" autocomplete="off" aria-label="Ask a question" placeholder="Ask about a job or person"><button class="b pri">Ask</button></form>'); count(); $('log').scrollTop = 1e6; }
function ask(q) { talk.push(['q', esc(q)], ['a', answer(q)]); chat(); $('askq').focus(); }

// ---------- The stories ----------
// Each step: title, words (or a function that works them out), what to do, what to point at.
function bestFor(j) { return TECHS.map(function (t) { return fit(j, t); }).sort(function (a, b) { return a.cost - b.cost; })[0]; }
function calm(t) { fresh(); S.T = CALL; give(S.jobs[14], bestFor(S.jobs[14])); undo = []; S.T = t; } // a day where the urgent call is already handled
var sent = null;
var STORIES = {
  mess: [
    ['It’s 10:22, and an urgent call comes in', 'Everyone is busy. Normally you’d start phoning around to see who could get there.', function () { fresh(); S.T = CALL + 2; go('today'); }, '#needs'],
    ['It already knows who should go', function () { return sent.tech + ' can be there by ' + clock(sent.start) + ', and ' + (sent.moves.length ? plural(sent.moves.length, 'later job') + ' moves to make room.' : 'nobody else has to wait.') + ' It compared everyone’s location, drive time and later jobs.'; }, function () { fresh(); S.T = CALL + 2; sent = bestFor(S.jobs[14]); give(S.jobs[14], sent); go('plan'); }, '[data-do=job][data-a="14"]'],
    ['Then someone books a job too close', 'K. Adams gets moved to Marcus, with no time to finish and drive to the next customer. You’re warned before anyone is let down.', function () { calm(CALL + 4); S.jobs[3].tech = 'Marcus'; S.jobs[3].start = 795; go('plan'); }, '#check'],
    ['One button puts it right', 'The later times shift just enough to fit every drive. The day holds together, and you didn’t make a single call.', function () { calm(CALL + 4); S.jobs[3].tech = 'Marcus'; S.jobs[3].start = 795; go('plan'); DO.retime('Marcus'); }, '#board']
  ],
  bills: [
    ['It’s 3:00, and nobody has sent a bill', function () { return plural(unbilled().length, 'job') + ' are finished. That’s ' + money(add(unbilled(), worth)) + ' you’ve earned but haven’t asked for.'; }, function () { calm(900); go('today'); }, '#tiles > div:nth-child(3)'],
    ['The bills write themselves', 'Each one comes from the finished job, with any extra work included. You look them over and approve them together.', function () { calm(900); unbilled().forEach(function (j) { j.billedAt = S.T; }); go('today'); }, '#tiles > div:nth-child(3)'],
    ['Late payers get a polite nudge', 'Reminders are drafted for you. You can change the words, and nothing goes out until you say so.', function () { calm(900); unbilled().forEach(function (j) { j.billedAt = S.T; }); go('money'); }, '#bills'],
    ['Customers pay from their phone', 'They see the total as soon as the work is done. Press Pay now to try it.', function () { calm(900); S.tech = 'Ana'; go('linked'); }, '#cphone']
  ],
  slow: [
    ['10:40 AM: a customer wants a price', function () { return 'Lakeview Apartments wants a price for “' + trade().types[5][0] + '.” Normally you’d write the quote up tonight. Here, the jobs, parts and labor are already priced, and the totals add up as you go.'; }, function () { storyQuote(0); }, '#qed'],
    ['You see what you’ll keep before you send it', function () { var t = qsum(); return 'Only you see this box: ' + money(t.left) + ' left over after parts and labor, on a ' + money(t.total) + ' quote. Change a price and it updates.'; }, function () { storyQuote(0); }, '#qmargin'],
    ['It’s on their phone a minute later', function () { return 'They see the total, can add a ' + trade().extra + ', and accept with one tap. Press Accept to try it.'; }, function () { storyQuote(1); }, '#qdoc'],
    ['A yes turns into a booking', 'The booking fills itself in from the quote. Pick a time, and it lands on the schedule without moving anyone else.', function () { storyQuote(2); DO.qbook(); put('toast', ''); }, '#bphone']
  ],
  ahead: [
    ['Week 5 is going to hurt', function () { return 'A tax payment is coming, and cash drops to ' + money(Math.min.apply(null, cash(0, 30))) + '. You can see it five weeks early, while there’s time to act.'; }, function () { calm(640); S.price = 0; S.days = 30; go('money'); }, '.fore'],
    ['What if customers paid 10 days sooner?', function () { return 'The lowest point becomes ' + money(Math.min.apply(null, cash(0, 20))) + '. Same work and same prices, just paid faster.'; }, function () { calm(640); S.days = 20; go('money'); }, '.fore'],
    ['And if prices went up 4%?', 'Try it before you commit to it. Move the sliders yourself and watch the line.', function () { calm(640); S.days = 20; S.price = 4; go('money'); }, '.fore'],
    ['Tomorrow is covered too', 'It counts the parts tomorrow’s jobs need and drafts the order today, so nobody shows up empty-handed.', function () { calm(640); go('parts'); }, '#partst']
  ],
  all: [
    ['Every van, job and bill in one place', 'It’s 10:05 on a Thursday. The map, team and money all come from the same live day.', function () { fresh(); go('today'); }, '#map'],
    ['An urgent call comes in', 'Press Find the best fit. It compares everyone’s location, drive time and later jobs.', function () { fresh(); S.T = CALL + 5; go('today'); }, '#needs'],
    ['The schedule checks itself', 'Drag a job on top of another one. You’ll be told who will be late, and one button fixes it.', function () { calm(CALL + 5); go('plan'); }, '#board'],
    ['Customers book themselves in', 'Pick a time on the phone. Only times that really work are offered, and the job lands on the schedule.', function () { calm(CALL + 5); go('book'); }, '#bphone'],
    ['Everyone gets their own screen', 'On the first phone, check off the steps, sign and finish. The customer’s phone and your totals change right away.', function () { calm(640); S.tech = 'Ana'; go('linked'); }, '#tphone'],
    ['See what’s coming', 'Move the sliders to see what a price change or faster payments would do to your cash.', function () { calm(640); S.days = 20; S.price = 4; go('money'); }, '.fore'],
    ['Quotes in a couple of minutes', 'Add jobs, parts and labor, and the totals keep up. Send it, and the customer can add an option and accept from their phone.', function () { calm(640); if (!S.q.lines.length) { var n = S.q.no; S.q = sampleQuote(); S.q.no = n; } go('quote'); }, '.qwrap'],
    ['The day wraps itself up', 'At closing time you get the day’s figures and a short list for tomorrow, without adding anything up.', function () { calm(DAY1); go('eod'); }, '#eod'],
    ['Ask, then decide', 'Open the assistant and ask what happens if Marcus leaves early. It makes the plan, and you approve it.', function () { calm(640); go('plan'); }, '[data-do=ask]']
  ]
};
var story = 'all';
// The quote story uses its own quote, and keeps the visitor's in the list.
function storyQuote(step) {
  calm(640);
  if (!S.q.story) { if (S.q.lines.length || S.q.cust) S.qs.push(S.q); var n = Math.max.apply(null, allQ().map(function (q) { return q.no; })) + 1; S.q = sampleQuote(); S.q.no = n; S.q.story = true; }
  var q = S.q; q.picks = {}; q.booked = false; delete q.sentAt; delete q.acceptedAt; q.show = step ? 'phone' : 'paper';
  if (step >= 1) q.sentAt = S.T;
  if (step >= 2) { q.picks[3] = true; q.acceptedAt = S.T; }
  go('quote');
}
function unspot() { document.querySelectorAll('.spot').forEach(function (e) { e.classList.remove('spot'); }); }
// Highlight what the step is about and scroll it clear of the story card.
function aim() {
  if (tourAt < 0) return;
  var t = $('tour'), top = document.querySelector('.top'), e = document.querySelector(STORIES[story][tourAt][3]); unspot(); window.scrollTo(0, 0); if (!e) return; e.classList.add('spot');
  var side = e.closest('.sched'); if (side && e !== side && e.id !== 'board') side.scrollLeft = e.offsetLeft - 40;
  var room = t.getBoundingClientRect().top - 12, head = getComputedStyle(top).position === 'sticky' ? top.offsetHeight + 12 : 14, r = e.getBoundingClientRect();
  if (r.bottom > room) window.scrollBy(0, Math.min(r.bottom - room + 8, r.top - head));
}
function tour(i) {
  var L = STORIES[story], t = $('tour'); unspot(); tourAt = i; document.documentElement.classList.toggle('touring', i >= 0 && i < L.length);
  if (i < 0 || i >= L.length) { t.hidden = true; tourAt = -1; present(false); return; }
  pause(); put('toast', ''); var x = L[i], lastOne = i === L.length - 1; x[2](); put('toast', ''); t.hidden = false;
  put(t, '<h2 tabindex="-1">' + x[0] + '</h2><p>' + (typeof x[1] === 'function' ? x[1]() : x[1]) + '</p>' + (lastOne ? '<div class="row end">' + btn('What is it costing me?', 'costs') + btn('Plan my version', 'mine', undefined, 'pri') + '</div>' : '') + '<div class="row nav"><span class="m">' + (i + 1) + ' of ' + L.length + '</span><span class="row">' + btn(lastOne ? 'Close' : 'End', 'endtour') + (i ? btn('Back', 'step', i - 1) : '') + (lastOne ? '' : btn('Next', 'step', i + 1, 'pri')) + '</span></div>');
  aim();
  t.querySelector('h2').focus({ preventScroll: true });
}
function present(on) {
  document.documentElement.classList.toggle('present', on); put('present', on ? 'Stop presenting' : 'Present');
  var d = document, f = d.fullscreenElement || d.webkitFullscreenElement;
  try { if (on && !f) { var q = d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen, p = q && q.call(d.documentElement); if (p && p.catch) p.catch(function () {}); } else if (!on && f) (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch (e) { /* full screen isn't offered here; the larger view still works */ }
}

// ---------- Running it ----------
function biz() { return S.name || trade().name; }
var LOGO = ''; // a picture the visitor chose, shrunk to fit; never leaves the page
function initials() { return biz().replace(/\(sample\)/i, '').replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
function markOf() { return S.mark === 'own' && !LOGO ? trade().mark : S.mark || trade().mark; }
function logo(cls, m) { // the business's logo as a small square, for any screen
  m = m || markOf();
  if (m === 'own') return '<span class="lg own ' + (cls || '') + '"><img src="' + LOGO + '" alt=""></span>';
  if (m === 'initials') return '<span class="lg ' + (cls || '') + '"><b>' + esc(initials()) + '</b></span>';
  return '<span class="lg ' + (cls || '') + '"><svg viewBox="0 0 40 40" aria-hidden="true">' + MARKS[m][1] + '</svg></span>';
}
function brand() { var r = document.documentElement.style; r.setProperty('--accent', S.color); put('bizname', esc(biz())); put('logo', logo()); }
function shrink(file) { // read a picture on this device only, and keep a small copy
  if (!file || !/^image\//.test(file.type)) return say('That file isn’t a picture. Try a PNG, JPG or SVG.');
  var r = new FileReader();
  r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, 240 / Math.max(im.width || 240, im.height || 240)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round((im.width || 240) * k)); c.height = Math.max(1, Math.round((im.height || 240) * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); try { LOGO = c.toDataURL('image/png'); } catch (e) { LOGO = r.result; } S.mark = 'own'; brand(); yoursDlg(); draw(); }; im.onerror = function () { say('That picture couldn’t be opened. Try a PNG or JPG.'); }; im.src = r.result; };
  r.readAsDataURL(file);
}
function go(v) { if (S.demo && v !== 'start') { pause(); fresh(); } unspot(); S.view = v; var m = $('view'); m._h = null; put(m, SHELL[v]()); put('nav', Object.keys(VIEWS).map(function (k) { return '<button type="button" data-do="go" data-a="' + k + '" data-k="n' + k + '"' + (k === v ? ' aria-current="page"' : '') + '>' + VIEWS[k] + '</button>'; }).join('')); if ($('price')) { $('price').value = S.price; $('days').value = S.days; } if ($('techpick')) $('techpick').value = S.tech; draw(); }
function draw() { $('time').value = S.T; put('now', clock(S.T)); $('time').setAttribute('aria-valuetext', clock(S.T)); FILL[S.view](); count(); }
function pause() { clearInterval(playing); playing = null; put('play', 'Play the day'); }
function setTime(t) { var was = S.T; S.T = Math.max(DAY0, Math.min(DAY1, t)); draw(); if (was < CALL && S.T >= CALL && !S.jobs[14].tech && playing && !S.demo) { pause(); say('<b>Urgent call from Hillside Dental.</b> The clock is paused so you can decide who to send.'); } if (S.demo && S.T >= CALL + 14 && !S.jobs[14].tech) { give(S.jobs[14], bestFor(S.jobs[14])); draw(); } if (S.T >= DAY1) { pause(); if (was < DAY1 && !S.demo && S.view !== 'eod' && tourAt < 0) say('<b>Closing time.</b> The day’s report is ready. ' + btn('See the report', 'go', 'eod')); } }
function play() { if (playing) return pause(); if (S.T >= DAY1) S.T = DAY0; put('play', 'Pause'); playing = setInterval(function () { if (!held) setTime(S.T + 2); }, 400); }
function give(j, p) { save(); apply(p); j.gaveAt = S.T; }
var job = function (a) { return S.jobs[+a]; };
var DO = {
  go: function (a) { closeAll(); if ($('toast').querySelector('[data-do=go]')) put('toast', ''); go(a); window.scrollTo(0, 0); }, play: play, reset: function () { tour(-1); pause(); fresh(); talk = []; go(S.view === 'start' ? 'today' : S.view); say('Back to 10:05 AM.'); },
  story: function (a) { closeAll(); story = a; tour(0); }, step: function (a) { closeAll(); tour(+a); }, endtour: function () { tour(-1); },
  device: function (a) { show(a); }, present: function () { var on = !document.documentElement.classList.contains('present'); if (!on) return tour(-1); present(true); if (tourAt < 0) { story = 'all'; tour(0); } else aim(); },
  costs: function () { tour(-1); closeAll(); go('start'); $('costs').scrollIntoView(); var f = document.querySelector('[data-cost]'); f.focus({ preventScroll: true }); },
  mine: function () { closeAll(); mineDlg(); }, pick: function (a) { MINE[a] = !MINE[a]; count(); },
  slot: function (a) { S.bk.slot = +a; draw(); }, again: function () { S.bk = { type: 0, area: 0, slot: null, name: '', id: null }; draw(); },
  bookit: function () { var b = S.bk, a = AREAS[b.area], o = openings(a[1], a[2], TYPEMIN[b.type]).filter(function (x) { return x.t === b.slot; })[0]; if (!o) { b.slot = null; return draw(); } pause(); save(); b.id = S.jobs.length; S.jobs.push({ id: b.id, tech: o.who, cust: b.name.trim() || 'New customer', addr: a[0], type: b.type, start: o.t, dur: TYPEMIN[b.type], price: TYPEPRICE[b.type], x: a[1], y: a[2], checks: [false, false, false], bookedAt: S.T }); allQ().forEach(function (q) { if (q.no === b.quote) q.booked = true; }); draw(); say('<b>New booking for ' + o.who + ' at ' + clock(o.t) + '.</b> No one else had to move.'); }, yours: yoursDlg, ask: chat, closechat: function () { $('chat').close(); }, close: shut,
  job: function (a) { closeAll(); jobDlg(job(a)); }, fit: function (a) { closeAll(); fitDlg(job(a)); },
  give: function (a) { a = a.split(','); var j = job(a[0]), p = fit(j, a[1]); give(j, p); shut(); draw(); say('<b>' + a[1] + ' is going to ' + esc(j.cust) + '.</b> Arrival: ' + clock(p.start) + '. ' + (p.moves.length ? plural(p.moves.length, 'later job') + ' moved.' : 'No other jobs moved.')); },
  retime: function (t) { save(); var free = S.T, at = null; legs(t).forEach(function (o) { if (status(o.j) === 'booked') { var s = up5(free + trip(at || o.from, o.j)); if (s > o.j.start) o.j.start = s; } free = Math.max(free, ends(o.j)); at = o.j; }); draw(); say(t + '’s times now leave room for every drive.'); },
  move: function (a) { var j = job(a); save(); j.tech = $('mwho').value; j.start = +$('mat').value; shut(); draw(); say(esc(j.cust) + ' is now with ' + j.tech + ' at ' + clock(j.start) + '.'); },
  undo: function () { if (!undo.length) return say('There’s nothing to undo.'); S.jobs = undo.pop(); if (S.bk.id !== null && !S.jobs[S.bk.id]) S.bk.id = null; draw(); say('Undone.'); },
  early: earlyDlg, cover: function (t) { var c = coverFor(t); save(); S.jobs = c.jobs; S.log.push([S.T, t + '’s later jobs were shared out']); closeAll(); go('plan'); say('<b>' + plural(c.plan.length, 'job') + ' covered.</b> Undo is at the top of the schedule.'); },
  bill: function () { closeAll(); billDlg(); }, okbill: function () { unbilled().forEach(function (j) { j.billedAt = S.T; }); shut(); draw(); say('Bills approved. In this sample, nothing was sent.'); },
  remind: function (a) { closeAll(); remindDlg(+a); }, okremind: function (a) { S.reminded[a] = S.T; S.log.push([S.T, 'Reminder approved for ' + BILLS[a][0]]); shut(); draw(); say('Reminder approved. In this sample, nothing was sent.'); },
  order: function () { closeAll(); orderDlg(); }, okorder: function () { S.ordered = S.T; S.log.push([S.T, 'Parts order approved']); shut(); draw(); say('Order approved. In this sample, nothing was ordered.'); },
  mark: function (a) { S.mark = a; brand(); yoursDlg(); draw(); },
  color: function (a) { S.color = a; brand(); document.querySelectorAll('.sw button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.a === a); }); },
  qshow: function (a) { S.q.show = a; drawQuoteOut(); },
  qopen: function (a) { var t = S.qs.filter(function (q) { return q.no === +a; })[0]; closeAll(); if (t) { S.qs = S.qs.filter(function (q) { return q !== t; }); if (S.q.lines.length || S.q.cust) S.qs.push(S.q); S.q = t; } go('quote'); window.scrollTo(0, 0); },
  qnew: function () { var blank = !S.q.lines.length && !S.q.cust, n = blank ? S.q.no : Math.max.apply(null, allQ().map(function (q) { return q.no; })) + 1; if (!blank) S.qs.push(S.q); S.q = { no: n, cust: '', addr: '', area: 0, note: '', disc: 0, tax: S.q.tax, show: 'paper', picks: {}, n: 0, lines: [] }; go('quote'); var f = document.querySelector('[data-q=cust]'); if (f) f.focus(); say('Quote ' + qno() + ' started. Add a line to begin.'); },
  qadd: function (a, v) { var q = S.q, l = { id: q.n++, t: a, qty: 1, price: a === 'w' ? TYPEPRICE[v] : a === 'p' ? Math.round(COST[v] * 1.45) : a === 'l' ? LABOR : 0, auto: a === 'p' || a === 'l' }; if (a === 'w' || a === 'p') l.i = +v; q.lines.push(l); draw(); var f = document.querySelector('[data-k="' + (a === 'c' ? 'qn' : 'qq') + l.id + '"]'); if (f && a === 'c') f.focus(); },
  qdel: function (a) { var q = S.q, i = q.lines.map(function (l) { return l.id; }).indexOf(+a); if (i < 0) return; var gone = q.lines.splice(i, 1)[0]; delete q.picks[gone.id]; draw(); var n = q.lines[Math.min(i, q.lines.length - 1)]; var f = n ? document.querySelector('[data-k="qd' + n.id + '"]') : document.querySelector('[data-do=qadd]'); if (f) f.focus(); say(esc(lineName(gone) || 'Line') + ' removed.'); },
  qsend: function () { var q = S.q; if (!q.lines.length) return; q.sentAt = S.T; q.show = 'phone'; S.log.push([S.T, 'Quote ' + qno() + ' sent to ' + (q.cust || 'a customer')]); draw(); say('<b>Quote ' + qno() + ' is on the customer’s phone.</b> In this sample, nothing was sent.'); },
  qaccept: function () { var q = S.q; q.acceptedAt = S.T; S.log.push([S.T, (q.cust || 'A customer') + ' accepted quote ' + qno() + ' (' + money(qsum().total) + ')']); draw(); say('<b>' + esc(q.cust || 'The customer') + ' accepted ' + money(qsum().total) + '.</b> Book the work from the quote.'); },
  qq: function () { say('In a real build, the question would come to you as a message tied to this quote.'); },
  qbook: function (a) { if (a && +a !== S.q.no) DO.qopen(a); var q = S.q, w = q.lines.filter(function (l) { return l.t === 'w'; })[0]; S.bk = { type: w ? w.i : 0, area: q.area || 0, slot: null, name: (q.cust || '').slice(0, 32), id: null, quote: q.no }; closeAll(); go('book'); window.scrollTo(0, 0); say('The booking is filled in from the quote. Pick a time.'); },
  qcopy: function () { var t = quoteText(), ok = function () { say('Copied. Paste it into a text or email.'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { say('Copying isn’t allowed here. Try Email it instead.'); }); else say('Copying isn’t allowed here. Try Email it instead.'); },
  print: function (a) { if (a === 'quote' && S.q.show !== 'paper') { S.q.show = 'paper'; drawQuoteOut(); } var r = document.documentElement, src = document.querySelector('#view .doc'); if (!src) return; var out = $('printout') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'printout' })); out.innerHTML = src.outerHTML.replace(/ id="[^"]*"/g, ''); r.classList.add('printing'); var off = function () { r.classList.remove('printing'); out.innerHTML = ''; }; addEventListener('afterprint', off, { once: true }); try { window.print(); } catch (e) { off(); } },
  closeday: function () { pause(); setTime(DAY1); say('Closing time. Here’s the day.'); },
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
  else if (t.dataset.cost) { COSTS[t.dataset.cost] = t.value; drawCosts(); } else if (t.id === 'bkname') { pause(); S.bk.name = t.value; } else if (t.id === 'note') { NOTE = t.value; $('mail').href = request(); } else if (t.id === 'share') { SHARE = t.checked; $('mail').href = request(); } else if (t.dataset.mine) { MINE[t.dataset.mine] = t.checked; count(); $('mail').href = request(); }
  else if (t.dataset.q) { S.q[t.dataset.q] = t.type === 'checkbox' ? t.checked : t.value; syncEd(); drawQuoteOut(); }
  else if (t.dataset.pb) { S.pb[t.dataset.pb] = Math.max(0, +t.value || 0); var pb = $('qpb'); if (pb) pb._h = priceBook(); FILL.quote(); }
  else if (t.dataset.ql && t.dataset.ql !== 'opt') { var ql = S.q.lines.filter(function (l) { return l.id === +t.dataset.id; })[0]; if (ql) { ql[t.dataset.ql] = t.dataset.ql === 'name' ? t.value : t.value === '' ? '' : Math.max(0, +t.value); if (t.dataset.ql === 'price') { ql.auto = false; t.classList.remove('auto'); t.removeAttribute('title'); } var lt = document.querySelector('[data-lt="' + ql.id + '"]'); if (lt) lt.textContent = cents(amt(ql)); syncEd(); drawQuoteOut(); } }
  else if (t.id === 'yname') { S.name = t.value.trim(); brand(); var pv = document.querySelector('.pv b'); if (pv) pv.textContent = biz(); if (markOf() === 'initials') yoursDlg(); } else if (t.dataset.chk) { job(t.dataset.job).checks[+t.dataset.chk] = t.checked; draw(); }
});
document.addEventListener('change', function (e) { var t = e.target; if (t.dataset.qadd) { if (t.value !== '') DO.qadd(t.dataset.qadd, t.value); t.value = ''; return; } if (t.dataset.ql === 'opt') { var ol = S.q.lines.filter(function (l) { return l.id === +t.dataset.id; })[0]; ol.opt = t.checked; if (!t.checked) delete S.q.picks[ol.id]; draw(); return; } if (t.dataset.qpick) { S.q.picks[t.dataset.qpick] = t.checked; draw(); return; } if (t.dataset.qtier) { S.q.tier = +t.dataset.qtier; draw(); return; } if (t.dataset.bk) { S.bk[t.dataset.bk] = +t.value; S.bk.slot = null; draw(); } else if (t.id === 'techpick') { S.tech = t.value; draw(); } else if (t.id === 'ytrade') { S.trade = t.value; brand(); go(S.view); yoursDlg(); } else if (t.id === 'ylogo') shrink(t.files[0]); });
document.addEventListener('keydown', function (e) { if (tourAt < 0 || document.querySelector('dialog[open]') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; var n = STORIES[story].length; if (e.key === 'ArrowRight' && tourAt < n - 1) { e.preventDefault(); tour(tourAt + 1); } else if (e.key === 'ArrowLeft' && tourAt > 0) { e.preventDefault(); tour(tourAt - 1); } else if (e.key === 'Escape') tour(-1); });
['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { if (!(document.fullscreenElement || document.webkitFullscreenElement) && document.documentElement.classList.contains('present')) { document.documentElement.classList.remove('present'); put('present', 'Present'); } draw(); aim(); }); });
window.addEventListener('resize', function () { if (tourAt >= 0) aim(); });
document.addEventListener('submit', function (e) { e.preventDefault(); var q = $('askq').value.trim(); if (q) ask(q); });
$('dlg').addEventListener('close', function () { $('dlg')._h = null; draw(); });
$('chat').addEventListener('close', function () { $('chat')._h = null; });
var rs; window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(draw, 150); });
var outer = null; try { outer = window.parent !== window && window.parent.handoff ? window.parent : null; } catch (e) { /* framed by another site */ }
fresh(); S.demo = true; S.T = 470; brand(); marks();
if (outer) { document.documentElement.classList.add('framed'); takeover(outer.handoff()); if (S.demo && !matchMedia('(prefers-reduced-motion: reduce)').matches) play(); }
else {
  var want = new URLSearchParams(location.search), sv = want.get('show'), st = want.get('story');
  if (st && STORIES[st]) { S.demo = false; story = st; go('start'); tour(0); }
  else if (sv && VIEWS[sv] && sv !== 'start') { S.demo = false; if (sv === 'eod') calm(DAY1); else if (sv === 'today') S.T = 605; else calm(640); go(sv); }
  else { go('start'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play(); }
}
})();
