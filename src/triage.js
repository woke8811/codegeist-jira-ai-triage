/**
 * Deterministic triage engine for Jira AI Triage.
 *
 * Fully offline, zero-cost: no LLM, no network, no paid service.
 * Pure functions — keyword + heuristic scoring and extractive
 * summarisation of the issue's own text. Every score ships with
 * human-readable reasons so a triage decision can be audited.
 */

// ---------------------------------------------------------------------------
// Keyword tables
// ---------------------------------------------------------------------------

const PRIORITY_SIGNALS = [
  // [regex, weight, reason]
  [/\b(outage|down|unavailable|crash(es|ing|ed)?|data loss|data corruption|security breach|exploit|vulnerab|breach|prod(uction)? is down|sev[ -]?1|p0)\b/i, 40, 'Severe / outage / security wording'],
  [/\b(blocker|blocked|blocking|urgent|critical|emergency|immediately|asap|deadline|release block)\b/i, 25, 'Blocker / urgent wording'],
  [/\b(error|exception|fail(s|ed|ing)?|broken|bug|defect|regression|wrong|incorrect|missing data)\b/i, 15, 'Error / defect wording'],
  [/\b(slow|performance|timeout|lag|latency|memory leak)\b/i, 10, 'Performance wording'],
  [/\b(feature request|enhancement|improvement|nice to have|suggestion)\b/i, -10, 'Enhancement wording (lower urgency)'],
  [/\b(typo|cosmetic|colour|color|spacing|alignment|polish)\b/i, -15, 'Cosmetic wording (lower urgency)'],
];

const LABEL_RULES = [
  [/\b(login|log ?in|sign ?in|auth|password|sso|oauth|session|2fa|mfa)\b/i, 'auth'],
  [/\b(pay(ment)?|billing|invoice|checkout|refund|subscription|pricing)\b/i, 'billing'],
  [/\b(api|endpoint|webhook|integration|sdk)\b/i, 'api'],
  [/\b(ui|ux|button|layout|css|screen|page renders|mobile|responsive)\b/i, 'frontend'],
  [/\b(database|sql|query|migration|postgres|mysql)\b/i, 'database'],
  [/\b(slow|performance|timeout|latency|memory|leak|load time)\b/i, 'performance'],
  [/\b(security|vulnerab|exploit|xss|csrf|injection|permission|access control)\b/i, 'security'],
  [/\b(email|notification|alert|slack)\b/i, 'notifications'],
  [/\b(search|filter|sort)\b/i, 'search'],
  [/\b(export|import|csv|pdf|report)\b/i, 'reporting'],
  [/\b(deploy|release|ci|pipeline|build)\b/i, 'devops'],
  [/\b(onboard|docs|documentation|help|guide)\b/i, 'docs'],
];

const TYPE_WEIGHT = { Bug: 10, Incident: 25, Story: 0, Task: 0, Epic: -5, Subtask: 0 };

