# AI Teacher Hub: Phase 1 Prompts and Drive Layout

Prepared for Khalid · 1 December 2026 · Companion to the Final Implementation Plan and `schema.ts`

## How to use this

Paste the **Shared rules** block at the top of every prompt, then paste one prompt at a time, in order. Each prompt builds one small module. Run the acceptance check before moving to the next prompt. Phase 1 ends when the setup wizard and health check page work end to end on a fresh Neon project.

## Shared rules (paste with every prompt)

```
Project: AI Teacher Hub. Next.js (App Router), TypeScript strict, Tailwind, Neon Postgres with Drizzle ORM. Arabic RTL by default (dir="rtl", lang="ar").
Rules:
1. Strict modularity: one concern per small file. No file over about 120 lines.
2. Build only what this prompt asks. No extra features, no speculative abstractions.
3. If anything is unclear or there are two reasonable options, stop and ask before coding.
4. Never log secrets, prompts, file text, or student data. Log IDs and error codes only.
5. Neon stores non-content data only. All content lives in the client's Google Drive.
6. Keep a workspace_id on every table and every query.
7. State your assumptions first, then give the file list, then the code, then how to verify.
```

## Prompt 1: Project bootstrap

```
Create the Next.js project skeleton. Add Tailwind, the Arabic fonts IBM Plex Sans Arabic (body) and Reem Kufi (headings), and a root layout with dir="rtl". Create this folder structure with empty index files only: app/, components/ui/, lib/db/, lib/crypto/, lib/drive/, lib/ai/, lib/config/, lib/audit/. Add .env.example listing: DATABASE_URL, AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, APP_ENCRYPTION_KEY, ALLOWED_EMAIL.
Acceptance: npm run dev shows a blank RTL page with the Arabic font loaded, and the project builds with no type errors.
```

## Prompt 2: Design tokens and UI primitives

```
Create design tokens in tailwind.config and these components in components/ui/, one per file: Button (variants: primary teal, gold, outline), Card, Chip, Stepper, Input with label. Tokens: ink #0F1B33, paper #F3EEE3, teal #0F766E, gold #E0A93B, muted #586178, line #E4DCCB. Card radius 22px with soft layered shadow. Buttons are at least 46px tall. Every input has a real label.
Acceptance: a /dev/ui page shows every component in all variants, and text contrast is at least 4.5:1.
```

## Prompt 3: Database and migrations

```
Set up Drizzle with @neondatabase/serverless and drizzle-orm/neon-http. Put the provided schema.ts in lib/db/schema.ts exactly as given. Create lib/db/client.ts (the connection only), drizzle.config.ts, and a migration script. Create lib/db/seed.ts that inserts one workspace, one app_users row from ALLOWED_EMAIL, and a default app_settings row.
Acceptance: migrate and seed run on a fresh Neon database, and running seed twice does not create duplicates.
```

## Prompt 4: Config layer

```
Create lib/config/client.config.ts exporting a typed config: clientName, logoUrl, locale, colors, enabledModules (array), defaultSpendingCapMicros. Create lib/config/index.ts that merges this file with the app_settings row from the database, with the database winning. Keep it read-only here.
Acceptance: changing clientName in the config file changes the name shown in the sidebar after a rebuild.
```

## Prompt 5: Encryption module

```
Create lib/crypto/encrypt.ts and lib/crypto/decrypt.ts using AES-256-GCM with the key from APP_ENCRYPTION_KEY (32 bytes, base64). The output is one base64 string containing iv, auth tag, and ciphertext. Create lib/crypto/mask.ts that returns a masked hint like "••••x9f2". Add unit tests: round trip, tampered data fails, wrong key fails.
Acceptance: all tests pass, and no function ever returns or logs a plaintext secret except decrypt.
```

## Prompt 6: Google sign-in

