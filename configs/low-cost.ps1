# Long sessions on a small budget: DeepSeek V4.1 Flash 1214, with Qwen 4 for background jobs.
# Set $env:OATHBREAKER_API_KEY first, then: . configs/low-cost.ps1
if (-not $env:OATHBREAKER_API_KEY) { throw "Set OATHBREAKER_API_KEY first: these lines copy it when they run." }
$env:ANTHROPIC_BASE_URL = "https://oathbreaker.ai"
$env:ANTHROPIC_AUTH_TOKEN = $env:OATHBREAKER_API_KEY
$env:ANTHROPIC_MODEL = "oathbreaker-deepseek-v4.1-flash-1214"
$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "oathbreaker-deepseek-v4.1-flash-1214"
$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "oathbreaker-deepseek-v4.1-flash-1214"
$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = "oathbreaker-qwen4-35b-a3b"
$env:CLAUDE_CODE_AUTO_COMPACT_WINDOW = "200000"
