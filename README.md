# Uncensored Claude Code: tested settings, guardrails and a setup check

Run Claude Code on an uncensored model, with the permission rules worth setting first and a script that tells you what's wrong when it doesn't connect.

Claude's own weights are closed, so "uncensored Claude Code" means keeping Claude Code as it is and changing the model behind it. These files point it at the abliterated open-weight models on [Oathbreaker AI](https://oathbreaker.ai/agents/claude-code?utm_source=github&utm_medium=readme&utm_campaign=uncensored-claude-code&utm_content=intro), which speaks Claude Code's own API format. There's no proxy to run and no jailbreak prompt to maintain.

| File | What it's for |
|---|---|
| [`configs/everyday.sh`](configs/everyday.sh) · [`.ps1`](configs/everyday.ps1) | Everyday coding on GLM-5.3 |
| [`configs/low-cost.sh`](configs/low-cost.sh) · [`.ps1`](configs/low-cost.ps1) | Long sessions on a small budget, on DeepSeek V4.1 Flash 1214 |
| [`configs/images.sh`](configs/images.sh) · [`.ps1`](configs/images.ps1) | Work with screenshots, on GLM-5.4 |
| [`configs/settings.json`](configs/settings.json) | Permission rules to set before the first long run |
| [`scripts/check.mjs`](scripts/check.mjs) | Checks your terminal's setup, free |

## Quick start

