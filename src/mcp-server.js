import {
  REGION_CODES,
  EXECUTION_MODES,
  TASK_CATEGORY_IDS
} from "./catalog.js";
import { GroundCallEngine, GroundCallError } from "./engine.js";

export const PROTOCOL_VERSION = "2024-11-05";

export const SERVER_INFO = Object.freeze({
  name: "groundcall-mcp",
  version: "0.3.0"
});

export const TOOLS = Object.freeze([
  {
    name: "list_regions",
    description:
      "List GroundCall global physical-world ground execution coverage for MCP, Google A2A, and Twilio A2H agents. Returns active Day-1 regions (SG, CN, MY, SEA, IN; flagship: China Access for Overseas AI Agents) with country routes, cities, on-site and remote USD hourly rates, minimums and SLAs, the wide service menu (on_site_execution, local_outreach, local_platform_verification, custom_local_task) with 20+ scenarios, the strict compliance blocklist, and global expansion waitlist regions (US, UK, EU, JP).",
    inputSchema: {
      type: "object",
      properties: {
        region: {
          type: "string",
          enum: REGION_CODES,
          description: "Optional region or country code filter (active: SG, CN, MY, SEA, IN; waitlist: US, UK, EU, JP)."
        },
        mode: {
          type: "string",
          enum: EXECUTION_MODES,
          description: "Optional execution mode filter: on_site (physical presence) or remote (local phone/registry)."
        },
        status: {
          type: "string",
          enum: ["active", "waitlist"],
          description: "Optional coverage status filter: active (Day-1 fulfillment) or waitlist (expanding)."
        }
      },
      additionalProperties: false
    }
  },
  {
    name: "quote_task",
    description:
      "Compliance-screen and price a real-world physical-world or remote ground execution task for an AI agent (MCP / A2A / A2H). Screens the task against the strict compliance blocklist (any compliant physical or local-access task in the wide menu, including custom_local_task, is quotable), returns a deterministic itemized USD quote and evidence checklist for active regions, or honest waitlist status for expanding regions (US, UK, EU, JP).",
    inputSchema: {
      type: "object",
      required: ["region", "task_category", "task_description"],
      properties: {
        region: {
          type: "string",
          enum: REGION_CODES,
          description: "Target region code (active: SG, CN, MY, SEA, IN; waitlist: US, UK, EU, JP)."
        },
        city: {
          type: "string",
          description: "Target city name (e.g., Singapore, Shenzhen, Kuala Lumpur, Bengaluru)."
        },
        mode: {
          type: "string",
          enum: EXECUTION_MODES,
          description: "Execution mode: on_site for physical ground execution or remote for local phone/registry verification."
        },
        task_category: {
          type: "string",
          enum: TASK_CATEGORY_IDS,
          description: "Service category from the wide menu: on_site_execution, local_outreach, local_platform_verification, or custom_local_task (any other compliant local task). Legacy v0.2 IDs are accepted as aliases."
        },
        task_description: {
          type: "string",
          minLength: 10,
          description: "Clear description of the lawful commercial physical-world or remote task to perform."
        },
        estimated_hours: {
          type: "number",
          minimum: 0.5,
          maximum: 40,
          description: "Estimated runner hours required (rounded up and subject to regional minimum hours)."
        },
        target_location: {
          type: "string",
          description: "Commercial address, business park, industrial zone, or storefront name."
        }
      },
      additionalProperties: false
    }
  },
  {
    name: "create_order",
    description:
      "Dispatch a compliance-screened physical-world ground execution order in an active GroundCall region (SG, CN, MY, SEA, IN) via MCP, A2A, or A2H. Returns a deterministic GC-YYYYMMDD-XXXXXX order ID in sandbox invoice approval mode (awaiting_invoice_approval) with no live billing.",
    inputSchema: {
      type: "object",
      required: ["region", "task_category", "task_description"],
      properties: {
        region: {
          type: "string",
          enum: REGION_CODES,
          description: "Target active region code (SG, CN, MY, SEA, IN). Waitlist regions return REGION_WAITLIST."
        },
        city: {
          type: "string",
          description: "Target city for on-site or remote ground execution."
        },
        mode: {
          type: "string",
          enum: EXECUTION_MODES,
          description: "Execution mode: on_site or remote."
        },
        task_category: {
          type: "string",
          enum: TASK_CATEGORY_IDS,
          description: "Service category from the wide menu: on_site_execution, local_outreach, local_platform_verification, or custom_local_task (any other compliant local task). Legacy v0.2 IDs are accepted as aliases."
        },
        task_description: {
          type: "string",
          minLength: 10,
          description: "Specific commercial task instructions for the verified ground runner."
        },
        estimated_hours: {
          type: "number",
          minimum: 0.5,
          maximum: 40,
          description: "Estimated hours required."
        },
        target_location: {
          type: "string",
          description: "Commercial storefront, warehouse, factory, or business address."
        },
        requester_reference: {
          type: "string",
          description: "Optional caller agent ID or correlation reference."
        },
        idempotency_key: {
          type: "string",
          description: "Optional idempotency key to avoid duplicate orders on agent retries."
        }
      },
      additionalProperties: false
    }
  },
  {
    name: "get_order_status",
    description:
      "Check real-world execution status, sandbox payment approval state, timeline, and structured evidence deliverables (geotagged_photos, verification_checklist, english_summary, completed_at) for a GroundCall order ID.",
    inputSchema: {
      type: "object",
      required: ["order_id"],
      properties: {
        order_id: {
          type: "string",
          description: "GroundCall order ID (e.g., GC-20261218-A1B2C3)."
        }
      },
      additionalProperties: false
    }
  }
]);

