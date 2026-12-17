# OpenAI Codex & ChatGPT Submission Checklist

1. Upload `integrations/dist/super-amplify-agent.zip` or connect `https://github.com/Super-Amplify/super-amplify-plugin` via `.agents/plugins/marketplace.json`.
2. Confirm all 6 positive and 4 negative review scenarios in `plugin.json` (`extensions['com.openai'].review.test_cases`) pass against a clean reviewer account containing non-sensitive sample tenant data.
3. Record an accessible end-to-end walkthrough video demonstrating:
   - OAuth consent starting with zero tools selected,
   - Quick-select read-only preset,
   - `context.assemble` + `governance.policies.read` read calls,
   - Signed confirmation refusal on ungranted write attempts.
4. Enter reviewer credentials strictly in OpenAI's secure review portal (never in this repo).
