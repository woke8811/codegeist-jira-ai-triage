/**
 * Unit tests for the deterministic triage engine (src/triage.js).
 * Run with:  npm test        (node --test, no extra dependencies)
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { triageIssue, summarize, scorePriority, suggestLabels, draftReply } = require('../src/triage');

const outage = {
  key: 'DEMO-1',
  summary: 'Production outage: checkout crashes on payment',
  description:
    'Customers cannot complete checkout. The payment page crashes with an exception every time. ' +
    'This is blocking all sales and is urgent. The error started after the last deploy. ' +
    'We need an immediate fix because revenue is affected.',
  issuetype: 'Bug',
  priority: 'High',
  created: new Date(Date.now() - 2 * 86400000).toISOString(),
};

const typo = {
  key: 'DEMO-2',
  summary: 'Typo in the help page footer',
  description:
    'There is a small typo in the footer of the help documentation page. ' +
    'The word "recieve" should be "receive". Cosmetic only, no functionality is affected.',
  issuetype: 'Task',
  priority: 'Low',
  created: new Date().toISOString(),
};

test('outage scores Highest with a high numeric score', () => {
  const { score, priority, reasons } = scorePriority(outage);
  assert.equal(priority, 'Highest');
  assert.ok(score >= 80, `expected >= 80, got ${score}`);
  assert.ok(reasons.length >= 2);
});

test('typo scores Low/Lowest', () => {
  const { score, priority } = scorePriority(typo);
  assert.ok(priority === 'Low' || priority === 'Lowest', `got ${priority} (${score})`);
  assert.ok(score < 40, `expected < 40, got ${score}`);
});

test('labels come from keyword rules', () => {
  const labels = suggestLabels(outage);
  assert.ok(labels.includes('billing'));
  assert.ok(labels.includes('devops')); // "after the last deploy"
  assert.ok(suggestLabels(typo).includes('docs'));
});

test('summary is extractive: every line comes verbatim from the description', () => {
  const summary = summarize(outage.description, outage.summary, 2);
  assert.equal(summary.length, 2);
  for (const line of summary) assert.ok(outage.description.includes(line), `not verbatim: ${line}`);
});

test('summary falls back to the title when there is no description', () => {
  assert.deepEqual(summarize('', 'Login button does nothing'), ['Login button does nothing']);
});

test('triageIssue returns the full shape and a draft reply', () => {
  const t = triageIssue(outage);
  assert.equal(t.key, 'DEMO-1');
  assert.equal(t.priority, 'Highest');
  assert.ok(Array.isArray(t.summary) && t.summary.length > 0);
  assert.ok(t.labels.includes('billing'));
  assert.ok(t.draftReply.includes('Highest'));
  assert.ok(t.draftReply.includes('no LLM'));
});

test('draft reply mentions next steps for low priority too', () => {
  const t = triageIssue(typo);
  assert.ok(t.draftReply.includes('Low'));
  assert.ok(t.draftReply.includes('Next step'));
});

test('empty issue does not throw', () => {
  const t = triageIssue({ key: 'X-1', summary: '', description: '', issuetype: 'Task' });
  assert.ok(t.score >= 0 && t.score <= 100);
  assert.ok(t.summary.length >= 1);
});
