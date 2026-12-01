# AI Teacher Hub: Hardening, Delivery, and Launch Checklist

Prepared for Khalid · 1 December 2026 · The final phase after the creation modules. Paste the same Shared rules block from the Phase 1 document with every prompt.

## What this phase delivers

By the end, a new client goes from payment to a working, private deployment in under an hour, updates reach every client safely, and you have the documents that protect both sides. Nothing here adds features for teachers. It makes the product safe to sell.

## Prompt 56: Client setup script

```
Create scripts/setup-client/ with one file per step, run by one entry script that takes a client config file: create a Vercel project from the repo (Vercel API), create a Neon project and database (Neon API), run migrations and seed, generate APP_ENCRYPTION_KEY and AUTH_SECRET, set all environment variables on the Vercel project, attach the client's domain, deploy, then call the health check and print a pass or fail report. Each step must be safe to run twice. Keep all API tokens in a local env file that is never committed. Check the current Vercel and Neon API docs and tell me which calls you use.
Acceptance: running it for a test client produces a working deployment with a passing health check, and running it again changes nothing.
```

## Prompt 57: Update rollout script

```
Create scripts/rollout/ that reads a clients.json list (client name, Vercel project ID), deploys a chosen git tag to each project one at a time, runs migrations, runs the health check, and stops the rollout at the first failure with a clear report. Add a dry-run mode and a rollback command that redeploys the previous tag. Migrations must be backward compatible with the previous release, so a rollback never breaks the database.
Acceptance: a dry run lists every action, a deliberate failure stops the rollout, and a rollback restores the previous version.
```

## Prompt 58: Security hardening

```
Add lib/security/ with one concern per file: headers.ts (strict Content-Security-Policy, X-Content-Type-Options, frame protection, a locked-down referrer policy), rateLimit.ts (limits on sign-in, the AI key test, and every generation endpoint), and validate.ts (zod validation of every API input). Apply them in middleware. Add an automated check that fails the build if a dependency has a known high-severity vulnerability.
Acceptance: security header tests pass, a burst of requests to the key test endpoint is limited, and malformed input is rejected with a clear error.
```

## Prompt 59: Safe error reporting

```
Add lib/observability/ with error reporting that sends only error codes, route names, job IDs, and stack traces with all message text and request bodies removed. Add a test that fails if a prompt, file text, token, or API key can reach the reporter. Add an uptime check hitting /health.
Acceptance: forcing an error in each module reaches the reporter with no content, and the leak test catches a deliberately added secret.
```

## Prompt 60: Data export and exit tool

```
Create scripts/offboard/ with two commands. export: writes a zip of the client's Neon data (settings, item links, job and cost history, audit log) and a plain list of their Drive folders and files. delete: revokes the stored Google token, deletes the client's database and Vercel project, and prints a confirmation report. Require a typed confirmation for delete. The client's Drive files are never touched, because they belong to the client.
Acceptance: export produces a readable zip, delete removes the database and project, and the Google token no longer works afterward.
```

## Prompt 61: Backup and restore check

```
Create scripts/backup-check/ that verifies each client's database can be restored: it creates a restore point or branch using the Neon features available on the client's plan, restores into a scratch database, runs the health check against it, and reports the result. Tell me which backup and restore features and retention limits the current Neon plans offer.
Acceptance: a restore into a scratch database completes and passes the health check.
```

## Prompt 62: Onboarding and help

```
Add an Arabic first-run tour (five short steps pointing at upload, summary review, creation tools, cost approval, and the library) and a Help page with short answers: how to get an API key, what each creation costs, what the review steps are for, what to do when Drive shows reconnect, and who to contact. A help button sits in the top bar on every screen. One component per file.
Acceptance: a new teacher can finish the tour in under two minutes, and every help answer fits one screen.
```

## Prompt 63: End-to-end tests

```
Add Playwright tests for the main path with mocked AI and Drive responses: first-run setup, upload a lesson, review and approve the digest, generate a plan from a template, create an exam, and see everything in the Library. Add one test per error state: invalid AI key, Drive disconnected, cost blocked by the cap, and a missing Drive file.
Acceptance: all tests pass in one command, and the build fails when any of them fails.
```

## Google sign-in for many clients

This needs a decision early, because each client has a different domain:

- Google does not accept wildcard redirect addresses, so registering every client's domain one by one in one OAuth app may not scale.
- A common fix is **one central sign-in address** that all client deployments use, which then sends the user back to their own domain. Check Google's current redirect rules and design this before the second client.
- The sign-in screen shows your app name and logo. Google may require verification of the app, which can take time. Start the process before the pilot.

## Documents you need before the first sale

These are templates for a lawyer in your country to review. I am not a lawyer, and this is not legal advice.

- **License agreement:** the client may use the app, you keep the code, no copying or resale, a clear start and end.
- **Support agreement:** what is included (setup, bug fixes, updates), response times, and what costs extra.
- **Privacy policy:** what is stored in your database (links, settings, cost records, audit log), what stays in the client's Drive, that the app holds an encrypted access token to the client's Drive, that file content passes through your server on its way to the AI provider without being stored, and which AI provider receives it.
- **Terms of use:** teachers must review AI output, must have the rights to files they upload, and are responsible for how they use results.
- **Exit terms:** how a client exports data, how deletion works, and what happens if payment stops.
- **AI notices:** AI makes mistakes, images and videos carry an invisible watermark, and costs on the client's AI account are the client's own.
- **Student data note:** if student records are used, state the minimum data kept and get the client's agreement before any such data goes to an AI provider.

## Pricing worksheet

Work out the client fee from real numbers, not guesses:

- Monthly Vercel cost per client (paid plan, check the project and seat rules).
- Monthly Neon cost per client (check the plan limits against expected data).
- Domain and email costs.
- Your support time per client per month.
- Your target margin and a buffer for price changes.

AI usage is billed to each client directly, so it is not part of your cost, but your pricing page should explain it clearly.

## Pilot plan

1. Choose one or two friendly teachers with different subjects and templates.
2. Set them up with the setup script and watch the first session in person or on a call.
3. Run it for two to four weeks with real lessons.
4. Track: time to finish a lesson plan before and after, how often the digest needed edits, how often an answer key had a mistake, actual AI cost per lesson, and every question they ask you.
5. Hold a short feedback call each week and keep a list of fixes ordered by how much they hurt.
6. Do not onboard a paying client until the pilot shows no content leaks, no failed restores, and no unexplained costs.

## Launch checklist for each new client

- Payment received and agreements signed.
- Setup script run and the health check passes.
- Client signs in with Google and the Drive folders appear.
- Client pastes their AI key and sets a spending cap here and in their Google account.
- Template uploaded, mapped, and tested with one real lesson.
- Backup check passes.
- Client has the Help page and your contact.
- Calendar reminder for the first monthly check-in.

## Final order of work

1. Early tests (file types, Drive access, Arabic images, Arabic narration, stitching).
2. Phase 1 foundation, then Phases 2 to 4.
3. Images, then exams, games and slides, then video.
4. This hardening phase, with the legal documents written in parallel.
5. Pilot, fixes, then the first paying client.
