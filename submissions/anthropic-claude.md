# Anthropic Claude Code & Cowork Submission Checklist

1. Validate locally:
   ```bash
   claude plugin validate .
   claude plugin validate ./plugins/super-amplify
   ```
2. Smoke-test plugin loading:
   ```bash
   claude --plugin-dir ./plugins/super-amplify
   # Run /mcp -> select super-amplify -> complete OAuth sign-in
   ```
3. Verify zero shell hooks ship in `plugins/super-amplify/` (marketplace-safe default).
4. Submit `https://github.com/Super-Amplify/super-amplify-plugin` via [claude.ai/directory/manage](https://claude.ai/directory/manage).
5. For Claude Cowork, verify custom connector setup at `https://superamplify.com/api/agent/mcp` with automatic DCR OAuth.
