# Microsoft Copilot (M365 Copilot & Copilot Studio) Submission Checklist

1. Use the bundled declarative agent + remote MCP plugin manifests in `microsoft-copilot/`:
   - `microsoft-copilot/declarativeAgent.json`
   - `microsoft-copilot/ai-plugin.json`
2. Sign in to **[Microsoft Partner Center](https://partner.microsoft.com/)** (enrolled in the **Microsoft 365 and Copilot Program**) with your Entra ID seller tenant.
3. Create a **Copilot Studio Connector / M365 Copilot Agent** offer pointing to `https://superamplify.com/api/agent/mcp` with OAuth 2.0 (PKCE) and tool annotations (`readOnlyHint`, `destructiveHint`).
4. Attach privacy (`https://superamplify.com/tpolicy#privacy-policy`), support (`https://superamplify.com/support`), icons, and reviewer sandbox instructions, then submit for certification.
5. For single-tenant enterprise rollouts before public Marketplace listing, deploy to the Microsoft 365 Admin Center Org Catalog via Agent 365 CLI.
