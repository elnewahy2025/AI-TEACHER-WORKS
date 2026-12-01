# AI Teacher Hub: Games, Exams, Slides, and Library Prompts

Prepared for Khalid · 1 December 2026 · Continues the Video Module. Paste the same Shared rules block from the Phase 1 document with every prompt.

## The idea

These three creations are cheap because the AI returns **JSON only** and your own code does the rendering. They share one pipeline, so the first prompt builds it once and the others plug into it:

approved digest, then AI returns validated JSON, then the teacher edits, then code renders, then the file is saved to Drive.

Two changes to earlier plans:

- Add a `Slides/` folder to the Drive layout (the item type already exists in the schema).
- Games are played **inside the app** in version 1. A game saved in Drive cannot be opened as a web page from Drive, and sharing a link with students would need hosting. That decision is listed under Risks.

## Prompt 45: Shared creation pipeline

```
Create lib/creations/ with one concern per file: registry.ts (a list of creation types, each with a zod schema, a prompt builder, and a renderer), generate.ts (runs the AI Gateway as a job from an approved digest, validates against the schema, retries once on invalid JSON), save.ts (writes the output to the right Drive folder and creates the drive_items row), and sources.ts (every generated item carries a lesson page reference or a sourceStatus of lesson, generated, or none). Add Slides/ to ensureFolderTree. Refuse to run on an unapproved digest.
Acceptance: registering a new creation type needs no change to generate.ts or save.ts, and an invalid response retries once then fails with an error code.
```

## Prompt 46: Exam schema and generation

```
Register an exam creation type in lib/creations/exam/. Schema: questions[] each with { id, type (multipleChoice, trueFalse, shortAnswer, matching), text, options, correctAnswer, explanation, objectiveId, difficulty (easy, medium, hard), marks, source }. Inputs from the teacher: number of questions, type mix, difficulty mix, total marks. The AI must tie each question to an objective and give the page where the answer appears in the lesson. For multiple choice, wrong options must be plausible but clearly wrong. Add a coverage check that every objective has at least one question.
Acceptance: valid exam JSON with a complete answer key, marks adding up to the total, and a coverage report.
```

## Prompt 47: Exam editor

```
Build the exam editor following the approved design: a question list with inline editing, reorder, delete, and a regenerate button for one question (shows its cost first). A side panel shows the blueprint table: objectives against question counts and difficulty. A warning appears when marks do not add up or an objective has no question. Edits save to Drive. One component per file.
Acceptance: editing a question changes the saved file, the blueprint table updates live, and regenerating one question changes only that question.
```

## Prompt 48: Exam export

```
Create lib/creations/exam/export/ that builds two Word files with the docx library: a student paper and an answer key with explanations. Right-to-left layout, Arabic font, numbered questions, space for written answers, and a header with school, class, date, and name lines taken from config. Check the library's current right-to-left support and tell me about any limits. Save both to Exams/ in Drive.
Acceptance: both files open in Word with correct right-to-left layout, correct numbering, and marks shown per question.
```

## Prompt 49: Game templates

```
Create lib/creations/game/templates/ with four self-contained templates, one folder each, each with a JSON schema and a renderer: flashcards, matching pairs, quiz race (multiple choice with a timer and score), and word order or fill the blank. Each renderer is plain HTML, CSS, and JavaScript with no external requests, right-to-left, large touch targets, and keyboard support. Colors come from the app tokens.
Acceptance: each template runs from a sample JSON file on desktop, tablet, and phone, and works with no internet.
```

## Prompt 50: Game generation

```
Register a game creation type. The teacher picks a template and the AI returns JSON for that template's schema from the approved digest, with an objective link and source for each item. Add content limits per template (for example 8 to 12 pairs for matching) and validate them. Items from outside the lesson must carry sourceStatus generated.
Acceptance: every template produces valid JSON that renders correctly, and out-of-limit output is rejected and retried once.
```

## Prompt 51: Game player and save

```
Build the game player: it loads the renderer into a sandboxed iframe (no network, no access to the app), with a full-screen mode for a classroom projector. Save the game as one self-contained HTML file in Games/ in Drive, with the JSON embedded. Add a teacher preview screen with the editable items before saving.
Acceptance: the game plays inside the app and in full screen, edits change the game, and the saved file holds everything it needs.
```

## Prompt 52: Slides schema and generation

```
Register a slides creation type. Schema: slides[] each with { id, layout (title, bullets, image, twoColumn, summary), title, bullets, imageId (optional, from Images/), speakerNotes, objectiveId, source }. The AI returns 8 to 15 slides from the approved digest in the lesson's language, with short bullets only. Add limits: at most 6 bullets and about 12 words per bullet.
Acceptance: valid slides JSON that respects the limits, with a source for every content slide.
```

## Prompt 53: Slides builder and editor

```
Create lib/creations/slides/build/ using pptxgenjs, one file per layout. Right-to-left text, the app's Arabic font, the client's brand colors from config, and images pulled from Drive by imageId. Check the library's current right-to-left support and tell me about limits. Build the slide editor: thumbnails on the side, inline editing, reorder, image picker, speaker notes. Save the PPTX to Slides/ in Drive.
Acceptance: the file opens in PowerPoint and Google Slides with correct right-to-left layout, speaker notes are present, and images are placed correctly.
```

## Prompt 54: Library screen

```
Build the Library, the single place for all creations. It reads drive_items from the database and shows cards grouped by lesson, with filters for type (plan, image, video, game, exam, slides), grade, subject, and tags, plus a title and tag search. Each card opens its editor or viewer. Show a file missing badge and a relink action when a Drive file is gone, and a reconnect screen when the Drive connection needs attention. Follow the approved design.
Acceptance: every creation made so far appears under its lesson, filters work, a moved or deleted Drive file shows the missing state, and nothing here reads file content.
```

## Prompt 55: Review gates

```
Add the teacher review checklist from the earlier modules to exams, games, and slides before saving: accurate to the lesson, suitable for the age group, answer key checked. For exams, require the teacher to confirm they checked the answer key. Add friendly Arabic messages for every error code.
Acceptance: saving without the checklist is impossible, and an exam cannot be exported before the key is confirmed.
```

## Tests before you start

- Generate an exam from three real lessons and **check every answer in the key by hand**. This is the most important test in the whole project.
- Open exported Word and PowerPoint files in Word, PowerPoint, and Google Slides to compare right-to-left layout.
- Play each game on a phone, a tablet, and a classroom projector.
- Check Arabic punctuation, numbers, and mixed Arabic and English words in every export.

## Risks

- **Wrong answer keys.** The AI can make a confident mistake. The key-confirmation gate is the main protection. A second AI pass that re-checks answers would help but adds cost, so offer it as an option.
- **Sharing games with students.** A game in Drive cannot be opened as a web page, and hosting it would put content on your servers, which conflicts with your privacy promise. Version 1 plays in class from the teacher's screen. If clients want student links, decide later between a hosted share feature with clear consent or an export the teacher uploads elsewhere.
- **Right-to-left quirks.** Word, PowerPoint, and Google Slides handle mixed-direction text differently. The tests above catch most problems.
- **Copyright.** Lessons may be someone else's work. The app should remind teachers to use only material they may use.

## What comes after

The remaining work is hardening: onboarding, backups, the delivery scripts, the license and privacy documents, and a pilot with one or two real teachers. I can write that final checklist next.
