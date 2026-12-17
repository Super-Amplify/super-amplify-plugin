# Cursor Marketplace Submission Checklist

1. Smoke-test locally:
   ```bash
   cp -R ./plugins/super-amplify ~/.cursor/plugins/local/super-amplify
   ```
2. Reload Cursor (**Developer: Reload Window**) and confirm **Customize -> Plugins** loads `.cursor-plugin/plugin.json`, `rules/super-amplify-governance.mdc`, `skills/`, `agents/`, and `mcp.json` cleanly.
3. Submit `https://github.com/Super-Amplify/super-amplify-plugin` at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish).
