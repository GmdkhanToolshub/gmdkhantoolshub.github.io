/* GM portal artwork: an original vector banner for each portal (a lit building with three work bays) and the small icon set.
   Drawn in code, so it is sharp on any screen, tiny to load and works offline. */
(function () {
  'use strict';
  var ICONS = {
    home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5', chart: 'M4 20h16M7 20v-7M12 20V7M17 20v-10',
    coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9c-1-1.6-5.5-1.6-5.5.6 0 2.6 5.8 1.4 5.8 4.4 0 2.2-4.6 2.4-6 .6M12 6v12', box: 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10', percent: 'M6 18L18 6M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3 2.5 3 5', alert: 'M12 4l9 16H3zM12 10v4M12 17h.01', check: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6', refresh: 'M20 11a8 8 0 1 0-2.3 6M20 5v6h-6', cross: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z'
  };
  function icon(name, cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', cls || 'gm-ico'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    p.setAttribute('d', ICONS[name] || ICONS.chart); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.appendChild(p); return s;
  }
  function iconFor(label) {
    var l = label.toLowerCase();
    if (/value|fee|revenue|cost|sales|takings|money|moved|amount|bill/.test(l)) return 'coin';
    if (/hour|day|wait|turnaround|minute|late/.test(l)) return 'clock';
    if (/overdue|delay|low|cancel|return|no-show|expiry|reject|approval/.test(l)) return 'alert';
    if (/rate|share|%|won|booked|pass|reported/.test(l)) return 'percent';
    if (/patient|student|doctor|employee|attendance|records|enquir/.test(l)) return 'people';
    return 'box';
  }

  /* ---------- banner ---------- */
  var R = function (x, y, w, h, fill, r, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '"' + (extra || '') + '/>'; };
  var C = function (x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; };
  var P = function (d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; };
  var carton = function (x, y, s) { return R(x, y, s, s, '#D99A52', 2) + R(x + s * .4, y, s * .2, s, '#B97A35') + R(x, y, s, 3, '#F0BC7C'); };

  /* what stands inside a bay: 150 wide, floor at y=228 */
  var BAY = {
    boxes: function (x) { var o = ''; [[14, 196], [46, 196], [30, 164], [92, 196], [124, 196], [108, 164]].forEach(function (p) { o += carton(x + p[0], p[1], 30); }); return o; },
    shelves: function (x) { var o = ''; for (var r = 0; r < 3; r++) { o += R(x + 10, 150 + r * 30, 130, 4, '#6B4A2B'); for (var k = 0; k < 6; k++) o += R(x + 14 + k * 21, 128 + r * 30 + (k % 3) * 3, 15, 22 - (k % 3) * 3, ['#D99A52', '#C9834A', '#E3AE6B'][(k + r) % 3], 2); } return o; },
    bed: function (x) { return R(x + 22, 190, 108, 18, '#fff', 5) + R(x + 22, 174, 14, 40, '#9DB4D8', 4) + R(x + 40, 178, 30, 13, '#BFD8FF', 6) + R(x + 68, 186, 62, 14, '#3FA7E0', 6) + R(x + 30, 208, 6, 20, '#6E86AD') + R(x + 116, 208, 6, 20, '#6E86AD') + R(x + 104, 128, 4, 46, '#6E86AD') + R(x + 96, 122, 20, 26, '#E8F4FF', 5) + P('M' + (x + 106) + ' 148v26', 'none', ' stroke="#3FA7E0" stroke-width="2"') + R(x + 44, 134, 40, 26, '#0F2147', 4) + P('M' + (x + 48) + ' 148h8l4-8 6 15 5-7h9', 'none', ' stroke="#4ADE80" stroke-width="2.5"'); },
    room: function (x) { return R(x + 18, 150, 18, 64, '#7A5230', 5) + R(x + 30, 188, 104, 24, '#F8FAFF', 6) + R(x + 36, 176, 30, 15, '#FFFFFF', 6) + R(x + 70, 184, 64, 20, '#B83B5E', 5) + R(x + 34, 212, 7, 16, '#5B3A22') + R(x + 122, 212, 7, 16, '#5B3A22') + C(x + 130, 152, 11, '#FDE68A') + R(x + 128, 162, 4, 24, '#9DB4D8') + R(x + 48, 130, 52, 32, '#1E3A5F', 3) + P('M' + (x + 52) + ' 156l14-14 10 8 9-9 11 15z', '#7FC0FF'); },
    pills: function (x) { var o = BAY.shelves(x); o = o.replace(/#D99A52/g, '#4FC3F7').replace(/#C9834A/g, '#81E6A1').replace(/#E3AE6B/g, '#F8B4D9'); return o + R(x + 58, 190, 36, 38, '#fff', 6) + P('M' + (x + 71) + ' 198h10v7h7v10h-7v7h-10v-7h-7v-10h7z', '#E5484D'); },
    lab: function (x) { var flask = function (fx, col) { return P('M' + fx + ' 160h12v18l16 34a8 8 0 0 1-7 12h-30a8 8 0 0 1-7-12l16-34z', '#E8F4FF') + P('M' + (fx - 8) + ' 200h28l7 14a6 6 0 0 1-5 8h-32a6 6 0 0 1-5-8z', col) + R(fx - 2, 156, 16, 5, '#9DB4D8', 2); }; return flask(x + 30, '#4ADE80') + flask(x + 76, '#A78BFA') + R(x + 112, 170, 8, 54, '#E8F4FF', 4) + R(x + 112, 196, 8, 28, '#38BDF8', 4) + R(x + 126, 180, 8, 44, '#E8F4FF', 4) + R(x + 126, 204, 8, 20, '#FBBF24', 4) + R(x + 10, 224, 134, 6, '#6B4A2B'); },
    desk: function (x) { return R(x + 36, 152, 78, 48, '#0F2147', 5) + P('M' + (x + 44) + ' 188l14-14 12 7 20-22 12 9', 'none', ' stroke="#38BDF8" stroke-width="3"') + R(x + 71, 200, 8, 10, '#6E86AD') + R(x + 20, 208, 110, 8, '#B9814B', 3) + R(x + 28, 216, 6, 12, '#7A5230') + R(x + 116, 216, 6, 12, '#7A5230') + C(x + 122, 198, 8, '#4ADE80') + R(x + 118, 202, 8, 6, '#E8F4FF'); },
    screen: function (x) { var o = R(x + 16, 136, 118, 76, '#0F2147', 6); [26, 44, 36, 58, 50].forEach(function (h, i) { o += R(x + 28 + i * 20, 200 - h, 12, h, ['#38BDF8', '#4ADE80', '#A78BFA', '#FBBF24', '#38BDF8'][i], 3); }); return o + R(x + 70, 212, 10, 16, '#6E86AD'); },
    tables: function (x) { var t = function (tx) { return R(tx, 196, 48, 7, '#fff', 3) + R(tx + 21, 203, 6, 25, '#7A5230') + C(tx + 14, 188, 6, '#F87171') + C(tx + 33, 189, 7, '#FBBF24') + R(tx - 9, 200, 7, 28, '#A855F7', 3) + R(tx + 50, 200, 7, 28, '#A855F7', 3); }; return t(x + 16) + t(x + 88) + C(x + 75, 140, 10, '#FDE68A') + R(x + 74, 112, 2, 20, '#6E86AD'); },
    machine: function (x) { var gear = function (gx, gy, r, col) { var o = C(gx, gy, r, col) + C(gx, gy, r * .38, '#0F2147'); for (var a = 0; a < 8; a++) o += '<rect x="' + (gx - 4) + '" y="' + (gy - r - 6) + '" width="8" height="9" rx="2" fill="' + col + '" transform="rotate(' + a * 45 + ' ' + gx + ' ' + gy + ')"/>'; return o; }; return R(x + 12, 196, 126, 14, '#475A85', 7) + C(x + 22, 203, 7, '#9DB4D8') + C(x + 128, 203, 7, '#9DB4D8') + carton(x + 30, 172, 24) + carton(x + 92, 172, 24) + gear(x + 58, 144, 18, '#FBBF24') + gear(x + 96, 150, 13, '#38BDF8') + R(x + 24, 210, 8, 18, '#475A85') + R(x + 118, 210, 8, 18, '#475A85'); },
    classroom: function (x) { var o = R(x + 20, 132, 110, 56, '#14532D', 5) + P('M' + (x + 32) + ' 150h46M' + (x + 32) + ' 164h70', 'none', ' stroke="#D1FAE5" stroke-width="3" stroke-linecap="round"'); [20, 62, 104].forEach(function (d) { o += R(x + d, 208, 30, 7, '#B9814B', 2) + R(x + d + 4, 215, 4, 13, '#7A5230') + R(x + d + 22, 215, 4, 13, '#7A5230') + C(x + d + 15, 198, 8, '#F2C29B'); }); return o; },
    house: function (x) { return P('M' + (x + 24) + ' 176l50-40 50 40z', '#EF6C4D') + R(x + 36, 176, 76, 52, '#F1F5FF', 3) + R(x + 64, 196, 20, 32, '#3B82F6', 3) + R(x + 44, 188, 14, 14, '#FBBF24', 2) + R(x + 90, 188, 14, 14, '#FBBF24', 2) + C(x + 134, 204, 12, '#22C55E') + R(x + 132, 212, 4, 16, '#7A5230'); },
    rooms: function (x) { var o = R(x + 28, 132, 94, 96, '#F1F5FF', 4); for (var r = 0; r < 3; r++) for (var k = 0; k < 4; k++) o += R(x + 36 + k * 21, 142 + r * 22, 13, 14, (r + k) % 3 ? '#FBBF24' : '#3B82F6', 2); return o + R(x + 64, 208, 22, 20, '#7A5230', 3); }
  };
  function vehicle(kind) {
    if (kind === 'ambulance') return R(40, 168, 132, 62, '#fff', 9) + P('M172 180h30l22 24v26h-52z', '#E8F0FF') + P('M178 186h22l15 17h-37z', '#7FC0FF') + P('M92 180h16v13h13v16h-13v13H92v-13H79v-16h13z', '#E5484D') + R(40, 222, 184, 8, '#E5484D') + R(150, 160, 16, 8, '#38BDF8', 3) + C(78, 232, 15, '#0B1020') + C(78, 232, 6, '#94A3B8') + C(192, 232, 15, '#0B1020') + C(192, 232, 6, '#94A3B8');
    if (kind === 'truck') return R(24, 140, 158, 84, '#E8EEF9', 5) + R(24, 140, 158, 9, '#BFCBE4', 4) + carton(138, 184, 34) + carton(138, 150, 34) + carton(104, 184, 34) + P('M188 166h34l24 30v32h-58z', '#2F6FE0') + P('M196 172h22l17 22h-39z', '#BFE0FF') + R(20, 224, 228, 6, '#334A7A') + [58, 96, 214].map(function (x) { return C(x, 232, 15, '#0B1020') + C(x, 232, 6, '#94A3B8'); }).join('');
    return R(52, 178, 118, 50, '#38BDF8', 14) + P('M82 178l16-24h50l20 24z', '#7DD3FC') + P('M92 176l10-16h16v16zM124 160h20l14 16h-34z', '#0F2147') + R(52, 204, 140, 24, '#2F6FE0', 8) + C(84, 230, 15, '#0B1020') + C(84, 230, 6, '#94A3B8') + C(164, 230, 15, '#0B1020') + C(164, 230, 6, '#94A3B8');
  }
  function person(kind) {
    var coat = kind === 'medic' ? '#F8FAFF' : kind === 'worker' ? '#F97316' : '#3B82F6', o = R(1136, 172, 40, 56, coat, 12) + R(1141, 222, 12, 20, '#1E2A52') + R(1161, 222, 12, 20, '#1E2A52') + C(1156, 154, 17, '#F2C29B') + P('M1139 150a17 17 0 0 1 34 0z', '#3B2A22');
    if (kind === 'worker') o += P('M1136 150a20 17 0 0 1 40 0z', '#FACC15') + R(1132, 148, 48, 5, '#FACC15', 2) + R(1146, 174, 6, 52, '#FDE68A') + R(1162, 174, 6, 52, '#FDE68A');
    if (kind === 'medic') o += P('M1151 186h8v7h7v8h-7v7h-8v-7h-7v-8h7z', '#E5484D') + P('M1143 174q13 22 26 0', 'none', ' stroke="#64748B" stroke-width="2.5"');
    return o + R(1108, 188, 34, 24, '#0F2147', 4) + R(1112, 192, 26, 16, '#38BDF8', 2) + R(1132, 190, 12, 26, coat, 6);
  }
  /* slug: [vehicle, person, [scene, title, note] x3] */
  var SCENES = {
    hospital: ['ambulance', 'medic', ['bed', 'Admissions', 'Wards and beds'], ['pills', 'Pharmacy', 'Stock and expiry'], ['lab', 'Laboratory', 'Samples and reports']],
    clinic: ['ambulance', 'medic', ['desk', 'Reception', 'Appointments'], ['bed', 'Consulting', 'Doctors'], ['pills', 'Billing', 'Fees collected']],
    pharmacy: ['van', 'medic', ['pills', 'Counter', 'Dispensing'], ['shelves', 'Stock', 'Reorder levels'], ['screen', 'Expiry', 'At-risk lines']],
    laboratory: ['ambulance', 'medic', ['desk', 'Collection', 'Samples'], ['lab', 'Testing', 'Processing'], ['screen', 'Reporting', 'Turnaround']],
    'sales-performance': ['van', 'office', ['desk', 'Orders', 'Booked'], ['boxes', 'Dispatch', 'Delivered'], ['screen', 'Targets', 'By region']],
    'supply-chain': ['truck', 'worker', ['boxes', 'Loading', 'Dispatch'], ['shelves', 'Unloading', 'Receiving'], ['screen', 'Tracking', 'Delays and risk']],
    retail: ['van', 'office', ['shelves', 'Shop floor', 'Stores'], ['desk', 'Checkout', 'Receipts'], ['screen', 'Baskets', 'Returns']],
    manufacturing: ['truck', 'worker', ['machine', 'Production', 'Lines'], ['screen', 'Downtime', 'Stoppages'], ['boxes', 'Quality', 'First-time pass']],
    'hr-workforce': ['van', 'office', ['desk', 'Attendance', 'Daily record'], ['classroom', 'Teams', 'Departments'], ['screen', 'Overtime', 'Hours and cost']],
    financial: ['van', 'office', ['desk', 'Ledger', 'Entries'], ['screen', 'Accounts', 'Movement'], ['rooms', 'Approvals', 'Overdue']],
    hotel: ['van', 'office', ['desk', 'Front desk', 'Bookings'], ['room', 'Rooms', 'Occupancy'], ['tables', 'Dining', 'Guests']],
    education: ['van', 'office', ['classroom', 'Classes', 'Attendance'], ['desk', 'Accounts', 'Fees'], ['screen', 'Campuses', 'Compare']],
    'real-estate': ['van', 'office', ['house', 'Projects', 'Inventory'], ['desk', 'Enquiries', 'Follow-up'], ['screen', 'Pipeline', 'Bookings']],
    restaurant: ['van', 'office', ['tables', 'Dine in', 'Orders'], ['shelves', 'Kitchen', 'Preparation'], ['screen', 'Delivery', 'Delays']],
    ecommerce: ['truck', 'worker', ['desk', 'Online', 'Orders'], ['boxes', 'Packing', 'Dispatch'], ['screen', 'Returns', 'By category']],
    crm: ['van', 'office', ['desk', 'Leads', 'New enquiries'], ['classroom', 'Meetings', 'Proposals'], ['screen', 'Pipeline', 'Won and lost']],
    inventory: ['truck', 'worker', ['shelves', 'Warehouses', 'Stock lines'], ['boxes', 'Receiving', 'Suppliers'], ['screen', 'Levels', 'Low and out']],
    executive: ['van', 'office', ['screen', 'Overview', 'All functions'], ['desk', 'Teams', 'Daily work'], ['boxes', 'Operations', 'Stock and supply']]
  };
  var PHOTO = { hospital: 'hospital', executive: 'business', 'hr-workforce': 'hr', 'sales-performance': 'sales', 'clinic': 'clinic', 'pharmacy': 'pharmacy', 'laboratory': 'laboratory', 'supply-chain': 'supply-chain', 'retail': 'retail', 'manufacturing': 'manufacturing', 'financial': 'financial', 'hotel': 'hotel', 'restaurant': 'restaurant', 'real-estate': 'real-estate', 'education': 'education', 'ecommerce': 'ecommerce' };
  var TITLE = { clinic: ['Your clinic day at a glance', 'Visits, waiting time and collections'], pharmacy: ['Stock that never surprises you', 'Dispensing, reorder and expiry'], laboratory: ['Results on time, every time', 'Samples, turnaround and fees'], 'supply-chain': ['Know about delays first', 'Shipments, lanes and freight cost'], retail: ['Every store, one picture', 'Baskets, takings and returns'], manufacturing: ['Find the stoppages that cost most', 'Output, downtime and quality'], financial: ['Money in view, not in files', 'Accounts, overdue and approvals'], hotel: ['Rooms and revenue, tonight', 'Bookings, channels and cancellations'], restaurant: ['What sells, and what waits', 'Orders, best sellers and delays'], 'real-estate': ['From first enquiry to booking', 'Projects, visits and pipeline'], education: ['Attendance and fees together', 'Classes, campuses and collections'], ecommerce: ['See what really got delivered', 'Channels, returns and cities'], hospital: ['Hospital operations, live in one view', 'Patients, beds, pharmacy and laboratory'], business: ['Your whole business, one view', 'Every function behind one summary'], hr: ['People, attendance and performance', 'See patterns before payroll day'], sales: ['Targets, regions and delivery', 'From booked order to delivered value'] };
  var base = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/js\/scene\.js.*$/, 'img/cine/') : '';
  var CHIP = [['#0E3A86', '#38A5FF'], ['#0B5A3B', '#34E58A'], ['#3E2393', '#A98BFF']];
  var uid = 0;
  function banner(slug) {
    var s = SCENES[slug] || SCENES.executive, id = 'gm' + (++uid), o = '';
    var key = PHOTO[slug], inline = key && window.GM_CINE && window.GM_CINE[key];
    if (key && (inline || base)) {
      var chips = [2, 3, 4].map(function (i, n) { return '<span class="gm-chip" style="--c:' + CHIP[n][1] + '"><b>' + s[i][1] + '</b><small>' + s[i][2] + '</small></span>'; }).join('');
      var src = inline || base + key + '-1200.webp';
      var set = inline ? '' : ' srcset="' + base + key + '-720.webp 720w, ' + base + key + '-1200.webp 1200w, ' + base + key + '-1920.webp 1920w" sizes="100vw"';
      return '<div class="gm-photo"><img src="' + src + '"' + set + ' alt="Photograph: ' + [s[2][1], s[3][1], s[4][1]].join(', ') + '" width="1920" height="1000" decoding="async"><div class="gm-words"><p>' + TITLE[key][0] + '</p><span>' + TITLE[key][1] + '</span></div><div class="gm-chips">' + chips + '</div></div>';
    }
    o += '<defs><linearGradient id="' + id + 'k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071A45"/><stop offset="1" stop-color="#1C4A8F"/></linearGradient><linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7B0"/><stop offset="1" stop-color="#C98A45"/></linearGradient></defs>';
    o += R(0, 0, 1200, 270, 'url(#' + id + 'k)');
    [[40, 28], [112, 54], [196, 22], [268, 66], [1020, 40], [1090, 20], [1170, 62], [980, 70]].forEach(function (p, i) { o += C(p[0], p[1], i % 3 ? 1.4 : 2.2, '#CFE3FF'); });
    o += P('M268 62L600 14l332 48v178H268z', '#1B3468') + P('M268 62L600 14l332 48v10L600 25 268 72z', '#3C5C9E');
    for (var x = 286; x < 920; x += 22) o += R(x, 74, 3, 164, '#16305F');
    o += R(0, 240, 1200, 30, '#14244B') + R(0, 240, 1200, 3, '#3C5C9E');
    for (var i = 0; i < 3; i++) {
      var bx = 296 + i * 218, bay = s[2 + i];
      o += R(bx, 104, 172, 136, 'url(#' + id + 'l)', 4) + R(bx, 104, 172, 12, '#34508B') + R(bx - 5, 100, 182, 6, '#4E6FB2', 2);
      o += '<g>' + BAY[bay[0]](bx + 11) + '</g>';
      o += R(bx - 3, 38, 178, 54, CHIP[i][0], 10, ' stroke="' + CHIP[i][1] + '" stroke-width="2.5"') + C(bx + 27, 65, 17, CHIP[i][1]) + '<g transform="translate(' + (bx + 15) + ' 53)"><path d="' + ICONS[['box', 'check', 'chart'][i]] + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>';
      o += '<text x="' + (bx + 52) + '" y="62" font-family="Inter,Segoe UI,sans-serif" font-size="17" font-weight="800" fill="#fff">' + bay[1] + '</text><text x="' + (bx + 52) + '" y="80" font-family="Inter,Segoe UI,sans-serif" font-size="11.5" fill="#D6E4FF">' + bay[2] + '</text>';
      o += R(bx - 16, 206, 7, 34, '#FACC15', 2);
    }
    [[262, 214, 20], [962, 206, 26], [1062, 214, 20]].forEach(function (t) { o += R(t[0] - 3, t[1], 6, 28, '#6B4A2B') + C(t[0], t[1] - 6, t[2], '#1F8A4C') + C(t[0] - 6, t[1] - 14, t[2] * .6, '#2FBF6B'); });
    o += vehicle(s[0]) + person(s[1]);
    return '<svg class="gm-banner" viewBox="0 0 1200 270" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: ' + [s[2][1], s[3][1], s[4][1]].join(', ') + '">' + o + '</svg>';
  }
  window.GMScene = { banner: banner, icon: icon, iconFor: iconFor };
})();
