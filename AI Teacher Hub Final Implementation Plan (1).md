# AI Teacher Hub: Final Implementation Plan

Prepared for Khalid · Version 1 · 29 November 2026 · Based on the Master Specification v1.1 and Requirements Register, plus the decisions made in our discussion

## 1. Summary

AI Teacher Hub is an Arabic-first (RTL) web app that gives a teacher one organized place for lesson preparation and AI-made creations: prep plans in the teacher's own template, images, videos, games, exams, and presentations. The app is a UI, a job runner, and a Drive organizer. The AI does the reading and generating. The client's files live in the client's own Google Drive.

The plan below is smaller than the 20-module specification. The first delivery is one thin working slice, and the other modules are added later in the order the specification gives.

## 2. Decisions made

- **Product:** a full package for teachers: lesson planner, images, videos, and other creations in one app.
- **Delivery model:** one customized deployment per client. Khalid owns the code, builds, hosts, and sets up every deployment. Clients get no code and no access to Vercel, Neon, or any other service.
- **Payment:** the client pays Khalid before setup. Khalid pays the hosting providers and sets the fee to cover those costs plus his margin.
- **Client's only technical task:** enter their own AI API key in the first-run setup screen.
- **First slice:** foundation, then lesson upload, then a prep plan generated in the teacher's own template.
- **Stack:** Next.js with Neon (Postgres), deployed on Vercel.
- **Storage:** all client content lives in the client's Google Drive: creations, lesson digests, and student records. Neon holds links and non-content data only, so Khalid does not see client content.
- **Drive speed:** acceptable, because a teacher works on only two or three lessons a week.
- **Text extraction:** no separate extraction or OCR pipeline. The AI reads the uploaded file directly and returns a structured lesson digest.
- **AI access:** an API key per client. A consumer Gemini or Flow subscription cannot be shared with or reused for clients.

## 3. Architecture

- **Frontend:** Next.js (App Router), Tailwind, `dir="rtl"` by default, with an i18n layer so English can be added later.
- **Backend:** Next.js server routes plus a background job runner for long tasks (lesson digest, image and video generation).
- **Database:** Neon Postgres, one database per client deployment. Keep a `workspace_id` column on every table so a later move to a shared multi-client deployment stays possible.
- **Login:** Google sign-in, which is also the grant for Drive access.
- **AI Gateway:** one internal interface, `generate({task, input, constraints})`, with provider adapters behind it. Start with Gemini; the interface lets Khalid add other providers later without touching module code.
- **Storage Adapter:** one interface, `upload`, `download`, `list`, and `checkQuota`, with Google Drive as the first adapter.
- **Document builders:** plain code, not AI, writes DOCX and PPTX files (for example `docxtemplater` and `pptxgenjs`). The AI returns structured JSON, and the code fills the teacher's template. This keeps layout stable.
- **Video stitching:** done in the client's browser with `ffmpeg.wasm`, because Vercel cannot run FFmpeg. A separate worker server is the alternative if browser stitching proves too slow.

## 4. What Neon holds and what Drive holds

**Neon (non-content only):**

- `app_user` and `app_settings`: login, branding, enabled modules.
- `connections`: encrypted Drive token and encrypted AI key, plus connection status.
- `drive_items`: Drive file ID, type, title, tags, created date, and a missing-file flag.
- `jobs`: type, status, estimated and actual cost, error code. No prompts or text.
- `audit_log`: who did what and when, with no content.

**Google Drive (everything with content):** One app folder with subfolders `Lessons`, `Templates`, `Plans`, `Images`, `Videos`, `Games`, `Exams`, `Classes`, and `Exports`. The lesson digest is a small JSON file saved beside each lesson. Student records are one file per class, so a client can export or delete one class easily.

**Consequences to design for:**

- Search covers titles and tags in Neon only. Full-content search is not in the first slice.
- If a client moves or deletes a file in Drive, the app shows a "file missing" state with a relink option.
- If a client revokes access, the app shows a reconnect screen.
- Drive is not a backup. Clients are told this, and the app offers an export.

## 5. How AI creation works

**Lesson digest.** When a teacher uploads a lesson, the AI reads it once and returns JSON: subject, grade, topics, objectives, key terms, and a page reference with a short supporting snippet for each item. The digest is saved to Drive. Later creations start from the digest and the original file. The teacher reviews and corrects the digest before approving it.

**Prep plan.** The AI returns JSON matching the fields of the teacher's template. The code fills the template. Every field shows its source reference, and a field with no supporting source is marked as such instead of being invented.

**Images.** Generate through the AI Gateway. Test Arabic text rendering before relying on it. The safe approach is to generate the image without text and add Arabic labels in the app with SVG or Canvas, which also keeps labels editable.

**Videos.** Clips are short, so a lesson video is several generated scenes stitched together with narration and subtitles, using a scene editor with "regenerate one scene".

