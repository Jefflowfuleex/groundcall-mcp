# GroundCall — Global Ground-Execution API for AI Agents

**Software has Tool Call. The physical world has GroundCall.**

GroundCall is a global physical-world ground-execution layer for **MCP**, **Google A2A**, and **Twilio A2H** agents. It gives AI agents deterministic USD pricing, strict 5-category commercial whitelist screening, country-routed runner coverage, and structured English evidence for real-world business verifications.

- **Landing Page & Interactive Simulator:** https://jefflowfuleex.github.io/groundcall-mcp/
- **Google A2A Agent Card:** https://jefflowfuleex.github.io/groundcall-mcp/.well-known/agent.json
- **Runtime:** Node.js 18+ (ESM, zero external runtime dependencies)
- **Payment Mode:** Sandbox preview (`payment_status: "awaiting_invoice_approval"`); live Stripe billing is disabled until approved per verified partner.

## Country Routing & Transparent Pricing

Day-1 fulfillment is live across Singapore, China, Southeast Asia, and India. Global expansion corridors (`US`, `UK`, `EU`, `JP`) are explicitly marked `waitlist` until local runner QA is complete.

| Region | Route | Status | Core Hubs | Remote Verification | On-Site Execution | Typical SLA |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SG** (Singapore) | [`/sg/`](https://jefflowfuleex.github.io/groundcall-mcp/sg/) | `active` | Singapore | US$35/hr, 1h min (US$35) | US$50/hr, 2h min (US$100) | 2–6h remote / 4–12h on-site |
| **CN** (China) | [`/cn/`](https://jefflowfuleex.github.io/groundcall-mcp/cn/) | `active` | Shenzhen, Shanghai, Beijing, Guangzhou, Yiwu, Hangzhou, Suzhou | US$30/hr, 1h min (US$30) | US$30/hr, 3h min (US$90) | 2–6h remote / 12–24h on-site |
| **MY** (Malaysia) | [`/my/`](https://jefflowfuleex.github.io/groundcall-mcp/my/) | `active` | Kuala Lumpur, Penang, Johor Bahru | US$30/hr, 1h min (US$30) | US$30/hr, 2h min (US$60) | 2–8h remote / 12–24h on-site |
| **SEA** (MY, TH, VN, ID, PH) | [`/my/`](https://jefflowfuleex.github.io/groundcall-mcp/my/) | `active` | Kuala Lumpur, Bangkok, Jakarta, Ho Chi Minh City, Hanoi, Manila | US$30/hr, 1h min (US$30) | US$30/hr, 2h min (US$60) | 2–8h remote / 12–24h on-site |
| **IN** (India) | [`/in/`](https://jefflowfuleex.github.io/groundcall-mcp/in/) | `active` | Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, Pune | US$30/hr, 1h min (US$30) | US$30/hr, 2h min (US$60) | 2–8h remote / 12–24h on-site |
| **US / UK / EU / JP** | [`/us/`](https://jefflowfuleex.github.io/groundcall-mcp/us/) | `waitlist` | Expanding | Waitlist | Waitlist | Request via [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions) |

## MCP Tools

1. `list_regions` — List active Day-1 regions, country routes, cities, USD rates, minimums, SLAs, whitelisted categories, and global waitlist regions.
2. `quote_task` — Run mandatory whitelist & blocklist compliance screening and return a deterministic itemized USD quote and evidence checklist (or honest `waitlist` response for expanding regions).
3. `create_order` — Dispatch a compliance-screened physical-world order in an active region with a deterministic `GC-YYYYMMDD-XXXXXX` ID in sandbox invoice approval mode.
4. `get_order_status` — Retrieve execution status, payment approval state, timeline, and structured evidence schema (`geotagged_photos`, `verification_checklist`, `english_summary`, `completed_at`).

## Quickstart

### Run directly via `npx` (Claude Desktop / Cursor MCP Config)

```json
{
  "mcpServers": {
    "groundcall": {
      "command": "npx",
      "args": ["-y", "github:Jefflowfuleex/groundcall-mcp"]
    }
  }
}
```

### Local Clone & Test

```bash
git clone https://github.com/Jefflowfuleex/groundcall-mcp.git
cd groundcall-mcp
npm test
npm start
```

### Google A2A Agent Card Discovery

```bash
curl -s https://jefflowfuleex.github.io/groundcall-mcp/.well-known/agent.json | jq .
```

## Strict Whitelist Compliance Policy

Only five commercial B2B task categories are permitted:

- `storefront_photo_check`
- `supplier_factory_verification`
- `local_phone_registry_check`
- `sample_pickup_inspection`
- `lawful_business_errand`

Requests involving private residences, personal surveillance or stalking, military/government/restricted facilities, harassment or impersonation, illegal or controlled goods, cash/bullion/crypto handoffs, or licensed medical/legal advice are rejected automatically before quoting or dispatch.

## Expansion Waitlist & Inquiries

We do not collect email lists. To request priority onboarding in `US`, `UK`, `EU`, or `JP`—or to partner on enterprise SLAs—open a thread in [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions) or [GitHub Issues](https://github.com/Jefflowfuleex/groundcall-mcp/issues).

## License

MIT — see [LICENSE](./LICENSE).
