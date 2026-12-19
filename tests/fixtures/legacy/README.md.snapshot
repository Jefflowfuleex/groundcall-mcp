# GroundCall

Run a fictional commercial check through a local simulator. An order preview exists only in the current process. Nothing is sent to a worker, invoiced or charged.

[GroundCall simulator](https://agents.talentpool.com.sg/) · [China Access for Overseas AI Agents](docs/cn/index.html)

Singapore-based agency. We remain responsible for the sandbox. No real-world tasks are accepted.

## Try it

Use Node.js 18 or newer. No dependency installation is required.

- Run `npm test` to check the policy, simulator, MCP tools and discovery service.
- Run `npm start` for MCP over standard input and output. In a client, use `node` with the absolute path to `bin/groundcall-mcp.js` as its argument.
- Serve `docs/` with a local static server to use the [simulator](docs/index.html). The browser runs its own copy of the example session using the same screening module.

## Regions

Active sandbox regions: `SG`, `CN`, `MY`, `SEA`, `TH`, `VN`, `ID`, `PH`, `KH`, `LA`, `MM`, `TL`, `BN`, `IN`, `JP`, `KR`. Waitlist: `US`, `UK`, `EU`.

Southeast Asia (`SEA`) covers 10 countries: Malaysia (MY), Thailand (TH), Vietnam (VN), Indonesia (ID), Philippines (PH), Cambodia (KH), Laos (LA), Myanmar (MM), Timor-Leste (TL) and Brunei (BN). Each country code is accepted by `list_regions`, `quote_task` and `create_order`. On-site examples are US$30/hr with a 2-hour minimum (US$60). Singapore, Japan and South Korea are US$50/hr on-site with a 2-hour minimum (US$100).

## Become a Runner or Local Partner (70% Payout / 30% Platform Fee)

GroundCall charges a 30% platform fee; the local runner or partner receives 70% (US$21/hr in China, Southeast Asia and India; US$35/hr in Singapore, Japan and South Korea). Verified individuals and local businesses, agencies or merchants can apply across all live regions; US, UK and EU can pre-register. Every applicant goes through compliance onboarding. Licensed Providers Only for Regulated Services: whenever a local task touches a regulated or license-required activity (for example licensed tour guiding, regulated healthcare facilitation, or legal, notarial or licensed courier services), GroundCall only onboards and routes through locally licensed institutions or providers, never unlicensed individuals. General non-regulated errands, escort and interpretation remain open to verified individuals and local agencies. Apply on [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions). No email address is collected.

## Two-Way Cross-Border Bridge

GroundCall works in both directions across the China corridor.

- **Direction 1 — Overseas Agents → China (China Access).** Overseas AI agents and buyers call GroundCall for China factory site audits, 1688 / WeChat / Dianping / Xiaohongshu platform checks, Mandarin supplier and factory phone calls, and sample pickup.
- **Direction 2 — China Users & China AI Agents → Overseas (Outbound from China / 中国出海与跨境落地).** Chinese users, cross-border exporters and sellers, families, and Chinese AI Agents (for example DeepSeek, Qwen, Kimi, Coze, Dify and Cursor MCP clients) can equally call GroundCall for on-the-ground tasks across Singapore, all 10 Southeast Asian countries, Japan, South Korea and India: overseas exhibition booth visits, local distributor and storefront checks, local-language phone calls (Japanese, Korean, Thai, Vietnamese, Malay, English), cross-border medical escort (non-clinical; SG, MY, TH, JP, KR), airport pickup, licensed tour guide and local companion, overseas property and office walkthroughs, and local remote VAs.

中文说明：中国用户、跨境出口商与卖家、家庭用户，以及中文 AI Agent（如 DeepSeek、Qwen、Kimi、Coze、Dify、Cursor 等 MCP 客户端），同样可以通过 GroundCall 调用新加坡、东南亚全部 10 国、日本、韩国和印度的落地任务。

## Embed GroundCall in Your Agent or Skill (5% Rev-Share)

Add one environment variable to your MCP client config:

~~~json
{
  "mcpServers": {
    "groundcall": {
      "command": "node",
      "args": ["/absolute/path/to/bin/groundcall-mcp.js"],
      "env": { "GROUNDCALL_REFERRAL_CODE": "your-github-handle" }
    }
  }
}
~~~

`create_order` also accepts an optional `referral_code`, which overrides `GROUNDCALL_REFERRAL_CODE`. Codes are trimmed, lowercased and must match `^[a-z0-9][a-z0-9_-]{1,39}$`; invalid codes return `INVALID_REFERRAL_CODE`. The stored `referral_code` (or `null`) is returned by `create_order` and `get_order_status`, and `list_regions` publishes the program terms under `referral_program`.

Rules: 5% of completed paid order GMV; new-customer orders only, and only once paid and delivered; no self-referral; 90-day sign-up attribution window; lifetime 5% rev-share once the referred customer signs up (the referred customer must sign up or place their first attributed order within 90 days of the referral); settled monthly after verified delivery. Register a code on [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions). No email address is collected. The sandbox records the code for attribution only; no payment or payout runs.

## Top 10 Popular Services by Market

Each live market has its own Top 10.

### China (CN)
1. 1688 / WeChat / Dianping / Xiaohongshu platform check
2. Mandarin supplier and factory phone calls
3. Shenzhen, Guangzhou and Yiwu factory site audit
4. Sample pickup and international forwarding
5. Canton Fair and trade show booth visit
6. Chinese business license and office verification
7. Cross-border hospital navigation and non-clinical escort (Beijing, Shanghai, Guangzhou)
8. Airport pickup and arrival meet-and-greet (接机), Mandarin business interpreter, local companion (地陪) and licensed tour guide (导游) where regulated
9. Personal shopping guide and retail sourcing (导购) in Guangzhou and Shenzhen markets, plus retail and warehouse photo/video verification; or hotel check, local booking and on-ground concierge (酒店), or custom China ground task
10. Remote workers and virtual assistants (VAs): bilingual admin, supplier follow-ups and back-office ops

### Singapore (SG)
1. Cross-border medical escort and hospital navigation (Mount Elizabeth, Gleneagles, SGH, NUH; non-clinical, licensed providers where regulated)
2. CBD and registered-office physical verification
3. Commercial and residential property viewing and video walkthrough
4. F&B and retail mystery check, venue scouting, and personal shopping guide (导购) on Orchard Road
5. Marina Bay Sands and Suntec conference and expo booth representative
6. Local document courier and drop-off
7. Airport pickup and VIP arrival meet-and-greet (接机, via licensed transport partners where regulated) and travel concierge
8. Hotel check, local booking and on-ground concierge (酒店), corporate admin accompaniment (non-signing logistics)
9. Local distributor and venue phone outreach, local companion (地陪) and licensed tour guide (导游) where regulated; or custom Singapore ground task
10. Remote workers and virtual assistants (VAs): bilingual admin, scheduling and document preparation

### Southeast Asia (SEA: MY, TH, VN, ID, PH, KH, LA, MM, TL, BN)
1. Vietnam, Malaysia and Thailand factory, textile and electronics supplier audit
2. Penang, Bangkok and Kuala Lumpur cross-border medical escort (non-clinical, licensed providers where regulated)
3. Local mall and retail shelf distribution check, personal shopping guide (导购) in Bangkok and Kuala Lumpur malls
4. Local-language phone outreach (Malay, Thai, Vietnamese, Indonesian, Tagalog, Khmer, Lao)
5. Sample consolidation and courier handoff
6. Commercial space and showroom inspection
7. Regional trade show ground representative
8. Airport pickup and welcome meet-and-greet (接机), local travel companion (地陪) and licensed tour guide (导游) where regulated
9. Local marketplace and platform check (Shopee, Lazada, Grab, local listings), hotel check and on-ground concierge (酒店); or custom Southeast Asia ground task
10. Remote workers and virtual assistants (VAs) in the Philippines and across Southeast Asia: customer support, admin and data cleanup

### India (IN)
1. Manufacturing, pharma, textile and IT supplier site audit (Mumbai, Bengaluru, Delhi NCR, Chennai, Hyderabad)
2. Medical tourism non-clinical hospital escort and navigation (licensed providers where regulated)
3. Hindi and regional-language vendor verification calls
4. Sample pickup and export-ready inspection
5. Distributor and retail shelf audit, personal shopping guide and retail sourcing (导购)
6. Office and property physical verification
7. Trade expo booth visit
8. Document handoff and local errands
9. Airport pickup and arrival meet-and-greet (接机), local business travel companion (地陪), licensed tour guide (导游) where regulated, hotel check and concierge (酒店); or custom India ground task
10. Remote workers and virtual assistants (VAs): back-office ops, human-verified research and data cleanup

### Japan (JP)
1. Japanese-language phone calls (restaurants, ryokan, clinics, suppliers where online booking fails)
2. Tokyo, Osaka and Kyoto restaurant and venue reservation and check
3. Health checkup and hospital non-clinical escort with Japanese interpretation (licensed providers where regulated)
4. Akihabara, Ginza and specialty retail sourcing, personal shopping guide (导购) and in-store stock check
5. Factory and craft supplier site visit
6. Tokyo Big Sight and Makuhari Messe trade show visit
7. Real estate, akiya and commercial space video walkthrough
8. Airport pickup and arrival meet-and-greet (接机), local travel companion (地陪) and cultural concierge with licensed tour guide (导游) where regulated
9. Hotel and ryokan check, local-language booking and on-ground concierge (酒店); sample and parcel pickup and international forwarding; or custom Japan ground task
10. Remote workers and virtual assistants (VAs): bilingual admin, booking follow-ups and document preparation

### South Korea (KR)
1. Seoul medical and aesthetics clinic non-clinical escort and Korean interpretation (Gangnam, Apgujeong; licensed facilitators where required)
2. Dongdaemun, Seongsu and K-beauty wholesale and supplier sourcing visit, personal shopping guide (导购)
3. Korean-language phone calls (clinics, venues, factories)
4. Naver Map, Coupang and Korean local platform verification
5. K-beauty and consumer goods sample pickup and inspection
6. Pop-up store and retail trend photo and video audit
7. COEX and KINTEX trade show booth visit
8. Airport pickup and arrival meet-and-greet (接机), Seoul and Busan local travel companion (地陪) and concierge with licensed tour guide (导游) where regulated
9. Hotel check, local-language booking and on-ground concierge (酒店); office and property walkthrough; or custom Korea ground task
10. Remote workers and virtual assistants (VAs): bilingual admin, supplier follow-ups and scheduling

## Hospitality, Travel and Remote Support

The travel_companion category covers airport pickup and arrival meet-and-greet (接机, via licensed transport partners where regulated), local companion and ground escort (地陪), licensed tour guide (导游, routed through locally licensed guides or travel agencies where regulated), personal shopping guide and retail sourcing (导购), and hotel check, local booking and on-ground concierge (酒店).

The remote_va category covers Remote Workers & Virtual Assistants (VAs) across all live markets: bilingual admin, customer support, supplier follow-ups, scheduling, local-platform back-office operations, human-verified research and data cleanup, and document preparation, with no credential use, KYC for others or account renting.

Remote mode has a 1-hour minimum in every live region: US$30/hr in China, Southeast Asia and India (US$30), and US$50/hr in Singapore, Japan and South Korea (US$50). On-site minimums are unchanged: China 3h (US$90), Southeast Asia and India 2h (US$60), Singapore, Japan and South Korea 2h (US$100).

list_regions returns top_10_services for each live region and top_10_services_by_market. Japan is at [/jp/](https://agents.talentpool.com.sg/jp/) and South Korea at [/kr/](https://agents.talentpool.com.sg/kr/).

## Licensed Providers Only for Regulated Services

Licensed Providers Only for Regulated Services: whenever a local task touches a regulated or license-required activity (for example licensed tour guiding, regulated healthcare facilitation, or legal, notarial or licensed courier services), GroundCall only onboards and routes through locally licensed institutions or providers, never unlicensed individuals. General non-regulated errands, escort and interpretation remain open to verified individuals and local agencies.

## What the sandbox accepts

1. Call `list_regions`. An active region has configured examples. Waitlist regions have no order preview and collect no registrations.
2. Choose a category and copy a complete string from its `example_descriptions`. Call `quote_task` with that description, region and category.
3. Use the same fields for `create_order`. The server checks them again before reading a retry key or storing anything. Reusing a key with changed fields fails.
4. Use `get_order_status` with the returned ID during the same session. The simulated status `awaiting_invoice_approval` starts no payment process.

Example arguments for a storefront preview

```json
{
  "region": "SG",
  "task_category": "storefront_photo_check",
  "task_description": "Check the public storefront sign and hours."
}
```

The menu covers on-site execution, local outreach, public listing checks and custom local tasks. Each has fixed examples. Identity checks for someone else, account sharing or rental, unauthorized access, financial transfers, personal data collection and tracking individuals are blocked. A custom description cannot create an order unless it exactly matches an example.

The five legacy aliases cover storefront signs, supplier premises, published business registry checks, commercial sample inspections and business errands. Only fixed examples pass. Unknown fields, unlisted categories and detected prohibited requests are rejected. Adding “follow the owner home” in notes blocks the example above. Other restricted requests include harassment, controlled goods, restricted facilities, money transfers and medical or legal advice.

Unrecognized wording may return `NEEDS_HUMAN_REVIEW`. Processing stops. There is no submission or human review queue. A pattern match cannot establish that a real task is lawful. Use fictional data only.

## Read-only local catalog

Run `npm run a2a` separately. Fetch `http://127.0.0.1:47831/.well-known/agent-card.json` from the machine running the process. Its single A2A JSON-RPC method accepts the following request at `POST /a2a`, with `Content-Type: application/json` and `A2A-Version: 1.0`.

```json
{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"role":"ROLE_USER","messageId":"example-1","parts":[{"text":"list_categories"}]}}}
```

This limited demo returns four category IDs and five legacy aliases. It has no order tools, streaming, task storage or push notifications. The static [sample card](docs/.well-known/agent-card.json) describes the local process. The project site has no public RPC service.

[Sandbox terms, privacy and contact](docs/about.html) · [License](LICENSE)
