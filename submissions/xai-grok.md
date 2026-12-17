# xAI (Grok, Grok Build & Grok Bot) Submission Checklist

1. Ensure `https://superamplify.com/api/agent/mcp` and OAuth discovery (`/.well-known/oauth-protected-resource/api/agent/mcp`) are live over HTTPS (`AGENT_EXTERNAL_MCP_ENABLED=true`).
2. Submit at **[x.ai/bot/marketplace/submit-a-plugin](https://x.ai/bot/marketplace/submit-a-plugin)** (also covers Grok Build & Grok Bot):
   - Organization: Super Amplify LLC (`https://superamplify.com`)
   - Logo: `assets/logo.png` (500x500 PNG) or `assets/logo.svg`
   - MCP URL: `https://superamplify.com/api/agent/mcp`
   - Public GitHub Repo: `https://github.com/Super-Amplify/super-amplify-plugin`
   - Reviewer instructions: Sign in via OAuth 2.1 or `https://superamplify.com/connect/activate?agent=grok`, pick **Curator + Governor (Recommended read-only)**, and test `context.assemble` + `governor.agent.preflight`.
3. For packaged Grok Build plugins, also open a PR to `xai-org/plugin-marketplace` referencing `https://github.com/Super-Amplify/super-amplify-plugin`.
