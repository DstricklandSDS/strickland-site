// The second live sample for Custom Solutions: a business with a front desk.
// Everything is made up and runs in the browser: nothing is saved or sent. Every
// screen is worked out from the appointment list and the time on the clock
// (minutes after midnight), so dragging the clock back undoes what came after.
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var money = function (n) { n = Math.round(n); return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US'); };
var cents = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
var plural = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };
var clock = function (t) { t = Math.round(t); var h = Math.floor(t / 60), m = t % 60; return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); };
var add = function (list, f) { return list.reduce(function (t, x) { return t + f(x); }, 0); };
var up15 = function (t) { return Math.ceil(t / 15) * 15; };

// ---------- The made-up business ----------
// Every kind uses the same service lengths, so one day's book fits all three.
var MINS = [45, 120, 30, 20, 150, 30];
var KINDS = {
  salon: { label: 'Salon', name: 'Maple Street Salon (sample)', staff: 'stylist', spot: 'chair', at: 'In the chair', mark: 'scissors', color: '#9D3D6B',
    svc: [['Haircut', 55], ['Color', 145], ['Blowout', 40], ['Beard trim', 25], ['Highlights', 185], ['Kids cut', 30]],
    goods: [['Shampoo', 24, 8], ['Styling cream', 19, 4], ['Hair oil', 28, 6]] },
  pets: { label: 'Pet grooming', name: 'Maple Street Pet Grooming (sample)', staff: 'groomer', spot: 'table', at: 'On the table', mark: 'paw', color: '#0E6E83',
    svc: [['Bath and brush', 55], ['Full groom', 95], ['Nail trim', 20], ['Ear cleaning', 15], ['De-shed treatment', 110], ['Puppy intro', 35]],
    goods: [['Pet shampoo', 18, 7], ['Treats, bag', 9, 12], ['Slicker brush', 16, 4]] },
  repair: { label: 'Device repair', name: 'Maple Street Device Repair (sample)', staff: 'tech', spot: 'bench', at: 'At the bench', mark: 'phone', color: '#334155',
    svc: [['Screen repair', 149], ['Laptop tune-up', 129], ['Battery swap', 89], ['Quick check', 25], ['Data recovery', 199], ['Port cleaning', 35]],
    goods: [['Phone case', 25, 8], ['Screen protector', 15, 5], ['Charging cable', 19, 9]] }
};
var MARKS = {
  scissors: '<circle cx="12.5" cy="27.5" r="4.6" stroke="#fff" stroke-width="2.8" fill="none"/><circle cx="27.5" cy="27.5" r="4.6" stroke="#fff" stroke-width="2.8" fill="none"/><path d="M15.5 24 29 7M24.5 24 11 7" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>',
  paw: '<ellipse cx="20" cy="26" rx="7.5" ry="6.5" fill="#fff"/><circle cx="10.5" cy="17.5" r="3.3" fill="#fff"/><circle cx="16" cy="11" r="3.3" fill="#fff"/><circle cx="24" cy="11" r="3.3" fill="#fff"/><circle cx="29.5" cy="17.5" r="3.3" fill="#fff"/>',
  phone: '<rect x="12" y="5" width="16" height="30" rx="3.5" stroke="#fff" stroke-width="2.8" fill="none"/><path d="M17.5 9.5h5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="29.5" r="1.8" fill="#fff"/>'
};
var COLORS = [['#9D3D6B', 'Plum'], ['#0E6E83', 'Teal'], ['#334155', 'Slate'], ['#2563EB', 'Blue'], ['#0F6B50', 'Green'], ['#A14A00', 'Orange']];
var STAFF = ['Priya', 'Sam', 'Lena', 'Theo'];
var DAY0 = 540, DAY1 = 1140, NOSHOW = 660, WALKIN = 760, LATE = 820;
var TIPS = [0, 15, 18, 20, 25];
// who, customer, service, start; flags: n = won't show up, l = running late, f = takes a no-show's spot from the waiting list
var BOOK = [
  ['Priya', 'A. Rivera', 0, 540], ['Priya', 'M. Chen', 1, 600], ['Priya', 'K. Patel', 2, 750], ['Priya', 'L. Brooks', 4, 810], ['Priya', 'S. Ward', 0, 990],
  ['Sam', 'D. Moore', 3, 540], ['Sam', 'T. Evans', 0, 590], ['Sam', 'J. Kim', 0, NOSHOW, 'n'], ['Sam', 'R. Shah', 0, 690, 'f'], ['Sam', 'N. Ali', 5, 780], ['Sam', 'C. Young', 1, 840], ['Sam', 'P. Hughes', 3, 1020],
  ['Lena', 'E. Scott', 2, 570], ['Lena', 'H. Lopez', 4, 630], ['Lena', 'G. Reed', 0, 840, 'l'], ['Lena', 'F. Diaz', 2, 930], ['Lena', 'O. Grant', 0, 1050],
  ['Theo', 'V. Price', 0, 690], ['Theo', 'I. Fox', 1, 900], ['Theo', 'W. Hale', 2, 1080]
];
var WAIT = [['R. Shah', 'Any time today'], ['B. Cole', 'After 3 PM'], ['Y. Ortiz', 'Saturday morning']];
var TOMORROW = 18, UNCONFIRMED = ['M. Grant at 9:00 AM', 'D. Lee at 10:30 AM'];

