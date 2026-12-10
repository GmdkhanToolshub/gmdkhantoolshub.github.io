/* GM Hospital Intelligence: synthetic demonstration data. Every person, number and amount here is made up.
   Used by the browser demo and by the server's Excel export, so exports can never contain real patient data. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.HospitalData = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TOP = [['General Medicine', 640], ['Cardiology', 420], ['Orthopedics', 360], ['Pediatrics', 280], ['Gynecology', 210]];
  var OTHER = ['General Surgery', 'ENT', 'Neurology', 'Dermatology', 'Urology', 'Dentistry', 'Ophthalmology', 'Pulmonology', 'Gastroenterology', 'Nephrology'];
  var TOTAL_PATIENTS = 3842, DOCTORS = 58, BEDS = 120, OCCUPIED = 90;
  var FIRST_M = ['Ahmed', 'Bilal', 'Usman', 'Hamza', 'Zain', 'Faisal', 'Imran', 'Kashif', 'Omar', 'Saad', 'Asad', 'Waqas', 'Danish', 'Fahad', 'Junaid'];
  var FIRST_F = ['Ayesha', 'Sana', 'Fatima', 'Hira', 'Maryam', 'Zainab', 'Amna', 'Sadia', 'Nida', 'Rabia', 'Mahnoor', 'Iqra', 'Sidra', 'Aqsa', 'Bushra'];
  var LAST = ['Khan', 'Ahmed', 'Raza', 'Iqbal', 'Malik', 'Sheikh', 'Butt', 'Chaudhry', 'Qureshi', 'Siddiqui', 'Hussain', 'Javed', 'Aslam', 'Farooq', 'Abbasi'];
  var CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'];

  function rng(seed) { return function () { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }; }
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }
  function addDays(day, n) { var p = day.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n); return iso(d); }

  function build(today) {
    today = today || iso(new Date());
    var R = rng(20261210), pick = function (a) { return a[Math.floor(R() * a.length)]; };
    var person = function () { var f = R() < 0.5; return { name: pick(f ? FIRST_F : FIRST_M) + ' ' + pick(LAST), gender: f ? 'Female' : 'Male' }; };
    var departments = TOP.map(function (t) { return t[0]; }).concat(OTHER);

    var deptRows = departments.map(function (n, i) { return { id: 'DEP-' + pad(i + 1, 2), name: n, floor: 'Floor ' + (1 + i % 4), head: '', status: 'Active' }; });

    var doctors = [], i, p;
    var named = ['Dr. A. Qureshi', 'Dr. S. Khan', 'Dr. R. Malik', 'Dr. P. Raza'], namedDept = ['Cardiology', 'Gynecology', 'Orthopedics', 'Pediatrics'];
    for (i = 0; i < DOCTORS + 4; i++) {
      p = person();
      doctors.push({ id: 'DOC-' + pad(i + 1, 3), name: i < 4 ? named[i] : 'Dr. ' + p.name, department: i < 4 ? namedDept[i] : departments[i % departments.length],
        days: pick(['Mon to Fri', 'Mon, Wed, Fri', 'Tue, Thu, Sat', 'Mon to Sat']), hours: pick(['09:00 - 14:00', '14:00 - 20:00', '10:00 - 16:00']), fee: 1500 + 500 * Math.floor(R() * 6),
        status: i >= DOCTORS ? 'On leave' : 'Active' });
    }
    deptRows.forEach(function (d) { var h = doctors.filter(function (x) { return x.department === d.name; })[0]; d.head = h ? h.name : ''; });

    /* patients: the five largest departments match the dashboard chart; the rest share what is left */
    var plan = [];
    TOP.forEach(function (t) { for (var k = 0; k < t[1]; k++) plan.push(t[0]); });
    for (i = 0; plan.length < TOTAL_PATIENTS; i++) plan.push(OTHER[i % OTHER.length]);
    /* 224 joined in the last 30 days and 200 in the 30 before, so the card shows a 12% rise */
    var joined = function (n) { var k = (n * 19) % TOTAL_PATIENTS; return k < 224 ? -(k % 30) : k < 424 ? -30 - (k % 30) : -61 - Math.floor(R() * 640); };
    var patients = plan.map(function (dept, n) {
      var q = person();
      return { id: 'PT-' + pad(10001 + n, 5), name: q.name, gender: q.gender, age: 1 + Math.floor(R() * 80), phone: '0300-000' + pad(n % 10000, 4), city: pick(CITIES), department: dept, registered: addDays(today, joined(n)), status: 'Active' };
    });

    var firstFour = [['Ahmed Raza', 'Dr. A. Qureshi', 'Cardiology', '10:00', 'Completed'], ['Ayesha Khan', 'Dr. S. Khan', 'Gynecology', '10:30', 'In Progress'], ['Bilal Ahmed', 'Dr. R. Malik', 'Orthopedics', '11:00', 'Scheduled'], ['Sana Iqbal', 'Dr. P. Raza', 'Pediatrics', '11:30', 'Scheduled']];
    var rest = [], appointments = [], aid = 0;
    var add = function (row) { row.id = 'APT-' + pad(++aid, 5); appointments.push(row); };
    var todayStatus = { Completed: 78 - 1, Scheduled: 32 - 2, 'In Progress': 10 - 1, Cancelled: 6 };
    Object.keys(todayStatus).forEach(function (s) { for (var k = 0; k < todayStatus[s]; k++) rest.push(s); });
    firstFour.forEach(function (f, n) { var pt = patients[n]; pt.name = f[0]; pt.department = pt.department; add({ patientId: pt.id, patient: f[0], doctor: f[1], department: f[2], date: today, time: f[3], status: f[4] }); });
    rest.forEach(function (s, n) {
      var pt = patients[10 + n], doc = doctors[n % DOCTORS], hour = 8 + (n % 12);
      add({ patientId: pt.id, patient: pt.name, doctor: doc.name, department: doc.department, date: today, time: pad(hour, 2) + ':' + (n % 2 ? '30' : '00'), status: s });
    });
    /* the six earlier days, so the trend and date ranges have something to show */
    [60, 90, 95, 105, 110, 117].forEach(function (count, k) {
      var day = addDays(today, k - 6);
      for (var n = 0; n < count; n++) { var pt = patients[200 + ((k * 300 + n) % 3600)], doc = doctors[(n + k) % DOCTORS]; add({ patientId: pt.id, patient: pt.name, doctor: doc.name, department: doc.department, date: day, time: pad(8 + n % 12, 2) + ':' + (n % 2 ? '30' : '00'), status: n % 12 === 0 ? 'Cancelled' : 'Completed' }); }
    });

    var wards = ['General Ward', 'Private Rooms', 'ICU', 'Maternity', 'Children'], sizes = [48, 30, 12, 18, 12], beds = [], b = 0;
    wards.forEach(function (w, wi) { for (var k = 0; k < sizes[wi]; k++) beds.push({ id: 'BED-' + pad(++b, 3), ward: w, number: w.charAt(0) + '-' + pad(k + 1, 2), patient: '', since: '', status: 'Available' }); });
    for (i = 0; i < OCCUPIED; i++) { var at = (i * 4) % BEDS; while (beds[at].status === 'Occupied') at = (at + 1) % BEDS; beds[at].status = 'Occupied'; beds[at].patient = patients[500 + i].name; beds[at].since = addDays(today, -Math.floor(R() * 6)); }

    var services = ['Consultation', 'Laboratory tests', 'Radiology', 'Room charges', 'Pharmacy', 'Procedure'];
    var invoices = [];
    for (i = 0; i < 180; i++) { var pt = patients[(i * 17) % patients.length]; var amount = 1500 + 250 * Math.floor(R() * 90); invoices.push({ id: 'INV-' + pad(i + 1, 5), patient: pt.name, department: pt.department, service: pick(services), date: addDays(today, -Math.floor(R() * 30)), amount: amount, status: R() < 0.7 ? 'Paid' : (R() < 0.6 ? 'Unpaid' : 'Partially paid') }); }

    var meds = [['Paracetamol 500mg', 'Tablet'], ['Amoxicillin 500mg', 'Capsule'], ['Omeprazole 20mg', 'Capsule'], ['Metformin 500mg', 'Tablet'], ['Amlodipine 5mg', 'Tablet'], ['Salbutamol inhaler', 'Inhaler'], ['Ceftriaxone 1g', 'Injection'], ['ORS sachet', 'Sachet'], ['Insulin vial', 'Vial'], ['Normal saline 1L', 'Bag'], ['Ibuprofen 400mg', 'Tablet'], ['Diclofenac gel', 'Tube'], ['Cetirizine 10mg', 'Tablet'], ['Azithromycin 500mg', 'Tablet'], ['Vitamin D3', 'Capsule'], ['Losartan 50mg', 'Tablet']];
    var pharmacy = meds.map(function (m, n) { var q = n % 5 === 0 ? 8 + n : 60 + Math.floor(R() * 400); return { id: 'MED-' + pad(n + 1, 3), name: m[0], form: m[1], stock: q, reorder: 40, price: 10 + 5 * Math.floor(R() * 60), expiry: addDays(today, 60 + Math.floor(R() * 600)) }; });

    var tests = ['Complete blood count', 'Blood sugar (fasting)', 'Lipid profile', 'Liver function', 'Kidney function', 'Urine analysis', 'X-ray chest', 'Ultrasound'];
    var labs = [];
    for (i = 0; i < 90; i++) { var lp = patients[(i * 29) % patients.length]; labs.push({ id: 'LAB-' + pad(i + 1, 5), patient: lp.name, test: pick(tests), date: addDays(today, -Math.floor(R() * 14)), result: '', status: R() < 0.6 ? 'Ready' : (R() < 0.5 ? 'In progress' : 'Sample collected') }); }

    var things = [['Surgical gloves (box)', 'Consumables'], ['Syringes 5ml (box)', 'Consumables'], ['Face masks (box)', 'Consumables'], ['Bed sheets', 'Linen'], ['Wheelchair', 'Equipment'], ['Stretcher', 'Equipment'], ['Oxygen cylinder', 'Equipment'], ['BP monitor', 'Equipment'], ['Thermometer', 'Equipment'], ['Disinfectant 5L', 'Cleaning']];
    var inventory = things.map(function (t, n) { var q = n % 4 === 1 ? 6 : 20 + Math.floor(R() * 150); return { id: 'ITM-' + pad(n + 1, 3), name: t[0], category: t[1], quantity: q, reorder: 15, cost: 100 + 50 * Math.floor(R() * 200) }; });

    var roles = ['Nurse', 'Receptionist', 'Lab technician', 'Pharmacist', 'Accountant', 'Ward assistant', 'Administrator'];
    var staff = [];
    for (i = 0; i < 64; i++) { var s = person(); staff.push({ id: 'EMP-' + pad(i + 1, 4), name: s.name, role: roles[i % roles.length], department: departments[i % departments.length], shift: pick(['Morning', 'Evening', 'Night']), phone: '0300-111' + pad(i, 4), status: i % 17 === 0 ? 'On leave' : 'Active' }); }

    /* admissions, discharges and monthly visits use their own sequence so the figures above never move */
    var R2 = rng(777), stays = [], monthly = [], pickDept = function () { return departments[Math.floor(Math.pow(R2(), 2) * departments.length)]; };
    for (var back = 29; back >= 0; back--) ['Admission', 'Discharge'].forEach(function (type) { var n = (type === 'Admission' ? 8 : 7) + Math.floor(R2() * 9); for (var k = 0; k < n; k++) stays.push({ date: addDays(today, -back), type: type, department: pickDept() }); });
    var y = +today.slice(0, 4), mo = +today.slice(5, 7);
    for (var m2 = 12; m2 >= 1; m2--) { var d2 = new Date(y, mo - 1 - m2, 1); var visits = 5800 + Math.floor(R2() * 1900), adm = 300 + Math.floor(R2() * 120); monthly.push({ month: iso(d2).slice(0, 7), visits: visits, admissions: adm, discharges: adm - 4 - (m2 * 7) % 23 }); }

    /* patient visits (appointments and walk-ins) for the six earlier days; today = walk-ins plus today's appointments */
    return { version: 3, today: today, stays: stays, monthly: monthly, visits: [100, 160, 200, 200, 280, 280], walkins: 249, departments: deptRows, doctors: doctors, patients: patients, appointments: appointments, beds: beds, invoices: invoices, pharmacy: pharmacy, labs: labs, inventory: inventory, staff: staff };
  }

  function summary(db) {
    var t = db.today, todays = db.appointments.filter(function (a) { return a.date === t; });
    var status = { Completed: 0, Scheduled: 0, 'In Progress': 0, Cancelled: 0 };
    todays.forEach(function (a) { status[a.status] = (status[a.status] || 0) + 1; });
    var occupied = db.beds.filter(function (b) { return b.status === 'Occupied'; }).length;
    var byDept = {}; db.patients.forEach(function (p) { byDept[p.department] = (byDept[p.department] || 0) + 1; });
    var trend = []; for (var k = 6; k >= 0; k--) { var day = addDays(t, -k); trend.push({ date: day, count: k ? db.visits[6 - k] : db.walkins + todays.length }); }
    var month = db.patients.filter(function (p) { return p.registered > addDays(t, -30); }).length, before = db.patients.filter(function (p) { return p.registered > addDays(t, -60) && p.registered <= addDays(t, -30); }).length;
    var yesterday = db.appointments.filter(function (a) { return a.date === addDays(t, -1); }).length;
    return { patients: db.patients.length, newPatients30: month, newPatientsPrev30: before, appointments: todays.length, appointmentsYesterday: yesterday,
      doctors: db.doctors.filter(function (d) { return d.status === 'Active'; }).length, beds: db.beds.length, occupied: occupied, available: db.beds.length - occupied,
      status: status, byDept: Object.keys(byDept).map(function (n) { return { name: n, count: byDept[n] }; }).sort(function (a, b) { return b.count - a.count; }), trend: trend };
  }

  return { build: build, summary: summary, addDays: addDays, iso: iso };
});
