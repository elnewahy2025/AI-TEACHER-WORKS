# AI Teacher Hub: Phase 4 Prompts (Template and Prep Plan)

Prepared for Khalid · 1 December 2026 · Continues Phase 2 and 3. Paste the same Shared rules block from the Phase 1 document with every prompt.

## The approach

The teacher's template is a normal Word file with tables and labels, not a file full of placeholders. So the app works in two stages:

1. **Prepare once per template.** The app scans the Word file, the AI suggests which spot matches which plan field, the teacher confirms, and the app inserts hidden placeholders and saves a prepared copy to Drive.
2. **Fill every time.** Plain code fills the prepared copy with the AI's JSON. No AI touches the Word file itself, so layout and Arabic direction stay intact.

Version 1 supports paragraphs and tables only. Text boxes, headers and footers, images, and merged-cell oddities are listed as unsupported, with a clear message, and added later if real templates need them.

## Plan fields (the app's standard list)

Keep this list in one config file so the mapping screen, the AI request, and the filler all use the same names.

- `lessonTitle`, `subject`, `grade`, `date`, `duration`
- `objectives` (list)
- `priorKnowledge`
- `introduction` (warm-up)
- `activities` (list of steps, each with a short description and time)
- `assessment`
- `resources` (list)
- `homework`
- `notes`

## Prompt 19: Template upload

```
Build the template upload step. The teacher picks or uploads a .docx into the Templates/ folder using the Drive adapter. Create a drive_items row (type template, status draft). Reject any other file type with a clear Arabic message. Do not read the file in this prompt.
Acceptance: a .docx is saved in Templates/ with a database row, and a .pdf is rejected with a clear message.
```

## Prompt 20: Template analyzer

```
Create lib/template/analyze/ with one small file per job: unzip.ts (open the .docx with JSZip), parseXml.ts (read word/document.xml with fast-xml-parser), findSlots.ts. A slot is a place the teacher fills in: an empty table cell next to a label cell, a paragraph ending with a colon, or an empty table row repeating under a header row. Return JSON: [{ slotId, kind: text|list|tableRows, labelText, path, currentText }]. Also return a list of unsupported elements found (text boxes, headers and footers, images). Never change the file.
Acceptance: run it on three different real templates from the teacher and check that the slot list matches what a person would fill in by hand.
```

## Prompt 21: Mapping suggestion and screen

```
Create lib/template/mapping/suggest.ts that sends only the slot labels and the standard plan field list (never the lesson content) to the AI Gateway and gets back a suggested mapping: slotId to planField, with a confidence of high, medium, or low. Then build the mapping screen: a table with each slot label, a dropdown of plan fields (or ignore), and a colored confidence chip. Low-confidence rows are highlighted. Saving writes mapping.json next to the template in Drive and sets the template status to approved. Follow the approved design.
Acceptance: the screen opens with suggestions pre-filled, the teacher can change any row, and mapping.json appears in Drive.
```

## Prompt 22: Template preparer

```
Create lib/template/prepare/ that reads the template and mapping.json and writes a prepared copy to Templates/ with placeholders inserted at each mapped slot, one small file per step. Rules: keep the run formatting (font, size, bold) of the slot's existing text or the label's formatting; keep all paragraph and table direction settings (bidi and rtl) untouched; for a list or tableRows slot, create a loop marker over the row. Use the placeholder syntax of the filler library chosen in Prompt 24 (decide and tell me which one first).
Acceptance: opening the prepared copy in Word looks identical to the original, and the placeholders are present in the XML.
```

## Prompt 23: Plan generation

```
Create lib/plan/: schema.ts (zod schema for the plan JSON below), prompt.ts, generate.ts. Input: the approved digest.json from Drive and the mapping (the list of fields the template needs). Refuse to run if the digest is not approved. The AI returns JSON for only the needed fields, with a source reference (page and short snippet) for each field that comes from the lesson. A field with no support in the lesson is returned as null with sourceStatus "none" instead of being invented. Run as a job with cost estimate and approval from the earlier prompts.
Acceptance: every non-empty field has a source or an explicit sourceStatus, and an unapproved digest is rejected.
```

Plan JSON shape:

```json
{
  "version": 1,
  "lessonId": "uuid",
  "fields": {
    "objectives": {
      "value": ["string"],
      "sourceStatus": "lesson | generated | none",
      "sources": [{ "page": 3, "snippet": "short text" }]
    }
  },
  "model": "string",
  "createdAt": "ISO date"
}
```

The three source statuses mean: `lesson` is taken from the lesson file, `generated` is the AI's own suggestion (such as a warm-up activity) and is marked so the teacher knows, and `none` means nothing was found.

## Prompt 24: Template filler

```
Create lib/template/fill/ that fills the prepared template with the plan JSON using docxtemplater (or another library if you can justify it; tell me first). Handle text, lists, and repeating table rows. Keep Arabic text direction correct and keep the template's formatting. Return the filled DOCX and a report listing any field that could not be placed and why. Add tests with the three sample templates.
Acceptance: the output opens in Word with correct right-to-left layout, no leftover placeholder text, and the report lists any unplaced field.
```

## Prompt 25: Plan preview and save

```
Build the plan screen: each field shown with its value, a source chip (page number, or a "generated" or "no source" tag), an edit control, and a regenerate button for one field (which shows its cost first). A DOCX preview or a faithful HTML preview sits beside the fields. The Save button fills the template and writes the file to Plans/, creates a drive_items row (type plan), and adds an audit log row. Include a download button.
Acceptance: editing a field updates the preview, regenerating one field changes only that field, and the saved file opens correctly in Word.
```

## Prompt 26: Quality checks

```
Add an automated check that runs after every fill: no placeholder text remains, every non-empty field has a source status, the document keeps its right-to-left setting, and the file opens without errors in a DOCX reader. Show failures on the plan screen with a short Arabic message.
Acceptance: breaking each rule on purpose produces exactly its own message.
```

## Early tests before Prompt 20

- Collect **five real templates** from teachers, in different styles, and check them against the version 1 limits. This shows early whether paragraphs and tables are enough.
- Fill one template by hand in Word and keep it as the target for what the app should produce.
- Check how each template handles Arabic direction, since some mix right-to-left and left-to-right cells.

## Risks

- Complex templates are the biggest risk in the specification, so the unsupported-element list is essential. Say clearly to clients which template styles work.
- A label can be matched to the wrong field. The mapping screen exists so the teacher catches this once, and fills never rely on a guess afterward.
- The AI can produce plausible but unsupported content. The source status and the digest-approval rule keep this visible.

## Next phase

After this, the plan moves to the creation modules, starting with images. I can write the image module prompts next, including the Arabic text test and the cost approval flow.
