# Cognition Devin MCP Marketplace Submission Checklist

1. Verify `https://superamplify.com/api/agent/mcp` works in Devin under **Customize -> MCPs -> Add HTTP MCP** using `submissions/configs/devin.mcp.json`.
2. In Devin, click **Suggest MCP Integration** and submit:
   - Name: **Super Amplify AI Context & Governance**
   - Transport: HTTP (Streamable HTTP) — `https://superamplify.com/api/agent/mcp`
   - Auth: OAuth 2.1 DCR (or Stripe-style activation code via `https://superamplify.com/connect/activate?agent=devin`)
   - Repo: `https://github.com/Super-Amplify/super-amplify-plugin`
3. Also open a PR against `CognitionAI/devin-marketplace` referencing `https://github.com/Super-Amplify/super-amplify-plugin` and `skills/`.
