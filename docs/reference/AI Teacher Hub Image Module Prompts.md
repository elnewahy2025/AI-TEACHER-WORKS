# AI Teacher Hub: Image Module Prompts

Prepared for Khalid · 1 December 2026 · Continues Phase 4. Paste the same Shared rules block from the Phase 1 document with every prompt.

## What I checked first

Google's image models in the Gemini API are called Nano Banana. The current docs list several versions: a cheaper fast one, a general-purpose one, and a premium "Pro" one for the hardest scenes and text. The docs show different model names and two call styles, so the prompts keep the model name and call style in config, like the earlier modules.

- **Watermark:** every image these models create carries an invisible SynthID watermark. Tell clients, since it can never be switched off.
- **Cost:** pricing is token-based. A third-party guide lists roughly $0.02 to $0.04 per image on the general model and about $0.13 on the Pro model, with batch (non-instant) requests at half price. These are secondary-source numbers, so check Google's pricing page before you set client fees.
- **Rights:** Google's docs remind developers to make sure they have rights to any image they upload for editing. The app should say the same to teachers.

## The plan for this module

1. The AI proposes image ideas from the **approved digest** (text only, very cheap).
2. The teacher picks ideas, a style, and a size, then approves the estimated cost.
3. The app generates, the teacher reviews, and only approved images are saved to Drive.
4. **Arabic text is added by the app on top of the image, not drawn by the AI**, unless your test shows the model does it reliably.

## Prompt 27: Image ideas from the lesson

```
Create lib/images/ideas/ with schema.ts (zod: an array of { ideaId, title, purpose, description, suggestedStyle, labels[] }), prompt.ts, and generate.ts. Input: the approved digest.json only. The AI returns 4 to 8 image ideas that would help teach the objectives, written in the lesson's language. Each idea names which objective it supports. Run through the AI Gateway as a job with cost estimate. Refuse to run on an unapproved digest.
Acceptance: an approved digest returns valid ideas linked to objectives, and an unapproved digest is rejected.
```

## Prompt 28: Style presets and prompt builder

```
Create lib/images/style/presets.config.ts with 4 presets: flat illustration, friendly cartoon, clean diagram, soft watercolor. Create lib/images/style/buildPrompt.ts that turns an idea, a preset, an aspect ratio, and the safety rules into one image prompt. Safety rules (a config list, always included): suitable for school children; no real people or likenesses; no logos, brands, or copyrighted characters; no text inside the image unless the text policy says otherwise; respectful, culturally appropriate depiction for the client's region (a config value).
Acceptance: unit tests show every built prompt contains all safety rules and the chosen style.
```

## Prompt 29: Image generation adapter

```
Extend the AI Gateway with an image task. Create lib/ai/adapters/geminiImage.ts that calls the configured Gemini image model and returns image bytes, mime type, and usage. Model names and call style come from models.config.ts, with two tiers: standard and high quality. Record cost with the existing cost modules. Handle blocked or empty responses by returning a clear error code, never throwing raw provider errors to the UI. Check the current Gemini image docs for the right call and tell me which style you chose.
Acceptance: a test generation returns a valid PNG, switching tier needs only a config change, and a blocked prompt returns the error code image_blocked.
```

## Prompt 30: Arabic text policy

```
Create lib/images/text/policy.config.ts with a setting textMode: "overlay" (default), "model", or "none". In overlay mode the image prompt asks for no text and leaves clear space, and the app adds the labels itself. Create components/images/LabelOverlay.tsx that draws editable Arabic labels over an image with SVG, using the app's Arabic font, with drag to position, size, and color. Create lib/images/text/flatten.ts that bakes the labels into a final PNG when the teacher saves.
Acceptance: labels render in correct right-to-left order with connected Arabic letters, can be edited after placing, and are flattened into the saved PNG.
```

## Prompt 31: Save to Drive

```
Create lib/images/save.ts that writes the approved PNG to Images/ in the client's Drive and a small sidecar JSON next to it with the prompt, style, model, and linked lesson ID. Create a drive_items row (type image, title, tags, parentId set to the lesson). The prompt and image never go to Neon. Add an audit log row.
Acceptance: the PNG and sidecar both appear in Drive, and the database row holds only the file ID, title, and tags.
```

## Prompt 32: Image studio screen

```
Build the image studio following the approved design. Flow: idea cards with checkboxes, then a style and size picker with the estimated cost, then the cost approval dialog, then a result gallery. Each result has Approve, Regenerate (shows its cost first), and Edit instruction (for example "make it simpler") actions. A selected image opens the label editor. Only approved images are saved. Show the running cost for this session. Split into small components, one per file.
Acceptance: a full path from approved digest to saved labeled image works, and nothing is generated before the teacher approves the cost.
```

## Prompt 33: Safety and quality gate

```
Add a review step before saving: a short teacher checklist (suitable for the age group, accurate to the lesson, no unwanted text or distorted hands or faces) with a required confirmation. Add friendly Arabic messages for image_blocked, quota exceeded, and network failure. Add a note in the studio that images carry an invisible AI watermark and that teachers must have rights to any image they upload for editing.
Acceptance: saving without the confirmation is impossible, and each error code shows its own message.
```

## Arabic text test (do this before Prompt 30)

Generate the same 10 images with Arabic labels drawn by the model and check them yourself:

- Are the letters correctly connected and in the right order?
- Are the vowel marks and numbers correct?
- Is the result the same quality when you generate it again?

If the standard tier fails and the Pro tier passes, you can offer "model text" as a paid high-quality option. If both fail, keep overlay as the only mode.

## Risks

- **Accuracy:** an image can look right but teach something wrong (a diagram with an error). The teacher checklist is the main protection.
- **Cost creep:** regenerating many times adds up fast. The session cost display and the spending cap from the earlier phase both matter here.
- **Model changes:** names and prices change often, so keep both in config and check them before each client launch.

## Next phase

The video module is the largest and most expensive, so I would build it after images are working well. I can write those prompts next, starting with a storyboard and scene editor.
