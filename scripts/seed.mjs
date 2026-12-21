#!/usr/bin/env node
/**
 * Sudonews seed script.
 *
 * Loads .env.local / .env, creates the newsroom auth users, profiles, sections,
 * 24 starter stories, trust pages, default settings, sample comments and
 * newsletter subscribers in your Supabase project.
 *
 * Usage:
 *   npm run seed
 *
 * Required env vars (in .env.local or the shell):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 * Optional:
 *   SEED_ADMIN_EMAIL      (default: sudobuildorg@gmail.com)
 *   SEED_ADMIN_PASSWORD   (default: a random password printed at the end)
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(resolve(root, '.env.local'));
loadEnvFile(resolve(root, '.env'));

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('\n✗ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  console.error('  Copy .env.example to .env.local and fill in your Supabase project values, then run again.\n');
  process.exit(1);
}

const adminEmail = (
  process.env.SEED_ADMIN_EMAIL ||
  (process.env.ADMIN_EMAILS || '').split(',')[0].trim() ||
  'sudobuildorg@gmail.com'
).trim().toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD || `Sn-${randomBytes(6).toString('base64url')}!9`;
const generatedPassword = !process.env.SEED_ADMIN_PASSWORD;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();

/* -------------------------------------------------------------------------- */
/* Content                                                                     */
/* -------------------------------------------------------------------------- */

const TEAM = [
  {
    email: adminEmail,
    name: 'Alex Morgan',
    role: 'admin',
    bio: 'Editor-in-chief. Covers AI policy and the business of technology across Washington and Brussels.',
  },
  {
    email: 'priya.raman@sudobuild.org',
    name: 'Priya Raman',
    role: 'editor',
    bio: 'Senior correspondent covering chips, cloud infrastructure and the companies building the AI economy.',
  },
  {
    email: 'jonas.keller@sudobuild.org',
    name: 'Jonas Keller',
    role: 'editor',
    bio: 'Europe correspondent in Berlin covering privacy, antitrust and the EU’s rulebook for digital markets.',
  },
];

const CATEGORIES = [
  { slug: 'ai', name: 'Artificial Intelligence', color: '#4f46e5', sort_order: 1, description: 'Frontier models, enterprise AI adoption and the people and policies shaping how machine intelligence gets deployed.' },
  { slug: 'cybersecurity', name: 'Cybersecurity', color: '#dc2626', sort_order: 2, description: 'Breaches, zero-days, ransomware and the defenders working to keep networks and identities safe.' },
  { slug: 'startups', name: 'Startups', color: '#059669', sort_order: 3, description: 'Founders, venture capital and the new companies challenging incumbents in the US and Europe.' },
  { slug: 'policy', name: 'Policy & Regulation', color: '#d97706', sort_order: 4, description: 'How lawmakers in Washington, Brussels and national capitals are writing the rules for the digital economy.' },
  { slug: 'chips', name: 'Chips & Hardware', color: '#0284c7', sort_order: 5, description: 'Semiconductors, data-centre buildouts, devices and the global supply chain behind modern computing.' },
  { slug: 'big-tech', name: 'Big Tech', color: '#7c3aed', sort_order: 6, description: 'The platforms, products, earnings and strategic moves of the world’s largest technology companies.' },
];

