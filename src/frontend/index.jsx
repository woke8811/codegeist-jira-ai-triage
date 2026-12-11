import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Button,
  ButtonGroup,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  TextArea,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const LOZENGE = { Highest: 'danger', High: 'danger', Medium: 'inProgress', Low: 'default', Lowest: 'default' };

const App = () => {
  const [triage, setTriage] = useState(null);
  const [error, setError] = useState(null);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    invoke('triageCurrentIssue')
      .then((t) => {
        setTriage(t);
        setDraft(t.draftReply);
      })
      .catch((e) => setError(e.message || String(e)));
  }, []);

  const apply = async () => {
    setBusy(true);
    setStatus('');
    try {
      await invoke('applyTriage', { issueKey: triage.key, priority: triage.priority, labels: triage.labels });
      setStatus(`Applied: priority set to ${triage.priority}, labels set to ${triage.labels.join(', ') || 'none'}.`);
    } catch (e) {
      setStatus(`Could not apply: ${e.message}`);
    }
    setBusy(false);
  };

  const post = async () => {
    setBusy(true);
    setStatus('');
    try {
      await invoke('postComment', { issueKey: triage.key, body: draft });
      setStatus('Draft reply posted as a comment.');
    } catch (e) {
      setStatus(`Could not post: ${e.message}`);
    }
    setBusy(false);
  };

  if (error) {
    return (
      <Stack space="space.200">
        <SectionMessage title="Triage could not run" appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      </Stack>
    );
  }
  if (!triage) return <Spinner size="medium" label="Triaging this issue…" />;

  return (
    <Stack space="space.200">
      <Heading size="medium">AI Triage — {triage.key}</Heading>

      <Text>
        Suggested priority:{' '}
        <Lozenge appearance={LOZENGE[triage.priority] || 'default'}>{triage.priority}</Lozenge>{' '}
        (score {triage.score}/100)
      </Text>

      <Heading size="small">Summary</Heading>
      {triage.summary.map((s, i) => (
        <Text key={i}>• {s}</Text>
      ))}

      <Heading size="small">Why this score</Heading>
      {triage.reasons.map((r, i) => (
        <Text key={i}>• {r}</Text>
      ))}

      <Heading size="small">Suggested labels</Heading>
      <Text>{triage.labels.length ? triage.labels.map((l) => `#${l}`).join('  ') : 'None suggested.'}</Text>

      <Heading size="small">Draft reply (edit before posting)</Heading>
      <TextArea value={draft} onChange={(e) => setDraft(e.target.value)} />

      <ButtonGroup>
        <Button appearance="primary" onClick={apply} isDisabled={busy}>
          Apply priority &amp; labels
        </Button>
        <Button onClick={post} isDisabled={busy}>
          Post draft as comment
        </Button>
      </ButtonGroup>

      {status ? <Text>{status}</Text> : null}
      <Text>Deterministic, rule-based triage — no LLM, no external service, no cost.</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