```
Add Auth.js with the Google provider. Request the scope https://www.googleapis.com/auth/drive.file with access_type=offline and prompt=consent so a refresh token is returned. Allow sign-in only if the email equals ALLOWED_EMAIL. On first sign-in, encrypt the refresh token with lib/crypto and save it to the connections table (kind google_drive). Put session and token logic in separate small files.
Acceptance: a different email is rejected, the allowed email signs in, and the database holds an encrypted token and a masked hint with no plaintext anywhere.
```

## Prompt 7: Drive adapter

```
Create lib/drive/ with one function per file: client.ts (builds an authenticated client from the stored refresh token, refreshes when needed), ensureFolderTree.ts, upload.ts, download.ts, list.ts, exists.ts. The interface is upload, download, list, checkQuota so another storage provider can be added later. ensureFolderTree creates the folder layout from the Drive Layout section below and returns folder IDs. If Drive returns an auth error, set the connection status to needs_reconnect. If a file is gone, mark the drive_items row status as missing.
Acceptance: the folder tree appears in a test Drive, running ensureFolderTree twice creates no duplicates, and revoking access in the Google account moves the connection to needs_reconnect.
```

## Prompt 8: Audit helper

```
Create lib/audit/log.ts exposing log({ userId, action, entity, entityId, meta }) that inserts into audit_log. Reject any meta value longer than 200 characters so content cannot slip in.
Acceptance: signing in and connecting Drive each create one audit row, and a long meta value is rejected.
```

## Prompt 9: Setup wizard

```
Build the first-run wizard at /setup with four steps, one component per step: (1) Google and Drive connection, (2) AI key, (3) spending cap, (4) enabled modules. Layout and look follow the approved mockup. Step 2 posts the key to /api/setup/ai-key, which validates it with a cheap read-only call to the Gemini API (check the current Gemini API docs for the right endpoint), encrypts it, and stores it in connections (kind ai_provider) with a masked hint. The full key is never returned to the browser again. Step 3 saves monthlyCapMicros. Step 4 saves enabledModules. When all steps finish, set setupCompleted to true and redirect to the dashboard. Until then, every other route redirects to /setup.
Acceptance: a bad key shows a clear Arabic error, a good key shows success with only the masked hint, and the database never holds the key in plaintext.
```

## Prompt 10: Health check page

```
Build /health (signed-in users only) with one check per file: database reachable, Drive connection status, Drive folder tree present, AI key present and valid, encryption key configured. Show each as a green or red row with a short Arabic message and a re-check button. Do not display any secret.
Acceptance: breaking each dependency in turn turns exactly its row red.
```

## Drive layout

The app creates one root folder in the client's Drive:

```
AI Teacher Hub/
  Lessons/
    <lessonId>-<slug>/
      original.<pdf|docx|...>
      digest.json
  Templates/
  Plans/
  Images/
  Videos/
  Games/
  Exams/
  Classes/
    <classId>.json
  Exports/
```

Rules: every file the app creates is named with its database item ID first, so a moved or renamed file can still be recognized. The app reaches only files it created or that the teacher picks with the Google Picker, because it uses the `drive.file` permission.

## digest.json shape

```json
{
  "version": 1,
  "lessonId": "uuid",
  "subject": "string",
  "grade": "string",
  "topics": ["string"],
  "objectives": [
    { "text": "string", "source": { "page": 3, "snippet": "short supporting text" } }
  ],
  "keyTerms": ["string"],
  "reviewedByTeacher": false,
  "model": "string",
  "createdAt": "ISO date"
}
```

Every objective carries a page and a short snippet, so the review screen can highlight the source. The `reviewedByTeacher` flag stays false until the teacher approves, and creation tools stay locked until then.

## Before you start

- Complete the three early tests first: which file types Gemini reads directly, the Google OAuth verification requirements for `drive.file`, and Arabic quality in sample images and video.
- Create the Google Cloud OAuth client and the Neon project before Prompt 3.
- Generate the encryption key once per client and store it only in that client's Vercel environment variables.
- Review each prompt's output yourself before running the next one.