const ARTICLES = [
  {
    slug: 'eu-ai-act-high-risk-rules-take-effect-what-companies-must-do-now',
    title: 'The EU AI Act’s high-risk rules are now in force. Here’s what companies must do next',
    dek: 'Brussels has started enforcing the obligations for high-risk AI systems. Compliance chiefs say the next six months will separate serious operators from the rest.',
    category: 'policy',
    author: 2,
    tags: ['eu-ai-act', 'ai', 'policy', 'europe'],
    featured: true,
    hours: 3,
    views: 18420,
    content: `
<p>BRUSSELS — The European Union’s rulebook for artificial intelligence entered its most consequential phase this month, with providers of high-risk systems now required to show regulators that their products meet a sweeping set of safety, transparency and data-governance obligations.</p>
<p>The rules apply to AI used in hiring, credit scoring, education, critical infrastructure, border control and a long list of other contexts that lawmakers deemed capable of causing serious harm. Companies selling those systems into the bloc must complete a conformity assessment, register in an EU database and maintain technical documentation that can be inspected by national market-surveillance authorities.</p>
<h2>What changes immediately</h2>
<p>For most vendors, the first visible change is paperwork: a risk-management file, a data-governance plan and a human-oversight protocol attached to each high-risk product. Regulators have said they will prioritise systems already on the market, giving companies a limited window to bring existing deployments into compliance.</p>
<ul>
<li><strong>Inventory your models.</strong> Map every AI feature you ship into the EU and classify it against the Act’s risk tiers.</li>
<li><strong>Name an accountable owner.</strong> Boards are being asked to designate a director-level executive for AI compliance.</li>
<li><strong>Fix your logs.</strong> Automatic event logging is mandatory for high-risk systems, and many legacy deployments simply do not record enough.</li>
</ul>
<h2>The transatlantic compliance gap</h2>
<p>American technology firms face a particular bind. Several have built separate governance programmes for the EU while lobbying Washington to avoid a patchwork of state rules at home. Compliance officers at two large US software vendors said privately that they are treating the EU requirements as a de facto global baseline because maintaining two product lines is too expensive.</p>
<blockquote>“The companies that treated this as a legal review are now scrambling. The ones that treated it as product engineering are fine,” said one Brussels-based adviser who works with US cloud providers.</blockquote>
<p>Civil-society groups, meanwhile, argue the enforcement architecture is still thin. National authorities are hiring slowly, and the European AI Office has warned that its first audits will be targeted rather than exhaustive.</p>
<h2>What to watch this quarter</h2>
<p>The first enforcement decisions are expected to focus on transparency failures rather than technical safety breaches, because they are easier to document. For general-purpose model providers, fresh obligations kick in later in the phased timetable, including summaries of training data and copyright policies.</p>
<p>For now, the message from regulators is blunt: the transition period is over, and the burden of proof has shifted to the companies deploying these systems.</p>`,
  },
  {
    slug: 'hyperscalers-pledge-record-data-centre-spending-as-ai-demand-surges',
    title: 'Hyperscalers pledge record data-centre spending as AI demand outruns supply',
    dek: 'The four largest cloud providers have committed more than $400 billion to new capacity for next year. Power, not chips, is fast becoming the binding constraint.',
    category: 'chips',
    author: 1,
    tags: ['data-centres', 'chips', 'ai', 'cloud'],
    featured: true,
    hours: 7,
    views: 24110,
    content: `
<p>The world’s largest cloud providers used their latest earnings calls to deliver the same message in different words: demand for AI computing is still climbing faster than they can build capacity to serve it.</p>
<p>Combined capital spending plans for the coming year across the four biggest US hyperscalers now exceed $400 billion, a record. Executives described multi-year queues from enterprise customers and warned that new clusters are being sold out before construction finishes.</p>
<h2>Power is the new bottleneck</h2>
<p>For much of the past two years the constraint was advanced accelerator supply. That has eased — though not disappeared — as new packaging lines came online. Now the limits are electrical interconnection queues, gas turbines, transformers and local permitting.</p>
<p>Several operators are signing long-term contracts with nuclear and geothermal developers and investing in on-site generation to bypass grid delays. Utilities in Virginia, Texas, Dublin and Frankfurt have all said data-centre connection requests now run into the multi-gigawatt range.</p>
<blockquote>“We can order the racks. Getting the electrons to the building is the hard part,” one infrastructure executive at a top-three cloud provider told analysts.</blockquote>
<h2>A shift toward inference</h2>
<p>Spending is also rotating from training frontier models toward inference — the day-to-day work of answering queries and running AI features for millions of users. That shift favours operators with dense, well-connected data-centre footprints and is driving fresh demand for networking equipment and power-management semiconductors.</p>
<p>European providers are trying to close the gap. Announcements in Germany, France and the Nordics have added gigawatts of planned capacity, though analysts note that most projects will not deliver compute until 2028 or later.</p>
<h2>The risk in the spending</h2>
<p>Investors are starting to ask harder questions about returns. Depreciation schedules for AI hardware are short, lease commitments are long, and some of the largest buyers of cloud capacity are AI startups that are themselves burning cash. If enterprise adoption slows, the industry could find itself with expensive assets and softer pricing.</p>
<p>For now, executives are betting that supply remains the safer problem to have — and that the compute they are building will be absorbed as models move into everyday software.</p>`,
  },
  {
    slug: 'ransomware-crew-exploits-patch-gap-at-us-healthcare-networks',
    title: 'Ransomware crew exploits patch gap at US healthcare networks, prompting federal alert',
    dek: 'The FBI and CISA issued an urgent advisory after a newly disclosed vulnerability in a widely used remote-access appliance was chained into ransomware attacks on hospitals.',
    category: 'cybersecurity',
    author: 0,
    tags: ['ransomware', 'cybersecurity', 'healthcare', 'vulnerability'],
    featured: false,
    breaking: true,
    hours: 1,
    views: 14330,
    content: `
<p>US federal agencies issued an urgent advisory after attackers exploited a flaw in a popular enterprise remote-access appliance to break into networks operated by hospital groups and healthcare billing providers.</p>
<p>The vulnerability, which allows unauthenticated attackers to bypass authentication and run code on the device, was patched last week. Security researchers say exploitation began within days, suggesting attackers are reverse-engineering patches faster than many organisations can deploy them.</p>
<h2>How the intrusions unfolded</h2>
<p>Investigators believe the attackers used compromised appliance sessions to move laterally into identity systems, then deployed ransomware after several days of reconnaissance. In at least two incidents, backups were targeted before encryption began.</p>
<ul>
<li>Apply the vendor patch immediately and rotate all credentials stored on affected appliances.</li>
<li>Check logs for unusual session creation, especially from unfamiliar IP ranges.</li>
<li>Limit management interfaces from the public internet wherever operationally possible.</li>
</ul>
<blockquote>“The window between disclosure and exploitation is now measured in hours. Patching once a month is no longer a defence,” said one incident responder working with an affected provider.</blockquote>
<h2>Operational fallout</h2>
<p>Several clinics reported delays to appointments and rescheduled procedures while systems were taken offline. Regulators have been notified in cases where patient records may have been accessed.</p>
<p>The advisory recommends that healthcare organisations prioritise internet-facing appliances in their vulnerability management programmes and rehearse offline recovery procedures. Federal officials said further guidance for the sector would follow.</p>`,
  },
  {
    slug: 'european-startups-raise-new-funds-for-climate-and-robotics',
    title: 'European venture funding rebounds as climate and robotics startups close mega-rounds',
    dek: 'After two quiet years, European VC is picking up again — led by industrial AI, energy and automation companies with deep technical moats.',
    category: 'startups',
    author: 2,
    tags: ['startups', 'venture-capital', 'europe', 'robotics'],
    featured: false,
    hours: 12,
    views: 8930,
    content: `
<p>European venture capital is showing signs of a durable recovery, with several start-ups in energy, robotics and industrial software raising large rounds this month — a contrast to the funding winter that followed the 2021 boom.</p>
<p>Investors say the rebound is narrower than the last cycle. Generalist consumer and fintech deals remain selective, while companies with proprietary hardware or hard scientific problems are attracting fierce competition for allocations.</p>
<h2>Where the money is going</h2>
<p>Robotics companies serving warehouses and manufacturing lines closed some of the largest rounds. Climate and grid-software start-ups also featured prominently, helped by policy tailwinds and corporate buyers looking to decarbonise operations.</p>
<ul>
<li>Industrial automation and robotics</li>
<li>Grid flexibility, storage and industrial heat</li>
<li>Defence-adjacent software and dual-use sensing</li>
<li>Vertical AI tools for regulated industries</li>
</ul>
<blockquote>“Capital is back, but the bar is higher. Investors want revenue with gross margins that look like software, even in hardware-heavy businesses,” said a partner at a Berlin-based growth fund.</blockquote>
<h2>A maturing ecosystem</h2>
<p>Founders credit a deeper pool of local talent and more experienced operator angels. Several US funds have also reopened European offices or expanded teams, arguing that valuations remain attractive compared with the United States.</p>
<p>Exit markets, however, are still slow. Most investors expect strategic acquisitions to lead the way rather than a quick reopening of the IPO window, leaving late-stage companies to balance growth against runway discipline.</p>`,
  },
  {
    slug: 'open-weight-models-close-the-gap-with-frontier-systems-on-coding-tasks',
    title: 'Open-weight models close the gap with frontier systems on coding tasks, new benchmarks show',
    dek: 'A new generation of openly licensed models is approaching proprietary leaders on software engineering tests — reshaping procurement decisions for enterprise buyers.',
    category: 'ai',
    author: 1,
    tags: ['open-source', 'ai-models', 'developers', 'ai'],
    featured: true,
    hours: 20,
    views: 16750,
    content: `
<p>A wave of new open-weight language models is narrowing the performance gap with leading proprietary systems on software engineering benchmarks, according to independent evaluations published this week.</p>
<p>The best open models now trail closed frontier systems by only a few points on repository-level coding tasks, and in some cost-sensitive configurations they outperform API-based rivals once latency and per-token pricing are taken into account.</p>
<h2>Why enterprises care</h2>
<p>For companies in regulated industries or with strict data-residency requirements, running models inside their own cloud or on-premise is not just about cost. It simplifies compliance reviews and makes it possible to fine-tune on proprietary codebases.</p>
<ul>
<li><strong>Cost control.</strong> Heavy coding-agent workloads can be expensive at API prices.</li>
<li><strong>Customisation.</strong> Teams are fine-tuning open models on internal style guides and libraries.</li>
<li><strong>Vendor leverage.</strong> Even companies that stick with closed APIs use open alternatives in negotiations.</li>
</ul>
<blockquote>“The gap has stopped being a reason to rule out open models. The real question is now total cost of ownership, including the GPU fleet and the team to run it,” said an infrastructure lead at a European bank.</blockquote>
<h2>Caveats remain</h2>
<p>Benchmarks are an imperfect proxy for real-world reliability. Open models still vary widely in tool use, long-context performance and safety tuning, and smaller releases can quietly degrade on edge cases. Licensing terms also differ, with some weights carrying commercial restrictions that legal teams need to review.</p>
<p>Still, the trend is clear: the frontier is no longer the exclusive property of a handful of labs, and enterprise buyers are building procurement strategies around that reality.</p>`,
  },
  {
    slug: 'ftc-and-doj-signal-tougher-line-on-ai-acquisitions',
    title: 'FTC and DOJ signal a tougher line on AI acquisitions and data deals',
    dek: 'US antitrust enforcers are scrutinising so-called acquihires and exclusive data-licensing agreements that let incumbents lock up talent and training inputs.',
    category: 'big-tech',
    author: 0,
    tags: ['antitrust', 'big-tech', 'regulation', 'mergers'],
    featured: false,
    hours: 26,
    views: 7210,
    content: `
<p>US antitrust officials have signalled that they will take a closer look at the ways large technology companies absorb AI startups — including deals structured as licensing agreements or acquihires that fall below traditional merger thresholds.</p>
<p>The concern is straightforward: if incumbents can buy up the most promising founders and secure exclusive access to critical datasets without a full merger review, existing rules may fail to protect competition in the next platform shift.</p>
<h2>What enforcers are watching</h2>
<p>Officials said they are examining transactions that combine a licence for technology, hiring of key employees and minority equity stakes. They are also looking at exclusive cloud and compute arrangements that could disadvantage smaller rivals.</p>
<blockquote>“Deal structure should not determine whether competition enforcers get to look at a transaction,” a senior official said in remarks at a conference in Washington.</blockquote>
<h2>Implications for founders and investors</h2>
<p>Lawyers say deals will take longer to close and may require more careful drafting around integration and data access. Venture investors, meanwhile, worry that longer reviews could chill exits just as the market for AI startups is thawing.</p>
<p>Companies facing scrutiny argue that quick absorption of talent and technology is how new capabilities reach customers quickly, particularly when compute and distribution are expensive.</p>
<h2>Brussels watching closely</h2>
<p>European regulators have opened parallel probes into tech acquisitions and partnerships in AI, and officials on both sides of the Atlantic are said to be comparing notes on theories of harm.</p>`,
  },
  {
    slug: 'passwordless-sign-in-pushes-past-passkeys-as-banks-adopt',
    title: 'Passwordless sign-in pushes past passkeys as banks and airlines roll out FIDO2',
    dek: 'Passkeys are moving from early-adopter novelty to mainstream expectation, with large consumer brands reporting steep drops in account takeover fraud.',
    category: 'cybersecurity',
    author: 1,
    tags: ['passkeys', 'identity', 'cybersecurity', 'authentication'],
    featured: false,
    hours: 34,
    views: 9840,
    content: `
<p>Passkeys are having a moment. Several of the largest US banks and at least two major European airlines have rolled out passwordless sign-in based on FIDO2 standards, reporting that most active customers have enrolled within weeks of launch.</p>
<p>Unlike passwords, passkeys are cryptographic credentials tied to a device and unlocked with a biometric scan or PIN. There is no shared secret for phishing pages or data breaches to steal, which is why security teams have pushed the technology for years.</p>
<h2>Why now</h2>
<p>Three developments converged: operating systems and browsers finally support consistent passkey syncing, recovery flows have matured, and regulators have started nudging high-risk industries toward phishing-resistant authentication.</p>
<ul>
<li>Support passkeys alongside passwords during a transition period.</li>
<li>Design account recovery carefully — it is often the weakest link.</li>
<li>Give customers a simple way to manage and revoke devices.</li>
</ul>
<blockquote>“The thirty-day numbers after rollout were better than anything we saw with one-time codes,” said a digital banking executive at a US regional lender.</blockquote>
<h2>Not a silver bullet</h2>
<p>Security researchers caution that passkeys solve credential phishing but not session hijacking, malicious device enrolment or support-desk social engineering. Banks are pairing rollout with stricter device binding and fraud monitoring.</p>
<p>For consumers, the pitch is simple: sign in with your face or fingerprint, and stop worrying about remembering sixteen-character strings.</p>`,
  },
  {
    slug: 'uk-online-safety-regulator-sets-deadline-for-age-assurance',
    title: 'UK online safety regulator sets compliance deadline for age checks on major platforms',
    dek: 'Ofcom has given large services until spring to deploy “highly effective” age assurance or face enforcement action under the Online Safety Act.',
    category: 'policy',
    author: 2,
    tags: ['uk', 'online-safety', 'regulation', 'privacy'],
    featured: false,
    hours: 44,
    views: 6540,
    content: `
<p>Britain’s communications regulator has set out a compliance deadline for large online services to deploy what it calls “highly effective” age assurance, the latest milestone in the rollout of the Online Safety Act.</p>
<p>The guidance covers services that publish pornography and other content harmful to children. Companies have been told that self-declaration boxes alone will not satisfy the regulator; they must use technology such as age estimation or reusable digital age credentials.</p>
<h2>The privacy trade-off</h2>
<p>Privacy advocates have raised concerns about platforms collecting facial scans or identity documents to verify age. Regulators insist services must minimise personal data and offer alternatives that do not rely on uploading ID.</p>
<blockquote>“Age assurance must not become a backdoor for mass identity tracking. Companies need to prove they keep the minimum data necessary,” said a digital rights researcher in London.</blockquote>
<h2>What platforms are doing</h2>
<p>Several large platforms have rolled out third-party age-estimation tools, while others are leaning on device-level parental controls and age signals from app stores. Smaller services warn that compliance costs could push them out of the UK market.</p>
<p>Ofcom said enforcement would begin after the deadline and could include fines of up to 10 per cent of global revenue for the largest breaches.</p>`,
  },
  {
    slug: 'chipmakers-bet-on-advanced-packaging-to-ease-memory-bottleneck',
    title: 'Chipmakers bet on advanced packaging to ease the memory bottleneck for AI systems',
    dek: 'High-bandwidth memory stacks are sold out for months. New packaging lines in the US, Taiwan and South Korea aim to expand supply.',
    category: 'chips',
    author: 1,
    tags: ['semiconductors', 'chips', 'manufacturing', 'ai'],
    featured: false,
    hours: 52,
    views: 11020,
    content: `
<p>The artificial-intelligence boom has turned a once-obscure corner of semiconductor manufacturing — advanced packaging — into one of the industry’s most valuable bottlenecks.</p>
<p>Modern AI accelerators pair a logic die with stacks of high-bandwidth memory (HBM). Combining them reliably at scale requires sophisticated packaging that few facilities can perform. Demand for HBM has outpaced supply, and packaging capacity is now expanding as fast as capital allows.</p>
<h2>New capacity comes online</h2>
<p>Memory makers in South Korea and the United States have announced multi-billion-dollar packaging plants, while two US foundries are converting sites to handle advanced 2.5D and 3D integration. Suppliers of bonding tools and inspection equipment report record backlogs.</p>
<ul>
<li>HBM capacity is expected to roughly double next year, but demand may grow faster.</li>
<li>Packaging yields — not raw die output — determine how many working accelerators ship.</li>
<li>Equipment lead times remain long, with some tools booked well into next year.</li>
</ul>
<blockquote>“People used to talk about wafer starts. Now the number that matters is known-good stacks per month,” said an analyst who tracks the memory supply chain.</blockquote>
<h2>Policy stakes</h2>
<p>Governments in Washington, Brussels and Seoul are subsidising domestic capacity for both memory fabs and packaging plants, framing them as national-security assets. Analysts warn that overbuilding could be a risk if AI infrastructure spending normalises, but for now every announced line appears spoken for.</p>`,
  },
  {
    slug: 'enterprise-software-prices-are-being-rewritten-by-ai-agents',
    title: 'Enterprise software prices are being rewritten by AI agents, and CFOs are noticing',
    dek: 'Seat-based pricing is giving way to usage and outcome-based models as software vendors ship agents that do work once done by humans.',
    category: 'ai',
    author: 0,
    tags: ['enterprise-software', 'ai-agents', 'saas', 'business'],
    featured: false,
    hours: 60,
    views: 7860,
    content: `
<p>For two decades, enterprise software was priced per seat. Now that AI agents can perform tasks that once required a human user, finance chiefs are asking why they should pay for employees who no longer log in.</p>
<p>Vendors have responded with new models: per-resolution pricing for customer support, per-document fees for back-office workflows and outcome-based contracts tied to measurable results. The shift is upending procurement and changing how software companies report revenue.</p>
<h2>Buyers push back</h2>
<p>CFOs say usage-based pricing can make budgets unpredictable, and some have been surprised by how quickly agent consumption adds up. Several large buyers are consolidating vendors and negotiating caps.</p>
<blockquote>“We stopped asking for discounts per seat and started asking what happens to our bill when half the seats disappear,” said a chief information officer at a US retailer.</blockquote>
<h2>What it means for vendors</h2>
<p>Companies that can show agents doing real work with clear return on investment are holding pricing power. Those selling simple AI features bolted onto legacy products face pressure. Analysts expect consolidation, with buyers preferring platforms that can meter, audit and govern agents across departments.</p>`,
  },
  {
    slug: 'quantum-error-correction-milestone-puts-logical-qubits-in-sight',
    title: 'Quantum error correction milestone puts practical logical qubits in sight',
    dek: 'Two research groups report that larger error-correcting codes improved reliability — a key step toward machines that can run commercially useful workloads.',
    category: 'chips',
    author: 1,
    tags: ['quantum', 'research', 'chips', 'deep-tech'],
    featured: false,
    hours: 72,
    views: 5920,
    content: `
<p>Two teams of quantum computing researchers have reported that increasing the size of their error-correcting codes reduced logical error rates, a result experts describe as an important step toward fault-tolerant machines.</p>
<p>Quantum bits are notoriously fragile. The idea behind error correction is to spread information across many physical qubits so that errors can be detected and corrected without destroying the underlying state. For years, adding qubits often added errors faster than it fixed them.</p>
<h2>Why the result matters</h2>
<p>The new experiments demonstrate “below-threshold” operation over larger code distances, meaning bigger codes suppress errors overall. That is the regime the industry needs to build reliable logical qubits at scale.</p>
<ul>
<li>Error rates matter more than raw qubit counts for useful computation.</li>
<li>Control electronics, cryogenics and fabrication remain major engineering challenges.</li>
<li>Early applications will target chemistry, materials and optimisation problems.</li>
</ul>
<blockquote>“This is the difference between showing a building block and showing a building. We are now beginning to see the architectural plan work,” said a physicist not involved in either study.</blockquote>
<h2>Still years away from commercial systems</h2>
<p>Researchers cautioned that millions of physical qubits may eventually be needed for the most ambitious applications, and cost and power budgets remain steep. Commercial providers say the next milestones will focus on connecting logical qubits and running increasingly complex algorithms.</p>
<p>Governments in the US and Europe have stepped up funding for quantum research centres, viewing the technology as strategically important even as timelines stretch.</p>`,
  },
  {
    slug: 'social-platforms-face-new-us-state-privacy-rules-for-teen-accounts',
    title: 'Social platforms face new US state privacy rules for teen accounts as lawsuits multiply',
    dek: 'A wave of state laws requires parental consent and default-private settings for minors, while litigation over addictive design continues to expand.',
    category: 'policy',
    author: 0,
    tags: ['privacy', 'regulation', 'social-media', 'kids-online'],
    featured: false,
    hours: 90,
    views: 6480,
    content: `
<p>A growing number of US states are enacting laws that require social platforms to verify the ages of their users and impose stricter default settings for minors, part of a broader legal offensive against features that critics say are designed to keep teenagers scrolling.</p>
<p>The measures vary in detail but share common elements: parental consent for accounts held by children, default-private profiles, limits on late-night notifications and bans on targeted advertising to minors.</p>
<h2>Courts weigh in</h2>
<p>Technology trade groups have challenged several statutes on First Amendment grounds, arguing that they restrict access to lawful speech and raise privacy problems of their own by requiring age verification. Some laws have been blocked while others have taken effect, creating a complicated compliance map for platforms.</p>
<blockquote>“Every state wants to be seen doing something about teen mental health. The platforms are left building fifty different compliance regimes,” said a California-based internet policy lawyer.</blockquote>
<h2>What platforms say</h2>
<p>Major companies have expanded parental supervision tools and say they support federal standards that would replace the state patchwork. Advocates counter that voluntary tools fail to address the most harmful design choices.</p>
<p>How the courts balance those interests is expected to shape the legal landscape for the rest of the decade.</p>`,
  },
  {
    slug: 'ai-agents-quietly-take-over-it-help-desks',
    title: 'AI agents are quietly taking over the IT help desk, and entry-level jobs are shifting',
    dek: 'Service-desk automation has become one of the most common enterprise agent deployments. Support staff say the work is changing faster than their job titles.',
    category: 'ai',
    author: 1,
    tags: ['ai-agents', 'enterprise-ai', 'jobs', 'ai'],
    featured: false,
    hours: 84,
    views: 5140,
    content: `
<p>Ask a chief information officer where AI agents are actually deployed in their organisation and the answer is increasingly mundane: the IT help desk. Password resets, access requests, laptop provisioning and software installation tickets are being resolved by agents that read internal documentation, query directory systems and escalate to humans only when something goes wrong.</p>
<p>Vendors say containment rates — the share of tickets resolved without a person — now regularly reach 50 to 70 per cent for routine requests, up sharply from the scripted chatbots of a few years ago.</p>
<h2>What it means for staff</h2>
<p>The change is not mainly about layoffs, according to IT leaders interviewed for this article. Entry-level service-desk roles are being redesigned into “agent supervision” positions: reviewing escalations, correcting knowledge-base gaps and auditing automated changes.</p>
<blockquote>“We did not cut the team. We stopped hiring for tier-one tickets and started hiring people who can spot when the agent is confidently wrong,” said the head of IT operations at a European logistics group.</blockquote>
<h2>Governance catches up</h2>
<p>Not every deployment has gone smoothly. Agents with write access to identity and device systems can cause damage at scale, and several organisations have introduced approval gates for higher-risk actions such as granting privileged access or wiping devices.</p>
<p>Analysts expect help-desk agents to become a reference case for enterprise AI governance, because the workflows are well documented, the value is easy to measure and the failure modes are visible within minutes rather than months.</p>`,
  },
  {
    slug: 'race-to-build-smaller-cheaper-models-for-the-edge',
    title: 'Inside the race to build smaller, cheaper models that run on the edge',
    dek: 'A new class of compact models is aiming for phones, cars and factory floors — trading raw scale for latency, privacy and cost.',
    category: 'ai',
    author: 2,
    tags: ['ai-models', 'edge-computing', 'ai', 'research'],
    featured: false,
    hours: 132,
    views: 4470,
    content: `
<p>While the largest labs compete to train ever bigger foundation models, a parallel race is under way in the opposite direction: compact models small enough to run on a phone, a laptop or a car’s onboard computer.</p>
<p>The appeal is straightforward. On-device inference works offline, keeps sensitive data on the device and avoids the cost and latency of a round trip to the cloud. Automakers, industrial equipment makers and handset vendors are all funding research into models that fit within a few gigabytes of memory.</p>
<h2>Better data beats bigger models</h2>
<p>Researchers say the biggest gains are coming from curated training data and distillation, rather than novel architectures. Small models trained on carefully filtered examples can handle narrow tasks such as summarisation, translation and document extraction surprisingly well.</p>
<ul>
<li>Quantisation and pruning cut memory use but can hurt reasoning-heavy tasks.</li>
<li>Hybrid designs route simple requests to the device and hard ones to the cloud.</li>
<li>Evaluation on real device conditions remains immature.</li>
</ul>
<blockquote>“Customers do not care how many parameters a model has. They care that the feature works on a three-year-old phone,” said an engineering director at a handset maker.</blockquote>
<h2>The economics of cheap inference</h2>
<p>If small models can handle the long tail of everyday AI features, the economics of the industry shift: far more requests run locally, and cloud spending concentrates on the hardest problems. For now, vendors are hedging, shipping hybrid pipelines that decide per request where the work should happen.</p>`,
  },
  {
    slug: 'phishing-resistant-mfa-spreads-to-smaller-businesses',
    title: 'Phishing-resistant MFA spreads to smaller businesses as insurers turn up the pressure',
    dek: 'Hardware keys and passkeys were once reserved for executives and engineers. Cyber insurers are now asking mid-market firms to deploy them for every employee.',
    category: 'cybersecurity',
    author: 1,
    tags: ['mfa', 'cybersecurity', 'insurance', 'identity'],
    featured: false,
    hours: 96,
    views: 6200,
    content: `
<p>Phishing-resistant multi-factor authentication has moved from a security luxury to a condition of doing business, as cyber insurers tighten requirements and ask mid-market companies to show that every employee uses hardware keys or passkeys rather than codes sent by text message or app.</p>
<p>The shift reflects a blunt reality: one-time passcodes can be relayed by an attacker in real time, and a large share of costly intrusions begin with a convincing fake login page.</p>
<h2>What insurers are asking</h2>
<p>Brokers say recent policy renewals have started to include specific questions about authentication standards for email, VPN and remote access, and that premiums reflect the answers. Companies that cannot demonstrate phishing-resistant sign-in face higher excesses or exclusions for social-engineering losses.</p>
<ul>
<li>Start with email, identity provider, VPN and administrator accounts.</li>
<li>Issue backup keys and test recovery flows before rollout.</li>
<li>Train help-desk staff on identity verification for key replacement.</li>
</ul>
<blockquote>“The question is no longer whether you have MFA. It is whether your MFA can be phished. For more and more underwriters, the answer has to be no,” said a cyber underwriter at a European insurer.</blockquote>
<h2>Costs fall but friction remains</h2>
<p>Hardware keys now cost little, and passkeys are free for most users. The bigger barrier is operational: replacing lost devices, supporting contractors and convincing executives to carry a key. Security teams that succeeded say a clear rollout plan matters more than the technology itself.</p>`,
  },
  {
    slug: 'supply-chain-attack-targets-popular-npm-packages',
    title: 'Supply-chain attack hits popular npm packages, prompting emergency patches',
    dek: 'Malicious versions of widely used developer libraries were published after an attacker compromised a maintainer’s account, security researchers say.',
    category: 'cybersecurity',
    author: 0,
    tags: ['supply-chain', 'cybersecurity', 'open-source', 'developers'],
    featured: false,
    hours: 108,
    views: 9320,
    content: `
<p>Maintainers of several widely used JavaScript libraries rushed out emergency releases after attackers published malicious versions to the npm registry using a compromised maintainer account, according to security researchers who traced the incident.</p>
<p>The tainted versions added code that ran during installation and attempted to steal environment variables and cloud credentials from developer machines and build servers.</p>
<h2>How it happened</h2>
<p>Researchers believe the attacker gained access through a phishing email that mimicked the registry’s two-factor authentication prompt. With the session token, they published new versions of packages downloaded millions of times a week.</p>
<ul>
<li>Audit lockfiles for the affected version ranges and reinstall from clean sources.</li>
<li>Rotate any cloud, registry or CI/CD tokens that were present on affected machines.</li>
<li>Pin dependencies and prefer lockfile-based installs in CI pipelines.</li>
</ul>
<blockquote>“The open-source ecosystem’s strength is that anyone can publish. The weakness is that a single compromised maintainer can reach thousands of companies in minutes,” said a researcher at a software supply-chain security firm.</blockquote>
<h2>Registry response</h2>
<p>The registry removed the malicious versions and froze the affected accounts while investigating. Maintainers said they would move to publish with hardware-backed keys and require shorter-lived tokens for package releases.</p>
<p>Security teams are using the incident to revisit how much trust their build systems place in dependencies, arguing that install-time scripts should be disabled by default for most projects.</p>`,
  },
  {
    slug: 'defence-tech-startups-raise-record-sums-in-europe',
    title: 'Defence-tech startups raise record sums as European governments rethink procurement',
    dek: 'A new generation of dual-use companies is attracting capital that once went to consumer apps, as governments seek faster suppliers.',
    category: 'startups',
    author: 2,
    tags: ['defence-tech', 'startups', 'europe', 'venture-capital'],
    featured: false,
    hours: 116,
    views: 4980,
    content: `
<p>European defence-technology startups raised more venture capital this year than in the previous five combined, according to industry trackers, as governments in Berlin, Paris, Copenhagen and London pushed to buy from smaller, faster-moving suppliers.</p>
<p>The companies span drones, satellite sensing, secure communications, battlefield software and logistics. Many describe themselves as dual-use, with products that serve civilian customers as well as armed forces.</p>
<h2>Procurement is the bottleneck</h2>
<p>Founders welcome the new funding but say the harder problem is selling to ministries of defence, where procurement cycles can stretch for years and requirements are written around legacy platforms.</p>
<blockquote>“Capital is no longer the constraint. The constraint is whether a 40-person company can get a framework contract before its runway runs out,” said the chief executive of a drone-software startup in Munich.</blockquote>
<h2>Investors weigh ethics and returns</h2>
<p>Several mainstream venture firms that previously avoided defence investments have launched dedicated funds, pointing to multi-year order books and strong government demand. Others remain cautious, citing reputational risk and export controls.</p>
<p>Governments have responded with accelerator programmes and simplified tender rules for smaller contracts. Analysts expect consolidation as larger aerospace groups look to acquire proven startups.</p>`,
  },
  {
    slug: 'climate-tech-founders-turn-to-project-finance',
    title: 'Climate-tech founders turn to project finance as venture dollars tighten',
    dek: 'Startups building batteries, heat pumps and grid software are increasingly structuring deals around infrastructure capital rather than equity alone.',
    category: 'startups',
    author: 1,
    tags: ['climate-tech', 'startups', 'energy', 'venture-capital'],
    featured: false,
    hours: 140,
    views: 3860,
    content: `
<p>Climate-technology founders are increasingly borrowing a playbook from the energy industry: pairing venture equity with project finance to build the first commercial plants for their technologies.</p>
<p>The strategy reflects a maturing sector. Investors who once funded prototypes now want to see assets generating revenue, and infrastructure funds and banks are stepping in to finance construction once a design is proven.</p>
<h2>Why structure matters</h2>
<p>Project finance lets a startup raise large sums against the cash flows of a specific plant, keeping the parent company’s balance sheet lighter. But it brings complexity: lenders demand long-term offtake contracts, independent engineering reviews and detailed performance guarantees.</p>
<ul>
<li>Strong first customers with investment-grade credit make financing far easier.</li>
<li>Standardising plant designs lowers cost and speeds up due diligence.</li>
<li>Government loan guarantees can bridge the gap for first-of-a-kind projects.</li>
</ul>
<blockquote>“The venture round gets you to a plant. The project financing makes the plant real. Founders who understand both move much faster,” said a partner at a European climate fund.</blockquote>
<h2>A selective recovery</h2>
<p>Investors say the funds are flowing to companies with proven unit economics, while capital for early-stage hardware remains harder to raise. Several startups have responded by licensing their technology to industrial partners instead of building every plant themselves.</p>`,
  },
  {
    slug: 'us-states-race-to-pass-ai-disclosure-laws',
    title: 'US states race to pass AI disclosure laws ahead of next year’s elections',
    dek: 'Lawmakers in more than a dozen states are advancing bills requiring labels on AI-generated political content and deepfake disclosure in campaign ads.',
    category: 'policy',
    author: 0,
    tags: ['ai-policy', 'elections', 'regulation', 'policy'],
    featured: false,
    hours: 122,
    views: 5730,
    content: `
<p>State legislatures across the United States are advancing bills that would require political campaigns and platforms to disclose when advertising or synthetic media has been generated or substantially altered by artificial intelligence.</p>
<p>The proposals vary in scope, but most share three elements: clear labels on AI-generated political content, prohibitions on deceptive deepfakes close to elections and penalties for campaigns that fail to disclose.</p>
<h2>Election officials brace for a new cycle</h2>
<p>Secretaries of state say they expect a surge in synthetic robocalls, fake candidate images and cloned voices. Several have set up rapid-response units to debunk viral fakes, but they argue that disclosures must come from campaigns and platforms before content spreads.</p>
<blockquote>“We can correct a lie in two hours, but by then it has been seen a million times. Disclosure has to be on the content itself,” said a state election official who testified in support of one bill.</blockquote>
<h2>Concerns over enforcement and speech</h2>
<p>Technology trade groups and civil-liberties organisations have raised concerns about vague definitions and enforcement mechanisms. Some warn that broad laws could sweep in satire and parody, or require small creators to label ordinary editing tools.</p>
<p>Without a federal standard, campaigns and platforms face a patchwork of rules across states, and lawyers expect court challenges to define the limits of the new laws.</p>`,
  },
  {
    slug: 'data-centre-subsidies-spark-energy-price-debate',
    title: 'Data-centre subsidies spark debate over who pays for the grid buildout',
    dek: 'Tax breaks and fast-track grid connections for AI data centres are drawing scrutiny as households face rising electricity bills.',
    category: 'policy',
    author: 2,
    tags: ['data-centres', 'energy', 'policy', 'regulation'],
    featured: false,
    hours: 150,
    views: 4290,
    content: `
<p>Generous tax incentives and expedited grid connections for data centres are facing growing scrutiny on both sides of the Atlantic, as regulators and consumer groups ask whether households and small businesses are subsidising the power infrastructure behind the artificial-intelligence boom.</p>
<p>Utilities in several regions have proposed raising electricity rates to fund transmission upgrades needed for large new loads. Consumer advocates argue that data-centre operators should pay for the infrastructure they require rather than spreading the cost across all customers.</p>
<h2>Special tariffs on the table</h2>
<p>Several US states and European regulators are exploring special “large load” tariffs that charge data centres for the dedicated capacity they reserve. Industry groups say such tariffs must be transparent and based on actual cost, warning that poorly designed rules could push investment elsewhere.</p>
<blockquote>“If a data centre needs a new substation and a new transmission line, the people who benefit from that investment should pay for it first. That is not anti-tech, it is basic fairness,” said a consumer advocate who advises a state utility commission.</blockquote>
<h2>Politicians feel the heat</h2>
<p>Energy prices have become a potent political issue. Some lawmakers who previously championed data-centre investments now say subsidies should come with requirements for local jobs, energy efficiency and grid storage.</p>
<p>Operators argue they bring long-term tax revenue and are investing in clean generation. How the costs are divided will shape where the next wave of AI infrastructure is built.</p>`,
  },
  {
    slug: 'risc-v-gains-ground-in-data-centre-accelerators',
    title: 'RISC-V gains ground in data-centre accelerators as firms seek alternatives',
    dek: 'The open instruction set is moving from microcontrollers into specialised AI chips, where customisation matters more than legacy software.',
    category: 'chips',
    author: 1,
    tags: ['semiconductors', 'risc-v', 'chips', 'data-centres'],
    featured: false,
    hours: 128,
    views: 5020,
    content: `
<p>The open-source RISC-V instruction set is moving beyond tiny embedded chips into an unexpected territory: data-centre accelerators that handle storage, networking and specialised AI workloads.</p>
<p>Startups and hyperscalers alike are drawn by the freedom to customise designs without licensing fees, and by the ability to design exactly the compute engine a workload needs rather than adapting a general-purpose processor.</p>
<h2>Where it fits</h2>
<p>RISC-V has made the fastest progress in chips that run specialised software stacks controlled by the operator, such as smart storage drives, network interface cards and management controllers. Broad general-purpose server CPUs remain a much harder market to crack.</p>
<ul>
<li>Open licensing lowers barriers for startups and research labs.</li>
<li>Richer software toolchains are still needed for mainstream adoption.</li>
<li>Hybrid designs pair RISC-V cores with fixed-function AI engines.</li>
</ul>
<blockquote>“Nobody wants to rewrite a decade of data-centre software for a new instruction set. But for an accelerator running our own runtime, RISC-V is a perfect fit,” said an architect at a cloud infrastructure company.</blockquote>
<h2>Ecosystem buildout</h2>
<p>Industry consortia have been fleshing out specifications for servers, security and vector extensions, and tools for verifying custom designs are improving. Analysts expect the first high-volume data-centre wins to come from specialised functions rather than replacement of incumbent processors.</p>`,
  },
  {
    slug: 'laptop-makers-bet-on-on-device-ai-to-revive-pc-market',
    title: 'PC makers bet on on-device AI to revive a sluggish market',
    dek: 'New laptops with dedicated neural processors are being marketed as “AI PCs”. Buyers are interested, but price and a lack of must-have features slow upgrades.',
    category: 'chips',
    author: 2,
    tags: ['pcs', 'hardware', 'on-device-ai', 'chips'],
    featured: false,
    hours: 164,
    views: 6110,
    content: `
<p>Personal-computer makers are leaning hard into on-device artificial intelligence as they try to persuade consumers and businesses to replace laptops bought during the pandemic. New machines ship with dedicated neural processing units and software features that run locally: live transcription, background blur, document summaries and photo search.</p>
<p>The pitch is that AI tasks are faster, more private and cheaper when they do not rely on the cloud. Hardware vendors hope the features will kick-start an upgrade cycle in a market that has been flat for several quarters.</p>
<h2>Reality check</h2>
<p>Retailers say shoppers are curious about “AI PCs” but reluctant to pay a premium for features they have not seen a compelling need for. Enterprise buyers also move slowly, waiting for software vendors to certify their applications and for management tools to support fleets of AI-equipped machines.</p>
<blockquote>“The hardware arrived before the killer app. Until there is a task people do every day that only runs well on the new chip, upgrades will be driven by age, not AI,” said an analyst who covers the PC market.</blockquote>
<h2>A long cycle</h2>
<p>Software makers are beginning to ship operating-system features that use the neural processors, and enterprise refresh cycles are expected to pick up once many PCs bought in 2020 and 2021 fall out of support.</p>
<p>For chipmakers, the transition is also a way to sell higher-margin processors into a price-sensitive market, with entry-level laptops expected to adopt NPUs over the next two years.</p>`,
  },
  {
    slug: 'cloud-pricing-shifts-toward-ai-consumption-fees',
    title: 'Cloud pricing shifts toward AI consumption fees, and customers push back',
    dek: 'Enterprises say metering AI services per token, per agent action and per query makes cloud bills hard to forecast and easy to overspend.',
    category: 'big-tech',
    author: 0,
    tags: ['cloud', 'pricing', 'big-tech', 'enterprise-ai'],
    featured: false,
    hours: 136,
    views: 5480,
    content: `
<p>Cloud providers have found a new growth engine in artificial intelligence — and a new way to bill for it. Alongside traditional compute and storage, invoices now carry charges for model tokens, agent actions, vector searches and managed AI services, often with little visibility until the month closes.</p>
<p>Enterprise buyers say the shift is straining budgets and complicating forecasting. Traditional cloud bills rise predictably with usage; AI workloads can spike overnight when a new feature goes viral or a misconfigured agent loops through thousands of requests.</p>
<h2>Buyers demand controls</h2>
<p>Finance and platform teams are responding with guardrails: per-team budgets, hard caps on token spending, dashboards that translate consumption into business metrics and approval workflows for new AI features.</p>
<ul>
<li>Set hard spending caps and alerts per project and per model.</li>
<li>Cache frequent responses and route simple requests to smaller models.</li>
<li>Negotiate committed-use discounts for predictable AI workloads.</li>
</ul>
<blockquote>“Our generative AI pilot cost less than the coffee budget. Once it went to every customer, it became one of our top five vendors. We had no idea until the invoice arrived,” said the chief financial officer of a US software company.</blockquote>
<h2>Vendors respond</h2>
<p>Cloud providers are rolling out cost-management tools and volume discounts, aware that runaway bills could slow adoption. Analysts say the pricing models will mature, but for now procurement teams are treating AI consumption like a variable-cost cloud line item that needs its own governance.</p>`,
  },
  {
    slug: 'streaming-services-bundle-ai-assistants-to-cut-churn',
    title: 'Streaming services test bundled AI assistants to cut churn',
    dek: 'Facing saturated markets, streaming platforms are experimenting with conversational recommendations and in-app helpers as a way to stand out.',
    category: 'big-tech',
    author: 2,
    tags: ['streaming', 'big-tech', 'consumer-tech', 'ai'],
    featured: false,
    hours: 172,
    views: 3980,
    content: `
<p>Streaming services are turning to AI assistants as a differentiator in crowded markets. Several platforms have begun testing conversational features that recommend what to watch, explain plot points, answer questions about actors and assemble playlists based on natural-language requests.</p>
<p>Executives are careful not to overpromise. Consumers have dozens of streaming apps and rising subscription fatigue, and an assistant that feels like a gimmick risks becoming a punchline rather than a reason to stay.</p>
<h2>What works so far</h2>
<p>Early tests suggest users respond best to assistants that reduce the “what do I watch tonight” problem: asking for a two-hour thriller suitable for the whole family, or a documentary series in French with subtitles. Search that understands taste is a more concrete benefit than chat for its own sake.</p>
<blockquote>“Nobody switches services because of a chatbot. They stay because they found something great to watch in the first ninety seconds after opening the app,” said a product executive at a European streaming platform.</blockquote>
<h2>Costs and privacy</h2>
<p>Running AI features at the scale of millions of subscribers is expensive, and platforms are weighing whether to bundle access into premium tiers. Privacy advocates are also watching how viewing histories are used to personalise assistant responses, particularly where minors are concerned.</p>
<p>Analysts expect conversational discovery to become a standard feature over the next two years, but not a decisive driver of subscriptions on its own.</p>`,
  },
];

