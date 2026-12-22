# Super Amplify Multi-Lab Plugin Submission Tracker (v2.0.1)

Exported from canonical source for public repository `https://github.com/Super-Amplify/super-amplify-plugin`.

| Lab / Directory | Bundle Path | Submission Channel | Post-Approval Flip in Super Amplify App |
| --- | --- | --- | --- |
| **Anthropic Claude Code** | `plugins/super-amplify` + `.claude-plugin/marketplace.json` | [claude.ai/directory/manage](https://claude.ai/directory/manage) | `src/lib/connect/pluginCatalog.ts` -> `id: 'claude'` |
| **Anthropic Claude Cowork** | Remote OAuth MCP `https://superamplify.com/api/agent/mcp` | Anthropic Connectors Directory | `src/lib/connect/pluginCatalog.ts` -> `id: 'cowork'` |
| **OpenAI Codex & ChatGPT** | `super-amplify-agent.zip` + `.agents/plugins/marketplace.json` | OpenAI App / Plugin Submission Portal | `src/lib/connect/pluginCatalog.ts` -> `id: 'codex'`, `'chatgpt'` |
| **Cursor Marketplace** | Root `.cursor-plugin/plugin.json` | [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish) | `src/lib/connect/pluginCatalog.ts` -> `id: 'cursor'` |
| **Google Antigravity** | `plugins/super-amplify-antigravity` | Antigravity Partner Portal | `src/lib/connect/pluginCatalog.ts` -> `id: 'antigravity'` |
| **Google Gemini CLI** | Root `gemini-extension.json` + `GEMINI.md` | Add GitHub topic `gemini-cli-extension` (auto-crawled daily) | `src/lib/connect/pluginCatalog.ts` -> `id: 'gemini'` |
| **GitHub Copilot & VS Code** | Root `plugin.json` + `submissions/github-mcp-registry/seed.json` | GitHub MCP Registry PR + Official MCP Registry | `src/lib/connect/pluginCatalog.ts` -> `id: 'github-copilot'` |
| **Official MCP Registry** | Root `server.json` | `mcp-publisher login github && mcp-publisher publish` | `src/lib/connect/pluginCatalog.ts` -> `id: 'other'`, `'opencode'`, `'windsurf'` |
| **Agent Skills (skills.sh)** | Root `skills/*/SKILL.md` | `npx skills add Super-Amplify/super-amplify-plugin` (live immediately once public) | Covered automatically |
| **OpenClaw (ClawHub)** | Root `openclaw.plugin.json` | ClawHub Registry publish | `src/lib/connect/pluginCatalog.ts` -> `id: 'openclaw'` |
| **xAI (Grok / Grok Build / Grok Bot)** | `submissions/xai-grok.md` + `submissions/configs/xai-grok.mcp.json` | [x.ai/bot/marketplace/submit-a-plugin](https://x.ai/bot/marketplace/submit-a-plugin) + `xai-org/plugin-marketplace` PR | `src/lib/connect/pluginCatalog.ts` -> `id: 'grok'`, `'grok-bot'` |
| **Microsoft Copilot (M365 & Studio)** | `microsoft-copilot/declarativeAgent.json` + `ai-plugin.json` | [partner.microsoft.com](https://partner.microsoft.com/) (M365 & Copilot Program) | `src/lib/connect/pluginCatalog.ts` -> `id: 'microsoft-copilot'` |
| **Cognition Devin** | `submissions/cognition-devin.md` + `submissions/configs/devin.mcp.json` | Devin UI ("Suggest MCP Integration") + `CognitionAI/devin-marketplace` PR | `src/lib/connect/pluginCatalog.ts` -> `id: 'devin'` |
| **Amazon Kiro** | `kiro-power/POWER.md` + `kiro-power/mcp.json` | [kiro.dev/registry-submit](https://kiro.dev/registry-submit) | `src/lib/connect/pluginCatalog.ts` -> `id: 'kiro'` |
| **Cline & Roo Code** | `submissions/cline-marketplace/super-amplify.json` | `cline/mcp-marketplace` PR + Roo Code Marketplace | `src/lib/connect/pluginCatalog.ts` -> `id: 'cline'`, `'roo-code'` |
| **Zed** | `zed-extension/extension.toml` + `submissions/configs/zed.settings.json` | `zed-industries/extensions` PR | `src/lib/connect/pluginCatalog.ts` -> `id: 'zed'` |
| **JetBrains Junie** | `submissions/configs/junie.mcp.json` + `rules/AGENTS.md` | JetBrains Marketplace & Official MCP Registry | `src/lib/connect/pluginCatalog.ts` -> `id: 'jetbrains-junie'` |
| **Amp / Goose / Continue / Augment / Factory / Replit** | `submissions/configs/{amp,goose,continue,augment-factory-replit}.*` | Official MCP Registry + Continue Hub + Goose Directory + Replit | `src/lib/connect/pluginCatalog.ts` -> matching lab id |

## Before Submitting Anywhere
1. Verify `AGENT_EXTERNAL_MCP_ENABLED=true` is live in production on `https://superamplify.com`.
2. Verify `https://superamplify.com/.well-known/oauth-protected-resource/api/agent/mcp` and `https://superamplify.com/connect/activate` respond over HTTPS.
3. Prepare a dedicated non-sensitive reviewer account (with sample Curator Company Brain entries and Governor policies) — never embed credentials inside this repository.
4. Once each lab approves, flip its `approval.status` to `'approved'` with its official `marketplaceUrl` and `approvedOn` date in `src/lib/connect/pluginCatalog.ts`. That single edit automatically lights up the approved plugin across the Super Amplify public website (`/integrations`, `/discover`, `/governing/[tool]`) and the Connector section (`/connect`, Governance Connector, Curator setup).
