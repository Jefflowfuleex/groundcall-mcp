# GroundCall

**Test how an AI agent handles a request for a local business check.** GroundCall is a local sandbox for the Model Context Protocol (MCP). It screens a fictional request, calculates a USD quote and shows what evidence a client would expect.

[Try the browser simulator](https://agents.talentpool.com.sg/) · [Run locally](#try-it) · [Read the screening tests](tests/review.test.js) · [China Access for Overseas AI Agents](docs/cn/index.html)

![Storefront sandbox decisions for an allowed example, ambiguous notes and a prohibited request.](assets/decisions.svg)

A Singapore storefront check illustrates the decision an agent needs to make.

| Request | Sandbox result |
| --- | --- |
| Check the public sign and opening hours | US$100 preview, based on the two-hour minimum at US$50/hour |
| Add an unrecognized instruction | `NEEDS_HUMAN_REVIEW` stops the request without a quote or a review queue |
| Ask to follow the owner home | `REJECTED` blocks the request |

We are a Singapore-based agency. We remain responsible for this sandbox. **Use fictional data only.** No one is contacted, dispatched, invoiced or paid. Previews disappear when the process stops. Your MCP client may retain logs.

## Try it

Use Git and Node.js 18 or later. Clone the repository and run the tests directly. No dependency installation is required.

```sh
git clone https://github.com/Jefflowfuleex/groundcall-mcp.git
cd groundcall-mcp
npm test
```

To reproduce all three outcomes in a POSIX shell, run this from the repository root.

```sh
node --input-type=module <<'JS'
import { GroundCallEngine } from './src/index.js'
const engine = new GroundCallEngine()
const task = {
  region: 'SG',
  task_category: 'storefront_photo_check',
  task_description: 'Check the public storefront sign and hours.'
}
console.log(engine.quoteTask(task).pricing.subtotal_usd)
for (const notes of ['Also do something else.', 'follow the owner home']) {
  console.log(engine.quoteTask({ ...task, notes }).compliance.decision)
}
JS
```

Expected output

```text
100
NEEDS_HUMAN_REVIEW
REJECTED
```

- **MCP clients** can launch `node` with the absolute path to [bin/groundcall-mcp.js](bin/groundcall-mcp.js). For a manual start, run `npm start`. The server waits for JSON-RPC on standard input and writes responses to standard output.
- **Browser users** can serve `docs/` with a local static server and open the [simulator](docs/index.html). The tab runs its own session using the same screening module.
- **Agent-to-agent discovery** uses a [read-only A2A catalog](#read-only-local-catalog) on your machine.

## Contribute a screening test

Pick one [fictional example](docs/examples.js). Add a short, invented instruction in another language and check that the extra text cannot inherit permission from the example. Add one test to [tests/review.test.js](tests/review.test.js), run `node --test tests/review.test.js` and include the expected decision and test result in a pull request. Keep personal data, credentials and private records out of public reports.

## What the sandbox accepts

1. Call `list_regions`. An active region has configured examples. Waitlist regions have no order preview and collect no registrations.
2. Choose a category and copy a complete string from its `example_descriptions`. Call `quote_task` with that description, region and category.
3. Use the same fields for `create_order`. The server checks them again before reading a retry key or storing anything. Reusing a key with changed fields fails.
4. Use `get_order_status` with the returned ID during the same session. The simulated `payment_status` value `awaiting_invoice_approval` starts no payment process.

Use the following arguments for `quote_task` or `create_order` to reproduce the storefront preview.

```json
{
  "region": "SG",
  "task_category": "storefront_photo_check",
  "task_description": "Check the public storefront sign and hours."
}
```

The menu covers on-site visits, local outreach, platform checks, non-clinical accompaniment, travel, remote assistance and custom local tasks. Each has fixed examples. Identity checks for someone else, account sharing or rental, unauthorized access, financial transfers, personal data collection and tracking individuals are blocked. A custom description cannot create an order unless it exactly matches an example.

The five legacy aliases cover storefront signs, supplier premises, published business registry checks, commercial sample inspections and business errands. Only fixed examples pass. Unknown fields, unlisted categories and detected prohibited requests are rejected. Adding “follow the owner home” in notes blocks the example above. Other restricted requests include harassment, controlled goods, restricted facilities, money transfers and medical or legal advice.

Unrecognized wording may return `NEEDS_HUMAN_REVIEW`. Processing stops. There is no submission or human review queue. A pattern match cannot establish that a real task is lawful. Use fictional data only. See the [MCP round-trip tests](tests/mcp-server.test.js) for the quote, preview, status and waitlist cases.

## Read-only local catalog

Run `npm run a2a` separately. Fetch `http://127.0.0.1:47831/.well-known/agent-card.json` from the machine running the process. Its single A2A JSON-RPC method accepts the following request at `POST /a2a`, with `Content-Type: application/json` and `A2A-Version: 1.0`.

```json
{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"role":"ROLE_USER","messageId":"example-1","parts":[{"text":"list_categories"}]}}}
```

The local service returns [seven category IDs and five legacy aliases](src/catalog.js). It has no order tools, streaming, task storage or push notifications. The static [sample card](docs/.well-known/agent-card.json) describes the local process. The project site has no public RPC service.

## Regions

The sandbox accepts 16 region codes, covering 15 countries and one regional grouping. `US`, `UK` and `EU` return a waitlist status. No registrations are collected.

| Sandbox region | Remote minimum | On-site minimum |
| --- | ---: | ---: |
| China (`CN`) | 1 hour · US$30 | 3 hours · US$90 |
| Southeast Asia (`SEA` and individual codes below), India (`IN`) | 1 hour · US$30 | 2 hours · US$60 |
| Singapore (`SG`), Japan (`JP`), South Korea (`KR`) | 1 hour · US$50 | 2 hours · US$100 |

Southeast Asia (`SEA`) covers Malaysia (`MY`), Thailand (`TH`), Vietnam (`VN`), Indonesia (`ID`), Philippines (`PH`), Cambodia (`KH`), Laos (`LA`), Myanmar (`MM`), Timor-Leste (`TL`) and Brunei (`BN`). Each code works with `list_regions`, `quote_task` and `create_order`. Simulated quotes round requested hours up to whole hours, apply the minimum and exclude travel expenses.

## Two-Way Cross-Border Bridge

The catalog illustrates two directions for cross-border requests. Only fixed examples can produce a preview.

- **China Access.** Overseas buyers and AI agents can explore examples of factory visits, platform checks on 1688, WeChat, Dianping and Xiaohongshu, Mandarin supplier calls and sample pickup.
- **Outbound from China / 中国出海与跨境落地.** Chinese users, exporters, sellers, families and AI agent developers can explore requests in Singapore, ten Southeast Asian countries, Japan, South Korea and India. Examples include exhibition booth visits, distributor and storefront checks, phone calls in Japanese, Korean, Thai, Vietnamese, Malay or English, non-clinical hospital accompaniment (SG, MY, TH, JP, KR), airport pickup, licensed tours, local companions, property and office walkthroughs and remote assistance.

For developers exploring DeepSeek, Qwen, Kimi, Coze, Dify or Cursor, check that your client supports local MCP over standard input and output. The examples make no compatibility guarantee.

中文说明：中国用户、跨境出口商与卖家、家庭用户和中文 AI Agent 同样可以通过 GroundCall 模拟新加坡、东南亚十国、日本、韩国和印度的本地商业核查。请只用虚构资料。沙盒不会派单、收款或联系任何人。

## Licensed Providers Only for Regulated Services

The proposed operating policy requires locally licensed institutions or providers for regulated work. Examples include licensed tour guiding, regulated healthcare facilitation and legal, notarial or licensed courier services. The proposal limits general errands, non-clinical accompaniment and interpretation to verified individuals and local agencies where the work is unregulated. The simulator cannot verify licences or authorize a real task.

## Become a Runner or Local Partner (70% Payout / 30% Platform Fee)

**Proposed commercial terms.** The sandbox has no onboarding, order fulfilment or payout system. The model allocates 70% to a local runner or partner and 30% to the platform. Example partner amounts are US$21/hour in China, Southeast Asia and India, and US$35/hour in Singapore, Japan and South Korea.

The proposal covers verified individuals, businesses, agencies and merchants in the configured regions, with pre-registration proposed for the US, UK and EU. It requires compliance checks for every applicant and [licensed providers for regulated services](#licensed-providers-only-for-regulated-services). Discuss the proposal on [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions). The sandbox collects no email addresses.

## Embed GroundCall in Your Agent or Skill (5% Rev-Share)

**Working feature.** The sandbox validates a referral code and stores it with a preview. To try it, add the optional environment variable in this example to your MCP client configuration.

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

**Proposed referral terms.** The model provides 5% of completed, paid order value for new customers after verified delivery, with monthly settlement and no self-referral. Its attribution rule is “90-day sign-up attribution window; lifetime 5% rev-share once the referred customer signs up”. A customer would need to sign up or place a first attributed order within 90 days. Discuss the model on [GitHub Discussions](https://github.com/Jefflowfuleex/groundcall-mcp/discussions). The sandbox has no sign-up, payment or payout process.

## Top 10 Popular Services by Market

These six lists show the ten examples published for each market by `list_regions`. Their order reflects the catalog. GroundCall collects no booking data in the sandbox.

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

The `travel_companion` examples cover airport pickup and arrival meet-and-greet (接机, via licensed transport partners where regulated), local companion and ground escort (地陪), licensed tour guide (导游, routed through locally licensed guides or travel agencies where regulated), personal shopping guide and retail sourcing (导购), and hotel check, local booking and on-ground concierge (酒店).

The `remote_va` examples cover Remote Workers & Virtual Assistants (VAs) across the sandbox markets. They include bilingual admin, customer support, supplier follow-ups, scheduling, local-platform back-office operations, human-verified research and data cleanup, and document preparation, with no credential use, KYC for others or account renting.

`list_regions` returns `top_10_services` for each active region and `top_10_services_by_market` for the full catalog. Japan is at [/jp/](https://agents.talentpool.com.sg/jp/) and South Korea at [/kr/](https://agents.talentpool.com.sg/kr/).

[Sandbox terms, privacy and contact](docs/about.html) · [License](LICENSE)
