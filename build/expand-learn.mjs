// Adds a second block of original study content to the four short Learn pages. Safe to re-run (block is replaced, not duplicated).
// Owner asked for this on 2026-12-02. The interactive quiz/flashcard apps are not touched.
import fs from 'fs';
const root = 'D:/GM_Claude/';
const T = (title, body) => `<h2>${title}</h2>${body}`;
const PAGES = {
'learn/vocabulary': T('A seven-day plan for making new words stick', `
<p>Reading a word once is not learning it. Memory research on spaced repetition, the idea of revisiting information at growing gaps, consistently finds that spread-out review beats one long session. A simple version you can follow with the flashcards above:</p>
<table><thead><tr><th scope="col">Day</th><th scope="col">What to do</th></tr></thead><tbody>
<tr><td>Day 1</td><td>Learn five new words. Write one sentence of your own for each.</td></tr>
<tr><td>Day 2</td><td>Review the five words from memory, then check the meanings.</td></tr>
<tr><td>Day 4</td><td>Review again. Add five more new words.</td></tr>
<tr><td>Day 7</td><td>Take the ten-question word quiz. Re-learn only the words you missed.</td></tr>
<tr><td>Day 14</td><td>Quick review of all ten. Words you still know are ready to use at work or in writing.</td></tr></tbody></table>
<h3>Learn words in families, not alone</h3>
<p>Many English words come in related forms. Learning the family at once multiplies what you know: <em>negotiate</em> (verb), <em>negotiation</em> (noun), <em>negotiator</em> (person), <em>negotiable</em> (adjective: open to discussion). When you meet a new word, ask what its noun, verb and adjective forms are, and check the example sentences to see which form fits where.</p>
<h3>Learn the words that travel together</h3>
<p>English uses fixed partners called collocations. We <em>make</em> a decision, <em>take</em> a break, <em>do</em> homework, <em>meet</em> a deadline and <em>run</em> a meeting. Saying "do a decision" is understandable but sounds wrong. When you learn a word, note two or three words it often appears with.</p>
<h3>Pairs that are easy to mix up</h3>
<ul>
<li><strong>Affect / effect:</strong> the weather <em>affects</em> sales (verb); the weather has an <em>effect</em> on sales (noun).</li>
<li><strong>Advice / advise:</strong> she gave me good <em>advice</em> (noun); she will <em>advise</em> me (verb).</li>
<li><strong>Principle / principal:</strong> a <em>principle</em> is a rule or belief; the <em>principal</em> is the head of a school or the main thing.</li>
<li><strong>Its / it's:</strong> <em>its</em> shows belonging; <em>it's</em> means "it is" or "it has".</li>
<li><strong>Than / then:</strong> <em>than</em> compares; <em>then</em> talks about time.</li>
</ul>
<h3>Make the vocabulary useful at work</h3>
<p>Choose the words you would genuinely use this week: ones for meetings (agenda, minutes, follow up), emails (attach, confirm, deadline) and reports (increase, decline, forecast). Use two of them in a real message each day. Our guide to <a href="../../blog/write-a-professional-email/">writing a professional email</a> shows many of these words in context.</p>`),
'learn/grammar': T('Five mistakes worth fixing first', `
<p>Rather than memorising every rule, fix the errors that appear most often. Each pattern below has a quick test you can use while writing.</p>
<h3>1. Subject and verb must agree</h3>
<p>Words such as <em>each</em>, <em>every</em>, <em>everyone</em> and <em>nobody</em> take a singular verb: "Each of the reports <strong>is</strong> ready", not "are ready". Find the real subject (here, <em>each</em>), ignore the words in between, and match the verb to it.</p>
<h3>2. Past simple or present perfect?</h3>
<p>Use the past simple for a finished time: "I <strong>sent</strong> the file yesterday." Use the present perfect when the time is not given or the result matters now: "I <strong>have sent</strong> the file, so you can open it." If you can add a past time word like <em>yesterday</em> or <em>in 2024</em>, use the past simple.</p>
<h3>3. Articles: a, an, the, or nothing</h3>
<p>Use <em>a</em> or <em>an</em> for one of many things when you mention it first ("I need a laptop") and <em>the</em> when both people know which one ("the laptop on my desk"). Use no article for general plural or uncountable ideas: "Laptops are useful", "Information is power". The choice of <em>a</em> or <em>an</em> follows the sound, not the spelling: <em>an hour</em>, <em>a university</em>.</p>
<h3>4. Prepositions of time: in, on, at</h3>
<p>Use <em>at</em> for exact times (at 9 a.m.), <em>on</em> for days and dates (on Monday, on 5 May), and <em>in</em> for longer periods (in June, in 2027, in the morning).</p>
<h3>5. If-sentences</h3>
<p>The first conditional is for real possibilities: "If it rains, we <strong>will</strong> cancel." The second is for unlikely or imaginary ones: "If I <strong>had</strong> more time, I <strong>would</strong> learn Excel." Notice that the second form uses a past form after <em>if</em> but talks about the present or future.</p>
<h3>Try it yourself</h3>
<p>Choose the correct word, then open the answer.</p>
<ol><li>Everyone in the team (has / have) received the invitation.</li><li>I (saw / have seen) that film last year.</li><li>The meeting is (in / on / at) Thursday.</li></ol>
<details><summary>Show answers</summary><p>1. has (<em>everyone</em> is singular). 2. saw (a finished time is given). 3. on (a day of the week).</p></details>
<h3>British and American differences</h3>
<p>Both are correct. British English often treats team nouns as plural ("the team are ready") while American English prefers singular ("the team is ready"). Spelling also differs: <em>colour</em> in British and <em>color</em> in American; both <em>organise</em> and <em>organize</em> appear in British use. Choose one style and keep it consistent in a document. When your writing is for work, a quick check with the <a href="../../tools/word-counter/">Word Counter</a> and a slow read-aloud catches many slips.</p>`),
'learn/computer-basics': T('A one-page cheat sheet for safer, faster computer use', `
<h3>Keyboard shortcuts that save time</h3>
<p>On Windows use <kbd>Ctrl</kbd>; on a Mac use <kbd>Cmd</kbd> in the same positions.</p>
<table><thead><tr><th scope="col">Shortcut</th><th scope="col">What it does</th></tr></thead><tbody>
<tr><td>Ctrl + C / X / V</td><td>Copy, cut, paste</td></tr>
<tr><td>Ctrl + Z / Y</td><td>Undo, redo</td></tr>
<tr><td>Ctrl + S</td><td>Save the current file</td></tr>
<tr><td>Ctrl + F</td><td>Find a word on the page or in a document</td></tr>
<tr><td>Ctrl + A</td><td>Select everything</td></tr>
<tr><td>Alt + Tab (Windows)</td><td>Switch between open programs</td></tr>
<tr><td>Ctrl + Shift + T</td><td>Reopen the last closed browser tab</td></tr></tbody></table>
<h3>Name files so you can find them later</h3>
<p>A good file name tells you what it is without opening it. A simple pattern is <em>date, topic, version</em>: <em>2026-12-01_sales-report_v2.xlsx</em>. Starting with the year first (year-month-day) keeps files in date order. Avoid names such as "final", "final2" and "new". Keep one folder per project, with one level of sub-folders, and move finished work into an Archive folder.</p>
<h3>Back up with the 3-2-1 habit</h3>
<p>A common rule of thumb is to keep <strong>3</strong> copies of important files, on <strong>2</strong> different kinds of storage, with <strong>1</strong> copy somewhere else, such as cloud storage or a drive kept at another location. A file that exists in only one place is one accident away from being lost. Test that you can actually restore a file from the backup, not only that the backup ran.</p>
<h3>Spotting a phishing message</h3>
<ul>
<li>It creates urgency ("your account closes in one hour").</li>
<li>The sender address is slightly wrong, or does not match the company.</li>
<li>It asks for a password, a one-time code or payment details.</li>
<li>The link text says one thing but the address underneath (visible when you hover) is different.</li>
<li>It has an unexpected attachment, especially a zip file or a document asking you to enable macros.</li>
</ul>
<p>If in doubt, do not click. Open the company's website yourself by typing the address, or call them on a number you already trust.</p>
<h3>Three habits that prevent most problems</h3>
<ol><li><strong>Install updates.</strong> They fix security holes that criminals actively use.</li><li><strong>Use a different password for every account</strong> and turn on two-step verification where offered. You can create strong ones with the <a href="../../tools/password-generator/">Password Generator</a>; see our guide to <a href="../../blog/how-to-create-a-strong-password/">creating a strong password</a>.</li><li><strong>Lock your screen</strong> when you step away from a shared or public place.</li></ol>`),
'learn/general-knowledge': T('How to turn a quiz into real knowledge', `
<p>Quizzes work because of <strong>active recall</strong>: trying to pull an answer out of memory strengthens it more than re-reading does. To get the most from each round, combine recall with a few simple habits.</p>
<h3>Use a three-step loop</h3>
<ol><li><strong>Guess before you look.</strong> Even a wrong guess helps, because the right answer then stands out.</li><li><strong>Explain the answer in one sentence</strong> to yourself or someone else, without reading it.</li><li><strong>Come back after a day or two</strong> to the questions you missed. Spacing your reviews works better than repeating the same round at once.</li></ol>
<h3>Facts that stay true, and facts that change</h3>
<p>Stable facts rarely change: water boils at 100 °C at normal sea-level pressure; Islamabad is the capital of Pakistan; the Indus is the river that gave the region its name; the Himalaya and Karakoram ranges contain the world's highest peaks. Changing facts need a date: populations, records, prices, leaders and rankings. When you learn a changing fact, write the year next to it, and check a current official source before using it in work or study.</p>
<h3>A quick way to check a surprising claim</h3>
<ol><li>Find the original source, not a screenshot or repost.</li><li>Check the date. Is it still current?</li><li>Look for the same claim in two independent, reliable places such as a national statistics office, a university or an encyclopaedia.</li><li>Watch the units and wording. "Up to 40 percent" is not the same as "40 percent".</li></ol>
<h3>Build your own mini-quiz</h3>
<p>After reading an article, write three questions whose answers are facts in the text. Wait a day, answer them without looking, and check. Writing questions makes you notice what matters, which is the first step to remembering it. The <a href="../../tools/notepad/">Notepad</a> is handy for keeping a running list of questions and answers.</p>
<h3>Make it a habit</h3>
<p>Ten minutes a day beats an hour once a week. Pair the quiz with something you already do, such as your morning tea, and keep a simple tally of your scores so you can see progress over a month.</p>`)
};
const log = [];
for (const [d, html] of Object.entries(PAGES)) {
  const f = root + d + '/index.html'; let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<!-- gm:extra2:start -->[\s\S]*?<!-- gm:extra2:end -->/, '');
  const rel = d.split('/').length === 2 ? '../../' : '../';
  const block = '<!-- gm:extra2:start --><section class="section"><div class="container prose" style="max-width:860px">' + html + '<p class="small muted">Last reviewed: 2 December 2026. Written for GM Tools Hub under the <a href="' + rel + 'editorial-policy/">editorial policy</a>.</p></div></section><!-- gm:extra2:end -->';
  const i = h.lastIndexOf('</main>'); if (i < 0) { log.push('no main ' + d); continue; }
  h = h.slice(0, i) + block + '\n' + h.slice(i); fs.writeFileSync(f, h, 'utf8');
  log.push('expanded ' + d + ' (+' + html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length + ' words)');
}
console.log(log.join('\n'));