const PAGES = [
  {
    slug: 'about',
    title: 'About Sudonews',
    content: `
<p><strong>Sudonews</strong> is an independent technology newsroom covering the forces reshaping the United States and Europe — artificial intelligence, cybersecurity, startups, semiconductors and the policies that govern them.</p>
<h2>What we do</h2>
<p>We publish daily reporting, analysis and explainers for readers who want to understand not just what happened in technology, but why it matters and who it affects. Our coverage spans Washington, Brussels, London, Berlin and Silicon Valley.</p>
<h2>How we are funded</h2>
<p>Sudonews is funded by advertising, including display advertising served through Google AdSense, and by our newsletter. Advertisers do not influence our editorial decisions, and sponsored content is always clearly labelled and kept separate from news reporting.</p>
<h2>Our team</h2>
<p>Our correspondents bring years of experience covering technology policy, markets and engineering. You can find their bios on their author pages and on every story they write.</p>
<h2>Get in touch</h2>
<p>Tips, corrections and feedback are always welcome at <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a>.</p>`,
  },
  {
    slug: 'contact',
    title: 'Contact us',
    content: `
<p>We want to hear from readers, sources and partners. Here is how to reach the right desk.</p>
<h2>Newsroom and news tips</h2>
<p>Email <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a>. For sensitive tips, tell us how you would prefer to communicate and we can arrange a secure channel.</p>
<h2>Corrections</h2>
<p>Accuracy matters. If you spot an error in a story, email us with the headline and the detail you believe is incorrect. We review every request and update stories with a correction note when warranted.</p>
<h2>Advertising</h2>
<p>For display and sponsorship enquiries, see our <a href="/advertise">Advertise</a> page or email <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a>.</p>
<h2>Response times</h2>
<p>We aim to respond to editorial messages within two business days. We do not accept payment for coverage.</p>`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `
<p>This Privacy Policy explains how Sudonews (“we”, “us”) collects, uses and protects personal information when you visit our website or subscribe to our newsletter. It applies to readers in the United States, the European Economic Area, the United Kingdom and Switzerland.</p>
<h2>Information we collect</h2>
<ul>
<li><strong>Newsletter data.</strong> If you subscribe, we collect your email address and the page where you signed up.</li>
<li><strong>Comments.</strong> If you submit a comment, we collect the name, optional email address and comment text you provide.</li>
<li><strong>Technical data.</strong> Our hosting and infrastructure providers process standard server logs such as IP address, browser type and pages requested for security and performance.</li>
<li><strong>Advertising and analytics data.</strong> Where you consent, our advertising partners, including Google, may use cookies and similar technologies to serve and measure ads.</li>
</ul>
<h2>How we use information</h2>
<p>We use information to operate the website, deliver newsletters you request, moderate comments, measure readership and — with your consent where required — display relevant advertising. We do not sell personal information for money.</p>
<h2>Advertising and Google AdSense</h2>
<p>We use Google AdSense to display advertisements. Google and its partners may collect data about your visits to this and other websites to provide personalised advertising. When you visit from the EEA, UK or Switzerland (or where required by law), we ask for your consent before loading personalised ads. If you decline, personalised advertising cookies are not set.</p>
<p>You can learn more about how Google uses information from sites that use its services at <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener" target="_blank">policies.google.com/technologies/partner-sites</a>.</p>
<h2>Legal bases (EEA/UK)</h2>
<p>Where the GDPR applies, we rely on consent for personalised advertising and analytics, on our legitimate interests for website security and service improvement, and on performance of a contract or consent for newsletter delivery.</p>
<h2>Data retention</h2>
<p>Newsletter records are kept until you unsubscribe. Comment data is kept while the comment remains published or as needed to comply with legal obligations. Server logs are kept for a limited period for security purposes.</p>
<h2>Your rights</h2>
<p>Depending on where you live, you may have the right to access, correct, delete or port your personal information, to object to or restrict certain processing, and to withdraw consent at any time. California residents have additional rights under the CCPA/CPRA, including the right to know and the right to opt out of the sale or sharing of personal information. To exercise any right, email <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a>.</p>
<h2>International transfers</h2>
<p>Our service providers may process data in the United States and other countries. Where required, we rely on appropriate safeguards such as standard contractual clauses.</p>
<h2>Changes</h2>
<p>We may update this policy. The “last updated” date above reflects the latest revision. Material changes will be highlighted on the site.</p>`,
  },
  {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    content: `
<p>This Cookie Policy explains how Sudonews uses cookies and similar technologies, and how you can control them.</p>
<h2>What are cookies?</h2>
<p>Cookies are small text files stored on your device by a website. They allow a site to remember your preferences and help advertising and analytics partners understand how pages are used.</p>
<h2>Categories we use</h2>
<ul>
<li><strong>Strictly necessary.</strong> We set a small number of first-party cookies to remember your cookie choice, your edition (US, Europe or Global) and your display theme. These are required for the site to work and are never used for advertising.</li>
<li><strong>Advertising.</strong> With your consent (where required), Google AdSense may set cookies to serve advertisements, limit how often you see them, measure performance and, where you have accepted, personalise ads.</li>
<li><strong>Analytics.</strong> If we enable analytics, it loads only after you have accepted cookies where consent is required.</li>
</ul>
<h2>Your choices</h2>
<p>Visitors who require consent see a cookie banner on their first visit and can accept all cookies or continue with necessary cookies only. You can change your choice at any time by opening <strong>Cookie settings</strong> in the footer.</p>
<p>You can also block or delete cookies through your browser settings. Blocking advertising cookies does not prevent you from reading Sudonews, though ads will be less relevant.</p>
<h2>Google advertising</h2>
<p>Google’s use of advertising cookies enables it and its partners to serve ads based on your visits to this and other sites. You can opt out of personalised advertising from Google at <a href="https://adssettings.google.com" rel="nofollow noopener" target="_blank">Google Ads Settings</a> and review other opt-outs at <a href="https://www.aboutads.info" rel="nofollow noopener" target="_blank">aboutads.info</a>.</p>
<h2>More information</h2>
<p>Questions about cookies or privacy can be sent to <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a>.</p>`,
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    content: `
<p>By accessing Sudonews you agree to these Terms of Service. If you do not agree, please do not use the site.</p>
<h2>Use of content</h2>
<p>All articles, graphics and other content on Sudonews are owned by Sudonews or its licensors and are protected by copyright. You may share links and quote short excerpts with attribution and a link to the original story. Republishing entire articles without written permission is not permitted.</p>
<h2>Comments and community</h2>
<p>You are responsible for the content you submit. We do not tolerate harassment, hate speech, spam, impersonation or content that violates the law. We moderate comments before publication and may edit or remove any submission at our discretion.</p>
<h2>No professional advice</h2>
<p>Our journalism is provided for general information. It is not legal, financial or investment advice. You should consult a qualified professional before making decisions based on our content.</p>
<h2>Third-party links and ads</h2>
<p>We link to third-party websites and display advertising. We are not responsible for the content, products or privacy practices of third parties.</p>
<h2>Limitation of liability</h2>
<p>Sudonews is provided “as is”. To the fullest extent permitted by law, we are not liable for any damages arising from your use of the site or reliance on its content.</p>
<h2>Changes and governing law</h2>
<p>We may update these terms. Continued use of the site after changes take effect constitutes acceptance. Any dispute will be governed by the laws stated in our contact correspondence, without regard to conflict-of-law rules.</p>`,
  },
  {
    slug: 'editorial-policy',
    title: 'Editorial Policy',
    content: `
<p>Sudonews is committed to accurate, fair and independent journalism. This policy describes how we work and what you can expect from us.</p>
<h2>Independence</h2>
<p>Advertisers, sponsors and outside commercial partners have no role in deciding what we cover or how we cover it. Our editorial team reports to the editor-in-chief, not to the business side.</p>
<h2>Sourcing and verification</h2>
<p>We prefer primary sources: documents, filings, first-hand interviews and on-the-record statements. Anonymous sourcing is used only when the information is important to the public and the source faces risk, and at least one editor knows the source’s identity.</p>
<h2>Corrections</h2>
<p>When we get something wrong, we correct it promptly and transparently. Corrections are noted at the bottom of the story. Substantive updates to developing stories are noted with a timestamp.</p>
<h2>Sponsored content</h2>
<p>Any content paid for by a partner is clearly labelled “Sponsored” and visually distinguished from news reporting. We do not publish sponsored content that looks like news.</p>
<h2>AI tools</h2>
<p>We may use software to assist with transcription and research, but every published story is written, edited and verified by a human journalist who is accountable for its accuracy.</p>
<h2>Complaints</h2>
<p>If you believe our reporting falls short, email <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a>. We investigate every complaint and respond to the substance.</p>`,
  },
  {
    slug: 'advertise',
    title: 'Advertise with Sudonews',
    content: `
<p>Reach a growing audience of technology professionals, executives, developers and policy watchers across the United States and Europe.</p>
<h2>Our audience</h2>
<p>Sudonews readers are decision-makers and practitioners in engineering, product, security and public affairs. Our coverage attracts readers who value depth and context — and who are actively evaluating the tools and platforms that power modern organisations.</p>
<h2>Advertising options</h2>
<ul>
<li><strong>Display advertising.</strong> Premium placements run across the homepage, article pages and newsletters through Google AdSense.</li>
<li><strong>Newsletter sponsorships.</strong> A single advertiser positioning in The Morning Brief morning briefing.</li>
<li><strong>Custom partnerships.</strong> Co-created research, webinars or event partnerships, always clearly labelled and separate from editorial coverage.</li>
</ul>
<h2>Brand safety</h2>
<p>We keep strict separation between editorial and advertising. We do not accept advertising that interferes with reading, auto-plays audio or makes false claims.</p>
<h2>Get in touch</h2>
<p>Email <a href="mailto:sudobuildorg@gmail.com">sudobuildorg@gmail.com</a> with a short note about your goals and we will send our current media kit.</p>`,
  },
];

