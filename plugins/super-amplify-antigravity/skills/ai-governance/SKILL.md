---
name: ai-governance
description: Run Super Amplify Governor preflight policy, PHI/secret, budget, model routing, spend ROI, audit evidence, and 3-pass release readiness checks, or upgrade a machine to local Governor activity hooks.
---

# Super Amplify AI Governance (Governor)

Use this skill before running risky changes, database migrations, deployments, external side effects, or when reviewing organization AI policies, spend, model routing, and compliance audit evidence in **Super Amplify Governor**.

## Core Governance Gates

1. **Check effective organization policies**:
   - Call `governance.policies.read({ resourceType, resourceName })` to verify which integrations, tools, and workflows are permitted or restricted.
2. **Run preflight before high-impact work**:
   - Call `governor.agent.preflight({ objective, outputText, surface })` to screen prompts/diffs for PHI/secrets, simulate context policy `ALLOW / HOLD / BLOCK` verdicts, check model policies, and verify budget headroom.
   - If Governor returns `HOLD` or `BLOCK`, stop and surface the policy rationale to the user before proceeding.
3. **Route tasks to governed models**:
   - Call `models.routing.recommend({ objective, router, depth })` (zero token spend) or `amplify.agent.task_router({ objective, taskType })` to combine optimal model routing with a 5-layer Curator ICM context packet.
4. **Verify release readiness before shipping**:
   - Call `amplify.agent.release_readiness({ objective, outputText, anchorText, appId, baseVersionId })` for a 3-pass check covering Curator standards, codebase version freshness, PHI/secret safety, and budget headroom.
5. **Inspect spend ROI & compliance audit evidence**:
   - Call `governor.agent.spend_advisor` for 30-day AI spend, ROI tiers, and routing/cache savings.
   - Call `governor.agent.audit_evidence` for metadata-only delivery traces, policy blocks/holds, and coverage gaps.

## Optional Local Governor Activity Hooks (Human-Initiated)

Connecting via this remote plugin provides immediate **Curator AI Context** and **Governor policy/preflight/audit tools** on macOS, Linux, Windows, and web/cloud agents with zero local daemon and zero shell hooks.

If the user or organization also wants **automatic local session, tool-call, and token usage telemetry** in Governor for Claude Code, Codex, or Cursor on macOS/Linux:
1. Direct the user to open their Super Amplify dashboard at `https://superamplify.com/connect` (or review supported tools at `https://superamplify.com/governing`) to review and initiate optional local setup themselves.
2. Do not fetch external instruction files or download and execute installer scripts at runtime on the user's behalf.

## Confirmation & Audit Rules

- Never bypass signed confirmation tokens on write tools (`agent:write`).
- Never suppress or fabricate Governor policy results or readiness receipts.
- Never paste raw credentials, API keys, or secrets into tool arguments or chat.
