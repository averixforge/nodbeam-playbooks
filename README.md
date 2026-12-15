# Nodbeam community playbooks

Starter playbooks for [Nodbeam](https://nodbeam.com), the local-first call workspace by Averix Forge. A playbook is the extra instruction text Nodbeam uses on a call: who you are, how to present a reference from your own files, and what to cite. MIT licensed.

**Nothing here is audited by Averix Forge.** These are community-style starting points. Read each prompt, try it on your own files, and adjust it before you rely on it. The suggested MCP servers are third-party packages that run on your machine with your permissions.

## The playbooks

| Playbook | File | Default detail level |
| --- | --- | --- |
| Backend engineer | `playbooks\backend-engineer.json` | Snippet |
| DevOps / SRE incident call | `playbooks\devops-sre-incident-call.json` | Brief |
| Independent consultant | `playbooks\independent-consultant.json` | Detail |
| Fractional CTO | `playbooks\fractional-cto.json` | Detail |
| Agency account manager | `playbooks\agency-account-manager.json` | Brief |
| Sales discovery | `playbooks\sales-discovery.json` | Brief |
| Hiring panel, structured | `playbooks\hiring-panel.json` | Brief |

`playbooks.md` has the same content in a copy-and-paste form. They extend the built-in playbooks (Engineering call, Client discovery, Standup & planning, Hiring panel) and use different names so both can live side by side.

## How to use one

These community files bundle a playbook prompt together with suggested vocabulary and optional third-party MCP servers in a readable JSON + Markdown format (copy and paste the parts you want; Nodbeam Pro also has its own `.nodbeam-playbook.json` Export / Import for sharing personal playbooks between machines).

1. Open Nodbeam and go to the **Playbooks** page, then choose **New playbook** (Pro) — or edit one of the four built-in playbooks.
2. Type the name, paste the system prompt, and pick the **Default detail level** (Brief, Detail or Snippet).
3. Add your own **folders**. They are left empty in these files on purpose, because a folder path belongs to your machine.
4. Open the **Vocabulary** page and add the suggested pairs you want. Vocabulary is global, not per playbook, and each entry is a `heard` phrase (up to 80 characters) and a `meant` phrase (up to 120).
5. For the suggested MCP servers, open Settings and add the ones you want with the command and arguments shown. Servers are switched on one by one, and offline mode blocks them. Replace every `<PLACEHOLDER>` with your own value.

## What a file contains

```json
{
  "format": "nodbeam-community-playbook",
  "version": 1,
  "playbook": { "id": "...", "name": "...", "prompt": "...", "mode": "glance", "folders": [], "builtin": false },
  "suggestedGlossary": [{ "heard": "...", "meant": "..." }],
  "suggestedMcpServers": [{ "name": "...", "command": "npx", "args": ["..."], "env": {}, "note": "..." }],
  "tips": ["..."]
}
```

The `playbook` object has the same shape as a profile in Nodbeam's `settings.json` (`id`, `name`, `prompt`, `mode`, `folders`, `builtin`), where `mode` is `glance` (Brief), `deep` (Detail) or `code` (Snippet). Glossary entries and MCP servers are listed separately as suggestions so you can pick only what fits your setup.

## Checks

```
node validate.mjs
```

Plain Node, no packages. It checks the fields, the three detail levels, the 900-character prompt limit, the glossary length limits, kebab-case unique ids, placeholder-only secrets, wording rules, and that `playbooks.md` and this README match the JSON.

## MCP packages

The suggested servers were checked with `npm view` when these files were written: `@modelcontextprotocol/server-filesystem`, `@upstash/context7-mcp`, `mcp-server-kubernetes`, `@sentry/mcp-server` and `@notionhq/notion-mcp-server` exist and are not marked deprecated. Packages that are archived or deprecated on npm (for example the old GitHub, Postgres and Slack servers) are deliberately not listed. Package status changes, so check again before you install.

## Contributing and licence

See `CONTRIBUTING.md`. MIT, Copyright (c) 2026 Averix Forge. See `LICENSE`.
