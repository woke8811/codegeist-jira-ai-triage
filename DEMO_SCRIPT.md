# Demo video script — Jira AI Triage (Codegeist 2026)

Target length: **~3:30–4:00 minutes** (hard limit: under 5:00).
Format: screen recording with voiceover, no copyrighted music.
Upload to YouTube as **public** and paste the link into Devpost.

## Script (with timings)

| Time | Shot | Voiceover |
|---|---|---|
| 0:00–0:20 | Title card: "Jira AI Triage — triage that explains itself. Codegeist 2026." | "Every team drowns in Jira issues. Triage takes hours, and the urgent ones hide at the bottom of the queue. Jira AI Triage fixes that — in the issue, and across the whole project." |
| 0:20–0:50 | Jira project, list of ~8 open issues (mix: a production outage bug, a login bug, a typo, a feature request). | "Here's a real project. Eight open issues, no order, no owner. Which one matters most? Right now, a human has to read all of them to find out." |
| 0:50–1:40 | Open the outage issue. AI Triage panel on the right: summary bullets, "Highest — 92/100", reasons list, labels `#billing #devops`, draft reply. | "Open the checkout outage. The panel summarises the issue in its own words, scores it Highest at 92 out of 100 — and tells you why: outage wording, blocker, bug type. It suggests labels, and drafts a reply you can edit before posting." |
| 1:40–2:10 | Click "Apply priority & labels", then edit one line of the draft and click "Post draft as comment". Show the issue updated + comment posted. | "One click applies the priority and labels. Edit the draft if you want — then post it as a comment. Nothing is posted without you seeing it first." |
| 2:10–2:50 | Open a second, low-value issue (the typo). Panel shows Low, low score, cosmetic reason. | "Contrast that with the typo in the help footer: Low priority, and the panel shows exactly why — cosmetic wording, no functional impact. The queue now sorts itself." |
| 2:50–3:20 | Project sidebar → Triage Queue page. Ranked table, Highest first; click the "High" filter. | "And the project page is the payoff: the Triage Queue ranks every open issue by score, Highest first, with filters. Start at the top and you're always working on what matters." |
| 3:20–3:45 | Quick code shot: `src/triage.js` — keyword tables + `summarize()`; terminal: `npm test` → 8 passing. | "One more thing: there's no LLM here at all. The triage is deterministic — keyword and heuristic scoring plus extractive summaries — so it costs nothing, works offline, and every decision is explainable. Eight unit tests, all green." |
| 3:45–4:00 | Closing card: app name, category (Apps for Software Teams), GitHub repo URL, "Install link in the submission". | "Jira AI Triage. Triage that explains itself. Built on Forge for Codegeist 2026." |

## Shot list (recording checklist)

1. [ ] Seed a demo project with 6–10 issues covering: production outage,
       login/auth bug, slow search, payment bug, typo, feature request.
       Give them realistic summaries + 2–4 sentence descriptions.
2. [ ] Record in a clean browser window, 1920×1080, Jira in English,
       no personal data visible.
3. [ ] Record shots 0:50–2:10 in one take if possible (panel → apply →
       post comment) so the flow reads as genuinely working.
4. [ ] Capture the `npm test` terminal output for the 3:20 shot.
5. [ ] Voiceover in English (submission materials must be in English).
6. [ ] Export ≤ 4 minutes, upload to YouTube as **Public**, copy the URL.
7. [ ] Watch the uploaded video once end-to-end before submitting.