const DEFAULT_SETTINGS = {
  site_name: 'Sudonews',
  site_tagline: 'Technology, decoded.',
  site_description:
    'Sudonews covers the technology shaping the United States and Europe — AI, cybersecurity, startups, chips, gadgets and the policy behind them.',
  logo_text: 'Sudonews',
  contact_email: 'sudobuildorg@gmail.com',
  footer_note: 'Sudonews is an independent technology newsroom. Our journalism is funded by advertising and readers like you.',
  twitter: '',
  linkedin: '',
  github: '',
  analytics_id: '',
  newsletter_prompt: 'The Morning Brief — one sharp tech briefing every weekday morning.',
  comments_enabled: 'true',
  adsense_enabled: 'true',
  adsense_client: '',
  adsense_test_mode: 'true',
  gdpr_mode: 'eu_only',
  ads_config: JSON.stringify({ client: '', enabled: true, testMode: true, npaOnDeny: true, slots: { us: {}, eu: {}, row: {} } }),
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

function fail(step, error) {
  console.error(`\n✗ Seed failed while ${step}: ${error?.message || error}`);
  if (error?.code) console.error(`  code: ${error.code}${error.details ? ` — ${error.details}` : ''}${error.hint ? ` (${error.hint})` : ''}`);
  process.exit(1);
}

async function findUserByEmail(email) {
  let page = 1;
  while (page <= 20) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 100 });
    if (error) fail('listing auth users', error);
    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;
    if (data.users.length < 100) break;
    page += 1;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* Steps                                                                       */
