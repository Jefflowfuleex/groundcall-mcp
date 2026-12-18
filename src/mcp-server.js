import {
  REGION_CODES,
  EXECUTION_MODES,
  TASK_CATEGORY_IDS,
  REFERRAL_PROGRAM
} from "./catalog.js";
import { createInterface } from "node:readline";
import { GroundCallEngine, GroundCallError } from "./engine.js";

export const SERVER_INFO = Object.freeze({
  name: "groundcall-mcp",
  version: "0.3.0"
});

export const PROTOCOL_VERSION = "2024-11-05";

const textFields = {
  purpose: { type: "string", maxLength: 4096, description: "Additional commercial purpose." },
  address: { type: "string", maxLength: 4096, description: "Additional business address." },
  notes: { type: "string", maxLength: 4096, description: "Optional instructions, screened before processing." }
};

export const TOOLS = Object.freeze([
  {
    name: "list_regions",
    description: "List sandbox regions, four service categories, compatible aliases and screened examples.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        status: { type: "string", enum: ["active", "waitlist"] },
        region: {
          type: "string",
          enum: REGION_CODES,
          description: "Optional region filter. Active: SG, CN, MY, SEA, TH, VN, ID, PH, KH, LA, MM, TL, BN, IN, JP, KR. Waitlist: US, UK, EU."
        },
        mode: {
          type: "string",
          enum: EXECUTION_MODES,
          description: "Optional execution mode filter (on_site or remote)."
        }
      }
    }
  },
  {
    name: "quote_task",
    description: "Screen an example and return a local simulation with required evidence.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["region", "task_category", "task_description"],
      properties: {
        ...textFields,
        region: {
          type: "string",
          enum: REGION_CODES,
          description: "Target region code. Active: SG, CN, MY, SEA or a Southeast Asian country code (TH, VN, ID, PH, KH, LA, MM, TL, BN), IN, JP, KR. Waitlist: US, UK, EU."
        },
        city: {
          maxLength: 4096,
          type: "string",
          description: "Target city within the region (defaults to primary hub if omitted)."
        },
        mode: {
          type: "string",
          enum: EXECUTION_MODES,
          description: "Execution mode: on_site or remote."
        },
        task_category: {
          type: "string",
          enum: TASK_CATEGORY_IDS,
          description: "Service category or legacy alias."
        },
        task_description: {
          type: "string",
          maxLength: 4096,
          minLength: 10,
          description: "Use an exact example_descriptions value from list_regions. Custom instructions cannot generate orders."
        },
        estimated_hours: {
          type: "number",
          minimum: 0.5,
          maximum: 40,
          description: "Estimated task duration in hours (minimum region hours still apply)."
        },
        target_location: {
          maxLength: 4096,
          type: "string",
          description: "Omit this field for a standard example. Custom locations stop the preview. No review queue."
        }
      }
    }
  },
  {
    name: "create_order",
    description: "Create a local, in-memory simulation in sandbox preview mode (payment_status: awaiting_invoice_approval) with an GC-YYYYMMDD-XXXXXX preview ID. Records an optional referral_code (or GROUNDCALL_REFERRAL_CODE) for Agent/Skill attribution.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["region", "task_category", "task_description"],
      properties: {
        ...textFields,
        region: {
          type: "string",
          enum: REGION_CODES
        },
        city: {
          maxLength: 4096,
          type: "string"
        },
        mode: {
          type: "string",
          enum: EXECUTION_MODES
        },
        task_category: {
          type: "string",
          enum: TASK_CATEGORY_IDS
        },
        task_description: {
          type: "string",
          maxLength: 4096,
          minLength: 10
        },
        estimated_hours: {
          type: "number",
          minimum: 0.5,
          maximum: 40
        },
        target_location: {
          maxLength: 4096,
          type: "string"
        },
        requester_reference: {
          maxLength: 4096,
          type: "string",
          description: "Optional external agent/job reference ID."
        },
        idempotency_key: {
          maxLength: 4096,
          type: "string",
          description: "Reuse only with identical fields during the same process."
        },
        referral_code: {
          type: "string",
          minLength: 2,
          maxLength: 40,
          pattern: "^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$",
          description: "Optional Agent/Skill referral code for attribution (trimmed and lowercased). When omitted, GROUNDCALL_REFERRAL_CODE from the server environment is used. Invalid codes are rejected with INVALID_REFERRAL_CODE."
        }
      }
    }
  },
  {
    name: "get_order_status",
    description: "Retrieve current status, payment approval state, timeline, and structured evidence schema for an GroundCall order.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["order_id"],
      properties: {
        order_id: {
          type: "string",
          description: "GroundCall order ID (e.g., GC-20261218-A1B2C3)."
        }
      }
    }
  }
]);

function formatToolResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError
  };
}

export function createMcpHandler(engine = new GroundCallEngine()) {
  return async function handleMessage(message) {
    if (!message || typeof message !== "object" || message.jsonrpc !== "2.0" || typeof message.method !== "string") {
      return {
        jsonrpc: "2.0",
        id: message?.id ?? null,
        error: {
          code: -32600,
          message: "Invalid Request: expected JSON-RPC 2.0 object with method."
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
          serverInfo: SERVER_INFO,
          // Embedded Agent / Skill rev-share terms, discoverable at handshake.
          referral_program: { ...REFERRAL_PROGRAM }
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
      if (!params || typeof params !== "object" || typeof params.name !== "string") {
        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32602,
            message: "Invalid params: tools/call requires params.name."
          }
        };
      }

      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};

      try {
        let data;
        switch (params.name) {
          case "list_regions":
            data = engine.listRegions(args);
            break;
          case "quote_task":
            data = engine.quoteTask(args);
            break;
          case "create_order":
            data = engine.createOrder(args);
            break;
          case "get_order_status":
            data = engine.getOrderStatus(args);
            break;
          default:
            return {
              jsonrpc: "2.0",
              id,
              error: {
                code: -32602,
                message: `Unknown tool: ${params.name}`
              }
            };
        }

        return {
          jsonrpc: "2.0",
          id,
          result: formatToolResult(data)
        };
      } catch (err) {
        if (err instanceof GroundCallError) {
          const error = { code: err.code, message: err.message, details: err.details ?? null };
          return { jsonrpc: "2.0", id, result: formatToolResult({ error }, true) };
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

  const send = (payload) => {
    if (payload !== null && payload !== undefined) {
      output.write(`${JSON.stringify(payload)}\n`);
    }
  };

  // Consume complete lines in arrival order even when a request spans chunks.
  async function consume() {
    const lines = createInterface({ input, crlfDelay: Infinity });
    for await (const line of lines) {
      if (!line.trim()) continue;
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
  }

  return { handleMessage, done: consume() };
}
