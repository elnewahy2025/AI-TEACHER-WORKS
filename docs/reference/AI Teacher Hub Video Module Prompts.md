# AI Teacher Hub: Video Module Prompts

Prepared for Khalid · 1 December 2026 · Continues the Image Module. Paste the same Shared rules block from the Phase 1 document with every prompt.

## What I checked first

Google's video models (Veo, and a newer Gemini Omni option) are available through the Gemini API. What matters for your design:

- **Generation is asynchronous.** A request starts a long job, and the app must poll until it is done.
- **Clips are short.** The sources I found describe clips of a few seconds up to about ten, so a lesson video is many scenes stitched together.
- **Google deletes its copy of each clip after a limited time.** The app must download each clip right away and save it to the client's Drive.
- **Every submission is billed.** Never resubmit a job that is still running. Store the provider's job ID so a lost connection can resume instead of paying twice.
- **Audio:** on the Gemini API the clips come with generated audio. Your plan adds its own Arabic narration, so the stitching step removes the clip audio.
- **Names and options change fast.** Veo and Omni model names, durations, and prices differ between pages, so keep them all in config and check them before each launch.

## The plan for this module

1. The AI writes a **storyboard** from the approved digest: scenes with Arabic narration, a visual description, and a duration. This is text only and cheap.
2. The teacher edits the storyboard in a **scene editor** before spending anything on video.
3. The teacher approves the total estimated cost. The app generates each scene as its own job.
4. The app creates Arabic narration and subtitles, then stitches everything into one video.
5. The teacher reviews and approves, and the video is saved to Drive.

Example cost shape: 8 scenes of 8 seconds is 64 seconds of video. At an example price of $0.05 per second that is about $3.20 before retries. Use the real price from your config, since prices vary by model.

## Prompt 34: Storyboard types and schema change

```
Create lib/video/types.ts and lib/video/storyboard/schema.ts (zod): a storyboard has scenes[], each with { sceneId, order, narration, visualPrompt, durationSeconds, referenceImageId (optional) }. Add one nullable column providerJobId (text) to the jobs table in lib/db/schema.ts and generate a migration. This column stores only the provider's operation ID, never content.
Acceptance: the migration runs on an existing database, and invalid storyboards are rejected with clear errors.
```

## Prompt 35: Storyboard generation

```
Create lib/video/storyboard/generate.ts and prompt.ts. Input: the approved digest.json and an optional approved plan. The AI returns a storyboard of 5 to 10 scenes, each 4 to 8 seconds, in the lesson's language. Narration must come only from the lesson content, and each scene names the objective it supports. The visual prompt must follow the safety rules from the image module (school-appropriate, no real people, no logos). Save storyboard.json to Videos/<videoId>/ in Drive. Refuse to run on an unapproved digest.
Acceptance: valid storyboard JSON saved to Drive, and every scene links to an objective.
```

## Prompt 36: Scene editor screen

```
Build the scene editor following the approved design: a vertical list of scene cards, each with editable narration, an editable visual description, a duration control, a reference-image picker (from Images/ in Drive), drag to reorder, add and delete scene. A fixed footer shows total seconds and the estimated cost, updated live from the cost config. Edits save to storyboard.json. One component per file.
Acceptance: editing a scene updates the saved file and the cost total, and reordering is kept after reload.
```

## Prompt 37: Video adapter

```
Extend the AI Gateway with a video task in lib/ai/adapters/geminiVideo.ts, one function per file: submit.ts (starts the job and returns the provider job ID), poll.ts (checks status with a sensible interval), download.ts (fetches the MP4 bytes as a stream). Model names, resolution, and call style come from models.config.ts. Never resubmit a job that has a providerJobId and is not failed. Map provider errors, including blocked prompts, to error codes. Check the current Gemini video docs and tell me which model names and call style you chose.
Acceptance: a test scene produces an MP4, a simulated dropped connection resumes from the stored job ID without a second charge, and a blocked prompt returns video_blocked.
```

## Prompt 38: Scene job orchestration

