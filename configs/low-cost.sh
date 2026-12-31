# Long sessions on a small budget: DeepSeek V4.1 Flash 1214, with Qwen 4 for background jobs.
# Set OATHBREAKER_API_KEY first, then: source configs/low-cost.sh
if [ -z "${OATHBREAKER_API_KEY:-}" ]; then
  echo "Set OATHBREAKER_API_KEY first: these lines copy it when they run." >&2
  return 1 2>/dev/null || exit 1
fi
export ANTHROPIC_BASE_URL=https://oathbreaker.ai
export ANTHROPIC_AUTH_TOKEN="$OATHBREAKER_API_KEY"
export ANTHROPIC_MODEL=oathbreaker-deepseek-v4.1-flash-1214
export ANTHROPIC_DEFAULT_OPUS_MODEL=oathbreaker-deepseek-v4.1-flash-1214
export ANTHROPIC_DEFAULT_SONNET_MODEL=oathbreaker-deepseek-v4.1-flash-1214
export ANTHROPIC_DEFAULT_HAIKU_MODEL=oathbreaker-qwen4-35b-a3b
export CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000
