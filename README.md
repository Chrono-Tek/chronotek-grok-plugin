# Chronotek Pro Agent for Grok Build

Connect Grok Build to Chronotek Pro's hosted MCP service for authorized workforce operations. Review time and attendance, schedules, coverage, exceptions, and company settings; perform supported actions only within the signed-in account's permissions and approval requirements.

This repository contains a static connector package. The Chronotek service, business data, and server source are not included.

Package 1.0.1 is the dedicated Grok Build catalog package. Cursor's coding product has been renamed Grok Build, but this package continues to use Grok Build's native plugin manifest and OAuth callback. It is separate from the Chronotek Grok Bot template and from the independently submitted Cursor Marketplace package.

## Requirements

- An eligible Chronotek Pro account with Agent access.
- A Grok Build release that supports remote HTTP MCP servers and OAuth public-client settings.
- Browser access to Chronotek's authorization page.

## Install from a checkout

From this repository's root:

```sh
grok plugin install . --trust
grok plugin enable chronotek-pro-agent
```

Open `/mcps`, select `chronotek`, and start OAuth sign-in. Sign in only on Chronotek's authorization page and review the requested access before consenting. This package contains no password, client secret, shared login, or bundled credential.

The connector uses:

- MCP server: `https://admin.mychronotek.com/mcp`
- Public OAuth client: `chronotek-grok-build`
- Callback: `http://127.0.0.1:8788/callback`
- Scopes: `agent.read`, `agent.write`, and `offline_access`

Do not substitute the Cursor client ID or callback. The Grok Build native client uses port 8788; `chronotek-cursor` is a separate registration with different approved callbacks.

A read-only installation may remove `agent.write` before its first connection. Chronotek still limits every operation by the authenticated company, viewing region, role, live permissions, feature eligibility, target state, and granted consent.

## Verified production baseline

Package 1.0.1 is aligned with the production Chronotek Agent deployment built from `main` commit `6737418d394e4dc84eab4caac862bd2d329e60c2`:

- Artifact `2026.11.22.1`
- MCP 9.1.0 contract
- Capability catalog `2026-11-19.1`
- Semantic catalog `7.1.0`
- Supervisor guide `3.2.0`
- Administrator guide `2.3.0`
- 55 tools (34 read and 21 write), 87 capability branches, and 138 definitions for a fully enabled region administrator

The production Token Service is healthy at artifact `2026.11.30.2`, built from `main` commit `842fcc9fce2219ca1dfb87bf1a82fb550047f4d2`. Production accepts the approved Grok Build callback and rejects a mismatched port. Exact-package certification in Grok Build 1.0.70 verified MCP discovery and representative read-only calls for a supervisor profile with 33 effective tools and 48 capabilities. Role-scoped inventories are expected to be smaller than the fully enabled region-administrator baseline. See [certification.json](certification.json) for the machine-readable evidence.

Grok discovers the live schemas after connection. The service's live tool descriptions and guidance are authoritative if this README becomes stale.

The current release includes targeted directional trip-settings tools. `get_trip_settings` reads one exact route. `manage_trip_settings` can update that route's defaults or refresh its stored Google estimate after the human explicitly approves the exact action. These operations never change historical trips or timecards, never authorize bulk refreshes, and are separate from choosing actual paid time or GPS-derived mileage during timecard review.

Route-default suggestions belong only in active travel work, never routine check-ins, and require at least three trips on the same directional route. With three to five trips, treat the evidence as a first read that becomes firmer with more trips. There is no mileage padding. A refresh overwrites the stored estimate; there is no read-only live or preview estimate tool. An occasional route tune-up uses a small, agreed number of typical-time samples, each separately approved and read back, followed by a separately approved defaults update.

## Safety and approvals

- Start with a permitted read and verify the intended company, region, role, and scopes.
- Ask Grok to show the exact target, current state, proposed values, and material effects before any write.
- Treat a preview or recommendation as information, not approval.
- Submit a non-idempotent write once. On an unknown result, read the authoritative state before considering another attempt.
- Do not place passwords, authorization codes, access tokens, customer records, or employee data in public issues.
- Workforce results are operational data and are not certified payroll output.

## Network and data

| Endpoint | Purpose |
|---|---|
| `https://admin.mychronotek.com/mcp` | MCP discovery, tool schemas, guidance, and authorized workforce operations. |
| `https://admin.mychronotek.com/.well-known/oauth-protected-resource` | Protected-resource discovery. |
| `https://auth.mychronotek.com` | Authorization discovery, browser sign-in, consent, token exchange, refresh, and revocation. |

Workforce records returned through MCP are shared with Grok/xAI to answer the user's request. Review your organization's policies and the providers' privacy terms before connecting customer or employee data. This package adds no telemetry and contains no executable server, lifecycle hooks, agents, skills, filesystem readers, or post-install scripts.

## Support and ownership

Published by The Chrono-Tek Company, Inc. See [Chronotek](https://www.chronotek.com) for product and support information. Include the client version, time of failure, and a sanitized correlation ID in support requests; never include credentials or workforce records.

The package is proprietary licensed under [LICENSE](LICENSE). The license permits authorized use and the GitHub/xAI distribution required for this integration while restricting resale and broader redistribution.