/* -------------------------------------------------------------------------- */

async function seedUsers() {
  const ids = [];
  for (const member of TEAM) {
    const existing = await findUserByEmail(member.email);
    let id;
    if (existing) {
      id = existing.id;
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email: member.email,
        password: adminPassword,
        email_confirm: true,
        user_metadata: { name: member.name },
      });
      if (error) fail(`creating auth user ${member.email}`, error);
      id = data.user.id;
    }

    const { error: profileError } = await supabase.from('profiles').upsert(
      { id, email: member.email, name: member.name, bio: member.bio, role: member.role, avatar_url: null },
      { onConflict: 'id' },
    );
    if (profileError) fail(`upserting profile ${member.email}`, profileError);
    ids.push(id);
  }
  console.log(`✓ ${TEAM.length} newsroom users ready (${TEAM.map((t) => t.email).join(', ')})`);
  return ids;
}

async function seedCategories() {
  const map = {};
  for (const category of CATEGORIES) {
    const { data, error } = await supabase
      .from('categories')
      .upsert(category, { onConflict: 'slug' })
      .select('id,slug')
      .single();
    if (error) fail(`upserting category ${category.slug}`, error);
    map[category.slug] = data.id;
  }
  console.log(`✓ ${CATEGORIES.length} sections ready`);
  return map;
}

