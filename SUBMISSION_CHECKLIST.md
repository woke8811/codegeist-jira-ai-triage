# Submission checklist — Jira AI Triage (Codegeist 2026)

Deadline: **Dec 22, 2026, 12:00 PM PT = Dec 23, 2026, 04:00 CST.**
Hackathon: https://codegeist2026.devpost.com/
Category: **Apps for Software Teams**. Prizes: $120,000 total, 33 paid places.

Status of the build (done by Muse, 2026-12-11): Forge app code complete,
8/8 unit tests pass, all source files bundle-parse clean, manifest YAML
valid, code published to GitHub. **Nothing has been submitted to Devpost.**

## Done already ✅

- [x] Forge app built (issue panel + project Triage Queue, UI Kit)
- [x] Deterministic triage engine, no LLM / no paid services / $0 cost
- [x] `npm test` — 8/8 pass
- [x] Code published: https://github.com/woke8811/codegeist-jira-ai-triage

## User must do (Muse cannot — needs your Atlassian account)

### 1. Atlassian account + free developer site (~15 min)
- [ ] Create a free Atlassian account (if you don't have one) and a free
      Cloud developer site at https://go.atlassian.com/cloud-dev
- [ ] `npm install -g @forge/cli` then `forge login`

### 2. Register, deploy, install (~15 min)
- [ ] In the repo directory:
      `forge register` (replaces the placeholder app id in `manifest.yml`)
- [ ] `npm install && npm test && forge lint`
- [ ] `forge deploy`
- [ ] `forge install --site <your-site>.atlassian.net`
      (or `forge install --demo-site` for a 90-day demo site)
- [ ] Verify by hand: open a Jira issue → AI Triage panel shows;
      project sidebar → Triage Queue page ranks issues.

### 3. Installation link for judges
- [ ] Follow Atlassian's "Start sharing your app" flow
      (https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app)
      and generate an installation link. Test it in a fresh browser
      session if possible.

### 4. Demo video (under 5 min)
- [ ] Record following `DEMO_SCRIPT.md` (seed demo issues first)
- [ ] Upload to YouTube as **Public**, copy the URL

### 5. Submit on Devpost (before Dec 22, 12:00 PM PT)
- [ ] Register / Join the hackathon on Devpost (free account)
- [ ] Create submission: title "Jira AI Triage", category
      **Apps for Software Teams**, no bonus prizes claimed
      (no Rovo agent / MCP / Teamwork Graph / Marketplace listing in v1)
- [ ] Paste: GitHub repo URL, YouTube video URL, installation link
- [ ] Description: explain the Forge + Jira integration and that triage is
      deterministic with no LLM (Forge LLMs are optional per the rules)
- [ ] Submit before the deadline. Drafts can be saved earlier and edited
      until the deadline.

## Known blockers / caveats

- `forge lint` / `forge deploy` / `forge install` **require an Atlassian
  login** — they could not be run from this machine. The code was validated
  locally instead (unit tests + manifest YAML validation + esbuild
  bundle-parse of every source file). Run `forge lint` yourself after login;
  if it flags anything, it is usually a manifest or UI Kit version nit.
- The app id in `manifest.yml` is a placeholder until `forge register`.
- Mainland China is **not** in the excluded list in the official rules
  (excluded: Brazil, Quebec, Russia, Belarus, Crimea, Cuba, Iran, North
  Korea, Syria, Sudan, Myanmar, OFAC-listed). Entrants must be of age of
  majority where they reside.
- The project is newly created during the submission period, satisfying the
  "New & Existing" rule. All submission materials must be in English.
