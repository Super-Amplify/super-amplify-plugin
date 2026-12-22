# Super Amplify for Claude (v2.0.1)

Connect Claude Code and Claude Cowork to **Super Amplify Curator** (organization AI context, Company Brain, 5-layer ICM+ packets, standards, metrics, and codebases) and **Super Amplify Governor** (organization AI policies, preflight checks, model routing, spend ROI, audit evidence, and 3-pass release readiness).

- **Remote MCP (Streamable HTTP):** `https://superamplify.com/api/agent/mcp`
- **Authentication:** OAuth 2.1 + PKCE + Dynamic Client Registration (least-privilege consent with zero tools pre-selected)
- **Privacy Policy:** https://superamplify.com/tpolicy#privacy-policy
- **Support:** https://superamplify.com/support

## Bundled Components

- **Skills (`skills/`):** `setup`, `ai-context`, `ai-governance`, and `superpowers`
- **Read-Only Subagents (`agents/`):** `context-advisor` and `governance-reviewer`
- **Remote MCP (`.mcp.json`):** Scoped HTTPS connection to `https://superamplify.com/api/agent/mcp` with zero local executables and zero shell hooks.
