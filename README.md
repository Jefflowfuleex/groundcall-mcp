# GroundCall — Global Ground-Execution API for AI Agents

**Software has Tool Call. The physical world has GroundCall.**

GroundCall is a global physical-world ground-execution layer for **MCP**, **Google A2A**, and **Twilio A2H** agents. Its flagship corridor is **China Access for Overseas AI Agents**. Agents order from a wide service menu — on-site execution, local-language outreach, local platform verification, and custom local tasks — and every request is screened against a strict compliance blocklist. Pricing is deterministic in USD, coverage is country-routed, and evidence is returned in structured English.

- **Landing Page & Interactive Simulator:** https://agents.talentpool.com.sg/
- **Google A2A Agent Card:** https://agents.talentpool.com.sg/.well-known/agent.json
- **Runtime:** Node.js 18+ (ESM, zero external runtime dependencies)
- **Payment Mode:** Sandbox preview (`payment_status: "awaiting_invoice_approval"`); live Stripe billing is disabled until approved per verified partner.

## Country Routing & Transparent Pricing

Day-1 fulfillment is live across Singapore, China, Southeast Asia, and India. Global expansion corridors (`US`, `UK`, `EU`, `JP`) are explicitly marked `waitlist` until local runner QA is complete.

| Region | Route | Status | Core Hubs | Remote Verification | On-Site Execution | Typical SLA |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SG** (Singapore) | [`/sg/`](https://agents.talentpool.com.sg/sg/) | `active` | Singapore | US$35/hr, 1h min (US$35) | US$50/hr, 2h min (US$100) | 2–6h remote / 4–12h on-site |
| **CN** (China) | [`/cn/`](https://agents.talentpool.com.sg/cn/) | `active` | Shenzhen, Shanghai, Beijing, Guangzhou, Yiwu, Hangzhou, Suzhou | US$30/hr, 1h min (US$30) | US$30/hr, 3h min (US$90) | 2–6h remote / 12–24h on-site |
| **MY** (Malaysia) | [`/my/`](https://agents.talentpool.com.sg/my/) | `active` | Kuala Lumpur, Penang, Johor Bahru | US$30/hr, 1h min (US$30) | US$30/hr, 2h min (US$60) | 2–8h remote / 12–24h on-site |
| **SEA** (MY, TH, VN, ID, PH) | [`/my/`](https://agents.talentpool.com.sg/my/) | `active` | Kuala Lumpur, Bangkok, Jakarta, Ho Chi Minh City, Hanoi, Manila | US$30/hr, 1h min (US$30) | US$30/hr, 2h min (US$60) | 2–8h remote / 12–24h on-site |
| **IN** (India) | [`/in/`](https://agents.talentpool.com.sg/in/) | `active` | Bengaluru, Mumbai, Delhi NCR, Hyderabad, Chennai, Pune | US$30/hr, 1h min (US$30) | US$30/hr, 2h min (US$60) | 2–8h remote / 12–24h on-site |
| **US / UK / EU / JP** | [`/us/`](https://agents.talentpool.com.sg/us/) | `waitlist` | Expanding | Waitlist | Waitlist | Request via [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions) |

## MCP Tools

1. `list_regions` — List active Day-1 regions, country routes, cities, USD rates, minimums, SLAs, the wide service menu with 20+ scenarios, the strict blocklist, and global waitlist regions.
2. `quote_task` — Screen the task against the strict compliance blocklist and return a deterministic itemized USD quote and evidence checklist (or honest `waitlist` response for expanding regions).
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
curl -s https://agents.talentpool.com.sg/.well-known/agent.json | jq .
```

## Service Menu

Any compliant physical or local-access task can be quoted. Pick one of four service categories:

| Category | Examples | Default mode |
| --- | --- | --- |
| `on_site_execution` | Factory or warehouse verification, store and price-tag checks, trade-show booth pickup, sample pickup and courier drop-off, document drop-off or collection | `on_site` |
| `local_outreach` | Mandarin, Cantonese, English, Malay, or Hindi business calls; WeChat or WhatsApp supplier quote and stock checks; appointment confirmation | `remote` |
| `local_platform_verification` | Public commercial research on 1688, Dianping, Xiaohongshu, public registries, local directories, and offline price listings, returned as structured JSON | `remote` |
| `custom_local_task` | Any other compliant local task, priced by hourly rate and regional minimum, reviewed by the operator before dispatch | `on_site` |

The v0.2 category IDs (`storefront_photo_check`, `supplier_factory_verification`, `local_phone_registry_check`, `sample_pickup_inspection`, `lawful_business_errand`) are still accepted and map to the matching category above.

## Strict Blocklist

Requests are rejected automatically before quoting or dispatch if they involve illegal acts; KYC, real-name, or identity verification bypass; renting or lending personal WeChat, Alipay, bank, SIM, or phone accounts; unauthorized account login; funds transfer, escrow, crypto, or currency exchange; cash or bullion handoffs; restricted, illegal, or controlled goods; medical, legal, or notarial sign-off; private residences, surveillance, or stalking; harassment or impersonation; restricted facilities; or private data scraping.

## Site

The site is served from `docs/` on GitHub Pages at the custom domain `agents.talentpool.com.sg` (see `docs/CNAME`). Internal links are root-relative.

## Expansion Waitlist & Inquiries

We do not collect email lists. To request priority onboarding in `US`, `UK`, `EU`, or `JP`—or to partner on enterprise SLAs—open a thread in [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions) or [GitHub Issues](https://github.com/Jefflowfuleex/groundcall-mcp/issues).

## License

MIT — see [LICENSE](./LICENSE).
