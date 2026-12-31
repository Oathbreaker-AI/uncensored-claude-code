# Everyday coding: GLM-5.3 for the main work, GLM-5.3 Flash for background jobs.
# Set $env:OATHBREAKER_API_KEY first, then: . configs/everyday.ps1
if (-not $env:OATHBREAKER_API_KEY) { throw "Set OATHBREAKER_API_KEY first: these lines copy it when they run." }
$env:ANTHROPIC_BASE_URL = "https://oathbreaker.ai"
$env:ANTHROPIC_AUTH_TOKEN = $env:OATHBREAKER_API_KEY
$env:ANTHROPIC_MODEL = "oathbreaker-glm-5.3"
$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "oathbreaker-glm-5.3"
$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "oathbreaker-glm-5.3"
$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = "oathbreaker-glm-5.3-flash"
$env:CLAUDE_CODE_AUTO_COMPACT_WINDOW = "200000"