**Other creations.** Games and simulations: the AI returns JSON that the app's own HTML templates render, with simulations in sandboxed iframes. Presentations and exams: AI returns JSON, code builds the file.

**Cost control, because the client pays Google directly:**

- Show an estimated cost before every video or other expensive job, and require approval.
- Provide a spending-cap setting.
- Tell clients to set a spending cap in their own Google account as well.

**Flow.** Google Flow cannot be embedded or automated for clients. Optionally, the app can write scene prompts and the teacher generates in Flow with their own subscription, then uploads the clips. That is an optional manual path, not the main one.

## 6. First-run setup wizard

1. Sign in with Google and grant the narrow `drive.file` permission.
2. The app creates the folder tree in the client's Drive.
3. The client pastes their AI API key. The app tests it and stores it encrypted.
4. The client sets a spending cap.
5. The client chooses enabled modules and uploads a first template.
6. The health check page confirms that the database, Drive, and AI key all work.

## 7. Security and privacy

- Request only the `drive.file` scope, so the app reaches only files it created or that the client picks.
- Encrypt the Drive token and AI key with a per-client key (AES-256-GCM). Show them only masked. Never write them to logs, and do not read them yourself.
- No lesson text, prompts, or student data in logs. Log job IDs and error codes only.
- Because Khalid hosts the app, the server could technically use the stored tokens. Say this plainly in the privacy policy.
- File content passes through Khalid's server on its way to the AI provider but is not saved there.
- Student data: keep it minimal, and do not send it to the AI provider without the client's consent. Get explicit consent before any file excerpt goes to an external provider.
- Keep every secret in environment variables, never in the code or the repo.

## 8. Delivery and operations

- One repo, tagged releases, and a script that rolls an update out to every client project through the Vercel API.
- A setup script that creates the Neon project, runs migrations, seeds the first admin, sets environment variables, and deploys, so a new client takes minutes.
- A health check page per deployment for fast remote support.
- Backups: Neon backup and restore features cover the database, and Drive holds the content. Test a restore before the first client goes live, as the specification requires.
- Use a paid Vercel plan, since these are commercial projects. Check Vercel's current terms and project limits before pricing.
- This model suits the first dozens of clients. Past that, one shared multi-client deployment is cheaper to run, which the `workspace_id` column keeps possible.

## 9. Build phases

**Phase 1: Foundation.**

- Next.js project with RTL, Google sign-in, Neon and Drizzle, config layer, audit log.
- Check: a clean install and first login work end to end on a fresh Neon project.

**Phase 2: AI Gateway and storage.**

- AI Gateway with one Gemini adapter and cost logging. Drive adapter with folder tree, upload, read, missing-file and reconnect states. Encrypted key and token storage.
- Check: the AI key never appears in logs or API responses, and revoking Drive access shows the reconnect state.

**Phase 3: Lesson upload and digest.**

- Upload through the Drive picker, AI digest with page references, review screen, save to Drive.
- Check: the digest cites a page for every item, and unsupported file types give a clear error.

**Phase 4: Template and prep plan.**

- Template upload, field mapping, DOCX filling, preview, source references, save to `Plans`.
- Check: the output opens in Word with correct RTL, and every field has a source or a clear "no source" mark.

**Phase 5: Setup wizard and delivery scripts.**

- First-run wizard, spending cap, health check page, setup script, update script.
- Check: a new test client can be set up from scratch in minutes by script.

**Later modules, in the specification's order:** images, then games and exams, then presentations, then video, then classroom records. Video and simulations are the riskiest and most expensive, so test providers on small samples before building them.

## 10. Open items to settle

- **File types:** check which file types Gemini reads directly (PDF and images are expected). Word, PowerPoint, and Excel may need conversion first.
- **Google OAuth verification:** Google may require app verification before many clients can connect through your OAuth app. Check current requirements early, since it can take time.
- **Image and video models:** choose the first models by testing quality, Arabic text, and cost on real examples. Prices change quickly, so check them again before setting plan fees.
- **Neon Auth versus Google sign-in:** since each client has one user and Drive needs a Google sign-in, confirm whether Neon Auth adds anything.
- **Pricing:** set the client fee from the real monthly cost of Vercel and Neon per client, plus support time and margin.
- **Neon limits:** check storage and connection limits against the amount of link and job data per client.

## 11. Business and legal items

- A license agreement: the client gets the right to use the app, and Khalid keeps the code.
- A support agreement that says what is included and what counts as a paid change.
- A privacy policy and terms of service covering what is stored, where, for how long, how a client exports or deletes data, and what happens if the client stops paying.
- A notice that AI output must be reviewed by the teacher before use.
- A review of data-protection rules in each country where the app is sold, especially because student records are involved.

## 12. Next step

Start Phase 1: the Neon schema in Drizzle, the config structure, and the Drive folder and JSON layout. Then build the first-run wizard.