const STOPWORDS = new Set(
  ('a an the and or but if then else for of to in on at by with from as is are was were be been ' +
   'it its this that these those i you he she we they me him her us them my your his our their ' +
   'not no yes do does did don t can could will would should shall may might must have has had ' +
   'please thanks thank hi hello').split(' ')
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function splitSentences(text) {
  return (text || '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);
}

function words(text) {
  return (text || '').toLowerCase().match(/[a-z0-9][a-z0-9-]{1,}/g) || [];
}

function keywordFrequency(text) {
  const freq = new Map();
  for (const w of words(text)) {
    if (!STOPWORDS.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  }
  return freq;
}

// ---------------------------------------------------------------------------
// Extractive summary: rank the issue's own sentences by overlap with the
// title and by keyword density, return the top N verbatim.
// ---------------------------------------------------------------------------

function summarize(text, title, maxSentences = 3) {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return title ? [title] : ['No description provided.'];
  if (sentences.length <= maxSentences) return sentences;

  const titleWords = new Set(words(title));
  const freq = keywordFrequency(text);

  const scored = sentences.map((s, i) => {
    const sWords = words(s);
    let score = 0;
    for (const w of new Set(sWords)) {
      if (titleWords.has(w)) score += 3;
      score += Math.min(freq.get(w) || 0, 3) * 0.5;
    }
    // Prefer sentences near the start; penalise very long ones slightly.
    score += Math.max(0, 2 - i * 0.4);
    if (sWords.length > 40) score -= 2;
    return { sentence: s, score, index: i };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map((x) => x.sentence);
}

// ---------------------------------------------------------------------------
// Priority scoring: 0-100, mapped to Lowest/Low/Medium/High/Highest.
// ---------------------------------------------------------------------------

function scorePriority(issue) {
  const text = `${issue.summary || ''}\n${issue.description || ''}`;
  let score = 35; // neutral baseline
  const reasons = [];

  for (const [re, weight, reason] of PRIORITY_SIGNALS) {
    if (re.test(text)) {
      score += weight;
      reasons.push(`${reason} (${weight > 0 ? '+' : ''}${weight})`);
    }
  }

  const typeWeight = TYPE_WEIGHT[issue.issuetype] ?? 0;
  if (typeWeight !== 0) {
    score += typeWeight;
    reasons.push(`Issue type ${issue.issuetype} (${typeWeight > 0 ? '+' : ''}${typeWeight})`);
  }

  // Age: open issues that have sat untouched get a nudge.
  if (issue.created) {
    const ageDays = (Date.now() - new Date(issue.created).getTime()) / 86400000;
    if (ageDays > 30) {
      score += 5;
      reasons.push(`Open for ${Math.floor(ageDays)} days (+5)`);
    }
  }

  // Reporter-supplied priority is a signal, not the answer.
  const existing = (issue.priority || '').toLowerCase();
  if (existing === 'highest' || existing === 'high') {
    score += 5;
    reasons.push('Reporter marked it High/Highest (+5)');
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const priority =
    score >= 80 ? 'Highest' : score >= 60 ? 'High' : score >= 40 ? 'Medium' : score >= 20 ? 'Low' : 'Lowest';
  return { score, priority, reasons };
}

// ---------------------------------------------------------------------------
// Label suggestions from keyword rules.
// ---------------------------------------------------------------------------

function suggestLabels(issue) {
  const text = `${issue.summary || ''}\n${issue.description || ''}`;
  const labels = [];
  for (const [re, label] of LABEL_RULES) {
    if (re.test(text) && !labels.includes(label)) labels.push(label);
  }
  return labels.slice(0, 4);
}

// ---------------------------------------------------------------------------
// Draft reply: template-based, filled from the triage result.
// ---------------------------------------------------------------------------

function draftReply(issue, triage) {
  const first = triage.summary[0] || issue.summary || 'this issue';
  const lines = [
    `Thanks for reporting this — triage summary: ${first}`,
    '',
    `Suggested priority: **${triage.priority}** (score ${triage.score}/100).`,
  ];
  if (triage.labels.length) lines.push(`Suggested labels: ${triage.labels.map((l) => '`' + l + '`').join(', ')}.`);
  if (triage.reasons.length) lines.push(`Why: ${triage.reasons.join('; ')}.`);
  lines.push('');
  if (triage.priority === 'Highest' || triage.priority === 'High') {
    lines.push('Next step: this looks time-sensitive, so I\'m flagging it for the on-call owner to confirm a fix or workaround.');
  } else if (triage.priority === 'Low' || triage.priority === 'Lowest') {
    lines.push('Next step: this looks low-impact, so it will be scheduled with the next batch of polish work unless new information changes the picture.');
  } else {
    lines.push('Next step: the team will review this in the next triage round and confirm the owner and target release.');
  }
  lines.push('');
  lines.push('_Drafted by Jira AI Triage (deterministic, rule-based — no LLM used). Please edit before posting._');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// One entry point: triage a plain issue object.
// ---------------------------------------------------------------------------

function triageIssue(issue) {
  const summary = summarize(issue.description, issue.summary);
  const { score, priority, reasons } = scorePriority(issue);
  const labels = suggestLabels(issue);
  const triage = { key: issue.key, summary, score, priority, reasons, labels };
  triage.draftReply = draftReply(issue, triage);
  return triage;
}

module.exports = { triageIssue, summarize, scorePriority, suggestLabels, draftReply };
