# AI Teacher Hub: Phase 2 and 3 Prompts (AI Gateway, Jobs, Lesson Digest)

Prepared for Khalid · 1 December 2026 · Continues the Phase 1 prompts. Use the same Shared rules block from that document with every prompt.

## What I checked first

Google's Gemini documentation says Gemini reads PDFs directly using its vision, including text, tables, charts, and diagrams, and handles documents of up to about 1,000 pages. A large file should go through the Files API instead of being sent inline. A Google forum thread about the Vertex documentation says the accepted document types were PDF and plain text, so Word, Excel, and PowerPoint files are probably not read directly. Treat that as likely, not confirmed, and test it.

The docs I found also show different model names and two request styles (`generateContent` and a newer `interactions` call). So the prompts below make the model name and the call style configuration, never hard-coded.

**Decision for lesson files:**

- PDF, images, and plain text go straight to Gemini.
- Word and PowerPoint files are converted to PDF first. One option is to import the file into the client's Drive as a Google Doc or Slides file and export it as PDF. Test that this works under the `drive.file` permission before relying on it.

## Prompt 11: AI Gateway interface and Gemini adapter

```
Create lib/ai/ with one concern per file: types.ts (the interface generate({ task, input, files, jsonSchema }) returning { data, usage }), gateway.ts (picks the adapter from config), adapters/gemini.ts (uses the official @google/genai SDK), and models.config.ts (model names per task, never hard-coded elsewhere). Read the API key by decrypting the ai_provider connection at call time only. Support structured JSON output with a schema. Check the current Gemini API docs for the right call style and SDK syntax, and tell me which you chose and why.
Acceptance: a test call returns valid JSON for a tiny schema, switching model name in models.config.ts needs no other change, and the key never appears in logs.
```

## Prompt 12: Cost estimate and logging

```
Create lib/ai/cost/: pricing.config.ts (price per million input and output tokens per model, in micro-USD, easy to edit), estimate.ts (estimates cost before a call from file page count or token count), record.ts (writes actual cost from the response's usage metadata to the jobs row). Add checkCap.ts that compares this month's total actual cost plus the new estimate to app_settings.monthlyCapMicros and returns allow, warn, or block.
Acceptance: unit tests cover estimate, record, and all three cap outcomes. A blocked job never calls the AI provider.
```

## Prompt 13: Job runner

```
Add a background job runner (Inngest or Trigger.dev; tell me which and why, noting Vercel's function time limits). Create lib/jobs/ with createJob.ts (requires an idempotencyKey, sets status awaiting_approval when the estimate is above a threshold in config, otherwise queued), approveJob.ts, runJob.ts, cancelJob.ts, retry.ts (max 3 attempts, backoff). Statuses follow the jobs table. Store only IDs and error codes, never prompts or text.
Acceptance: a duplicate idempotencyKey creates no second job, a cancelled job stops, and a failed job retries up to three times then shows failed with an error code.
```

## Prompt 14: Lesson upload with Google Picker

```
Build the upload step. Use the Google Picker so the teacher chooses an existing Drive file, and also allow a direct upload into Lessons/. Create lib/files/typeGate.ts that classifies a file as direct (PDF, images, text), convert (Word, PowerPoint), or unsupported, and shows a clear Arabic message for unsupported files. Create lib/files/convertToPdf.ts for the convert case. Save a drive_items row with type lesson and status draft. Do not read the file text anywhere in the app.
Acceptance: a PDF goes to the digest step, a DOCX is converted or shows the right message, and an unsupported type shows a clear error.
```

## Prompt 15: Digest generation

```
Create lib/digest/: schema.ts (zod schema matching digest.json from the Drive layout, with page and snippet required for every objective), prompt.ts (the instruction text below), generate.ts (calls the AI Gateway with the file and the schema, validates the result, and retries once with the validation errors if it fails). generate.ts runs as a job from Prompt 13 and records cost from Prompt 12.
Acceptance: a real PDF returns a valid digest, an invalid response triggers one retry, and a second failure marks the job failed with an error code.
```

Use this instruction text in `prompt.ts`:

```
You are helping a teacher. Read the attached lesson file and return JSON only, matching the given schema. Work in the language of the lesson (Arabic or English). For every learning objective, give the page number and a short supporting quote from that page. Do not invent objectives, terms, or page numbers. If the lesson does not clearly state something, leave that field empty or write null. Keep objectives short and measurable. List key terms exactly as the lesson uses them.
```

## Prompt 16: Save digest to Drive

```
Create lib/digest/save.ts that writes digest.json into the lesson's folder in the client's Drive using the Drive adapter, then creates a drive_items row (type digest, parentId set to the lesson item, status needs_review). Nothing from the digest is stored in Neon.
Acceptance: the JSON file appears in the right Drive folder and the database row holds only the file ID and title.
```

## Prompt 17: Digest review screen

```
Build the digest review screen from the approved mockup: PDF viewer with the cited passage highlighted, editable objectives with source-page chips, editable key terms, and a locked row of creation tools. Selecting an objective jumps the viewer to its page. Edits save back to digest.json in Drive. The Approve button sets reviewedByTeacher to true, sets the item status to approved, writes an audit log row, and unlocks the creation tools. Split into small components, one per file.
Acceptance: editing an objective changes the Drive file, approving unlocks the tools, and reloading the page keeps the approved state.
```

## Prompt 18: Cost approval and cap

```
Build a confirmation dialog shown whenever a job is awaiting_approval: it shows the estimated cost, this month's spending against the cap, and Approve or Cancel. If checkCap returns block, show the message and disable Approve. Add the spending bar to the dashboard status strip.
Acceptance: a high-cost job waits for approval, a blocked job cannot be approved, and the status strip matches the database totals.
```

## Early tests to run alongside these prompts

- Send a real Arabic lesson PDF and check the digest for wrong page numbers or invented content. Page references are the most likely failure.
- Try a scanned PDF, a PDF with tables, and a DOCX to see where conversion helps.
- Compare the estimated cost with the actual cost on five lessons before you trust the cap.
- Change the model name in the config and confirm nothing else breaks.

## Next phase

Phase 4 covers the template upload and field mapping, filling the teacher's DOCX, and the prep plan. I can write those prompts next.
