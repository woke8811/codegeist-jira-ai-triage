import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { triageIssue } from '../triage';

const resolver = new Resolver();

// Fetch one issue (summary, description, type, priority, status, created)
// and return its deterministic triage result.
resolver.define('triageCurrentIssue', async ({ context }) => {
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey) throw new Error('No issue in context.');
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Jira returned ${res.status} for ${issueKey}`);
  const issue = await res.json();
  return triageIssue({
    key: issue.key,
    summary: issue.fields.summary,
    description: issue.fields.description?.content
      ?.flatMap((b) => b.content || [])
      .map((n) => n.text || '')
      .join(' ') || '',
    issuetype: issue.fields.issuetype?.name,
    priority: issue.fields.priority?.name,
    created: issue.fields.created,
  });
});

// Triage queue: open issues in this project, newest 50, sorted by score desc.
resolver.define('getTriageQueue', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;
  if (!projectKey) throw new Error('No project in context.');
  const jql = `project = ${projectKey} AND statusCategory != Done ORDER BY created DESC`;
  const res = await api.asUser().requestJira(
    route`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=50&fields=summary,description,issuetype,priority,status,created,assignee`,
    { headers: { Accept: 'application/json' } }
  );
  if (!res.ok) throw new Error(`Jira search returned ${res.status}`);
  const data = await res.json();
  const triaged = (data.issues || []).map((issue) =>
    triageIssue({
      key: issue.key,
      summary: issue.fields.summary,
      description: issue.fields.description?.content
        ?.flatMap((b) => b.content || [])
        .map((n) => n.text || '')
        .join(' ') || '',
      issuetype: issue.fields.issuetype?.name,
      priority: issue.fields.priority?.name,
      created: issue.fields.created,
      status: issue.fields.status?.name,
      assignee: issue.fields.assignee?.displayName || 'Unassigned',
    })
  );
  return triaged.sort((a, b) => b.score - a.score);
});

// Apply the suggested priority + labels to the issue.
resolver.define('applyTriage', async ({ payload }) => {
  const { issueKey, priority, labels } = payload;
  if (!issueKey) throw new Error('issueKey is required.');
  const body = { fields: {} };
  if (priority) body.fields.priority = { name: priority };
  if (labels && labels.length) body.fields.labels = labels;
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}`, {
    method: 'PUT',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Jira update returned ${res.status}`);
  return { ok: true };
});

// Post the (user-approved, editable) draft as a comment on the issue.
resolver.define('postComment', async ({ payload }) => {
  const { issueKey, body } = payload;
  if (!issueKey || !body) throw new Error('issueKey and body are required.');
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      body: {
        type: 'doc',
        version: 1,
        content: [{ type: 'paragraph', content: [{ type: 'text', text: body }] }],
      },
    }),
  });
  if (!res.ok) throw new Error(`Jira comment returned ${res.status}`);
  return { ok: true };
});

export const handler = resolver.getDefinitions();
