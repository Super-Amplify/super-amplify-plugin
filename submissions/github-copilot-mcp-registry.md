# GitHub Copilot CLI, VS Code & Official MCP Registry Checklist

## Official MCP Registry (feeds VS Code, Copilot, Windsurf, Cline, Zed & directories)
1. Install publisher CLI: `npm install -g mcp-publisher`
2. Authenticate namespace ownership: `mcp-publisher login github` (or DNS proof for `com.superamplify`).
3. Publish root `server.json`:
   ```bash
   mcp-publisher publish
   ```

## GitHub MCP Registry (VS Code @type:mcp Marketplace)
1. Open a Pull Request to the GitHub MCP Registry adding `submissions/github-mcp-registry/seed.json`.
2. Verify Copilot CLI plugin install:
   ```bash
   copilot plugin install Super-Amplify/super-amplify-plugin
   ```