var S, playing = null, held = false;
function fresh() {
  var keep = S || { kind: 'salon', name: '', color: '' };
  S = { kind: keep.kind, name: keep.name, color: keep.color || KINDS[keep.kind].color, T: 615, view: 'today', demo: false, fill: true, remind: true,
    appts: BOOK.map(function (b, i) { return { id: i, who: b[0], cust: b[1], svc: b[2], start: b[3], dur: MINS[b[2]], noshow: b[4] === 'n', late: b[4] === 'l' ? 15 : 0, fill: b[4] === 'f', conf: i % 7 !== 3, tip: [18, 20, 15, 20, 25][i % 5], goods: i % 4 === 1 ? [0] : i % 6 === 2 ? [1] : [], rebook: i % 3 !== 0 }; }),
    walk: null, reg: null, bk: { svc: 0, who: '', slot: null, name: '', id: null } };
}
var kind = function () { return KINDS[S.kind]; };
var goal = function () { return Math.round(add(BOOK, function (b) { return kind().svc[b[2]][1]; }) * 1.1 / 100) * 100; }; // the day's book plus a little
var biz = function () { return S.name.trim() || kind().name; };
var svcName = function (a) { return kind().svc[a.svc][0]; };
var price = function (a) { return kind().svc[a.svc][1]; };
var hit = function (t) { return t !== undefined && t !== null && t <= S.T; };
var start = function (a) { return a.start + (a.late && S.T >= LATE ? a.late : 0); };
var end = function (a) { return start(a) + a.dur; };
var arrived = function (a) { return a.noshow ? undefined : a.inAt !== undefined ? a.inAt : a.walkin ? a.bookedAt : start(a) - 5; };
var paidAt = function (a) { return a.paidAt !== undefined ? a.paidAt : a.hold ? undefined : end(a) + 6; };
// What the front desk can see at this time: online bookings and walk-ins only once made, the waiting-list fill only if it's on.
function seen() { return S.appts.filter(function (a) { return (a.bookedAt === undefined || hit(a.bookedAt)) && (!a.fill || (S.fill && S.T >= NOSHOW + 12)); }); }
function status(a) {
  if (a.noshow) return S.T >= start(a) + 10 ? 'noshow' : 'booked';
  if (hit(paidAt(a))) return 'paid';
  if (S.T >= end(a)) return 'ready';
  if (S.T >= start(a)) return 'chair';
  if (hit(arrived(a))) return 'here';
  return 'booked';
}
var SAY = { booked: 'Booked', here: 'Checked in', chair: '', ready: 'Ready to pay', paid: 'Paid', noshow: 'No-show' };
var word = function (a) { var s = status(a); return s === 'chair' ? kind().at : SAY[s]; };
var is = function (s) { return seen().filter(function (a) { return status(a) === s; }); };
var cartOf = function (a) { return { svc: price(a), goods: add(a.goods, function (g) { return kind().goods[g][1]; }), tip: Math.round(price(a) * a.tip) / 100 }; };
var total = function (a) { var c = cartOf(a); return c.svc + c.goods + c.tip; };
var paid = function () { return is('paid'); };
var sales = function () { return add(paid(), function (a) { var c = cartOf(a); return c.svc + c.goods; }); };
var tips = function () { return add(paid(), function (a) { return cartOf(a).tip; }); };
function busyAt(who, t, d, skip) { return seen().some(function (a) { return a !== skip && a.who === who && !(a.noshow && S.T >= start(a) + 10) && t < end(a) && t + d > start(a); }); }
function spots(svc, who, from, n) { // open times that fit a service, earliest first
  var r = [], d = MINS[svc];
  for (var t = Math.max(DAY0, up15(from)); t + d <= DAY1 && r.length < (n || 12); t += 15) (who ? [who] : STAFF).some(function (w) { if (!busyAt(w, t, d)) { r.push({ t: t, who: w }); return true; } return false; });
  return r;
}
function stock(g, but) { return Math.max(0, kind().goods[g][2] - add(seen().filter(function (a) { return a === but || status(a) === 'paid'; }), function (a) { return a.goods.filter(function (x) { return x === g; }).length; })); }
var walkWaiting = function () { return S.T >= WALKIN && !S.walk && S.T < WALKIN + 25; };

