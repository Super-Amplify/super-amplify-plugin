# Security Policy

## Reporting a Vulnerability
Report security issues privately to **security@superamplify.com**. Do not open public GitHub issues for suspected vulnerabilities.

## Plugin Security Architecture
- The default marketplace bundle contains **zero shell hooks** and connects exclusively over HTTPS to `https://superamplify.com/api/agent/mcp`.
- Authentication uses per-user OAuth 2.1 + PKCE (with rotating 30-day refresh tokens and replay-detection revocation) or single-use 10-minute `sa_act_...` activation codes exchanged into the same rotating OAuth token family.
- Every new connection starts with **zero permissions and zero tools selected** on the Super Amplify consent screen.
- All write tools require explicit `agent:write` scope grants and a single-use, argument-bound signed confirmation token.
- Locally cached refresh tokens created by `bin/superamplify-plugin-mcp.mjs` are written atomically with mode `0600` under `~/.superamplify/plugin-auth/` and refuse symlinks.
