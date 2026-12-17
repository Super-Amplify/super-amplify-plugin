---
name: setup
description: Guide safe onboarding to Super Amplify Curator (AI Context) and Governor (AI Governance) in Claude using OAuth 2.1 least-privilege consent.
---

# Super Amplify Setup for Claude

## Connect via OAuth 2.1 + PKCE

1. Connect the **Super Amplify** remote MCP server (`https://superamplify.com/api/agent/mcp`).
2. Complete browser sign-in on `https://superamplify.com/connect/oauth/consent`.
3. Select a least-privilege read-only preset (nothing is pre-checked by default):
   - **Curator + Governor Recommended (Read-only)**: organization context, Company Brain, standards, metrics, policies, preflight, and routing.
   - **Curator Context (Read-only)**: Company Brain, ICM+, standards, metrics, and codebases.
   - **Governor Policy & Preflight (Read-only)**: policies, preflight, routing, spend ROI, and release readiness.
4. Approve consent and call `agent.capabilities` to confirm the active organization and available tools.

## Safety Discipline

- Read tools run without modifying organization state.
- Any write tool requires an explicit `agent:write` grant and returns a single-use, argument-bound signed confirmation token before executing. Show the proposed action to the user and repeat the exact arguments only after explicit approval.
- Never ask users to paste raw passwords or secret values into chat.
