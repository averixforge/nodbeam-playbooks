#!/usr/bin/env node
// Validates every community playbook. Node built-ins only.
//   node validate.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(root, "playbooks");

const MODES = ["glance", "deep", "code"];
const MAX_PROMPT = 900;
const MAX_HEARD = 80;
const MAX_MEANT = 120;
const FALLBACK = "Nothing in your notes about this.";
const BANNED = ["hidden", "stealth", "invisible", "ghost", "copilot", "cheat", "interview"];
const BUILTIN_NAMES = ["engineering call", "client discovery", "standup & planning", "hiring panel"];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PLACEHOLDER = /^<[A-Z0-9_]+>$/;
const TOKEN_LIKE = /(ghp_|github_pat_|ntn_|secret_|sk-|xox[bpas]-|AKIA)[A-Za-z0-9_-]{6,}/;

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isStr = (v) => typeof v === "string" && v.trim().length > 0;

function checkBanned(where, text) {
  const lower = text.toLowerCase();
  for (const w of BANNED) if (lower.includes(w)) fail(where, `contains the word to avoid "${w}"`);
}

function checkServer(where, s) {
  if (!isObj(s)) return fail(where, "server must be an object");
  for (const k of ["name", "command", "note"]) if (!isStr(s[k])) fail(where, `"${k}" must be a non-empty string`);
  if (!Array.isArray(s.args) || !s.args.every((a) => typeof a === "string")) fail(where, '"args" must be an array of strings');
  if (!isObj(s.env)) fail(where, '"env" must be an object');
  else {
    for (const [k, v] of Object.entries(s.env)) {
      if (typeof v !== "string") fail(where, `env ${k} must be a string`);
      else if (TOKEN_LIKE.test(v)) fail(where, `env ${k} looks like a real secret`);
      else if (!PLACEHOLDER.test(v) && !["true", "false"].includes(v)) fail(where, `env ${k} must be a <PLACEHOLDER> or true/false`);
    }
  }
  for (const a of s.args ?? []) if (typeof a === "string" && TOKEN_LIKE.test(a)) fail(where, "an argument looks like a real secret");
}

function checkPlaybook(file, doc, ids) {
  const where = file;
  if (!isObj(doc)) return fail(where, "top level must be an object");
  if (doc.format !== "nodbeam-community-playbook") fail(where, 'format must be "nodbeam-community-playbook"');
  if (doc.version !== 1) fail(where, "version must be 1");

  const p = doc.playbook;
  if (!isObj(p)) return fail(where, '"playbook" must be an object');
  const keys = Object.keys(p).sort().join(",");
  if (keys !== "builtin,folders,id,mode,name,prompt") fail(where, `playbook keys must be exactly id, name, prompt, mode, folders, builtin (got ${keys})`);

  if (!isStr(p.id) || !KEBAB.test(p.id)) fail(where, "id must be kebab-case");
  else {
    if (ids.has(p.id)) fail(where, `duplicate id "${p.id}"`);
    ids.add(p.id);
    if (file !== `${p.id}.json`) fail(where, `file name must be ${p.id}.json`);
  }
  if (!isStr(p.name)) fail(where, "name is required");
  else if (BUILTIN_NAMES.includes(p.name.trim().toLowerCase())) fail(where, "name duplicates a built-in playbook");
  if (!MODES.includes(p.mode)) fail(where, `mode must be one of ${MODES.join(", ")}`);
  if (!Array.isArray(p.folders) || p.folders.length !== 0) fail(where, "folders must be an empty array (folders are personal)");
  if (p.builtin !== false) fail(where, "builtin must be false");
  if (!isStr(p.prompt)) fail(where, "prompt is required");
  else {
    if (p.prompt.length > MAX_PROMPT) fail(where, `prompt is ${p.prompt.length} characters (max ${MAX_PROMPT})`);
    if (!p.prompt.includes(FALLBACK)) fail(where, `prompt must contain the exact fallback sentence: ${FALLBACK}`);
  }

  const g = doc.suggestedGlossary;
  if (!Array.isArray(g) || g.length < 6 || g.length > 10) fail(where, "suggestedGlossary needs 6 to 10 entries");
  else {
    const seen = new Set();
    g.forEach((e, i) => {
      const at = `${where} glossary[${i}]`;
      if (!isObj(e) || !isStr(e.heard) || !isStr(e.meant)) return fail(at, "needs non-empty heard and meant");
      if (e.heard.length > MAX_HEARD) fail(at, `heard is ${e.heard.length} characters (max ${MAX_HEARD})`);
      if (e.meant.length > MAX_MEANT) fail(at, `meant is ${e.meant.length} characters (max ${MAX_MEANT})`);
      if (seen.has(e.heard.toLowerCase())) fail(at, `duplicate heard "${e.heard}"`);
      seen.add(e.heard.toLowerCase());
    });
  }

  if (!Array.isArray(doc.suggestedMcpServers)) fail(where, "suggestedMcpServers must be an array");
  else doc.suggestedMcpServers.forEach((s, i) => checkServer(`${where} suggestedMcpServers[${i}]`, s));

  if (!Array.isArray(doc.tips) || doc.tips.length === 0 || !doc.tips.every(isStr)) fail(where, "tips must be a non-empty array of strings");
  return p;
}

function main() {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  if (files.length === 0) fail("playbooks", "no playbook files found");
  const ids = new Set();
  const loaded = [];
  for (const f of files) {
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    checkBanned(f, raw);
    let doc;
    try {
      doc = JSON.parse(raw);
    } catch (e) {
      fail(f, `invalid JSON (${e.message})`);
      continue;
    }
    const p = checkPlaybook(f, doc, ids);
    if (p) loaded.push(p);
  }

  // The human-readable copies must stay in sync with the JSON.
  for (const f of ["README.md", "playbooks.md"]) {
    const file = path.join(root, f);
    if (!fs.existsSync(file)) {
      fail(f, "missing");
      continue;
    }
    checkBanned(f, fs.readFileSync(file, "utf8"));
  }
  const readme = fs.existsSync(path.join(root, "README.md")) ? fs.readFileSync(path.join(root, "README.md"), "utf8") : "";
  const doc = fs.existsSync(path.join(root, "playbooks.md")) ? fs.readFileSync(path.join(root, "playbooks.md"), "utf8") : "";
  for (const p of loaded) {
    if (!readme.includes(p.name)) fail("README.md", `playbook "${p.name}" is not listed`);
    if (!doc.includes(p.prompt)) fail("playbooks.md", `prompt of "${p.id}" does not match the JSON file`);
  }

  if (errors.length) {
    console.error(`FAILED (${errors.length} problem${errors.length === 1 ? "" : "s"})`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  for (const p of loaded) console.log(`ok  ${p.id.padEnd(26)} mode=${p.mode.padEnd(6)} prompt=${p.prompt.length}`);
  console.log(`\nAll ${loaded.length} playbooks passed.`);
}

main();
