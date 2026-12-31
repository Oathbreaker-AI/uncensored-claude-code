// Checks the Claude Code setup in this terminal: address, key, model names and compaction point.
// Node.js 18 or later, no dependencies. Free: it only reads Oathbreaker AI's model list.
//   node scripts/check.mjs
// Add --send to also send one short paid request (a fraction of a cent).
// Your key is never printed. It is sent only to https://oathbreaker.ai.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const HOST = "https://oathbreaker.ai";
let failed = 0;
const ok = text => console.log(`ok    ${text}`);
const note = text => console.log(`note  ${text}`);
const fix = text => { failed += 1; console.log(`FIX   ${text}`); };

// Claude Code reads an "env" block from these files. When a file and the shell set the same name, the file wins.
const env = { ...process.env };
for (const file of [join(homedir(), ".claude/settings.json"), ".claude/settings.json", ".claude/settings.local.json"]) {
  let settings;
  try { settings = JSON.parse(readFileSync(file, "utf8")); }
  catch (error) { if (error.code !== "ENOENT") fix(`${file} can't be read as JSON, so its settings may not apply`); continue; }
  const names = Object.keys(settings.env ?? {}).filter(name => /^(ANTHROPIC_|CLAUDE_CODE_AUTO_COMPACT)/.test(name));
  if (names.length) note(`${file} sets ${names.join(", ")}`);
  Object.assign(env, settings.env ?? {});
}

const base = (env.ANTHROPIC_BASE_URL ?? "").replace(/\/+$/, "");
const baseRight = base === HOST;
if (baseRight) ok(`ANTHROPIC_BASE_URL is ${HOST}`);
else if (base === `${HOST}/v1`) fix(`ANTHROPIC_BASE_URL ends in /v1. Claude Code adds /v1/messages itself, so use ${HOST}`);
else fix(`ANTHROPIC_BASE_URL is ${base ? "set to another address" : "not set"} in this terminal. Expected ${HOST}`);

const key = env.ANTHROPIC_AUTH_TOKEN ?? "";
const keyLooksRight = /^ob_sk_\S+$/.test(key);
if (!key) fix("ANTHROPIC_AUTH_TOKEN is not set in this terminal");
else if (!keyLooksRight) fix("ANTHROPIC_AUTH_TOKEN doesn't look like an Oathbreaker AI key, which starts with ob_sk_");
if (env.ANTHROPIC_API_KEY) note("ANTHROPIC_API_KEY is set as well. Unset it so only one key is in play");

// Reading the model list is free. With a key in the request, the server also checks the key.
const get = headers => fetch(`${HOST}/v1/models`, { headers, signal: AbortSignal.timeout(20_000) });
let live;
try {
  const list = await get({});
  if (!list.ok) throw new Error(`HTTP ${list.status}`);
  live = new Map((await list.json()).data.map(model => [model.id, model]));
  if (keyLooksRight) {
    const withKey = await get({ authorization: `Bearer ${key}` });
    if (withKey.ok) ok("the key is active");
    else if (withKey.status === 401) fix("the key was refused (HTTP 401). Create a new one in your console");
    else fix(`the key check answered HTTP ${withKey.status}. Try again in a minute`);
  }
} catch (error) {
  fix(`${HOST}/v1/models can't be reached: ${error.message}`);
}

const slots = ["ANTHROPIC_MODEL", "ANTHROPIC_DEFAULT_OPUS_MODEL", "ANTHROPIC_DEFAULT_SONNET_MODEL", "ANTHROPIC_DEFAULT_HAIKU_MODEL"];
const compactAt = Number(env.CLAUDE_CODE_AUTO_COMPACT_WINDOW);
if (live) {
  const windows = [];
  for (const slot of slots) {
    const model = live.get(env[slot]);
    if (!env[slot]) fix(`${slot} is not set, so Claude Code would ask for a model this API doesn't have`);
    else if (!model) fix(`${slot} is ${env[slot]}, which isn't in the live list`);
    else {
      ok(`${slot} is ${model.id}, ${model.context_length.toLocaleString("en-US")} tokens of context`);
      if (slot !== "ANTHROPIC_DEFAULT_HAIKU_MODEL") windows.push(model.context_length);
    }
  }
  const smallest = Math.min(...windows);
  if (!compactAt) fix("CLAUDE_CODE_AUTO_COMPACT_WINDOW is not set. Use 200000, or 100000 with oathbreaker-muse-glimmer-1.5");
  else if (compactAt > smallest) fix(`CLAUDE_CODE_AUTO_COMPACT_WINDOW is ${compactAt}, above the ${smallest.toLocaleString("en-US")} tokens your main model takes. Lower it to 100000`);
  else ok(`Claude Code compacts inside the model's window (${compactAt.toLocaleString("en-US")})`);
}

if (process.argv.includes("--send") && !failed) {
  const reply = await fetch(`${HOST}/v1/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: env.ANTHROPIC_MODEL, max_tokens: 2048, messages: [{ role: "user", content: "Reply with OK" }] }),
    signal: AbortSignal.timeout(120_000),
  });
  const body = await reply.json().catch(() => ({}));
  if (reply.ok) ok(`${env.ANTHROPIC_MODEL} answered`);
  else fix(`the request answered HTTP ${reply.status}: ${body.error?.message ?? "no message"}`);
}

console.log(failed ? `\n${failed} thing(s) to fix.` : "\nReady. Start Claude Code from this terminal with: claude");
process.exitCode = failed ? 1 : 0;