async function seedArticles(categoryMap, userIds) {
  let created = 0;
  for (const item of ARTICLES) {
    const { data: existing, error: existingError } = await supabase
      .from('articles')
      .select('id')
      .eq('slug', item.slug)
      .maybeSingle();
    if (existingError) fail(`checking article ${item.slug}`, existingError);
    if (existing) continue;

    const record = {
      slug: item.slug,
      title: item.title,
      dek: item.dek,
      content: item.content.trim(),
      cover_image: '',
      cover_credit: 'Illustration: Sudonews',
      category_id: categoryMap[item.category] || null,
      author_id: userIds[item.author] || userIds[0],
      status: 'published',
      is_featured: Boolean(item.featured),
      is_breaking: Boolean(item.breaking),
      tags: item.tags,
      seo_title: '',
      seo_description: '',
      views: item.views,
      published_at: hoursAgo(item.hours),
      updated_at: hoursAgo(item.hours),
    };
    const { error } = await supabase.from('articles').insert(record);
    if (error) fail(`inserting article ${item.slug}`, error);
    created += 1;
  }
  console.log(`✓ stories ready (${created} new, ${ARTICLES.length - created} already existed)`);
}

async function seedPages() {
  for (const page of PAGES) {
    const { data: existing, error: existingError } = await supabase
      .from('pages')
      .select('id')
      .eq('slug', page.slug)
      .maybeSingle();
    if (existingError) fail(`checking page ${page.slug}`, existingError);
    if (existing) continue;
    const { error } = await supabase.from('pages').insert({
      slug: page.slug,
      title: page.title,
      content: page.content.trim(),
      show_in_footer: true,
      updated_at: new Date().toISOString(),
    });
    if (error) fail(`inserting page ${page.slug}`, error);
  }
  console.log(`✓ ${PAGES.length} trust pages ready`);
}

