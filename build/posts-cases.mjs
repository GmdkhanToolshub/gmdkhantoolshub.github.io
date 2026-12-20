// Four first-hand case articles, written from the owner's own account (supplied 20 December 2026, approved for publishing).
// Built by build/make-posts-cases.mjs. Rules: only the facts the owner gave; employer details kept general at the owner's request;
// no outcome claimed that was not verified; the checklists are labelled as general suggestions.
const NOTE = '<p class="small muted">A first-hand account by Gmd Khan Niazi from FMCG sales operations work. Company names, internal rules and system settings are left out on purpose. Last reviewed: 20 December 2026. Written under the <a href="../../editorial-policy/">editorial policy</a>.</p>';
const LEAD = (t) => `<p><strong>In short:</strong> ${t}</p>`;
export default [
{
slug: 'secondary-sales-monthly-deviation-review',
topics: 'sales',
title: 'Secondary Sales Reviews: Look at the Monthly Deviation',
desc: 'A sales operations case: why comparing each region month on month, against what was expected, shows gaps that national totals hide.',
eyebrow: 'Sales Operations',
tools: [['sales-target-calculator', 'Sales Target Calculator'], ['business-report-generator', 'Business Report Generator'], ['kpi-performance-calculator', 'KPI Performance Calculator']],
related: ['secondary-vs-primary-sales-fmcg', 'sales-target-tracking', 'sales-performance-dashboard-measures'],
body: `
${LEAD('a national total can look acceptable while one region slips. Reviewing each region month on month, against what was expected, shows where to act. Finding the gap is only half the work; the follow-up is the other half.')}
<h2 id="situation">The situation</h2>
<p>I supported national and regional sales activities in FMCG sales operations. Management needed clear visibility of secondary sales, distribution execution and regional progress, so that gaps could be corrected in time rather than discovered at month end.</p>
<h2 id="numbers">What the numbers showed</h2>
<p>The reports held several indicators: secondary sales, monthly trends, distribution performance and regional results. On their own they did not point to a problem. They had to be reviewed and brought together before specific gaps became visible.</p>
<p>I concentrated on two things: the month-on-month comparison for each region, and the deviation from expected performance. Overall sales figures were the last thing I looked at, not the first. (If the terms are new, <a href="../secondary-vs-primary-sales-fmcg/">primary and secondary sales</a> are explained in a separate guide.)</p>
<h2 id="what-i-did">What I did</h2>
<ul>
<li>Reviewed secondary sales reports and analysed regional and national performance.</li>
<li>Compared monthly results to find positive and negative trends.</li>
<li>Highlighted the areas that needed management attention.</li>
<li>Followed up with the relevant sales teams on pending actions.</li>
<li>Prepared performance insights and management updates to support decisions.</li>
<li>Kept an action list and made sure important instructions reached the right people.</li>
</ul>
<h2 id="result">What happened</h2>
<p>Management had a clearer view of performance and of the areas that needed attention, and discussions with the sales team became more structured, with follow-up actions in priority order.</p>
<p>One honest limit: identifying a gap did not resolve it. Consistent field execution and follow-up were still needed after every review.</p>
<h2 id="checklist">A checklist you can reuse</h2>
<p>These are general suggestions drawn from the approach above, not a record of a specific system.</p>
<ol>
<li>Put this month beside last month for each region, not only the national total.</li>
<li>Mark every region that moved against the expected direction.</li>
<li>For each one, write the question to answer and the person who will answer it.</li>
<li>Keep a dated action list and review it at the next meeting.</li>
</ol>
<p>For the pace of a month in progress, the <a href="../sales-target-tracking/">sales target tracking guide</a> shows how to work out run rate and required rate.</p>
<h2 id="lesson">The lesson</h2>
<p>Good sales management starts with understanding the numbers. A report should not simply show what happened. It should explain where the problem is, why it matters and what action needs to happen next.</p>
${NOTE}`
},
{
slug: 'field-app-adoption-training-attendance',
topics: 'sales management',
title: 'Training Attendance Is Not Adoption: A Field App Lesson',
desc: 'A field operations case: training attendance looked reasonable, but only about one user in three had used the app. What that says about adoption.',
eyebrow: 'Sales Operations',
tools: [['kpi-performance-calculator', 'KPI Performance Calculator'], ['meeting-minutes-generator', 'Meeting Minutes Generator'], ['business-report-generator', 'Business Report Generator']],
related: ['employee-attendance-productivity-tracking-excel', 'digital-transformation-start-with-data', 'prepare-lists-for-new-software'],
body: `
${LEAD('people attending a training session is not the same as people using a new system. Measure use, not attendance, and keep supporting users after the training ends.')}
<h2 id="situation">The situation</h2>
<p>During a field operations project we introduced a digital application for daily field reporting, including attendance and activity tracking. The challenge was making sure field staff understood the application and used it consistently as part of their daily work.</p>
<h2 id="numbers">What the numbers showed</h2>
<p>About 65% of the people expected joined the online training: 17 of 26. In an earlier usage check, about one user in three had used the application: 10 of 30.</p>
<p>Both figures pointed the same way. Participation and adoption needed work, and the second figure mattered more than the first.</p>
<h2 id="what-i-did">What I did</h2>
<ul>
<li>Coordinated training and communication with field staff.</li>
<li>Explained why daily marking of attendance and activity matters.</li>
<li>Worked on a structured field monitoring process, with attention to outlet-level tracking.</li>
<li>Monitored usage to find where more guidance was needed.</li>
</ul>
<h2 id="result">What happened</h2>
<p>The training and monitoring gave field staff a clearer idea of how the application was meant to be used. The figures also showed that adoption was not yet where it needed to be.</p>
<p>Rather than treating training attendance as proof of a successful rollout, I treated it as the starting point. Regular monitoring, practical support and user accountability were still needed.</p>
<h2 id="checklist">A checklist you can reuse</h2>
<p>General suggestions for any team rolling out a new reporting tool:</p>
<ol>
<li>Measure use, not only attendance: how many users, how often, and which features.</li>
<li>Compare the number of active users with the number of people expected to use it.</li>
<li>Find out who is not using it and ask why, before assuming they are unwilling.</li>
<li>Review the same numbers at a fixed interval, so progress is visible.</li>
</ol>
<p>Clean starting data also helps a new system succeed. See <a href="../prepare-lists-for-new-software/">preparing lists for new software</a>.</p>
<h2 id="lesson">The lesson</h2>
<p>Introducing technology is only the first step. Real success comes when people understand the purpose of the system, use it correctly and make it part of their daily routine.</p>
${NOTE}`
},
{
slug: 'field-performance-dashboard-guide',
topics: 'sales excel',
title: 'What a Field Performance Dashboard Should Help You See',
desc: 'A sales operations case: bringing attendance, outlet coverage and productivity into one dashboard, and why every indicator needs a decision.',
eyebrow: 'Sales Operations',
tools: [['business-report-generator', 'Business Report Generator'], ['kpi-performance-calculator', 'KPI Performance Calculator'], ['excel-formula-generator', 'Excel Formula Generator']],
related: ['sales-performance-dashboard-measures', 'excel-dashboard-guide-business-reporting', 'hr-attendance-dashboard-excel'],
body: `
${LEAD('a field dashboard earns its place when each indicator supports a decision. Bringing scattered reports into one view helps, but only if management can read it quickly and act on it.')}
<h2 id="situation">The situation</h2>
<p>In sales and field operations, management needed one view of field productivity, outlet coverage, attendance, working days and sales execution. The information sat in different reports, which made it hard to review performance in one place.</p>
<h2 id="requirements">What the dashboard had to cover</h2>
<p>In general terms, the requirements covered attendance and working days, coverage of planned outlets, employee productivity and how time is used, and field activity.</p>
<p>The difficulty was not the volume of information. It was connecting each indicator to something management could act on.</p>
<h2 id="what-i-did">What I did</h2>
<ul>
<li>Worked on an integrated field performance and business intelligence dashboard.</li>
<li>Sorted raw operational data into clear reporting categories.</li>
<li>Designed KPI views for attendance, productivity and outlet execution.</li>
<li>Included employee-level performance tracking.</li>
<li>Aimed for views that management and operations teams could understand quickly.</li>
<li>Brought reporting, analysis and management insight together in one place.</li>
</ul>
<h2 id="result">What happened</h2>
<p>The work gave management a more structured way to review field operations and made it easier to see which indicators needed attention. It also created a base for consistent performance monitoring and management reporting.</p>
<p>No productivity improvement is claimed here, because no verified before-and-after measurement was taken.</p>
<h2 id="checklist">A checklist you can reuse</h2>
<p>General suggestions for planning any field or sales dashboard:</p>
<ol>
<li>For each indicator, write the decision it supports. Drop it if there is none.</li>
<li>Show planned against actual wherever possible.</li>
<li>Put the three or four most important indicators at the top.</li>
<li>Agree each definition, such as what counts as a working day, before building charts.</li>
</ol>
<p>For the measures a sales dashboard usually needs, see <a href="../sales-performance-dashboard-measures/">sales performance dashboard measures</a>. A worked example with real formulas is in the <a href="../../portfolio/fmcg-sales-bi/">FMCG sales dashboard sample</a>.</p>
<h2 id="lesson">The lesson</h2>
<p>A good dashboard is not about displaying as many charts as possible. It should help management understand the situation quickly, find the real issue and decide what to do.</p>
${NOTE}`
},
{
slug: 'sales-through-data-collection-process',
topics: 'sales management',
title: 'Collecting Sales-Through Data That Field Teams Can Follow',
desc: 'A process-alignment case: comparing data collection options on workload, coverage and accuracy before asking field teams to report more.',
eyebrow: 'Sales Operations',
tools: [['meeting-minutes-generator', 'Meeting Minutes Generator'], ['business-report-generator', 'Business Report Generator'], ['sales-target-calculator', 'Sales Target Calculator']],
related: ['sales-operations-explained', 'check-distributor-sales-file', 'sales-and-finance-totals-differ'],
body: `
${LEAD('a new reporting requirement only works if the people collecting the data can fit it into their day. Compare the options on workload, outlet coverage and accuracy before choosing one.')}
<h2 id="situation">The situation</h2>
<p>In a sales operations process-alignment discussion, we saw a need to improve how sales-through information was collected and reported through field operations. The aim was a practical process that took account of field workload, outlet coverage and reporting needs.</p>
<p>The work sat within sales force management (SFM): managing and monitoring field sales operations, including attendance, outlet coverage, productivity, route execution, activity tracking and performance reporting.</p>
<h2 id="options">What the discussion covered</h2>
<p>Two process options were put forward and reviewed. They were compared on field-team workload, outlet coverage, data accuracy and reporting requirements. The main concern was collecting the required outlet information consistently without creating unnecessary difficulty for field teams.</p>
<h2 id="what-i-did">What I did</h2>
<ul>
<li>Prepared and presented the proposed process to my supervisor and team members.</li>
<li>Explained what wider outlet coverage would mean in practice.</li>
<li>Discussed the possibility of fixed days for data collection.</li>
<li>Considered the effect on routes, coverage, reporting consistency and workload.</li>
<li>Helped judge whether the approach was practical in the field.</li>
</ul>
<h2 id="result">What happened</h2>
<p>The discussion made the practical questions clearer and brought reporting needs and field challenges into one structured conversation.</p>
<p>I do not have a confirmed final implementation decision to report, so no outcome is claimed here. Discussing an option is not the same as implementing it successfully.</p>
<h2 id="checklist">A checklist you can reuse</h2>
<p>General suggestions before introducing any new field reporting requirement:</p>
<ol>
<li>List who collects the data and how much time it takes them.</li>
<li>Check which outlets are covered and which are not.</li>
<li>Decide how often the data is needed and on which days it will be entered.</li>
<li>Try it with a small group first, and measure how complete the data is before widening it.</li>
</ol>
<p>Once the data arrives, check it before reporting on it: <a href="../check-distributor-sales-file/">how to check a distributor sales file</a>.</p>
<h2 id="lesson">The lesson</h2>
<p>A reporting process must work in the real field environment. Before adding a requirement, understand the workload, the resources available, the outlet coverage and the practical difficulties of the people responsible for collecting the data.</p>
${NOTE}`
}
];
