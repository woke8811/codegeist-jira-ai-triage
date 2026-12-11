import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Button,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Table,
  Head,
  Row,
  Cell,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const LOZENGE = { Highest: 'danger', High: 'danger', Medium: 'inProgress', Low: 'default', Lowest: 'default' };

const App = () => {
  const [queue, setQueue] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    invoke('getTriageQueue')
      .then(setQueue)
      .catch((e) => setError(e.message || String(e)));
  }, []);

  if (error) {
    return (
      <Stack space="space.200">
        <SectionMessage title="Triage queue could not load" appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      </Stack>
    );
  }
  if (!queue) return <Spinner size="medium" label="Triaging open issues…" />;

  const shown = filter === 'All' ? queue : queue.filter((t) => t.priority === filter);
  const counts = queue.reduce((acc, t) => {
    acc[t.priority] = (acc[t.priority] || 0) + 1;
    return acc;
  }, {});

  return (
    <Stack space="space.200">
      <Heading size="large">Triage Queue</Heading>
      <Text>
        {queue.length} open issues, ranked by deterministic triage score. Highest first — start at the top.
        {'  '}
        {Object.entries(counts)
          .map(([p, n]) => `${p}: ${n}`)
          .join('  ·  ')}
      </Text>

      <Stack space="space.100">
        {['All', 'Highest', 'High', 'Medium', 'Low', 'Lowest'].map((f) => (
          <Button key={f} appearance={filter === f ? 'primary' : 'default'} onClick={() => setFilter(f)}>
            {f}
          </Button>
        ))}
      </Stack>

      {shown.length === 0 ? (
        <SectionMessage title="Nothing here" appearance="information">
          <Text>No {filter} issues in the queue.</Text>
        </SectionMessage>
      ) : (
        <Table>
          <Head>
            <Cell>
              <Text>Issue</Text>
            </Cell>
            <Cell>
              <Text>Score</Text>
            </Cell>
            <Cell>
              <Text>Priority</Text>
            </Cell>
            <Cell>
              <Text>Labels</Text>
            </Cell>
            <Cell>
              <Text>Summary</Text>
            </Cell>
          </Head>
          {shown.map((t) => (
            <Row key={t.key}>
              <Cell>
                <Text>{t.key}</Text>
              </Cell>
              <Cell>
                <Text>{t.score}</Text>
              </Cell>
              <Cell>
                <Lozenge appearance={LOZENGE[t.priority] || 'default'}>{t.priority}</Lozenge>
              </Cell>
              <Cell>
                <Text>{t.labels.map((l) => `#${l}`).join(' ') || '—'}</Text>
              </Cell>
              <Cell>
                <Text>{t.summary[0] || ''}</Text>
              </Cell>
            </Row>
          ))}
        </Table>
      )}
      <Text>Deterministic, rule-based triage — no LLM, no external service, no cost.</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