You need [Claude Code](https://code.claude.com/docs) and an Oathbreaker AI key from the [console](https://oathbreaker.ai/dashboard?utm_source=github&utm_medium=readme&utm_campaign=uncensored-claude-code&utm_content=key). A new account's first key comes with $0.10 of free credit, no card needed. You don't need an Anthropic account for these requests.

```sh
git clone https://github.com/Oathbreaker-AI/uncensored-claude-code
cd uncensored-claude-code

# Paste your key at the hidden prompt. It stays out of your shell history.
printf 'Oathbreaker API key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'

source configs/everyday.sh
node scripts/check.mjs
```

When the check says `Ready`, go to your project in the same terminal and run `claude`.

<details>
<summary>PowerShell 7.2 or later</summary>

```powershell
$env:OATHBREAKER_API_KEY = Read-Host -MaskInput "Oathbreaker API key"
. ./configs/everyday.ps1
node scripts/check.mjs
```

</details>

Prefer to let the agent do it? Paste this into any coding agent you already use:

```text
Read https://oathbreaker.ai/connect.md and set up Claude Code with Oathbreaker AI.
```

## Set the guardrails first

An abliterated model does what it's asked, so decide up front what it may do alone. Claude Code's permission rules run on your computer, not in the model, so they work the same with any model.

[`configs/settings.json`](configs/settings.json) is a starting point. Merge its `permissions` block into your project's `.claude/settings.json`:

| Rule | What it covers |
|---|---|
| Runs alone | `npm run`, `git status`, `git diff`, `git log` |
| Always asks | `git push`, `npm install` |
| Blocked | Reading `.env` files and `secrets/`, `rm -rf`, `git push --force` |

Type `/permissions` inside Claude Code to see every rule in force. Three habits go well with them:

- **Run unattended sessions in a container** with only the project folder mounted.
- **Commit before a long run,** so you can review it as one diff.
- **Give the agent its own key** with a spending limit, set in your console.

## Check your setup

```sh
node scripts/check.mjs
```

It reads the settings Claude Code would use, from your shell and from your `settings.json` files, and compares them with the live service. Run it from your project's folder to include that project's settings. It needs Node.js 18 or later, costs nothing and never prints your key. Here is what it says about a mistyped key:

```text
ok    ANTHROPIC_BASE_URL is https://oathbreaker.ai
FIX   the key was refused (HTTP 401). Create a new one in your console
ok    ANTHROPIC_MODEL is oathbreaker-glm-5.3, 1,048,576 tokens of context
...
1 thing(s) to fix.
```

What it catches:

- **`/v1` at the end of the address.** Claude Code adds `/v1/messages` itself.
- **A `settings.json` that overrides your terminal.** When both set the same variable, the file wins.
- **A model slot left empty.** Claude Code has four, and background jobs use the Haiku one.
- **A compaction point above the model's window,** which makes long sessions fail when they fill up.

Add `--send` to finish with one short paid request, a fraction of a cent.

## Pick a model

Change the main model with `ANTHROPIC_MODEL`, `ANTHROPIC_DEFAULT_OPUS_MODEL` and `ANTHROPIC_DEFAULT_SONNET_MODEL`. `ANTHROPIC_DEFAULT_HAIKU_MODEL` runs background jobs such as titles and summaries. For one session, use `claude --model oathbreaker-kimi-k3.1-pro`.

USD per million tokens. Members pay 25% less. A [weekly check](.github/workflows/verify.yml) compares this table with the live list.

<!-- models:start -->
| Model | Context to plan with | Images | Input | Cached input | Output |
|---|---|---|---|---|---|
| `oathbreaker-glm-5.4` | 1,048,576 | Yes | $3.00 | $0.30 | $4.00 |
| `oathbreaker-glm-5.3` | 1,048,576 | No | $3.00 | $0.30 | $4.00 |
| `oathbreaker-kimi-k3.1-pro` | 524,288 | Yes | $4.50 | $0.45 | $7.00 |
| `oathbreaker-deepseek-v4.1-flash-1214` | 1,048,576 | Yes | $0.40 | $0.05 | $1.20 |
| `oathbreaker-deepseek-v4.1-flash-fast` | 1,048,576 | Yes | $0.50 | $0.05 | $1.50 |
| `oathbreaker-glm-5.3-flash` | 1,048,576 | Yes | $0.40 | $0.05 | $1.20 |
| `oathbreaker-qwen4-35b-a3b` | 524,288 | Yes | $0.16 | $0.02 | $0.48 |
| `oathbreaker-hy4.1-flash` | 356,882 | No | $0.16 | $0.02 | $0.48 |
| `oathbreaker-muse-glimmer-1.5` | 131,072 | Yes | $0.16 | $0.02 | $0.48 |
<!-- models:end -->

With `oathbreaker-muse-glimmer-1.5` as the main model, set `CLAUDE_CODE_AUTO_COMPACT_WINDOW` to `100000`.

Claude Code sends the whole conversation again on every turn, so most of its input is cached. That makes the cached price the one to compare.

## When something goes wrong

| What you see | What to do |
|---|---|
| `401 This API key is invalid or revoked` | Run the check. The key is mistyped, revoked, or missing from this terminal |
| `402 Out of credit` | Add credit in the console. The refused request cost nothing |
| `429` | The account is at 15 requests at once or 60 a minute. Run fewer parallel agents |
| `prompt is too long` | Run `/compact`, or `/clear` to start fresh. Nothing was charged |
| `unrecognized_model` | A notice about a model name Claude Code doesn't know. The request is still sent |
| `/status` shows another address | Load the setup file again in the terminal you start `claude` from |

To go back to Claude, open a new terminal.

## Questions

### Is there an uncensored version of Claude Code?

Claude Code is the tool; the model behind it decides what gets refused. You get an uncensored Claude Code by running it on an abliterated model, which is what these files set up. Claude Code's agent loop, tools and file edits stay as they are.

### Can Claude itself be abliterated?

No. Abliteration edits a model's weights, and Claude's aren't public. Open-weight models such as GLM, DeepSeek, Kimi and Qwen can be.

### Is this a Claude Code jailbreak?

No. A jailbreak is a prompt that tries to talk a model out of refusing. Here the change is in the model's weights, so nothing is added to Claude Code's instructions.

### How do these models do on real agent work?

In our December 2026 test, the seven models we served then declined none of the OR-Bench-Hard prompts, passed 13 of 13 tool-call checks and finished 18 of 18 coding tasks. The originals declined 13% to 38% of the same prompts. Every answer is in the [quality report](https://oathbreaker.ai/benchmarks?utm_source=github&utm_medium=readme&utm_campaign=uncensored-claude-code&utm_content=benchmarks).

### Does web search work?

Claude Code's built-in search runs on Anthropic's servers, so add a search tool through MCP if your agent needs the web.

## How this repo is checked

`node scripts/verify.mjs` compares every setup file and the model table with the live service, on each push and every Monday. On December 30, 2026, Claude Code 2.1.358 loaded the everyday setup and the permission rules and reached the API.

Found something that doesn't work? Open an issue with your Claude Code version and the error message, without your key.

## More

- [Uncensored Claude Code, measured](https://huggingface.co/blog/Oathbreaker-AI/uncensored-claude-code): what a turn costs and how each model did
- [Full setup guide](https://oathbreaker.ai/agents/claude-code?utm_source=github&utm_medium=readme&utm_campaign=uncensored-claude-code&utm_content=guide), with every error message
- [Setups for Codex, OpenCode, Hermes and more](https://github.com/Oathbreaker-AI/api-examples)

Made by Oathbreaker AI (Formacha LLC), which sells this API. Not affiliated with Anthropic; Claude and Claude Code are Anthropic's products. Use the models for lawful work you're authorized to do; the [terms](https://oathbreaker.ai/terms?utm_source=github&utm_medium=readme&utm_campaign=uncensored-claude-code&utm_content=terms) apply. MIT license.