```
Create lib/video/jobs/ using the job runner: createSceneJobs.ts (one job per scene, idempotencyKey made from videoId, sceneId, and a revision number), run.ts (limit parallel scenes to a config value), regenerateScene.ts (new revision, shows its own cost), and progress.ts (counts finished, running, and failed scenes). A failed scene does not cancel the others. Check the monthly cap before each scene, not only before the batch.
Acceptance: one failed scene leaves the rest finished and retryable, regenerating one scene creates exactly one new job, and the cap blocks scenes mid-batch.
```

## Prompt 39: Save clips to Drive

```
Create lib/video/clips/save.ts that streams each finished clip from the provider straight into the client's Drive (Videos/<videoId>/scene-<n>.mp4) using a resumable upload, immediately after the job succeeds and before the provider's copy expires. Create a drive_items row for the video (type video) with the clip files linked. Tell me if Vercel's request size or time limits require a small separate worker for this step.
Acceptance: a 10-scene video's clips all land in Drive, an interrupted upload resumes, and nothing is held on the server afterward.
```

## Prompt 40: Arabic narration

```
Extend the AI Gateway with a speech task. Create lib/video/narration/generate.ts that turns each scene's narration into audio using the configured text-to-speech model and voice, saving narration-<n>.mp3 to Drive. Provider, voice, and speed are config values. Tell me which Arabic voices the current provider offers.
Acceptance: each scene has a narration file, and the spoken length is compared to the scene's duration with a warning when narration is longer than the clip.
```

## Prompt 41: Subtitles

```
Create lib/video/subtitles/build.ts that produces a WebVTT file per video from the narration text and scene timings, with right-to-left text. Keep subtitles as a separate track by default. Do not burn them into the picture in this prompt.
Acceptance: the VTT file plays correctly with the video in the review screen, with Arabic letters shown connected and in the right order.
```

## Prompt 42: Stitching

```
Create lib/video/stitch/ that joins the scene clips with the narration into one MP4 using ffmpeg.wasm in the browser: removeClipAudio.ts, mix.ts, concat.ts, one concern per file. Show a progress bar. If a browser cannot handle the memory, show a clear message. Tell me the memory limits you found and propose a fallback using a small worker server if needed. Save the final MP4 to Videos/ in Drive.
Acceptance: a 10-scene test video stitches in a desktop browser, with narration instead of clip audio, and plays in a standard player.
```

## Prompt 43: Video studio and review

```
Build the video studio following the approved design: storyboard, then cost approval, then a progress view with a card per scene, then a preview player with subtitles, then the review step. Each scene card offers Regenerate (cost shown) and Replace narration. Show running cost for the session. One component per file.
Acceptance: the full path from approved digest to saved video works, and nothing is generated before cost approval.
```

## Prompt 44: Safety and quality gate

```
Add a teacher review checklist before saving (accurate to the lesson, suitable for the age group, narration matches the picture, no distorted faces or hands). Add friendly Arabic messages for video_blocked, quota exceeded, expired clip, and network failure. Add a note that videos carry an invisible AI watermark.
Acceptance: saving without the checklist is impossible, and each error code shows its own message.
```

## Tests before you start

- Generate three test scenes from a real Arabic lesson and check that the pictures match the topic.
- Check whether scenes look consistent with each other, and whether using a reference image from the image module helps.
- Test Arabic text-to-speech quality with a full lesson paragraph.
- Stitch ten clips in the browser and note memory use and time on a normal teacher's laptop.
- Compare estimated cost with actual cost, and confirm the clip really expires from Google's side after the stated time.

## Risks

- **Cost:** video is the most expensive module. The per-scene cap check and the cost dialog are essential.
- **Browser stitching:** large videos may exceed browser memory, so keep the worker fallback ready.
- **Accuracy:** pictures can show something that contradicts the lesson. The teacher checklist is the main protection.
- **Consistency:** characters and style can change between scenes. Reference images help but do not guarantee it.

## What comes after

Games and quizzes, then presentations, are cheaper and use the same pipeline. I can write those prompts next.
