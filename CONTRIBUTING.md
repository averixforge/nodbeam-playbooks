# Contributing a playbook

Thanks for helping. A playbook here is a copy-and-paste starting point for Nodbeam's Playbooks page. Keep it small, honest and grounded in the user's own files.

## File and naming

- One file per playbook in `playbooks\`, named `<id>.json`.
- `id` is lower-case kebab-case (`fractional-cto`) and unique. It must not clash with the built-in ids.
- `name` is human-friendly and must not duplicate a built-in name (Engineering call, Client discovery, Standup & planning, Hiring panel).

## Required fields

```json
{
  "format": "nodbeam-community-playbook",
  "version": 1,
  "playbook": { "id": "", "name": "", "prompt": "", "mode": "glance", "folders": [], "builtin": false },
  "suggestedGlossary": [],
  "suggestedMcpServers": [],
  "tips": []
}
```

- `mode` is `glance` (Brief), `deep` (Detail) or `code` (Snippet).
- `folders` stays `[]` and `builtin` stays `false`. Folder paths are personal.
- `suggestedGlossary`: 6 to 10 pairs of `heard` (max 80 characters) and `meant` (max 120). Use realistic mis-hearings of technical terms. Glossary is global in the app, not part of a playbook.
- `suggestedMcpServers`: `name`, `command`, `args`, `env`, `note`. Only real packages that you checked with `npm view <package> version deprecated` and that are current. Use `<PLACEHOLDER>` values for env and folders, never a real token. Prefer read-only options and say what needs the network.
- `tips`: short, practical, no promises.

## Prompt rules

- At most 900 characters.
- Ground it: use only the user's files, brief, screen text and tool results; cite the file; if nothing relevant turns up, say exactly `Nothing in your notes about this.`
- Never invent numbers, prices, dates or names; quote the source or leave them out.
- Keep it concise and say how short a reference should be.
- Hiring playbooks: fair, structured, job-related questions only. Nothing about protected characteristics.
- Wording: use "recall", "reference", "look up", "notes", "brief" and "workspace". Say "hiring panel" or "candidate conversation" for hiring. `validate.mjs` holds the list of words it rejects and checks every file.
- No personal data, employer data, customer names, real tokens or private paths. Use `<PLACEHOLDERS>`.
- No claims about results, no statistics, no testimonials.

## Test on your own files

Create the playbook in Nodbeam, add a folder of your own notes, and run a practice call. Check that references cite a file and that the fallback sentence appears when the notes have nothing relevant. Do not commit anything from that test.

## Pull request checklist

- [ ] `playbooks\<id>.json` added, with the file name equal to the id
- [ ] A matching section added to `playbooks.md` (the prompt must be identical) and a row added to `README.md`
- [ ] `node validate.mjs` passes
- [ ] Tried on my own files
- [ ] Every MCP package checked with `npm view`, current and not deprecated
- [ ] No personal or employer data, no real secrets
- [ ] I am happy for the contribution to be released under the MIT licence