function formatToolResult(data, isError = false) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2)
      }
    ],
    structuredContent: data,
    isError
  };
}

export function createMcpHandler(engine = new GroundCallEngine()) {
  return async function handleMessage(message) {
    if (!message || typeof message !== "object" || message.jsonrpc !== "2.0") {
      return {
        jsonrpc: "2.0",
        id: message?.id ?? null,
        error: {
          code: -32600,
          message: "Invalid Request: expected JSON-RPC 2.0 object."
        }
      };
    }

    const { id, method, params } = message;
    const isNotification = id === undefined;

    if (method === "notifications/initialized") {
      return null;
    }

    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: {}
          },
          serverInfo: SERVER_INFO
        }
      };
    }

    if (method === "ping") {
      return {
        jsonrpc: "2.0",
        id,
        result: {}
      };
    }

    if (method === "tools/list") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: TOOLS
        }
      };
    }

    if (method === "tools/call") {
      const toolName = params?.name;
      const args = params?.arguments ?? {};

      try {
        let output;
        switch (toolName) {
          case "list_regions":
            output = engine.listRegions(args);
            break;
          case "quote_task":
            output = engine.quoteTask(args);
            break;
          case "create_order":
            output = engine.createOrder(args);
            break;
          case "get_order_status":
            output = engine.getOrderStatus(args);
            break;
          default:
            return {
              jsonrpc: "2.0",
              id,
              error: {
                code: -32601,
                message: `Unknown tool "${String(toolName ?? "")}".`
              }
            };
        }

        return {
          jsonrpc: "2.0",
          id,
          result: formatToolResult(output, false)
        };
      } catch (err) {
        if (err instanceof GroundCallError) {
          return {
            jsonrpc: "2.0",
            id,
            result: formatToolResult(
              {
                error: {
                  code: err.code,
                  message: err.message,
                  details: err.details ?? null
                }
              },
              true
            )
          };
        }

        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32603,
            message: err instanceof Error ? err.message : "Internal server error"
          }
        };
      }
    }

    if (isNotification) {
      return null;
    }

    return {
      jsonrpc: "2.0",
      id,
      error: {
        code: -32601,
        message: `Method not found: ${method}`
      }
    };
  };
}

export function startStdioServer({ input = process.stdin, output = process.stdout, engine = new GroundCallEngine() } = {}) {
  const handleMessage = createMcpHandler(engine);
  let buffer = "";

  const send = (payload) => {
    if (payload !== null && payload !== undefined) {
      output.write(`${JSON.stringify(payload)}\n`);
    }
  };

  input.setEncoding("utf8");
  input.on("data", async (chunk) => {
    buffer += chunk;
    let newlineIdx;
    while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newlineIdx).trim();
      buffer = buffer.slice(newlineIdx + 1);
      if (!line) continue;

      let parsed;
      try {
        parsed = JSON.parse(line);
      } catch {
        send({
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32700,
            message: "Parse error: invalid JSON payload."
          }
        });
        continue;
      }

      const response = await handleMessage(parsed);
      send(response);
    }
  });

  return { handleMessage };
}
