/* GM Intelligence Hub: the demonstration dashboards (Hospital has its own portal) and their made-up data.
   Shared by the browser and by the server's Premium export, so a download only ever contains demo data. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.IntelCatalog = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* column: [key, label, kind, spec]  kind: id | pick(list) | num([min,max,step]) | money([min,max,step]) | date | status([[name,weight]...]) */
  var D = [];
  function add(o) { D.push(o); }
  add({ slug: 'pharmacy', name: 'Pharmacy Intelligence', icon: 'pill', accent: '#0FB5A5', layout: 'a', record: 'Dispensing records', prefix: 'RX', rows: 420,
    cols: [['product', 'Medicine', 'pick', ['Paracetamol 500mg', 'Amoxicillin 500mg', 'Omeprazole 20mg', 'Metformin 500mg', 'Amlodipine 5mg', 'Salbutamol inhaler', 'Cetirizine 10mg', 'ORS sachet', 'Insulin vial', 'Vitamin D3']], ['group', 'Category', 'pick', ['Pain relief', 'Antibiotic', 'Chronic care', 'Respiratory', 'Supplements']], ['counter', 'Counter', 'pick', ['Counter 1', 'Counter 2', 'Ward supply']], ['qty', 'Units', 'num', [1, 60, 1]], ['value', 'Sales value', 'money', [150, 6500, 50]], ['status', 'Stock status', 'status', [['In stock', 74], ['Low stock', 18], ['Near expiry', 8]]]],
    value: 'value', by: 'group', kpis: [['Sales value', 'sum', 'value', 'money'], ['Units dispensed', 'sum', 'qty'], ['Low or near expiry', 'share', 'status:Low stock|Near expiry'], ['Medicines moving', 'distinct', 'product']],
    widget: ['rank', 'Top medicines by sales value', 'product', 'value'],
    tagline: 'Dispensing, stock risk and expiry in one view', questions: ['Which medicines bring most of the value?', 'What needs reordering before it runs out?', 'Which stock is close to expiry?'],
    about: 'A pharmacy loses money twice: when a fast mover is out of stock and when slow stock expires on the shelf. This demonstration follows every dispensing line with its category, counter and stock status, so a pharmacist can see value sold next to the items at risk. A real set-up would read your dispensing and purchase records and use your own reorder levels.' });
  add({ slug: 'laboratory', name: 'Laboratory Management', icon: 'flask', accent: '#7C5CFF', layout: 'b', record: 'Samples', prefix: 'LB', rows: 460,
    cols: [['test', 'Test', 'pick', ['Complete blood count', 'Blood sugar', 'Lipid profile', 'Liver function', 'Kidney function', 'Urine analysis', 'Thyroid panel', 'Culture']], ['section', 'Section', 'pick', ['Haematology', 'Biochemistry', 'Microbiology', 'Immunology']], ['source', 'Source', 'pick', ['Walk-in', 'Ward', 'Referral', 'Home collection']], ['hours', 'Turnaround (hours)', 'num', [1, 48, 1]], ['value', 'Fee', 'money', [300, 5500, 100]], ['status', 'Status', 'status', [['Reported', 70], ['In process', 18], ['Collected', 9], ['Recollect', 3]]]],
    value: 'value', by: 'section', kpis: [['Samples', 'count'], ['Average turnaround (h)', 'avg', 'hours'], ['Reported', 'share', 'status:Reported'], ['Test fees', 'sum', 'value', 'money']],
    widget: ['funnel', 'Sample pipeline', 'status', ['Collected', 'In process', 'Reported', 'Recollect']],
    tagline: 'Turnaround time and sample flow you can act on', questions: ['How long does each section take?', 'How many samples need recollection?', 'Where do requests come from?'],
    about: 'Patients and doctors judge a laboratory by how quickly a correct report arrives. This demonstration tracks samples from collection to reporting, with turnaround hours for each and the share that had to be collected again. A real set-up would connect to your laboratory information system and apply your own target times per test.' });
  add({ slug: 'hr-workforce', name: 'HR & Workforce', icon: 'people', accent: '#FF7A59', layout: 'c', record: 'Attendance records', prefix: 'EM', rows: 520,
    cols: [['employee', 'Employee', 'pick', ['Employee 01', 'Employee 02', 'Employee 03', 'Employee 04', 'Employee 05', 'Employee 06', 'Employee 07', 'Employee 08', 'Employee 09', 'Employee 10', 'Employee 11', 'Employee 12']], ['department', 'Department', 'pick', ['Operations', 'Sales', 'Finance', 'Technology', 'People']], ['shift', 'Shift', 'pick', ['Morning', 'Evening', 'Night']], ['hours', 'Hours worked', 'num', [4, 11, 1]], ['value', 'Overtime cost', 'money', [0, 3000, 250]], ['status', 'Attendance', 'status', [['Present', 82], ['Late', 9], ['Leave', 6], ['Absent', 3]]]],
    value: 'hours', by: 'department', kpis: [['Attendance rate', 'share', 'status:Present|Late'], ['Late arrivals', 'where', 'status:Late'], ['Hours worked', 'sum', 'hours'], ['Overtime cost', 'sum', 'value', 'money']],
    widget: ['heat', 'Lateness by weekday and shift', 'shift', 'status:Late'],
    tagline: 'Attendance, hours and overtime without the spreadsheets', questions: ['Which shift has the most lateness?', 'Where is overtime building up?', 'How does attendance differ by department?'],
    about: 'Managers usually learn about attendance problems after payroll. This demonstration shows presence, lateness, leave and overtime day by day, so patterns by shift or department are visible while there is still time to act. All names are placeholders. A real set-up would need your attendance source, leave rules and permissions for who may see personal records.' });
  add({ slug: 'sales-performance', name: 'Sales Performance', icon: 'trend', accent: '#1F8BFF', layout: 'a', record: 'Orders', prefix: 'SO', rows: 560,
    cols: [['rep', 'Salesperson', 'pick', ['Rep A', 'Rep B', 'Rep C', 'Rep D', 'Rep E', 'Rep F']], ['region', 'Region', 'pick', ['North', 'South', 'Central', 'West']], ['product', 'Product line', 'pick', ['Appliances', 'Beverages', 'Snacks', 'Home care']], ['qty', 'Cases', 'num', [2, 90, 1]], ['value', 'Order value', 'money', [8000, 160000, 1000]], ['status', 'Stage', 'status', [['Delivered', 66], ['Dispatched', 17], ['Booked', 13], ['Cancelled', 4]]]],
    value: 'value', by: 'region', target: 0.82, kpis: [['Order value', 'sum', 'value', 'money'], ['Orders', 'count'], ['Average order', 'avg', 'value', 'money'], ['Cancelled', 'share', 'status:Cancelled']],
    widget: ['gauge', 'Delivered against booked value', 'status:Delivered'],
    tagline: 'Targets, regions and reps on the same page', questions: ['Which region is behind?', 'Who books but does not deliver?', 'Which product line is growing?'],
    about: 'A monthly total hides the problem until the month is over. This demonstration breaks order value down by region, salesperson and product line, and separates what was booked from what was delivered. A real set-up would take your order and invoice data with the targets you already issue to the team.' });
  add({ slug: 'retail', name: 'Retail Intelligence', icon: 'bag', accent: '#F45B9A', layout: 'b', record: 'Receipts', prefix: 'RC', rows: 600,
    cols: [['store', 'Store', 'pick', ['Mall branch', 'High street', 'Station branch', 'Online pickup']], ['category', 'Category', 'pick', ['Grocery', 'Clothing', 'Electronics', 'Home', 'Beauty']], ['payment', 'Payment', 'pick', ['Cash', 'Card', 'Wallet']], ['qty', 'Items', 'num', [1, 18, 1]], ['value', 'Basket value', 'money', [200, 18000, 100]], ['status', 'Type', 'status', [['Sale', 93], ['Return', 5], ['Exchange', 2]]]],
    value: 'value', by: 'store', kpis: [['Takings', 'sum', 'value', 'money'], ['Receipts', 'count'], ['Average basket', 'avg', 'value', 'money'], ['Returns', 'share', 'status:Return']],
    widget: ['heat', 'Receipts by weekday and payment type', 'payment', ''],
    tagline: 'Basket size, store performance and returns', questions: ['Which store sells most per visit?', 'When is the shop busiest?', 'Which category is returned most?'],
    about: 'Retail decisions are made on footfall, basket and returns. This demonstration lists each receipt with store, category and payment type, then shows where the average basket is higher and when trade is concentrated. A real set-up would read your point-of-sale export each day.' });
  add({ slug: 'supply-chain', name: 'Supply Chain Control Tower', icon: 'truck', accent: '#13CBE8', layout: 'c', record: 'Shipments', prefix: 'SH', rows: 380,
    cols: [['lane', 'Lane', 'pick', ['Port to Lahore', 'Lahore to Multan', 'Lahore to Islamabad', 'Karachi to Hyderabad', 'Faisalabad to Peshawar']], ['carrier', 'Carrier', 'pick', ['Carrier North', 'Carrier South', 'Own fleet']], ['mode', 'Mode', 'pick', ['Road', 'Rail', 'Air']], ['days', 'Days in transit', 'num', [1, 9, 1]], ['value', 'Freight cost', 'money', [9000, 120000, 1000]], ['status', 'Status', 'status', [['Delivered', 64], ['In transit', 20], ['Delayed', 11], ['At risk', 5]]]],
    value: 'value', by: 'carrier', kpis: [['Shipments', 'count'], ['Delayed or at risk', 'share', 'status:Delayed|At risk'], ['Average days', 'avg', 'days'], ['Freight cost', 'sum', 'value', 'money']],
    widget: ['funnel', 'Shipments by status', 'status', ['In transit', 'Delivered', 'Delayed', 'At risk']],
    tagline: 'Delays and freight cost by lane and carrier', questions: ['Which carrier is late most often?', 'Which lane costs the most?', 'What is at risk today?'],
    about: 'A control tower exists so that a late truck is known before the customer calls. This demonstration follows shipments by lane, carrier and mode, flags delayed and at-risk loads and totals freight cost. A real set-up would combine your dispatch records with carrier updates and your promised delivery days.' });
  add({ slug: 'financial', name: 'Financial Intelligence', icon: 'coin', accent: '#22C55E', layout: 'a', record: 'Ledger entries', prefix: 'FN', rows: 480,
    cols: [['account', 'Account', 'pick', ['Product sales', 'Service income', 'Salaries', 'Rent', 'Utilities', 'Marketing', 'Logistics']], ['unit', 'Business unit', 'pick', ['Retail', 'Wholesale', 'Services']], ['method', 'Method', 'pick', ['Bank', 'Cash', 'Card']], ['value', 'Amount', 'money', [5000, 240000, 5000]], ['status', 'State', 'status', [['Posted', 80], ['Awaiting approval', 12], ['Overdue', 8]]]],
    value: 'value', by: 'account', kpis: [['Total moved', 'sum', 'value', 'money'], ['Entries', 'count'], ['Overdue', 'share', 'status:Overdue'], ['Awaiting approval', 'where', 'status:Awaiting approval']],
    widget: ['rank', 'Largest accounts', 'account', 'value'],
    tagline: 'Where money moves and what is waiting', questions: ['Which accounts take most?', 'What is overdue?', 'What still needs approval?'],
    about: 'Finance teams spend the end of every month finding entries rather than reading them. This demonstration groups ledger movements by account and business unit and highlights what is overdue or unapproved. It is not accounting software; a real set-up would report from the books you already keep and follow your approval limits.' });
  add({ slug: 'hotel', name: 'Hotel Management', icon: 'bed', accent: '#C9A227', layout: 'b', record: 'Bookings', prefix: 'BK', rows: 400,
    cols: [['room', 'Room type', 'pick', ['Standard', 'Deluxe', 'Suite', 'Family']], ['channel', 'Channel', 'pick', ['Direct', 'Travel agent', 'Online portal', 'Corporate']], ['guest', 'Guest type', 'pick', ['Business', 'Leisure', 'Group']], ['nights', 'Nights', 'num', [1, 8, 1]], ['value', 'Revenue', 'money', [6000, 90000, 500]], ['status', 'Status', 'status', [['Checked out', 62], ['In house', 18], ['Confirmed', 15], ['Cancelled', 5]]]],
    value: 'value', by: 'channel', target: 0.7, kpis: [['Room revenue', 'sum', 'value', 'money'], ['Room nights', 'sum', 'nights'], ['Revenue per booking', 'avg', 'value', 'money'], ['Cancellations', 'share', 'status:Cancelled']],
    widget: ['gauge', 'Share of bookings completed or in house', 'status:Checked out|In house'],
    tagline: 'Rooms, channels and revenue per booking', questions: ['Which channel earns most?', 'How many bookings cancel?', 'Which room type sells longest stays?'],
    about: 'Every booking channel has a different cost and a different cancellation habit. This demonstration shows room nights and revenue by channel and room type, so a manager can decide where to spend effort. A real set-up would read your property management system and count your actual room inventory.' });
  add({ slug: 'education', name: 'Education Management', icon: 'cap', accent: '#5B8CFF', layout: 'c', record: 'Fee and attendance records', prefix: 'ST', rows: 500,
    cols: [['class', 'Class', 'pick', ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10']], ['section', 'Section', 'pick', ['A', 'B', 'C']], ['campus', 'Campus', 'pick', ['Main campus', 'City campus']], ['attendance', 'Attendance %', 'num', [55, 100, 1]], ['value', 'Fee', 'money', [4000, 18000, 500]], ['status', 'Fee status', 'status', [['Paid', 76], ['Due', 17], ['Overdue', 7]]]],
    value: 'value', by: 'class', kpis: [['Students records', 'count'], ['Average attendance %', 'avg', 'attendance'], ['Fees recorded', 'sum', 'value', 'money'], ['Overdue', 'share', 'status:Overdue']],
    widget: ['rank', 'Fees by class', 'class', 'value'],
    tagline: 'Attendance and fee collection by class', questions: ['Which classes have weak attendance?', 'How much fee is overdue?', 'How do campuses compare?'],
    about: 'Schools keep attendance and fees in separate registers, so the link between them is missed. This demonstration shows both by class, section and campus. It uses no names or personal details. A real set-up would need your admission and fee records, parental data protections and rules for who can see what.' });
  add({ slug: 'real-estate', name: 'Real Estate Intelligence', icon: 'home', accent: '#E8793A', layout: 'a', record: 'Property enquiries', prefix: 'PR', rows: 340,
    cols: [['project', 'Project', 'pick', ['Garden Block', 'River View', 'City Square', 'Hill Park']], ['type', 'Type', 'pick', ['5 marla', '10 marla', '1 kanal', 'Apartment', 'Shop']], ['source', 'Lead source', 'pick', ['Walk-in', 'Website', 'Agent', 'Referral']], ['visits', 'Site visits', 'num', [0, 5, 1]], ['value', 'Deal value', 'money', [2500000, 45000000, 500000]], ['status', 'Stage', 'status', [['Enquiry', 45], ['Visit', 25], ['Negotiation', 18], ['Booked', 12]]]],
    value: 'value', by: 'project', kpis: [['Pipeline value', 'sum', 'value', 'money'], ['Enquiries', 'count'], ['Booked', 'share', 'status:Booked'], ['Average deal', 'avg', 'value', 'money']],
    widget: ['funnel', 'From enquiry to booking', 'status', ['Enquiry', 'Visit', 'Negotiation', 'Booked']],
    tagline: 'Every enquiry from first call to booking', questions: ['Which lead source books?', 'Where do buyers drop out?', 'Which project has most value in play?'],
    about: 'Property sales are lost between the visit and the follow-up. This demonstration follows enquiries through visit, negotiation and booking for each project and plot type. Figures are invented and are not market prices. A real set-up would hold your inventory, payment plans and follow-up reminders.' });
  add({ slug: 'restaurant', name: 'Restaurant Management', icon: 'fork', accent: '#EF4444', layout: 'b', record: 'Orders', prefix: 'OR', rows: 640,
    cols: [['item', 'Dish', 'pick', ['Chicken karahi', 'Biryani', 'Seekh kebab', 'Daal', 'Naan basket', 'Grilled fish', 'Lassi', 'Kheer']], ['order', 'Order type', 'pick', ['Dine in', 'Takeaway', 'Delivery']], ['meal', 'Meal', 'pick', ['Lunch', 'Dinner', 'Late night']], ['qty', 'Portions', 'num', [1, 8, 1]], ['value', 'Bill', 'money', [250, 7500, 50]], ['status', 'Status', 'status', [['Served', 91], ['Delayed', 6], ['Cancelled', 3]]]],
    value: 'value', by: 'order', kpis: [['Sales', 'sum', 'value', 'money'], ['Orders', 'count'], ['Average bill', 'avg', 'value', 'money'], ['Delayed', 'share', 'status:Delayed']],
    widget: ['rank', 'Best sellers by value', 'item', 'value'],
    tagline: 'Best sellers, service delays and order mix', questions: ['Which dishes earn most?', 'How much is delivery against dine in?', 'When do delays happen?'],
    about: 'A menu has a few dishes that pay the rent and several that waste preparation time. This demonstration ranks dishes by value and separates dine in, takeaway and delivery. A real set-up would use your till data and, if you want margins, your recipe costs.' });
  add({ slug: 'manufacturing', name: 'Manufacturing Intelligence', icon: 'gear', accent: '#64748B', layout: 'c', record: 'Production runs', prefix: 'MF', rows: 420,
    cols: [['line', 'Line', 'pick', ['Line 1', 'Line 2', 'Line 3', 'Packing']], ['product', 'Product', 'pick', ['Unit A', 'Unit B', 'Unit C']], ['shift', 'Shift', 'pick', ['Morning', 'Evening', 'Night']], ['qty', 'Units made', 'num', [80, 900, 10]], ['down', 'Downtime (min)', 'num', [0, 90, 5]], ['value', 'Output value', 'money', [20000, 300000, 1000]], ['status', 'Quality', 'status', [['Passed', 92], ['Rework', 6], ['Rejected', 2]]]],
    value: 'qty', by: 'line', target: 0.9, kpis: [['Units made', 'sum', 'qty'], ['Downtime (min)', 'sum', 'down'], ['First-time pass', 'share', 'status:Passed'], ['Output value', 'sum', 'value', 'money']],
    widget: ['gauge', 'Runs that passed first time', 'status:Passed'],
    tagline: 'Output, downtime and first-time quality', questions: ['Which line stops most?', 'Which shift reworks more?', 'How much did we make this week?'],
    about: 'Downtime and rework quietly cost more than most scrap reports show. This demonstration records each run with output, stoppage minutes and quality result by line and shift. It does not calculate certified equipment effectiveness; a real set-up would apply your own planned rates and stoppage codes.' });
  add({ slug: 'ecommerce', name: 'E-Commerce Intelligence', icon: 'cart', accent: '#8B5CF6', layout: 'a', record: 'Online orders', prefix: 'EC', rows: 620,
    cols: [['channel', 'Channel', 'pick', ['Own website', 'Marketplace', 'Social']], ['category', 'Category', 'pick', ['Fashion', 'Gadgets', 'Home', 'Beauty', 'Books']], ['city', 'City', 'pick', ['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Peshawar']], ['qty', 'Items', 'num', [1, 6, 1]], ['value', 'Order value', 'money', [600, 24000, 100]], ['status', 'Status', 'status', [['Delivered', 78], ['Shipped', 11], ['Returned', 7], ['Cancelled', 4]]]],
    value: 'value', by: 'channel', kpis: [['Order value', 'sum', 'value', 'money'], ['Orders', 'count'], ['Average order', 'avg', 'value', 'money'], ['Returned', 'share', 'status:Returned']],
    widget: ['rank', 'Cities by order value', 'city', 'value'],
    tagline: 'Channels, returns and where orders come from', questions: ['Which channel converts into delivered orders?', 'Where are returns highest?', 'Which cities order most?'],
    about: 'Online sales look healthy until returns and cancellations are taken out. This demonstration shows order value by channel, category and city with the share that came back. A real set-up would pull orders from your shop platform and your courier status file.' });

  add({ slug: 'clinic', name: 'Clinic Management', icon: 'cross', accent: '#10B981', layout: 'b', record: 'Patient visits', prefix: 'CV', rows: 480,
    cols: [['doctor', 'Doctor', 'pick', ['Dr. Sample A', 'Dr. Sample B', 'Dr. Sample C', 'Dr. Sample D']], ['service', 'Service', 'pick', ['General consultation', 'Follow-up', 'Vaccination', 'Minor procedure', 'Physiotherapy']], ['slot', 'Time slot', 'pick', ['Morning', 'Afternoon', 'Evening']], ['wait', 'Waiting (minutes)', 'num', [0, 55, 1]], ['value', 'Fee', 'money', [800, 6000, 100]], ['status', 'Visit status', 'status', [['Seen', 80], ['Booked', 9], ['No-show', 8], ['Cancelled', 3]]]],
    value: 'value', by: 'service', kpis: [['Visits', 'count'], ['Average waiting (min)', 'avg', 'wait'], ['No-show rate', 'share', 'status:No-show'], ['Fees recorded', 'sum', 'value', 'money']],
    widget: ['heat', 'No-shows by weekday and time slot', 'slot', 'status:No-show'],
    tagline: 'Waiting time, no-shows and daily collections', questions: ['When do patients fail to arrive?', 'Which service brings the most fees?', 'How long do patients wait?'],
    about: 'A clinic runs on its appointment book. This demonstration shows visits per doctor and service, how long patients waited, who did not arrive and what was charged. It holds no patient names or medical details. A real set-up would use your booking and receipt records with strict access rules.' });

  /* category, figure definitions, a second industry analysis, alerts and the business problems each dashboard addresses */
  var EXTRA = {
    clinic: ['Healthcare', ['Visits recorded in the period', 'Mean minutes between arrival and being seen', 'Booked visits where the patient did not arrive', 'Total of fees on all visit records'], ['rate', 'No-show rate by doctor', 'doctor', 'status:No-show'], [['No-shows', 'status:No-show']], ['Empty slots from missed appointments', 'Long waits that nobody measures', 'Collections reconciled by hand']],
    pharmacy: ['Healthcare', ['Value of everything dispensed', 'Total units dispensed', 'Dispensing lines for medicines flagged low or near expiry', 'Different medicines dispensed'], ['rate', 'Medicines most often flagged low or near expiry', 'product', 'status:Low stock|Near expiry'], [['Lines flagged low stock', 'status:Low stock'], ['Lines flagged near expiry', 'status:Near expiry']], ['Fast movers running out', 'Slow stock expiring on the shelf', 'No single view of counters and wards']],
    laboratory: ['Healthcare', ['Samples registered', 'Mean hours from collection to report', 'Samples whose report is issued', 'Total of test fees'], ['avg', 'Average turnaround hours by test', 'test', 'hours'], [['Samples to recollect', 'status:Recollect']], ['Reports promised late', 'Recollections that waste a visit', 'Referral sources not measured']],
    'sales-performance': ['Business and operations', ['Value of all orders, including cancelled', 'Number of orders', 'Order value divided by orders', 'Orders cancelled as a share of all'], ['matrix', 'Order value: region by product line', 'region', 'product'], [['Cancelled orders', 'status:Cancelled']], ['Targets reviewed after the month ends', 'Booked orders that never deliver', 'Regional gaps hidden in one total']],
    'supply-chain': ['Business and operations', ['Shipments dispatched', 'Shipments delayed or at risk as a share', 'Mean days in transit', 'Total freight cost'], ['rate', 'Delayed or at-risk share by lane', 'lane', 'status:Delayed|At risk'], [['Shipments delayed', 'status:Delayed'], ['Shipments at risk', 'status:At risk']], ['Customers report delays first', 'Carrier performance argued from memory', 'Freight cost not tied to lanes']],
    retail: ['Business and operations', ['Total value of receipts, returns included', 'Number of receipts', 'Takings divided by receipts', 'Receipts that were returns'], ['avg', 'Average basket by category', 'category', 'value'], [['Returns', 'status:Return']], ['Store comparison done by hand', 'Returns not traced to a category', 'Staffing not matched to busy days']],
    manufacturing: ['Business and operations', ['Units produced', 'Minutes the lines stood still', 'Runs that passed first time', 'Value of output'], ['sum', 'Downtime minutes by line', 'line', 'down'], [['Rejected runs', 'status:Rejected'], ['Runs needing rework', 'status:Rework']], ['Stoppages written on paper', 'Rework cost invisible', 'Shift comparison unavailable']],
    'hr-workforce': ['Corporate management', ['Records marked present or late', 'Records marked late', 'Total hours recorded', 'Total overtime cost'], ['rate', 'Late or absent share by department', 'department', 'status:Late|Absent'], [['Absences', 'status:Absent'], ['Late arrivals', 'status:Late']], ['Attendance problems found at payroll', 'Overtime growing unnoticed', 'Leave tracked in separate files']],
    financial: ['Corporate management', ['Sum of all ledger entries shown', 'Number of entries', 'Entries overdue as a share', 'Entries waiting for approval'], ['rate', 'Overdue share by account', 'account', 'status:Overdue'], [['Overdue entries', 'status:Overdue'], ['Awaiting approval', 'status:Awaiting approval']], ['Month end spent searching', 'Approvals waiting in email', 'No view by business unit']],
    hotel: ['Corporate management', ['Revenue of all bookings', 'Nights booked', 'Revenue divided by bookings', 'Bookings cancelled as a share'], ['avg', 'Average nights by room type', 'room', 'nights'], [['Cancelled bookings', 'status:Cancelled']], ['Channel costs not compared', 'Cancellations eroding forecasts', 'Room types sold unevenly']],
    education: ['Other industries', ['Student fee and attendance records', 'Mean attendance percentage', 'Total fees on record', 'Records with overdue fees'], ['avg', 'Average attendance by class', 'class', 'attendance'], [['Overdue fees', 'status:Overdue']], ['Attendance and fees kept apart', 'Late fee follow-up', 'Campuses hard to compare']],
    'real-estate': ['Other industries', ['Value of all open and booked enquiries', 'Number of enquiries', 'Enquiries that became bookings', 'Pipeline value divided by enquiries'], ['rate', 'Booking rate by lead source', 'source', 'status:Booked'], [['In negotiation', 'status:Negotiation']], ['Follow-ups forgotten', 'Lead sources not measured', 'Pipeline value guessed']],
    restaurant: ['Other industries', ['Total of all bills', 'Number of orders', 'Sales divided by orders', 'Orders served late'], ['matrix', 'Sales: meal time by order type', 'meal', 'order'], [['Delayed orders', 'status:Delayed'], ['Cancelled orders', 'status:Cancelled']], ['Best sellers known only by feel', 'Delivery delays unrecorded', 'Preparation not matched to demand']],
    ecommerce: ['Other industries', ['Value of all orders', 'Number of orders', 'Order value divided by orders', 'Orders returned as a share'], ['rate', 'Return rate by category', 'category', 'status:Returned'], [['Returned orders', 'status:Returned'], ['Cancelled orders', 'status:Cancelled']], ['Returns hide the real margin', 'Channels judged on sales alone', 'Courier status checked one by one']]
  };
  var ORDER = ['clinic', 'pharmacy', 'laboratory', 'sales-performance', 'supply-chain', 'retail', 'manufacturing', 'hr-workforce', 'financial', 'hotel', 'education', 'real-estate', 'restaurant', 'ecommerce'];
  D.forEach(function (d) { var x = EXTRA[d.slug]; d.group = x[0]; d.help = x[1]; d.second = x[2]; d.alerts = x[3]; d.challenges = x[4]; });
  D.sort(function (a, b) { return ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug); });

  function rng(seed) { return function () { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }; }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function addDays(day, n) { var d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function get(slug) { for (var i = 0; i < D.length; i++) if (D[i].slug === slug) return D[i]; return null; }
  function build(slug, today) {
    var d = get(slug); if (!d) return null;
    var seed = 0; for (var i = 0; i < slug.length; i++) seed = seed * 31 + slug.charCodeAt(i);
    var R = rng(seed % 2147483000 + 17), rows = [];
    for (var n = 0; n < d.rows * 2; n++) {
      var age = Math.floor(Math.pow(R(), 1.12) * 365), row = { id: d.prefix + '-' + (10001 + n), date: addDays(today, -age) };
      d.cols.forEach(function (c) {
        var k = c[0], kind = c[2], s = c[3];
        if (kind === 'pick') row[k] = s[Math.floor(Math.pow(R(), 1.35) * s.length)];
        else if (kind === 'num' || kind === 'money') row[k] = s[0] + Math.floor(R() * ((s[1] - s[0]) / s[2] + 1)) * s[2];
        else if (kind === 'status') { var total = s.reduce(function (a, x) { return a + x[1]; }, 0), at = R() * total; for (var j = 0; j < s.length; j++) { at -= s[j][1]; if (at <= 0) { row[k] = s[j][0]; break; } } if (!row[k]) row[k] = s[0][0]; }
      });
      rows.push(row);
    }
    rows.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1; });
    return rows;
  }
  function match(row, spec) { var p = spec.split(':'); return p[1].split('|').indexOf(row[p[0]]) >= 0; }
  function measure(rows, k) {
    var type = k[1], f = k[2];
    if (type === 'count') return rows.length;
    if (type === 'distinct') return Object.keys(rows.reduce(function (a, r) { a[r[f]] = 1; return a; }, {})).length;
    if (type === 'share') return rows.length ? Math.round(rows.filter(function (r) { return match(r, f); }).length / rows.length * 1000) / 10 : 0;
    if (type === 'where') return rows.filter(function (r) { return match(r, f); }).length;
    var sum = rows.reduce(function (a, r) { return a + (+r[f] || 0); }, 0);
    return type === 'avg' ? (rows.length ? Math.round(sum / rows.length * 10) / 10 : 0) : sum;
  }
  /* the same filtering, searching and sorting in the browser and on the server, so a report matches the screen */
  function columns(d) { return [['id', 'Reference', 'id'], ['date', 'Date', 'date']].concat(d.cols); }
  function select(d, rows, o) {
    var q = String(o.q || '').toLowerCase(), f = o.filters || {}, cols = columns(d);
    var out = rows.filter(function (r) {
      return r.date >= o.from && r.date <= o.to && Object.keys(f).every(function (k) { return !f[k] || r[k] === f[k]; }) &&
        (!q || cols.some(function (c) { return String(r[c[0]]).toLowerCase().indexOf(q) >= 0; }));
    });
    var key = o.sort || 'date', dir = o.dir === 1 ? 1 : -1;
    return out.sort(function (a, b) { var x = a[key], y = b[key]; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir; });
  }
  return { list: D, get: get, build: build, measure: measure, match: match, addDays: addDays, columns: columns, select: select };
});