// ---------- Drawing helpers ----------
function put(el, html) { // only touch the page when something changed, and keep the keyboard's place
  if (typeof el === 'string') el = $(el);
  if (!el || el._h === html) return;
  var k = document.activeElement && el.contains(document.activeElement) && document.activeElement.getAttribute('data-k');
  el._h = html; el.innerHTML = html;
  if (k) { var n = el.querySelector('[data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true }); }
}
function btn(text, act, arg, cls) { return '<button type="button" class="b ' + (cls || '') + '" data-do="' + act + '"' + (arg !== undefined ? ' data-a="' + esc(arg) + '"' : '') + ' data-k="' + esc(act + (arg === undefined ? '' : arg)) + '">' + text + '</button>'; }
function say(t) { put('toast', '<div>' + t + '</div>'); clearTimeout(say.t); say.t = setTimeout(function () { put('toast', ''); }, t.indexOf('<button') < 0 ? 5500 : 12000); }
function logo(cls) { return '<span class="lg ' + (cls || '') + '"><svg viewBox="0 0 40 40" aria-hidden="true">' + MARKS[kind().mark] + '</svg></span>'; }
function brand() { document.documentElement.style.setProperty('--accent', S.color); put('bizname', esc(biz())); put('logo', logo()); }
var head = function (t, s, x) { return '<div class="head"><div><h1>' + t + '</h1><p class="m">' + s + '</p></div>' + (x || '') + '</div>'; };
var li = function (b, s, x, cls) { return '<li' + (cls ? ' class="' + cls + '"' : '') + '><div><b>' + b + '</b><span>' + s + '</span></div>' + (x || '') + '</li>'; };
var EMPTY = function (t) { return '<li class="calm"><div><span>' + t + '</span></div></li>'; };

function tiles() {
  var s = sales(), here = is('here').length + (walkWaiting() ? 1 : 0);
  return [['Sales today', money(s), '<div class="meter"><i style="width:' + Math.min(100, s / goal() * 100) + '%"></i></div><span>' + (s >= goal() ? 'Past the ' + money(goal()) + ' goal' : money(goal() - s) + ' to reach ' + money(goal())) + ', plus ' + money(tips()) + ' in tips</span>'],
    [kind().at + ' now', String(is('chair').length), '<span>of ' + STAFF.length + ' ' + kind().staff + 's</span>'],
    ['Waiting', String(here), '<span>' + (here ? 'Checked in and waiting' : 'Nobody waiting') + '</span>'],
    ['Ready to pay', String(is('ready').length), '<span>' + (is('ready').length ? money(add(is('ready'), total)) + ' at the desk' : 'Nobody waiting to pay') + '</span>']
  ].map(function (t) { return '<div><dt>' + t[0] + '</dt><dd><b>' + t[1] + '</b>' + t[2] + '</dd></div>'; }).join('');
}
function board() {
  var hrs = []; for (var h = 9; h < 19; h++) hrs.push('<span>' + clock(h * 60).replace(':00', '') + '</span>');
  var x = function (t) { return ((t - DAY0) / (DAY1 - DAY0) * 100).toFixed(2) + '%'; };
  return '<div class="board fd"><div class="hours">' + hrs.join('') + '</div>' + STAFF.map(function (w) {
    return '<div class="lane"><b>' + w + '</b><div class="track">' + seen().filter(function (a) { return a.who === w; }).map(function (a) {
      var s = status(a);
      return '<button type="button" class="job ' + s + (a.online ? ' online' : '') + '" data-do="appt" data-a="' + a.id + '" style="left:' + x(start(a)) + ';width:calc(' + x(DAY0 + (s === 'noshow' ? 25 : a.dur)) + ' - 3px)" aria-label="' + esc(a.cust + ', ' + svcName(a) + ' at ' + clock(start(a)) + ', ' + word(a)) + '"><b>' + esc(a.cust) + '</b><span>' + svcName(a) + '</span></button>';
    }).join('') + '</div></div>';
  }).join('') + (S.T > DAY0 && S.T < DAY1 ? '<i class="nowline" style="left:calc(var(--side) + (100% - var(--side)) * ' + ((S.T - DAY0) / (DAY1 - DAY0)).toFixed(4) + ')"></i>' : '') + '</div>';
}
function desk() {
  var wait = is('here').map(function (a) { return li(esc(a.cust) + ' <span class="m">' + svcName(a) + '</span>', 'Checked in at ' + clock(arrived(a)) + ', with ' + a.who + ' at ' + clock(start(a))); });
  if (walkWaiting()) wait.unshift(li('Walk-in <span class="m">wants a ' + kind().svc[0][0].toLowerCase() + '</span>', 'Arrived at ' + clock(WALKIN) + '. Leaves at ' + clock(WALKIN + 25) + ' if nobody can take them.', btn('Find a spot', 'walkin', undefined, 'pri'), 'hot'));
  var pay = is('ready').map(function (a) { return li(esc(a.cust) + ' <span class="m">' + money(total(a)) + '</span>', svcName(a) + ' with ' + a.who + ', finished at ' + clock(end(a)), btn('Check out', 'checkout', a.id, 'pri')); });
  var next = seen().filter(function (a) { return status(a) === 'booked' && start(a) >= S.T - 10; }).sort(function (a, b) { return start(a) - start(b); }).slice(0, 4).map(function (a) {
    var late = a.late && S.T >= LATE;
    return li(clock(start(a)) + ' ' + esc(a.cust), svcName(a) + ' with ' + a.who + (late ? '. Texted: running 15 minutes late' : a.conf ? '. Confirmed by text' : '. Hasn’t confirmed'), start(a) - S.T <= 30 && !a.noshow ? btn('Check in', 'checkin', a.id) : '', late ? 'late' : '');
  });
  return '<section class="card"><h2>Waiting</h2><ul class="list">' + (wait.join('') || EMPTY('Nobody is waiting.')) + '</ul></section>' +
    '<section class="card"><h2>Ready to pay</h2><ul class="list">' + (pay.join('') || EMPTY('Nobody is waiting to pay.')) + '</ul></section>' +
    '<section class="card"><h2>Coming up</h2><ul class="list">' + (next.join('') || EMPTY('No more appointments today.')) + '</ul></section>';
}
function history() {
  var f = [], A = seen(), K = kind();
  f.push([DAY0 - 1, 'Reminder texts went out last night. ' + A.filter(function (a) { return !a.bookedAt && a.conf; }).length + ' people confirmed.']);
  A.forEach(function (a) {
    if (a.online) f.push([a.bookedAt, esc(a.cust) + ' booked a ' + svcName(a).toLowerCase() + ' online for ' + clock(start(a)) + '.']);
    if (a.walkin) f.push([a.bookedAt, 'Walk-in seated with ' + a.who + ' at ' + clock(start(a)) + '.']);
    if (a.noshow) { if (S.T >= start(a) + 10) f.push([start(a) + 10, esc(a.cust) + ' didn’t show for ' + clock(start(a)) + '. ' + (S.fill ? 'Texted the waiting list.' : 'The spot stayed empty.')]); return; }
    if (a.fill) f.push([NOSHOW + 12, esc(a.cust) + ' took the ' + clock(start(a)) + ' spot from the waiting list.']);
    if (a.late) f.push([LATE, esc(a.cust) + ' texted: running 15 minutes late. Moved to ' + clock(a.start + a.late) + '. Nobody else had to move.']);
    if (hit(paidAt(a))) f.push([paidAt(a), esc(a.cust) + ' paid ' + money(total(a)) + ' with ' + money(cartOf(a).tip) + ' tip' + (a.goods.length ? ', and bought ' + a.goods.map(function (g) { return K.goods[g][0].toLowerCase(); }).join(' and ') : '') + '.' + (a.rebook ? ' Next visit booked.' : '')]);
    else if (S.T >= end(a)) f.push([end(a), esc(a.cust) + ' is ready to pay.']);
  });
  if (S.T >= WALKIN && !S.walk && S.T >= WALKIN + 25) f.push([WALKIN + 25, 'A walk-in left after 25 minutes. Nobody had a spot.']);
  if (S.T >= WALKIN && (S.walk || S.T < WALKIN + 25)) f.push([WALKIN, 'A walk-in came in for a ' + K.svc[0][0].toLowerCase() + '.']);
  if (S.T >= DAY1) f.push([DAY1, 'Closed. Reminder texts are going out for tomorrow’s ' + TOMORROW + ' appointments.']);
  return f.filter(function (x) { return x[0] <= S.T; }).sort(function (a, b) { return b[0] - a[0]; });
}
var feed = function () { var h = history(); return h.length ? h.slice(0, 30).map(function (x) { return '<li><time>' + clock(Math.max(x[0], DAY0 - 120)).replace(/^8:59 AM$/, 'Last night') + '</time><span>' + x[1] + '</span></li>'; }).join('') : ''; };

// ---------- Screens ----------
var VIEWS = { start: 'Start', today: 'Front desk', book: 'Booking', register: 'Checkout', eod: 'End of day' };
var SHELL = {
  start: function () {
    return '<div class="open"><div><h1>What makes the front desk hard?</h1><p class="m">Pick one and watch the day handle it. The business is made up.</p><div class="probs">' +
      [['noshow', 'People don’t show up', 'And the empty time is money you don’t get back.'], ['walkin', 'The door and the phone never stop', 'Walk-ins, late arrivals and calls, all at once.'], ['checkout', 'Checkout is slow, and nobody rebooks', 'People leave without a next visit on the calendar.']].map(function (p) { return '<button type="button" data-do="prob" data-a="' + p[0] + '"><b>' + p[1] + '</b><span>' + p[2] + '</span></button>'; }).join('') +
      '</div><div class="row">' + btn('Let me explore', 'go', 'today', 'pri') + '<a class="b" href="sample-dashboard.html">See the service business sample</a></div></div>' +
      '<section class="card"><h2>Make it look like yours</h2><p class="m">Pick a kind of business. The services, prices and logo change with it.</p><div class="kinds" role="group" aria-label="Kind of business">' + Object.keys(KINDS).map(function (k) { var o = KINDS[k]; return '<button type="button" data-do="kind" data-a="' + k + '" aria-pressed="' + (S.kind === k) + '" style="--accent:' + o.color + '"><span class="lg"><svg viewBox="0 0 40 40" aria-hidden="true">' + MARKS[o.mark] + '</svg></span><b>' + o.label + '</b><span>' + o.svc.slice(0, 3).map(function (s) { return s[0]; }).join(', ') + '</span></button>'; }).join('') + '</div>' +
      '<div class="stack"><label class="f">Business name<input id="fdname" maxlength="32" autocomplete="off" placeholder="' + esc(kind().name) + '" value="' + esc(S.name) + '" data-k="fdname"></label><div><p class="f">Color</p><div class="sw" role="group" aria-label="Color">' + COLORS.map(function (c) { return '<button type="button" data-do="color" data-a="' + c[0] + '" style="background:' + c[0] + '" aria-label="' + c[1] + '" aria-pressed="' + (S.color === c[0]) + '"></button>'; }).join('') + '</div></div></div></section></div>';
  },
  today: function () { return head('Front desk', 'Press Play the day, or drag the clock, and watch people arrive, sit down, pay and rebook.', '<div class="row">' + btn('Book someone', 'go', 'book') + btn('Open checkout', 'go', 'register') + '</div>') + '<dl class="tiles" id="tiles"></dl><section class="card sched" tabindex="0" aria-label="Today’s appointments" id="board"></section><div class="fdesk"><div class="col" id="desk"></div><section class="card"><h2>What happened</h2><ol class="feed" id="feed"></ol></section></div>'; },
  book: function () { return head('Online booking', 'Book on the customer’s phone. Open times come from the real day, and the booking lands on the front desk at once.') + '<div class="booking"><section><div class="who"><h2>What the customer sees</h2></div><div class="phone" id="bphone"></div></section><div class="col"><section class="card"><h2>Waiting list</h2><ul class="list" id="wait"></ul><label class="chk"><input type="checkbox" data-set="fill"' + (S.fill ? ' checked' : '') + '>When someone doesn’t show, text the waiting list</label><label class="chk"><input type="checkbox" data-set="remind"' + (S.remind ? ' checked' : '') + '>Send reminder texts the night before</label></section><section class="card sched" tabindex="0" aria-label="Today’s appointments" id="board"></section></div></div>'; },
  register: function () { return head('Checkout', 'Add what they bought, a tip and their next visit. The receipt shows up on their phone.') + '<div class="booking reg"><section><div class="who"><h2>Their receipt</h2></div><div class="phone" id="rphone"></div></section><div class="col"><section class="card"><h2>Ready to pay</h2><div id="queue"></div></section><section class="card" id="cart"></section></div></div>'; },
  eod: function () { return head('End of day', 'Worked out from the live day. It keeps up as the clock moves.', '<div class="row"><span id="eodskip"></span><button type="button" class="b" data-do="print">Print or save as PDF</button><a class="b" id="eodmail" href="mailto:">Email it to me</a></div>') + '<article class="card doc report" id="eod" aria-label="End-of-day report"></article>'; }
};
function bookPhone() {
  var b = S.bk, K = kind(), done = b.id !== null && S.appts[b.id], o = spots(b.svc, b.who, S.T + 30);
  if (done) return '<header>' + logo('sm') + '<div><b>You’re booked</b>' + esc(biz()) + '</div></header><div class="in"><div class="box"><b>' + esc(done.cust) + ', see you at ' + clock(start(done)) + '</b><span>' + svcName(done) + ' with ' + done.who + '. We’ll text you a reminder.</span></div>' + btn('Book another', 'again') + '</div>';
  return '<header>' + logo('sm') + '<div><b>Book a visit</b>' + esc(biz()) + '</div></header><div class="in"><label class="f">What do you need?<select data-bk="svc" data-k="bksvc">' + K.svc.map(function (s, i) { return '<option value="' + i + '"' + (i === b.svc ? ' selected' : '') + '>' + s[0] + ', ' + money(s[1]) + '</option>'; }).join('') + '</select></label>' +
    '<label class="f">With<select data-bk="who" data-k="bkwho"><option value="">Anyone</option>' + STAFF.map(function (w) { return '<option' + (w === b.who ? ' selected' : '') + '>' + w + '</option>'; }).join('') + '</select></label>' +
    '<div><p class="f">Today</p><p class="m">About ' + MINS[b.svc] + ' minutes</p></div><div class="slots" role="group" aria-label="Open times">' + (o.length ? o.map(function (x) { return '<button type="button" data-do="slot" data-a="' + x.t + ',' + x.who + '" aria-pressed="' + (b.slot === x.t + ',' + x.who) + '">' + clock(x.t) + (b.who ? '' : '<small>' + x.who + '</small>') + '</button>'; }).join('') : '<p class="m">Nothing open today. Join the waiting list and we’ll text you.</p>') + '</div>' +
    '<label class="f">Your name<input id="bkname" maxlength="32" autocomplete="off" placeholder="First name and last initial" data-k="bkname" value="' + esc(b.name) + '"></label>' + btn(b.slot ? 'Book ' + clock(+b.slot.split(',')[0]) : 'Pick a time', 'bookit', undefined, 'pri').replace('<button', b.slot ? '<button' : '<button disabled') + '</div>';
}
function cart() {
  var a = S.reg !== null && S.appts[S.reg], K = kind();
  if (!a || status(a) !== 'ready') return '<div class="empty"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="9" width="26" height="22" rx="3"/><path d="M7 16h26M12 25h6"/></svg><b>Nobody selected</b><span>Pick someone who is ready to pay.</span></div>';
  var c = cartOf(a);
  return '<h2>' + esc(a.cust) + ' <span class="m">with ' + a.who + '</span></h2><ul class="lines"><li><span>' + svcName(a) + '</span><b>' + cents(c.svc) + '</b></li>' + a.goods.map(function (g, i) { return '<li><span>' + K.goods[g][0] + ' <button type="button" class="x2" data-do="ungood" data-a="' + i + '" data-k="ug' + i + '" aria-label="Remove ' + K.goods[g][0] + '">×</button></span><b>' + cents(K.goods[g][1]) + '</b></li>'; }).join('') + '</ul>' +
    '<div class="row goods">' + K.goods.map(function (g, i) { var n = stock(i, a); return btn('+ ' + g[0] + ' ' + money(g[1]) + ' <small>' + (n ? n + ' left' : 'Sold out') + '</small>', 'good', i, 'add').replace('<button', n ? '<button' : '<button disabled'); }).join('') + '</div>' +
    '<p class="f">Tip for ' + a.who + '</p><div class="seg" role="group" aria-label="Tip">' + TIPS.map(function (t) { return '<button type="button" class="b" data-do="tip" data-a="' + t + '" data-k="tip' + t + '" aria-pressed="' + (a.tip === t) + '">' + (t ? t + '%' : 'None') + '</button>'; }).join('') + '</div>' +
    '<label class="chk"><input type="checkbox" data-reb="1" data-k="reb"' + (a.rebook ? ' checked' : '') + '>Book their next visit in ' + (a.svc === 1 || a.svc === 4 ? 8 : 5) + ' weeks, same time, with ' + a.who + '</label>' +
    '<dl class="tot"><dt>Services and items</dt><dd>' + cents(c.svc + c.goods) + '</dd><dt>Tip</dt><dd>' + cents(c.tip) + '</dd><dt class="gt">Total</dt><dd class="gt">' + cents(total(a)) + '</dd></dl>' +
    '<div class="row">' + btn('Charge ' + cents(total(a)), 'charge', undefined, 'pri') + btn('Not now', 'unhold') + '</div>';
}
function receipt() {
  var a = S.reg !== null && S.appts[S.reg], K = kind(), last = paid().sort(function (x, y) { return paidAt(y) - paidAt(x); })[0];
  var show = a && (status(a) === 'ready' || status(a) === 'paid') ? a : last;
  if (!show) return '<header>' + logo('sm') + '<div><b>Receipts</b>' + esc(biz()) + '</div></header><div class="in"><p class="m">The receipt shows up here when someone pays.</p></div>';
  var c = cartOf(show), ok = status(show) === 'paid', wk = show.svc === 1 || show.svc === 4 ? 8 : 5;
  return '<header>' + logo('sm') + '<div><b>' + (ok ? 'Thank you, ' + esc(show.cust) + '!' : 'Your total') + '</b>' + esc(biz()) + '</div></header><div class="in"><div><p class="big">' + cents(total(show)) + '</p><p class="m">' + (ok ? 'Paid at ' + clock(paidAt(show)) : 'Not paid yet') + '</p></div><ul class="plines"><li><span>' + svcName(show) + '</span><b>' + cents(c.svc) + '</b></li>' + show.goods.map(function (g) { return '<li><span>' + K.goods[g][0] + '</span><b>' + cents(K.goods[g][1]) + '</b></li>'; }).join('') + '<li><span>Tip for ' + show.who + '</span><b>' + cents(c.tip) + '</b></li></ul>' +
    (show.rebook ? '<div class="box"><b>Next visit: ' + wk + ' weeks from today, ' + clock(start(show)) + '</b><span>With ' + show.who + '. We’ll text you two days before.</span></div>' : '<div class="box m">No next visit booked.</div>') + '<p class="m small">Sample receipt. Nothing was charged.</p></div>';
}
var tomorrow = function () {
  var r = [], low = kind().goods.map(function (g, i) { return [g, stock(i)]; }).filter(function (x) { return x[1] <= 2; });
  r.push(['Two people haven’t confirmed', UNCONFIRMED.join(' and ') + '. Their reminder goes out again at 9 AM.', '', true]);
  low.forEach(function (x) { r.push(['Running low on ' + x[0][0].toLowerCase(), plural(x[1], 'left') + '. Order more before the weekend.', '']); });
  var walked = S.T >= WALKIN + 25 && !S.walk; if (walked) r.push(['A walk-in left without being seen', 'Thursdays around 1 PM could use one more ' + kind().staff + '.', '']);
  var noreb = paid().filter(function (a) { return !a.rebook; }); if (noreb.length) r.push(['Follow up with ' + plural(noreb.length, 'person', 'people') + ' who didn’t rebook', noreb.slice(0, 3).map(function (a) { return a.cust; }).join(', ') + (noreb.length > 3 ? ' and more' : '') + '. A text in a week brings many back.', '']);
  return r;
};
function report() {
  var close = S.T >= DAY1, P = paid(), A = seen(), s = sales(), g = add(P, function (a) { return cartOf(a).goods; });
  var per = STAFF.map(function (w) { var m = P.filter(function (a) { return a.who === w; }); return { w: w, n: m.length, e: add(m, function (a) { return cartOf(a).svc + cartOf(a).goods; }), t: add(m, function (a) { return cartOf(a).tip; }) }; }), top = Math.max.apply(null, per.map(function (p) { return p.e; }).concat([1]));
  var reb = P.filter(function (a) { return a.rebook; }).length, r = tomorrow(), ns = S.appts.filter(function (a) { return a.noshow && S.T >= start(a) + 10; }).length;
  var lead = P.length ? 'The team saw ' + plural(P.length, 'customer') + ' and took in ' + money(s) + ', plus ' + money(tips()) + ' in tips. ' + (ns ? (S.fill && S.T >= NOSHOW + 12 ? 'The one no-show was filled from the waiting list within 15 minutes. ' : 'One no-show left a gap. ') : '') + (P.length ? Math.round(reb / P.length * 100) + '% left with their next visit booked.' : '') : 'Nobody has paid yet. The report fills in as the day goes on.';
  return '<header class="dh">' + logo('big') + '<div><b>' + esc(biz()) + '</b><span>Thursday, end of day</span></div><div class="dn"><span class="chip' + (close ? ' ok' : '') + '">' + (close ? 'Closed at ' + clock(DAY1) : 'So far, at ' + clock(S.T)) + '</span></div></header><p class="lead">' + lead + '</p>' +
    '<dl class="tiles"><div><dt>Sales</dt><dd><b>' + money(s) + '</b><div class="meter"><i style="width:' + Math.min(100, s / goal() * 100) + '%"></i></div><span>Goal ' + money(goal()) + '. Items: ' + money(g) + '</span></dd></div><div><dt>Appointments kept</dt><dd><b>' + P.length + ' of ' + A.length + '</b><span>' + plural(ns, 'no-show') + (S.walk ? ', 1 walk-in' : '') + '</span></dd></div><div><dt>Rebooked</dt><dd><b>' + (P.length ? Math.round(reb / P.length * 100) : 0) + '%</b><span>' + plural(reb, 'next visit') + ' on the calendar</span></dd></div><div><dt>Tips</dt><dd><b>' + money(tips()) + '</b><span>Split by ' + kind().staff + ' below</span></dd></div></dl>' +
    '<div class="two even"><section><h2>By ' + kind().staff + '</h2>' + (P.length ? '<ul class="hb">' + per.map(function (p) { return '<li><span>' + p.w + ' <span class="m">' + plural(p.n, 'visit') + ', ' + money(p.t) + ' tips</span></span><i style="width:' + Math.max(1, p.e / top * 100) + '%"></i><b>' + money(p.e) + '</b></li>'; }).join('') + '</ul>' : '<p class="empty slim">Each person’s sales and tips show here once someone pays.</p>') + '</section>' +
    '<section><h2>Needs attention tomorrow</h2><ul class="list">' + r.map(function (x) { return '<li' + (x[3] ? ' class="hot"' : '') + '><div><b>' + x[0] + '</b><span>' + x[1] + '</span></div></li>'; }).join('') + '</ul></section></div><footer>Sample report. The business, people and numbers are made up.</footer>';
}
function reportText() {
  var P = paid(); return [biz(), 'End of day (sample)', '', 'Sales: ' + money(sales()), 'Tips: ' + money(tips()), 'Customers seen: ' + P.length, 'Rebooked: ' + P.filter(function (a) { return a.rebook; }).length, '', 'Tomorrow:'].concat(tomorrow().map(function (x) { return '- ' + x[0] + '. ' + x[1]; })).concat(['', 'Sample report. The business, people and numbers are made up.']).join('\r\n');
}
var FILL = {
  start: function () {},
  today: function () { put('tiles', tiles()); put('desk', desk()); put('feed', feed()); put('board', board()); },
  book: function () { put('bphone', bookPhone()); put('board', board()); put('wait', WAIT.map(function (w, i) { var took = i === 0 && S.fill && S.T >= NOSHOW + 12; return li(esc(w[0]), took ? 'Took the 11:30 AM spot with Sam' : w[1], took ? '<span class="chip ok">Booked</span>' : '', took ? 'calm' : ''); }).join('')); },
  register: function () {
    var R = is('ready'), nx = seen().filter(function (a) { return status(a) !== 'paid' && status(a) !== 'noshow' && end(a) > S.T; }).sort(function (a, b) { return end(a) - end(b); })[0];
    put('queue', R.length ? '<div class="row">' + R.map(function (a) { return '<button type="button" class="b" data-do="checkout" data-a="' + a.id + '" aria-pressed="' + (S.reg === a.id) + '">' + esc(a.cust) + ' <span class="m">' + money(total(a)) + '</span></button>'; }).join('') + '</div>' : '<p class="m">Nobody is ready to pay.' + (nx ? ' Next: ' + esc(nx.cust) + ' at ' + clock(end(nx)) + '. ' : ' ') + '</p>' + (nx ? btn('Skip to ' + clock(end(nx)), 'skipto', end(nx)) : ''));
    if (S.reg === null && R.length) { S.reg = R[0].id; R[0].hold = true; }
    put('cart', cart()); put('rphone', receipt());
  },
  eod: function () { put('eod', report()); put('eodskip', S.T < DAY1 ? btn('Skip to closing time', 'skipto', DAY1) : ''); var m = $('eodmail'); if (m) m.href = 'mailto:?subject=' + encodeURIComponent('End of day: ' + biz()) + '&body=' + encodeURIComponent(reportText()); }
};

// ---------- The clock ----------
function go(v) { S.view = v; var m = $('view'); m._h = null; put(m, SHELL[v]()); put('nav', Object.keys(VIEWS).map(function (k) { return '<button type="button" data-do="go" data-a="' + k + '"' + (k === v ? ' aria-current="page"' : '') + '>' + VIEWS[k] + '</button>'; }).join('')); draw(); }
function draw() { $('time').value = S.T; put('now', clock(S.T)); $('time').setAttribute('aria-valuetext', clock(S.T)); FILL[S.view](); }
function pause() { clearInterval(playing); playing = null; put('play', 'Play the day'); }
function play() { if (playing) return pause(); if (S.T >= DAY1) S.T = DAY0; put('play', 'Pause'); playing = setInterval(function () { if (!held) setTime(S.T + 2); }, 400); }
function setTime(t) {
  var was = S.T; S.T = Math.max(DAY0, Math.min(DAY1, t));
  var past = function (x) { return was < x && S.T >= x; };
  if (past(NOSHOW + 10)) say('<b>J. Kim didn’t show up.</b> ' + (S.fill ? 'Three people on the waiting list just got a text.' : 'Texting the waiting list is off, so the spot stays empty.'));
  if (past(NOSHOW + 12) && S.fill) say('<b>R. Shah took the 11:30 AM spot.</b> They were first to reply. The hole in Sam’s morning is gone.');
  if (past(LATE)) say('<b>G. Reed is running 15 minutes late.</b> Moved to 2:15 PM. Nobody else had to move.');
  if (past(WALKIN) && !S.walk && S.T < WALKIN + 25) { if (S.demo) walkIn(); else { pause(); say('<b>A walk-in wants a ' + kind().svc[0][0].toLowerCase() + '.</b> The clock is paused. ' + btn('Find a spot', 'walkin')); } }
  if (past(DAY1)) { pause(); if (S.view !== 'eod') say('<b>Closing time.</b> The day’s report is ready. ' + btn('See the report', 'go', 'eod')); }
  draw();
}
function walkIn() {
  var o = spots(0, '', S.T, 1)[0]; if (!o || o.t > S.T + 30) { say('<b>Nobody is free for 30 minutes.</b> They can wait or join the waiting list.'); return; }
  var a = { id: S.appts.length, who: o.who, cust: 'Walk-in', svc: 0, start: Math.max(o.t, S.T), dur: MINS[0], walkin: true, bookedAt: S.T, tip: 20, goods: [], rebook: true, conf: true };
  S.appts.push(a); S.walk = a.id; draw(); say('<b>' + o.who + ' can take the walk-in at ' + clock(a.start) + '.</b> They’re on the front desk now.');
}

// ---------- Actions ----------
var DO = {
  go: function (a) { if ($('toast').querySelector('[data-do=go]')) put('toast', ''); go(a); window.scrollTo(0, 0); },
  play: play,
  reset: function () { pause(); fresh(); go(S.view === 'start' ? 'today' : S.view); say('Back to 10:15 AM.'); },
  prob: function (a) {
    pause(); fresh();
    if (a === 'noshow') { S.T = 650; go('today'); say('<b>Watch Sam’s 11:00 AM.</b> J. Kim won’t show up. Press Play and see what happens next.'); play(); }
    else if (a === 'walkin') { S.T = 748; go('today'); say('<b>It’s lunchtime, and the book is almost full.</b> Keep an eye on the door.'); play(); }
    else { S.T = 588; go('register'); say('<b>A. Rivera is done.</b> Add a product, pick a tip, book their next visit, then charge it.'); }
    window.scrollTo(0, 0);
  },
  kind: function (a) { S.kind = a; S.color = KINDS[a].color; brand(); $('view')._h = null; go('start'); },
  color: function (a) { S.color = a; brand(); $('view')._h = null; go('start'); },
  appt: function (a) {
    var x = S.appts[+a], s = status(x);
    if (s === 'ready') { DO.checkout(a); return; }
    say('<b>' + esc(x.cust) + ': ' + svcName(x) + ' with ' + x.who + '</b> ' + clock(start(x)) + ' to ' + clock(end(x)) + '. ' + word(x) + (s === 'paid' ? ', ' + money(total(x)) + '.' : '.'));
  },
  checkin: function (a) { var x = S.appts[+a]; x.inAt = S.T; draw(); say('<b>' + esc(x.cust) + ' is checked in.</b> ' + x.who + ' got a text.'); },
  checkout: function (a) { var x = S.appts[+a]; x.hold = true; delete x.paidAt; S.reg = x.id; go('register'); },
  unhold: function () { var x = S.appts[S.reg]; if (x) x.hold = false; S.reg = null; draw(); },
  good: function (a) { var x = S.appts[S.reg]; if (x && x.goods.length < 6 && stock(+a, x) > 0) { x.goods = x.goods.concat([+a]); draw(); } },
  ungood: function (a) { var x = S.appts[S.reg]; if (x) { x.goods = x.goods.filter(function (g, i) { return i !== +a; }); draw(); } },
  tip: function (a) { var x = S.appts[S.reg]; if (x) { x.tip = +a; draw(); } },
  charge: function () { var x = S.appts[S.reg]; if (!x) return; pause(); x.paidAt = S.T; S.reg = null; draw(); say('<b>' + esc(x.cust) + ' paid ' + cents(total(x)) + '.</b> ' + (x.rebook ? 'Their next visit is on the calendar.' : 'No next visit booked.') + ' The receipt is on their phone.'); },
  skipto: function (a) { setTime(+a); },
  walkin: function () { put('toast', ''); walkIn(); },
  slot: function (a) { S.bk.slot = a; draw(); },
  again: function () { S.bk = { svc: 0, who: '', slot: null, name: '', id: null }; draw(); },
  bookit: function () {
    var b = S.bk; if (!b.slot) return; var p = b.slot.split(','), t = +p[0], w = p[1];
    if (busyAt(w, t, MINS[b.svc]) || t < S.T) { b.slot = null; draw(); return; }
    pause(); b.id = S.appts.length; S.appts.push({ id: b.id, who: w, cust: b.name.trim() || 'New customer', svc: b.svc, start: t, dur: MINS[b.svc], online: true, bookedAt: S.T, tip: 20, goods: [], rebook: true, conf: true });
    draw(); say('<b>New booking for ' + w + ' at ' + clock(t) + '.</b> It’s on the front desk, and a reminder is set.');
  },
  print: function () { window.print(); },
  device: function (a) { show(a); }
};

// ---------- iPhone and iPad ----------
var device = '';
window.handoff = function () { pause(); return JSON.stringify(S); };
window.takeover = function (j) { S = JSON.parse(j); brand(); go(S.view); };
function real() { return matchMedia('(pointer: coarse)').matches && innerWidth < 1400; }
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
  if (!d) { var back = f && f.contentWindow.handoff && f.contentWindow.handoff(); device = ''; b.hidden = true; b.textContent = ''; document.documentElement.classList.remove('benched'); if (back) window.takeover(back); marks(); return; }
  window.scrollTo(0, 0); device = d;
  if (!f) { pause(); document.documentElement.classList.add('benched'); b.hidden = false; b.innerHTML = '<div><iframe src="sample-front-desk.html" title="The live sample at device size"></iframe></div>'; }
  fitBench(); marks();
}
window.addEventListener('resize', function () { fitBench(); marks(); });

// ---------- Events ----------
document.addEventListener('click', function (e) { var b = e.target.closest('[data-do]'); if (b && !b.disabled && DO[b.dataset.do]) DO[b.dataset.do](b.dataset.a); });
document.addEventListener('pointerdown', function () { held = true; }); document.addEventListener('pointerup', function () { held = false; }); document.addEventListener('pointercancel', function () { held = false; });
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.id === 'time') { pause(); setTime(+t.value); }
  else if (t.id === 'fdname') { S.name = t.value.slice(0, 32); brand(); }
  else if (t.id === 'bkname') S.bk.name = t.value.slice(0, 32);
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.dataset.bk) { S.bk[t.dataset.bk] = t.dataset.bk === 'svc' ? +t.value : t.value; S.bk.slot = null; draw(); }
  else if (t.dataset.set) { S[t.dataset.set] = t.checked; draw(); }
  else if (t.dataset.reb) { var x = S.appts[S.reg]; if (x) { x.rebook = t.checked; draw(); } }
});
var rs; window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(draw, 150); });
var outer = null; try { outer = window.parent !== window && window.parent.handoff ? window.parent : null; } catch (e) { /* framed by another site */ }
fresh(); brand(); marks();
if (outer) { document.documentElement.classList.add('framed'); window.takeover(outer.handoff()); }
else { var sv = new URLSearchParams(location.search).get('show'); if (sv === 'eod') S.T = DAY1; if (sv && VIEWS[sv]) go(sv); else go('start'); }
})();
