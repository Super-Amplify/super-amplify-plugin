# Google Antigravity & Gemini CLI Submission Checklist

## Google Antigravity Agent Marketplace
1. Validate the strict Antigravity bundle:
   ```bash
   agy plugin validate --strict ./plugins/super-amplify-antigravity
   ```
2. Confirm `plugins/super-amplify-antigravity/plugin.json` contains ONLY allowlisted Antigravity keys, `logo` resolves to `assets/logo.svg`, and `suggestedPrompts` has 3 prompts.
3. Submit `https://github.com/Super-Amplify/super-amplify-plugin` (subpath `plugins/super-amplify-antigravity`) through the Antigravity Partner Portal.

## Google Gemini CLI Extensions Gallery
1. Ensure `gemini-extension.json` and `GEMINI.md` sit at the root of `https://github.com/Super-Amplify/super-amplify-plugin`.
2. Add the GitHub repository topic `gemini-cli-extension` under **About -> Topics**.
3. Test installation locally:
   ```bash
   gemini extensions install https://github.com/Super-Amplify/super-amplify-plugin
   ```
4. The Gemini CLI Extensions Gallery crawler indexes tagged public repos daily.
