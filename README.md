# Jira AI Triage — Codegeist 2026

A Forge app for Jira that triages issues without any LLM, paid API, or
external service. Everything is deterministic: keyword + heuristic scoring
and extractive summarisation of the issue's own text. **Zero running cost.**

Built for [Codegeist 2026](https://codegeist2026.devpost.com/) —
**Category: Apps for Software Teams** ("issue triage that actually
understands what matters").

## What it does

| Surface | What you get |
|---|---|
| **Issue panel** (`jira:issuePanel`) | On any Jira issue: an extractive summary, a suggested priority (Lowest–Highest) with a 0–100 score and human-readable reasons, suggested labels, and an editable draft reply comment. One click applies the priority + labels; one click posts the draft as a comment. |
| **Project page** (`jira:projectPage`) | "Triage Queue": all open issues in the project, ranked by triage score, with priority filters, so the team works the most important issues first. |

## How the triage works (no LLM)

`src/triage.js` is a pure, dependency-free module — unit-tested, no network:

1. **Summary** — extractive: the issue's own sentences are ranked by title
   overlap + keyword density and the top 3 are returned verbatim.
2. **Priority score (0–100)** — weighted keyword signals (outage/crash/
   security breach +40, blocker/urgent +25, error/defect +15, cosmetic −15,
   …), issue-type weight (Bug +10, Incident +25), an age nudge for stale
   issues, and the reporter's own priority as a small signal. Mapped to
   Lowest / Low / Medium / High / Highest.
3. **Labels** — keyword rules: `auth`, `billing`, `api`, `frontend`,
   `database`, `performance`, `security`, `notifications`, `search`,
   `reporting`, `devops`, `docs`.
4. **Draft reply** — a template filled from the triage result, with next
   steps matched to the priority. Always editable before posting, and
   labelled as machine-drafted.

Every score ships with reasons, so a decision can be audited — no black box.

## Project structure

```
manifest.yml                  Forge manifest (issue panel + project page + resolver)
src/
  triage.js                   Deterministic triage engine (pure, no deps)
  index.js                    Forge function entry point
  resolvers/index.js          Backend: fetch issue / queue via Jira REST API,
                              apply priority+labels, post comment
  frontend/index.jsx          Issue panel UI (UI Kit / @forge/react)
  frontend/project-page.jsx   Triage Queue project page UI
test/triage.test.js           Unit tests for the engine (node --test)
DEMO_SCRIPT.md                <5 min demo video script + shot list
SUBMISSION_CHECKLIST.md       Everything the submitter must do by hand
```

## Setup (free — no paid anything)

### Prerequisites

- Node.js 22.23.4+ or 24.22.1+ (tested on Node v24.22.1)
- Forge CLI: `npm install -g @forge/cli` (tested with CLI 16.1.0)
- A free Atlassian account + free Cloud developer site
  (https://go.atlassian.com/cloud-dev)

### 1. Log in and register the app

```bash
forge login
cd jira-ai-triage
forge register          # replaces the placeholder app id in manifest.yml
npm install
npm test                # 8 unit tests, all passing
forge lint              # requires login; validates manifest + code
```

### 2. Deploy and install on your free developer site

```bash
forge deploy
forge install --site <your-site>.atlassian.net
# or: forge install --demo-site   (creates a 90-day demo site)
```

Open any Jira issue → the **AI Triage** panel appears on the right.
Open the project sidebar → **Triage Queue** shows the ranked queue.

### 3. Create an installation link for the judges

```bash
forge install --upgrade   # after any redeploy
```

Then follow Atlassian's "Start sharing your app" flow to generate an
installation link and paste it into the Devpost submission
(see `SUBMISSION_CHECKLIST.md`).

## Why no LLM?

Codegeist provides no LLM credits, and Forge LLMs are billed if called.
This app deliberately never calls one — the triage is fully deterministic,
works offline, costs $0 forever, and its decisions are explainable. The
official rules state Forge LLMs are optional and "you do not need them to
enter or win".

## License

MIT
