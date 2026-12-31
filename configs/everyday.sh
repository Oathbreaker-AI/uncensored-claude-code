# Everyday coding: GLM-5.3 for the main work, GLM-5.3 Flash for background jobs.
# Set OATHBREAKER_API_KEY first, then: source configs/everyday.sh
if [ -z "${OATHBREAKER_API_KEY:-}" ]; then
  echo "Set OATHBREAKER_API_KEY first: these lines copy it when they run." >&2
  return 1 2>/dev/null || exit 1
fi
export ANTHROPIC_BASE_URL=https://oathbreaker.ai
export ANTHROPIC_AUTH_TOKEN="$OATHBREAKER_API_KEY"
export ANTHROPIC_MODEL=oathbreaker-glm-5.3
export ANTHROPIC_DEFAULT_OPUS_MODEL=oathbreaker-glm-5.3
export ANTHROPIC_DEFAULT_SONNET_MODEL=oathbreaker-glm-5.3
export ANTHROPIC_DEFAULT_HAIKU_MODEL=oathbreaker-glm-5.3-flash
export CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000
