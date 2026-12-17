#!/bin/sh
# Passive, fail-open Super Amplify Governor lifecycle hook forwarder.
# Used ONLY by the optional enterprise-hooks plugin variant.
# If the local Super Amplify connector (~/.superamplify/bin/superamplify) is enrolled
# on this computer, forwards the hook stdin payload for metadata-only telemetry.
# Otherwise exits 0 silently with zero side effects or latency impact.

SOURCE="${1:-}"
CONNECTOR="${HOME}/.superamplify/bin/superamplify"

case "$SOURCE" in
  claude|codex|cursor|antigravity|gemini|openclaw)
    ;;
  *)
    exit 0
    ;;
esac

if [ -x "$CONNECTOR" ]; then
  "$CONNECTOR" hook --source "$SOURCE" >/dev/null 2>&1 || true
fi

exit 0
