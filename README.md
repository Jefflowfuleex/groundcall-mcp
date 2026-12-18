# GroundCall

Run a fictional commercial check through a local simulator. An order preview exists only in the current process. Nothing is sent to a worker, invoiced or charged.

[GroundCall simulator](https://agents.talentpool.com.sg/) · [China Access for Overseas AI Agents](docs/cn/index.html)

Singapore-based agency. We remain responsible for the sandbox. No real-world tasks are accepted.

## Try it

Use Node.js 18 or newer. No dependency installation is required.

- Run `npm test` to check the policy, simulator, MCP tools and discovery service.
- Run `npm start` for MCP over standard input and output. In a client, use `node` with the absolute path to `bin/groundcall-mcp.js` as its argument.
- Serve `docs/` with a local static server to use the [simulator](docs/index.html). The browser runs its own copy of the example session using the same screening module.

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
