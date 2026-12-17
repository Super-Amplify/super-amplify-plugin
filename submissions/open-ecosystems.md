# Open Ecosystems (Windsurf, OpenCode, OpenClaw, Amp, Goose, Continue, Augment, Factory, Replit, Agent Skills)

- **Agent Skills (`agentskills.io` / `skills.sh`)**:
  ```bash
  npx skills add Super-Amplify/super-amplify-plugin
  ```
- **Windsurf**: Copy `submissions/configs/windsurf.mcp_config.json` into `~/.codeium/windsurf/mcp_config.json` (note Windsurf's `serverUrl` key) or run `bin/superamplify-plugin-mcp.mjs` with an activation code from `https://superamplify.com/connect/activate?agent=windsurf`.
- **OpenCode**: Merge `submissions/configs/opencode.json` into `~/.config/opencode/opencode.json`.
- **OpenClaw (ClawHub)**: Publish root `openclaw.plugin.json` to ClawHub (`openclaw plugins install clawhub:super-amplify`).
- **Sourcegraph Amp**: Merge `submissions/configs/amp.json` and run `npx skills add Super-Amplify/super-amplify-plugin --agent amp`.
- **Block Goose**: Add `submissions/configs/goose.yaml` under Goose Extensions.
- **Continue (Continue Hub)**: Publish `submissions/configs/continue.yaml` to Continue Hub.
- **Augment Code / Factory Droid / Replit Agent**: Use `submissions/configs/augment-factory-replit.mcp.json` (Streamable HTTP `https://superamplify.com/api/agent/mcp`) or `submissions/configs/stdio-activation-bridge.mcp.json` with a Stripe-style `sa_act_...` code from `https://superamplify.com/connect/activate`.