async function seedSettings() {
  const entries = Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value: String(value) }));
  // Never overwrite settings an owner already customised; only fill gaps.
  const { error } = await supabase.from('settings').upsert(entries, { onConflict: 'key', ignoreDuplicates: true });
  if (error) fail('seeding settings', error);
  console.log(`✓ ${entries.length} default settings ready (existing values preserved)`);
}

async function seedComments() {
  const { count, error: countError } = await supabase.from('comments').select('id', { count: 'exact', head: true });
  if (countError) fail('counting comments', countError);
  if ((count || 0) > 0) {
    console.log('✓ comments already seeded — skipped');
    return;
  }

  const { data: articles, error } = await supabase.from('articles').select('id,slug').in('slug', ARTICLES.slice(0, 4).map((a) => a.slug));
  if (error) fail('loading articles for comments', error);
  const bySlug = Object.fromEntries(articles.map((a) => [a.slug, a.id]));

  const comments = [
    { slug: ARTICLES[0].slug, name: 'Marta Lindqvist', email: 'marta@example.eu', body: 'Useful summary. The point about treating compliance as product engineering rather than a legal review is exactly what we are seeing with our customers in Stockholm.', status: 'approved', hours: 2 },
    { slug: ARTICLES[0].slug, name: 'Daniel Okafor', email: 'daniel@example.com', body: 'Would love a follow-up on how smaller vendors can afford conformity assessments. The fixed costs sound brutal for seed-stage companies.', status: 'approved', hours: 1.5 },
    { slug: ARTICLES[1].slug, name: 'Priyanka S.', email: 'priyanka@example.com', body: 'Power is absolutely the bottleneck. Our utility in Northern Virginia is quoting four to five years for new interconnection.', status: 'approved', hours: 5 },
    { slug: ARTICLES[2].slug, name: 'SecuritySam', email: 'sam@example.org', body: 'Rotating credentials on the appliance is the step everyone forgets. Patching alone is not enough if sessions were already hijacked.', status: 'pending', hours: 0.6 },
    { slug: ARTICLES[2].slug, name: 'Hannah B.', email: 'hannah@example.com', body: 'Our clinic was affected by this. It is going to take weeks to catch up on rescheduled scans.', status: 'pending', hours: 0.4 },
    { slug: ARTICLES[4].slug, name: 'Kenji Watanabe', email: 'kenji@example.jp', body: 'The TCO point is underrated. We priced a self-hosted setup against API usage and the GPU fleet only makes sense at very high volume.', status: 'pending', hours: 3 },
    { slug: ARTICLES[3].slug, name: 'cheap-deals-now', email: 'spam@example.biz', body: 'Buy discounted software licences at my site http://example.biz', status: 'spam', hours: 8 },
  ];

  const rows = comments
    .filter((c) => bySlug[c.slug])
    .map((c) => ({
      article_id: bySlug[c.slug],
      name: c.name,
      email: c.email,
      body: c.body,
      status: c.status,
      created_at: hoursAgo(c.hours),
    }));
  const { error: insertError } = await supabase.from('comments').insert(rows);
  if (insertError) fail('inserting comments', insertError);
  console.log(`✓ ${rows.length} sample comments ready (${rows.filter((r) => r.status === 'pending').length} pending moderation)`);
}

