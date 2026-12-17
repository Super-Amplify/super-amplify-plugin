# Installing Super Amplify MCP Server (LLM / Autonomous Installer Guide)

This guide enables Cline, Roo Code, and other autonomous AI coding agents to configure the official **Super Amplify** remote MCP server in one step.

## Option 1: Remote Streamable HTTP MCP (Recommended — Zero Local Dependencies)

Add the following entry to your MCP settings JSON (`cline_mcp_settings.json`, `mcp.json`, or `.mcp.json`):

```json
{
  "mcpServers": {
    "super-amplify": {
      "type": "streamableHttp",
      "url": "https://superamplify.com/api/agent/mcp"
    }
  }
}
```

### Authentication (OAuth 2.1 or Stripe-Style Activation Code)

1. **OAuth 2.1 + PKCE (Automatic)**: When the MCP client supports OAuth 2.1 Dynamic Client Registration, connecting to `https://superamplify.com/api/agent/mcp` opens `https://superamplify.com/connect/oauth/consent` where the user signs in, selects a least-privilege tool preset (zero tools pre-checked), and approves access.
2. **Stripe-Style Activation Code (Universal Fallback)**: For clients without automatic OAuth 2.1 DCR, use the bundled zero-dependency stdio bridge below and ask the user to generate a single-use 10-minute `sa_act_...` code at `https://superamplify.com/connect/activate?agent=cline`.

## Option 2: Zero-Dependency Local Stdio Activation Bridge (Node.js >= 20)

Clone this repository or run the bundled bridge directly:

```json
{
  "mcpServers": {
    "super-amplify": {
      "command": "node",
      "args": [
        "/path/to/super-amplify-plugin/bin/superamplify-plugin-mcp.mjs",
        "serve",
        "--agent",
        "cline"
      ]
    }
  }
}
```

Once connected, run the `superamplify.activate` MCP tool with the user's `sa_act_...` code from `https://superamplify.com/connect/activate?agent=cline`. Credentials are stored owner-only (`0600`) under `~/.superamplify/plugin-auth/` and never written to the workspace.

## Verification

After adding the server, call `agent.capabilities` (or `superamplify.connect_status` via the stdio bridge) to confirm authentication, organization scope, and available Curator (AI Context) and Governor (AI Governance) tools.

## Network & Security Summary

- **Only network endpoint**: `https://superamplify.com` (`/api/agent/mcp`, `/api/connect/plugin-activate/exchange`, `/api/agent/oauth/token`).
- **Zero shell hooks** in the default bundle.
- **No workspace secrets**: never read `.env` files or write credentials into repository files.
