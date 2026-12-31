// Checks that the setup files and the README's table still match Oathbreaker AI's live model list.
// Node.js 22 or later, no dependencies, no key:  node scripts/verify.mjs
// Exits 1 and names each difference when something has drifted.
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const problems = [];
const fail = message => problems.push(message);
const get = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`GET ${url} answered HTTP ${response.status}`);
  return response;
};

const live = new Map((await (await get("https://oathbreaker.ai/v1/models")).json()).data.map(model => [model.id, model]));
const guide = await (await get("https://oathbreaker.ai/connect.md")).text();
const compact = /CLAUDE_CODE_AUTO_COMPACT_WINDOW=(\d+)/.exec(guide)?.[1];
if (!compact) fail("https://oathbreaker.ai/connect.md no longer gives CLAUDE_CODE_AUTO_COMPACT_WINDOW");

const NAMES = ["ANTHROPIC_BASE_URL", "ANTHROPIC_MODEL", "ANTHROPIC_DEFAULT_OPUS_MODEL", "ANTHROPIC_DEFAULT_SONNET_MODEL", "ANTHROPIC_DEFAULT_HAIKU_MODEL", "CLAUDE_CODE_AUTO_COMPACT_WINDOW"];
const values = path => {
  const text = read(path);
  return Object.fromEntries(NAMES.map(name => [name, new RegExp(`\\b${name}\\s*=\\s*"?([^"\\s]+)`).exec(text)?.[1]]));
};
const setups = readdirSync(new URL("configs/", root)).filter(file => file.endsWith(".sh")).map(file => file.slice(0, -3));
for (const setup of setups) {
  const shell = values(`configs/${setup}.sh`);
  const powershell = values(`configs/${setup}.ps1`);
  for (const name of NAMES) if (shell[name] !== powershell[name]) fail(`${setup}: ${name} differs between the .sh and the .ps1 file`);
  if (shell.ANTHROPIC_BASE_URL !== "https://oathbreaker.ai") fail(`${setup}: base URL is ${shell.ANTHROPIC_BASE_URL}`);
  if (shell.CLAUDE_CODE_AUTO_COMPACT_WINDOW !== compact) fail(`${setup}: compaction ${shell.CLAUDE_CODE_AUTO_COMPACT_WINDOW}, the guide says ${compact}`);
  for (const name of NAMES.slice(1, 5)) {
    const model = live.get(shell[name]);
    if (!model) fail(`${setup}: ${shell[name]} is not in the live model list`);
    else if (model.context_length < Number(compact)) fail(`${setup}: ${shell[name]} has less context than the compaction point`);
  }
  if (!read("README.md").includes(`configs/${setup}.sh`)) fail(`README doesn't mention configs/${setup}.sh`);
}
JSON.parse(read("configs/settings.json"));

const readme = read("README.md");
const block = readme.split("<!-- models:start -->")[1]?.split("<!-- models:end -->")[0] ?? "";
const perMillion = value => Math.round(Number(value) * 1e9) / 1000;
const rows = [...block.matchAll(/\|\s*`(oathbreaker-[^`]+)`\s*\|\s*([\d,]+)\s*\|\s*(Yes|No)\s*\|\s*\$([\d.]+)\s*\|\s*\$([\d.]+)\s*\|\s*\$([\d.]+)\s*\|/g)];
if (!rows.length) fail("README: the model table was not found");
for (const [, id, context, images, input, cached, output] of rows) {
  const model = live.get(id);
  if (!model) { fail(`README: ${id} is not in the live model list`); continue; }
  if (Number(context.replace(/,/g, "")) !== model.context_length) fail(`README: ${id} context ${context}, live ${model.context_length}`);
  if ((images === "Yes") !== (model.architecture?.input_modalities?.includes("image") ?? false)) fail(`README: ${id} image input differs from the live list`);
  const want = [model.pricing.prompt, model.pricing.input_cache_read, model.pricing.completion].map(perMillion);
  if ([input, cached, output].some((value, index) => Number(value) !== want[index])) fail(`README: ${id} shows $${input} / $${cached} / $${output}, live $${want.join(" / $")}`);
}
for (const id of live.keys()) {
  if (id !== "oathbreaker-deepseek-v4.1-flash" && !rows.some(row => row[1] === id)) fail(`README: ${id} is live but missing from the table`);
}

if (problems.length) {
  console.error(`${problems.length} difference(s) from the live service:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`OK: ${setups.length} setups and ${rows.length} models match the live list.`);
