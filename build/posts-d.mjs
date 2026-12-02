// Knowledge Hub articles, round 1 (2 December 2026). Built by build/make-posts-d.mjs.
// Rules: original wording and examples, no personal experience written in the owner's name, claims checked against the cited official pages.
const REVIEWED = '<p class="small muted">Last reviewed: 2 December 2026. Written for GM Tools Hub under the <a href="../../editorial-policy/">editorial policy</a>.</p>';
export default [
{
slug: 'xlookup-vs-vlookup-vs-index-match',
topics: 'excel',
title: 'XLOOKUP vs VLOOKUP vs INDEX MATCH in Excel',
desc: 'Which Excel lookup formula to use, with one small table solved three ways, the errors each one gives, and how to fix a #N/A result.',
eyebrow: 'Data Analytics',
tools: [['excel-formula-generator', 'Excel Formula Generator'], ['pdf-to-excel', 'PDF to Excel'], ['business-report-generator', 'Business Report Generator']],
related: ['excel-formulas-sales-ops', 'excel-dashboard-guide-business-reporting', 'inventory-management-using-excel'],
body: `
<p><strong>Short answer:</strong> use XLOOKUP if your Excel has it (Microsoft 365, Excel 2021 or later, and Excel for the web). Use INDEX with MATCH if the file must also open in older versions. Use VLOOKUP only for quick jobs where the answer column is to the right of the key and nobody will insert columns later.</p>
<nav aria-label="Contents"><h2>In this guide</h2><ol><li><a href="#sample">The sample table</a></li><li><a href="#vlookup">VLOOKUP</a></li><li><a href="#xlookup">XLOOKUP</a></li><li><a href="#index-match">INDEX and MATCH</a></li><li><a href="#compare">Side-by-side comparison</a></li><li><a href="#na">Fixing #N/A</a></li><li><a href="#faq">Questions people ask</a></li><li><a href="#sources">References</a></li></ol></nav>

<h2 id="sample">The sample table</h2>
<p>A lookup formula finds a key (such as a product code) in one column and returns a matching value from the same row. Here is a small price list in cells A1:C6, which every example below uses.</p>
<div class="sv-wrap"><table><thead><tr><th scope="col">A: Code</th><th scope="col">B: Product</th><th scope="col">C: Price</th></tr></thead><tbody>
<tr><td>P101</td><td>Notebook</td><td>250</td></tr><tr><td>P102</td><td>Marker pack</td><td>480</td></tr><tr><td>P103</td><td>Desk lamp</td><td>1,900</td></tr><tr><td>P104</td><td>File folder</td><td>120</td></tr><tr><td>P105</td><td>Stapler</td><td>350</td></tr></tbody></table></div>
<p>Suppose a sales sheet has the code P103 in cell E2, and you want the price in F2. The correct answer is 1,900.</p>

<h2 id="vlookup">VLOOKUP: the classic</h2>
<p><code>=VLOOKUP(E2, $A$2:$C$6, 3, FALSE)</code></p>
<p>Read it as: find E2 in the first column of A2:C6, then return the value from the third column. The final <code>FALSE</code> means exact match. If you leave it out, Excel assumes an approximate match, which needs a sorted first column and can return a wrong row without any warning. This is the most common VLOOKUP mistake.</p>
<p>VLOOKUP has two structural limits. It can only look to the right of the key column, and the result column is counted as a number (3 above). If someone inserts a new column inside the table, that number may point at the wrong column even though the formula still shows no error.</p>

<h2 id="xlookup">XLOOKUP: the modern replacement</h2>
<p><code>=XLOOKUP(E2, $A$2:$A$6, $C$2:$C$6, "Not found")</code></p>
<p>You name the column to search and the column to return as two separate ranges. Because there is no column number, inserting a column does not break it. Exact match is the default, and the fourth argument lets you show friendly text instead of #N/A. It can also look to the left, so finding a code from a product name is easy:</p>
<p><code>=XLOOKUP("Stapler", $B$2:$B$6, $A$2:$A$6)</code> returns P105.</p>
<p>Two extras are worth knowing. Setting the match mode lets you find the next smaller value, which suits tax slabs or commission bands. And you can return more than one column at once, for example <code>=XLOOKUP(E2, $A$2:$A$6, $B$2:$C$6)</code>, which spills the product and the price into neighbouring cells in versions that support dynamic arrays.</p>

<h2 id="index-match">INDEX and MATCH: works everywhere</h2>
<p><code>=INDEX($C$2:$C$6, MATCH(E2, $A$2:$A$6, 0))</code></p>
<p>MATCH finds the position of the key in the code column (P103 is position 3). INDEX then returns the third item from the price column. The <code>0</code> at the end of MATCH means exact match. This pair has no left-only restriction and has worked in every Excel version for years, so it is the safe choice when a file is shared with people on older software.</p>

<h2 id="compare">Side-by-side comparison</h2>
<div class="sv-wrap"><table><thead><tr><th scope="col">Feature</th><th scope="col">VLOOKUP</th><th scope="col">XLOOKUP</th><th scope="col">INDEX + MATCH</th></tr></thead><tbody>
<tr><td>Looks left of the key</td><td>No</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Survives inserted columns</td><td>No (column number)</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Default match</td><td>Approximate</td><td>Exact</td><td>You choose (use 0)</td></tr>
<tr><td>Built-in "not found" text</td><td>No, wrap in IFERROR</td><td>Yes</td><td>No, wrap in IFERROR</td></tr>
<tr><td>Older Excel versions</td><td>Yes</td><td>Not in Excel 2019 or earlier</td><td>Yes</td></tr>
<tr><td>Ease for beginners</td><td>Easiest to read</td><td>Easy</td><td>Needs two functions</td></tr></tbody></table></div>

<h2 id="na">Fixing #N/A when you know the value exists</h2>
<ol>
<li><strong>Hidden spaces.</strong> "P103 " with a trailing space is not the same as "P103". Wrap the key in <code>TRIM</code>, for example <code>TRIM(E2)</code>, or clean the source column.</li>
<li><strong>Numbers stored as text.</strong> A code typed as 1001 in one sheet and "1001" (text, often left-aligned with a green corner mark) in another will not match. Convert both to the same type.</li>
<li><strong>Range not locked.</strong> If you copy the formula down and the table range moves, rows near the bottom fall outside the table. Use dollar signs, as in <code>$A$2:$C$6</code>, or an Excel Table.</li>
<li><strong>Wrong match type.</strong> A VLOOKUP without <code>FALSE</code> on an unsorted list is a common cause of wrong results rather than errors.</li>
<li><strong>Genuinely missing.</strong> Sometimes the code simply is not in the list. Show "Not found" so the gap is visible instead of hiding it with a blank.</li>
</ol>
<p>If you do not want to write the formula by hand, the <a href="../../tools/excel-formula-generator/">Excel Formula Generator</a> builds common lookups from plain-language inputs. For data that arrives as a PDF table, convert it first with <a href="../../tools/pdf-to-excel/">PDF to Excel</a>, then check the result before relying on it.</p>

<h2 id="faq">Questions people ask</h2>
<h3>Is VLOOKUP going away?</h3>
<p>Microsoft still documents VLOOKUP and has not announced removal, and existing files keep working. XLOOKUP is simply the more flexible option for new work.</p>
<h3>Which is fastest?</h3>
<p>On normal business files of a few thousand rows, the difference is not noticeable. Choose by reliability and compatibility, not speed.</p>
<h3>Can a lookup return more than one match?</h3>
<p>These three formulas return the first match only. To list every match you need a filter-style approach, for example the FILTER function in versions that support it, or a PivotTable.</p>
<h3>What is the safest habit?</h3>
<p>Always ask for an exact match, lock the table range, and show "Not found" for missing keys so you notice them.</p>

<h2 id="sources">References</h2>
<ul>
<li><a href="https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929" rel="noopener" target="_blank">Microsoft Support: XLOOKUP function</a></li>
<li><a href="https://support.microsoft.com/en-us/office/vlookup-function-0bbc8083-26fe-4963-8ab8-93a18ad188a1" rel="noopener" target="_blank">Microsoft Support: VLOOKUP function</a></li>
<li><a href="https://support.microsoft.com/en-us/office/index-function-a5dcf0dd-996d-40a4-a822-b56b061328bd" rel="noopener" target="_blank">Microsoft Support: INDEX function</a></li>
</ul>
${REVIEWED}`
},
{
slug: 'write-a-professional-email',
topics: 'careers',
title: 'How to Write a Professional Email That Gets a Reply',
desc: 'A simple structure for work emails: subject line, opening, the ask, and closing, with before-and-after examples and a checklist you can reuse.',
eyebrow: 'Career Development',
tools: [['message-writer', 'Email & WhatsApp Message Writer'], ['word-counter', 'Word Counter'], ['meeting-minutes-generator', 'Meeting Minutes Generator']],
related: ['effective-minutes-of-meeting', 'how-to-write-a-cover-letter-in-five-steps', 'linkedin-headline-formula'],
body: `
<p><strong>Short answer:</strong> a professional email has a subject line that says what it is about, a first sentence that says what you need, only the background the reader requires, one clear request with a date if there is one, and a short polite close. Most emails that get ignored fail on the first two points.</p>
<nav aria-label="Contents"><h2>In this guide</h2><ol><li><a href="#structure">The five-part structure</a></li><li><a href="#subject">Writing the subject line</a></li><li><a href="#before-after">A before and after example</a></li><li><a href="#types">Three common situations</a></li><li><a href="#checklist">Pre-send checklist</a></li><li><a href="#faq">Questions people ask</a></li></ol></nav>

<h2 id="structure">The five-part structure</h2>
<ol>
<li><strong>Subject line.</strong> Tells the reader the topic and, if it matters, the action or deadline.</li>
<li><strong>Greeting.</strong> "Dear Ms Rehman," or "Hello Ahmed," matching how formal the relationship is. If you are unsure, start more formal.</li>
<li><strong>Purpose in the first sentence.</strong> "I am writing to confirm the delivery date for order 4471." Readers on phones may see only these first words.</li>
<li><strong>Context and the ask.</strong> Give the minimum background, then state exactly what you want, who should do it, and by when.</li>
<li><strong>Close.</strong> Thank the reader once, offer a next step, and sign with your full name, role and a way to contact you.</li>
</ol>

<h2 id="subject">Writing the subject line</h2>
<p>Compare "Question" with "Approval needed by Friday: June stationery budget". The second tells the reader what it is, what to do, and when. Put the important words first because many inboxes cut long subjects. Do not use capital letters for the whole line or several exclamation marks; both look like spam. Change the subject when the topic of a long thread changes, so people can find the message later.</p>

<h2 id="before-after">A before and after example</h2>
<p><strong>Before</strong></p>
<blockquote><p>Subject: Hi<br>Hello, I hope you are well. I wanted to ask about the thing we spoke about last week and whether you had a chance to look at it. Let me know. Thanks</p></blockquote>
<p>The reader has to guess which "thing", what "look at it" means, and when a reply is needed.</p>
<p><strong>After</strong></p>
<blockquote><p>Subject: Please confirm vendor shortlist by Thursday 10 December<br>Dear Mr Hussain,<br>Following our meeting on 26 November, could you confirm which three vendors on the attached shortlist you would like us to invite for quotes? I need your answer by Thursday 10 December so that requests can go out the same day.<br>If it is easier, a short reply with the three vendor names is enough.<br>Thank you,<br>Sana Malik<br>Procurement Officer, 0300 0000000</p></blockquote>
<p>The second version is only a little longer but contains the topic, the decision, the date, and an easy way to answer. (The names in this example are made up.)</p>

<h2 id="types">Three common situations</h2>
<h3>Asking for something</h3>
<p>State the request, give one reason, set a realistic deadline, and make it easy: attach the file, link the document, or offer a two-option choice. Send a polite reminder after the deadline passes rather than before.</p>
<h3>Following up after no reply</h3>
<p>Reply to your own earlier message so the history is visible, and restate the request in one sentence. "Just checking in" with no new information gives the reader nothing to act on.</p>
<h3>Delivering bad news</h3>
<p>Say the main point early and plainly, give a brief honest reason, and move at once to what happens next. Avoid long apologies that bury the news.</p>

<h2 id="checklist">Pre-send checklist</h2>
<ul>
<li>Could the reader act on this after reading only the subject and first two lines?</li>
<li>Is there one main request, with a date if it matters?</li>
<li>Is every attachment really attached, and are file names clear?</li>
<li>Have you checked names, numbers and dates against the source?</li>
<li>Is the "To" and "Cc" list correct, and is everyone on Cc there for a reason?</li>
<li>Would the message still read well if it was forwarded to someone else?</li>
</ul>
<p>To draft quickly, the <a href="../../tools/message-writer/">Email &amp; WhatsApp Message Writer</a> gives you a starting structure that you then edit into your own words. The <a href="../../tools/word-counter/">Word Counter</a> helps keep long messages under control.</p>

<h2 id="faq">Questions people ask</h2>
<h3>How long should a work email be?</h3>
<p>There is no fixed number. If it needs scrolling on a phone, consider moving detail into an attachment and keeping the email to the decision and next step.</p>
<h3>Is it rude to write "As per my last email"?</h3>
<p>It can read as irritated. A neutral version is "I am resending the details below in case they are useful."</p>
<h3>Should I use emojis at work?</h3>
<p>Follow the other person's style. With new contacts, customers and senior staff, plain text is the safer default.</p>
${REVIEWED}`
},
{
slug: 'use-ai-tools-at-work-safely',
topics: 'productivity digital',
title: 'Using AI Tools at Work: A Practical Safety Checklist',
desc: 'How to write clear prompts, what not to paste into an AI tool, how to check the output before you use it, and a one-page checklist for office work.',
eyebrow: 'Productivity',
tools: [['message-writer', 'Email & WhatsApp Message Writer'], ['password-generator', 'Password Generator'], ['meeting-minutes-generator', 'Meeting Minutes Generator']],
related: ['how-to-create-a-strong-password', 'effective-minutes-of-meeting', 'write-a-professional-email'],
body: `
<p><strong>Short answer:</strong> AI writing and chat tools are useful for first drafts, summaries, outlines and brainstorming, but they can state wrong things confidently and they may keep what you type. Give them clear instructions, leave out confidential information, and check every fact, figure and name before anything leaves your desk.</p>
<nav aria-label="Contents"><h2>In this guide</h2><ol><li><a href="#good-for">What these tools are good for</a></li><li><a href="#prompt">A prompt structure that works</a></li><li><a href="#never">What not to paste in</a></li><li><a href="#verify">How to check the output</a></li><li><a href="#policy">Check your workplace rules</a></li><li><a href="#checklist">One-page checklist</a></li><li><a href="#faq">Questions people ask</a></li><li><a href="#sources">References</a></li></ol></nav>

<h2 id="good-for">What these tools are good for</h2>
<p>Treat the tool as a fast but junior assistant. It is good at turning rough notes into a tidy draft, suggesting a structure for a report, rewording a paragraph for a different audience, listing questions to prepare for a meeting, and explaining a concept in simpler words. It is weak where exact facts matter: legal rules, tax figures, prices, citations, medical advice and anything that changed recently. For these, use the official source.</p>

<h2 id="prompt">A prompt structure that works</h2>
<p>Vague requests give vague answers. A simple four-part prompt improves most results:</p>
<ol>
<li><strong>Role and audience:</strong> "You are helping a team lead write to customers who are not technical."</li>
<li><strong>Task:</strong> "Draft a 120-word notice that deliveries will be one day late."</li>
<li><strong>Facts to use:</strong> give only the details needed, for example "Delay caused by road closure; new date is Tuesday."</li>
<li><strong>Format and limits:</strong> "Polite, plain English, no jargon, subject line included, under 120 words."</li>
</ol>
<p>Then iterate: "Make it warmer", "Remove the apology in the second sentence", "Give me two alternative subject lines." Short follow-ups usually work better than starting again.</p>

<h2 id="never">What not to paste in</h2>
<ul>
<li>Passwords, one-time codes, API keys or banking details.</li>
<li>Customer or employee personal data such as names with ID numbers, addresses, salaries or medical details.</li>
<li>Contracts, unreleased financial results, source code or any document marked confidential.</li>
<li>Anything you are not allowed to share outside the company.</li>
</ul>
<p>If you need help with a document that contains such details, replace them with placeholders first, such as "Customer A" and "Amount X", and put the real values back yourself afterwards.</p>

<h2 id="verify">How to check the output</h2>
<ol>
<li><strong>Numbers:</strong> recalculate them. Do not trust totals, percentages or dates the tool produced.</li>
<li><strong>Names, titles and quotes:</strong> confirm them against the original source. These tools can invent plausible-looking references and web addresses.</li>
<li><strong>Rules and laws:</strong> look up the current official text. Rates and thresholds change.</li>
<li><strong>Tone and fit:</strong> read it aloud. Remove generic phrases, and make sure it sounds like you and suits the reader.</li>
<li><strong>Bias and gaps:</strong> ask what is missing or who might be affected differently.</li>
</ol>
<p>You remain responsible for anything you send or publish, even if a tool drafted it.</p>

<h2 id="policy">Check your workplace rules</h2>
<p>Many organisations have a policy on approved tools, what data may be entered, and whether AI assistance must be disclosed to clients. Ask your manager or IT team before using a tool for work files. Schools and universities may also have rules on AI help in assignments, so check them before you submit anything.</p>

<h2 id="checklist">One-page checklist</h2>
<ul>
<li>Is this tool allowed for this kind of work?</li>
<li>Have I removed personal, confidential and secret information?</li>
<li>Did I give the role, task, facts and format?</li>
<li>Did I verify every number, name, date and claim against a primary source?</li>
<li>Did I rewrite it so it is accurate, in my own voice, and suitable for the reader?</li>
<li>Do I need to tell my manager, client or teacher that AI helped?</li>
</ul>
<p>Good security habits matter here too: use a unique password for every account, which you can create with the <a href="../../tools/password-generator/">Password Generator</a>, and read our guide to <a href="../how-to-create-a-strong-password/">creating a strong password</a>.</p>

<h2 id="faq">Questions people ask</h2>
<h3>Can I trust an AI tool to summarise a long report?</h3>
<p>It can give a useful overview, but it may skip or distort points. Read the sections that affect decisions yourself and compare key claims with the report.</p>
<h3>Do these tools keep what I type?</h3>
<p>It depends on the product and your account settings. Read the provider's privacy settings, and assume anything sensitive should stay out.</p>
<h3>Will using AI make my writing worse?</h3>
<p>Only if you publish the first draft unedited. Using it for structure and then writing the final text yourself usually saves time and keeps your own voice.</p>

<h2 id="sources">References</h2>
<ul>
<li><a href="https://www.nist.gov/itl/ai-risk-management-framework" rel="noopener" target="_blank">NIST: AI Risk Management Framework</a> (US National Institute of Standards and Technology)</li>
</ul>
${REVIEWED}`
},
{
slug: 'write-meta-titles-and-descriptions',
topics: 'digital',
title: 'How to Write Page Titles and Meta Descriptions',
desc: 'A practical guide to writing title tags and meta descriptions for a small website: length, wording, common mistakes, and how to check them before you publish.',
eyebrow: 'Website & SEO',
tools: [['word-counter', 'Word Counter'], ['text-case-converter', 'Text Case Converter'], ['image-compressor', 'Image Compressor']],
related: ['jpg-vs-png-vs-webp', 'color-contrast-and-accessible-design', 'qr-codes-small-business'],
body: `
<p><strong>Short answer:</strong> the title tag should say in a few words exactly what the page is about, with the main topic near the start. The meta description is a one or two sentence summary written for a person deciding whether to click. Both must be unique for every page, and neither guarantees a ranking. Google may also rewrite them.</p>
<nav aria-label="Contents"><h2>In this guide</h2><ol><li><a href="#what">What they are</a></li><li><a href="#titles">Writing a good title</a></li><li><a href="#descriptions">Writing a good description</a></li><li><a href="#examples">Examples, weak and strong</a></li><li><a href="#mistakes">Common mistakes</a></li><li><a href="#check">How to check your pages</a></li><li><a href="#faq">Questions people ask</a></li><li><a href="#sources">References</a></li></ol></nav>

<h2 id="what">What they are</h2>
<p>The <strong>title tag</strong> is the text in the <code>&lt;title&gt;</code> element in a page's HTML. It shows on the browser tab and is often used as the clickable blue headline in search results. The <strong>meta description</strong> is a <code>&lt;meta name="description"&gt;</code> tag in the page head. Search engines may show it as the snippet under the headline, but they often choose text from the page itself if that matches the search better.</p>

<h2 id="titles">Writing a good title</h2>
<ul>
<li><strong>Describe the page honestly.</strong> A visitor should get what the title promised.</li>
<li><strong>Lead with the main topic.</strong> "Loan EMI Calculator: Monthly Payment and Interest" is better than "Welcome to our website: calculators".</li>
<li><strong>Keep it short enough to read.</strong> Around 50 to 60 characters usually shows in full on desktop results. Longer titles are not forbidden, but the end may be cut off.</li>
<li><strong>Add the brand last.</strong> A short brand suffix after a separator is enough.</li>
<li><strong>Be unique.</strong> Two pages with the same title confuse both people and search engines.</li>
</ul>

<h2 id="descriptions">Writing a good description</h2>
<ul>
<li>Summarise what the visitor will find or be able to do, in plain words.</li>
<li>Roughly 120 to 160 characters fits most displays; longer text may be shortened.</li>
<li>Include a concrete detail, such as "free", "no sign-up", the year, or the main steps.</li>
<li>Do not stuff keywords or copy the same sentence across pages.</li>
<li>Never promise something the page does not deliver.</li>
</ul>

<h2 id="examples">Examples, weak and strong</h2>
<div class="sv-wrap"><table><thead><tr><th scope="col">Weak</th><th scope="col">Stronger</th><th scope="col">Why</th></tr></thead><tbody>
<tr><td>Home</td><td>Free Online PDF Compressor: Reduce File Size | Brand</td><td>States the tool and the benefit</td></tr>
<tr><td>Best calculators cheap fast free online best</td><td>Percentage Calculator: Discount, Increase and Change</td><td>No keyword stuffing; covers real uses</td></tr>
<tr><td>Read this blog post to learn more.</td><td>Learn how to compare a flat-rate loan with a reducing-balance loan, with a worked example you can copy.</td><td>Tells the reader what they will get</td></tr></tbody></table></div>

<h2 id="mistakes">Common mistakes</h2>
<ol>
<li><strong>Duplicates.</strong> Copying one description to every page, often by a template default.</li>
<li><strong>Empty or missing tags.</strong> Search engines then guess from page text.</li>
<li><strong>Clickbait.</strong> Overpromising in the title raises exits and hurts trust.</li>
<li><strong>Different topic from the heading.</strong> The title and the main heading (h1) should agree, though they need not be word-for-word identical.</li>
<li><strong>Forgetting the mobile view.</strong> Check how the title wraps on a narrow screen.</li>
</ol>

<h2 id="check">How to check your pages</h2>
<ol>
<li>List every page and write its title and description in a sheet with a character count column. Paste the text into the <a href="../../tools/word-counter/">Word Counter</a> to see character counts.</li>
<li>Sort by title to spot duplicates.</li>
<li>Use "View page source" in your browser, search for <code>&lt;title&gt;</code> and confirm the final HTML contains what you intended.</li>
<li>After publishing, use the Performance report in Google Search Console to see which queries bring clicks and which pages get many impressions but few clicks. Those titles are the first to improve.</li>
<li>Remember that changes may take days or weeks to show in results.</li>
</ol>

<h2 id="faq">Questions people ask</h2>
<h3>Does the meta description affect ranking?</h3>
<p>Google has said the description is not a ranking factor, but a clear one can help people choose your result.</p>
<h3>Why does Google show a different title from mine?</h3>
<p>Google may generate the displayed title from the page title, headings and other signals when it thinks that describes the page better. Writing clear titles and headings reduces the chance.</p>
<h3>How often should I update them?</h3>
<p>When the page content changes or when Search Console shows poor click-through for a page you care about.</p>

<h2 id="sources">References</h2>
<ul>
<li><a href="https://developers.google.com/search/docs/appearance/title-link" rel="noopener" target="_blank">Google Search Central: Influencing your title links in search results</a></li>
<li><a href="https://developers.google.com/search/docs/appearance/snippet" rel="noopener" target="_blank">Google Search Central: Control your snippets in search results</a></li>
</ul>
${REVIEWED}`
}
];