async function seedSubscribers() {
  const rows = [
    { email: 'marta@example.eu', source: 'home-promo' },
    { email: 'daniel@example.com', source: 'article-sidebar' },
    { email: 'priyanka@example.com', source: 'home-sidebar' },
    { email: 'hannah@example.com', source: 'home-promo' },
    { email: 'kenji@example.jp', source: 'article-sidebar' },
    { email: 'lena.hoffmann@example.de', source: 'home-promo' },
  ];
  const { error } = await supabase.from('subscribers').upsert(rows, { onConflict: 'email', ignoreDuplicates: true });
  if (error) fail('seeding subscribers', error);
  console.log('✓ sample newsletter subscribers ready');
}

/* -------------------------------------------------------------------------- */

async function main() {
  console.log(`\nSudonews seed → ${SUPABASE_URL}\n`);
  const userIds = await seedUsers();
  const categoryMap = await seedCategories();
  await seedArticles(categoryMap, userIds);
  await seedPages();
  await seedSettings();
  await seedComments();
  await seedSubscribers();

  console.log('\n──────────────────────────────────────────────────────────────');
  console.log(' Seed complete. Sign in to the newsroom at /admin/login');
  console.log('──────────────────────────────────────────────────────────────');
  console.log(` Admin email:    ${adminEmail}`);
  if (generatedPassword) {
    console.log(` Admin password: ${adminPassword}`);
    console.log(' (generated for this run — copy it now, or re-run with SEED_ADMIN_PASSWORD set)');
  } else {
    console.log(' Admin password: the value of SEED_ADMIN_PASSWORD');
  }
  console.log(` Editors:        priya.raman@sudobuild.org, jonas.keller@sudobuild.org (same password)`);
  console.log(' Make sure ADMIN_EMAILS in .env.local / Vercel includes your admin email.\n');
}

main().catch((error) => fail('running seed', error));
