import { descriptionExamples } from "../docs/examples.js";
import crypto from "node:crypto";
import {
  BASE_URL,
  WAITLIST_URL,
  REGIONS,
  ALLOWED_TASK_CATEGORIES, SERVICE_CATEGORY_IDS, SERVICE_CATEGORIES,
  LEGACY_CATEGORY_ALIASES, resolveServiceCategory,
  REGION_CODES,
  ACTIVE_REGION_CODES,
  WAITLIST_REGION_CODES,
  EXECUTION_MODES,
  TOP_SERVICES,
  TOP_SERVICES_BY_MARKET,
  LICENSED_PROVIDERS_RULE
} from "./catalog.js";
import { screenTaskCompliance, BLOCKLIST_RULES } from "./compliance.js";

export class GroundCallError extends Error {
  constructor(code, message, details = undefined) {
    super(message);
    this.name = "GroundCallError";
    this.code = code;
    this.details = details;
  }
}

function normalizeRegionCode(region) {
  if (typeof region !== "string") return "";
  return region.toUpperCase();
}

export class GroundCallEngine {
  constructor({ now = () => new Date() } = {}) {
    this._now = now;
    this._orders = new Map();
    this._requests = new Map();
  }

  listRegions({ region, mode, status } = {}) {
    const normalizedRegion = region !== undefined ? normalizeRegionCode(region) : undefined;
    if (normalizedRegion !== undefined && !REGION_CODES.includes(normalizedRegion)) {
      throw new GroundCallError(
        "INVALID_REGION",
        `Unsupported region "${region}". Supported regions: ${REGION_CODES.join(", ")}.`,
        {
          active_regions: ACTIVE_REGION_CODES,
          waitlist_regions: WAITLIST_REGION_CODES
        }
      );
    }
    if (mode !== undefined && !EXECUTION_MODES.includes(mode)) {
      throw new GroundCallError(
        "INVALID_MODE",
        `Unsupported mode "${mode}". Supported modes: ${EXECUTION_MODES.join(", ")}.`,
        { supported_modes: EXECUTION_MODES }
      );
    }
    if (status !== undefined && status !== "active" && status !== "waitlist") {
      throw new GroundCallError(
        "INVALID_STATUS",
        `Unsupported status "${status}". Supported statuses: active, waitlist.`,
        { supported_statuses: ["active", "waitlist"] }
      );
    }

    let selectedCodes = normalizedRegion ? [normalizedRegion] : [...REGION_CODES];
    if (status) {
      selectedCodes = selectedCodes.filter((code) => REGIONS[code].status === status);
    }

    const regions = selectedCodes.map((code) => {
      const entry = REGIONS[code];
      const isWaitlist = entry.status === "waitlist";
      const modes = isWaitlist
        ? null
        : mode
          ? { [mode]: entry.modes[mode] }
          : entry.modes;

      return {
        code: entry.code,
        name: entry.name,
        status: entry.status,
        route: entry.route,
        route_url: `${BASE_URL}${entry.route}`,
        country_codes: [...entry.country_codes],
        ...(() => { const mk = entry.code === "MY" || entry.route === "/my/" ? "SEA" : entry.code; return TOP_SERVICES_BY_MARKET[mk] ? { top_10_services: TOP_SERVICES_BY_MARKET[mk].map((x) => ({ ...x })) } : {}; })(),
        cities: [...entry.cities],
        currency: entry.currency,
        modes,
        ...(isWaitlist ? { waitlist_note: entry.waitlist_note, waitlist_url: WAITLIST_URL } : {})
      };
    });

    return {
      service: "GroundCall",
      sandbox: true,
      notice: "Active means an example is configured. No real orders or dispatch.",
      payment_mode: "sandbox_invoice_approval",
      active_regions: ACTIVE_REGION_CODES,
      waitlist_regions: WAITLIST_REGION_CODES,
      regions,
      catalog_policy: "wide_menu_strict_blocklist",
      top_services: TOP_SERVICES.map((s) => ({ ...s })),
      top_10_services_by_market: Object.fromEntries(Object.entries(TOP_SERVICES_BY_MARKET).map(([k, v]) => [k, v.map((x) => ({ ...x }))])),
      licensed_providers_rule: LICENSED_PROVIDERS_RULE,
      service_categories: SERVICE_CATEGORY_IDS.map((id) => {
        const c = SERVICE_CATEGORIES[id];
        return {
          id: c.id,
          label: c.label,
          default_mode: c.default_mode,
          description: c.description,
          example_descriptions: descriptionExamples(id),
          scenarios: c.scenarios.map((s) => ({ ...s })),
          required_evidence: [...c.required_evidence]
        };
      }),
      legacy_category_aliases: { ...LEGACY_CATEGORY_ALIASES },
      compliance_blocklist: BLOCKLIST_RULES.map(({ id, label, reason }) => ({ id, label, reason })),
      flagship: {
        id: "china_access",
        name: "China Access for Overseas AI Agents",
        route: "/cn/",
        route_url: BASE_URL + "/cn/",
        summary: "Sandbox examples of commercial checks in mainland China."
      },
      whitelisted_categories: Object.values(ALLOWED_TASK_CATEGORIES).map((c) => ({
        id: c.id,
        label: c.label,
        default_mode: c.default_mode,
        description: c.description,
        example_descriptions: descriptionExamples(c.id)
      }))
    };
  }

  quoteTask(input = {}) {
    if (typeof input?.region === "string" && /^[a-zA-Z]{2,3}$/.test(input.region) &&
        Object.getPrototypeOf(input) === Object.prototype) {
      input = { ...input, region: normalizeRegionCode(input.region) };
    }
    const compliance = screenTaskCompliance(input);
    const { region, city, mode, task_category, estimated_hours = 1 } = input ?? {};
    if (!compliance.allowed) {
      return {
        quotable: false,
        region: REGION_CODES.includes(region) ? region : null,
        task_category: typeof task_category === "string" && Object.hasOwn(ALLOWED_TASK_CATEGORIES, task_category)
          ? task_category : null,
        compliance,
        pricing: null,
        estimated_window_hours: null,
        required_evidence: [],
        payment_mode: "sandbox_invoice_approval"
      };
    }

    if (!region || !REGION_CODES.includes(region)) {
      throw new GroundCallError(
        "INVALID_REGION",
        "Select one of the configured regions.",
        { supported_regions: REGION_CODES }
      );
    }

    const regionConfig = REGIONS[region];
    if (regionConfig.status === "waitlist") {
      return { quotable: false, region, status: "waitlist", compliance, pricing: null,
        waitlist_url: WAITLIST_URL, required_evidence: [], route: regionConfig.route };
    }
    const resolvedMode = mode === undefined ? ALLOWED_TASK_CATEGORIES[task_category].default_mode : mode;

    if (!EXECUTION_MODES.includes(resolvedMode)) {
      throw new GroundCallError(
        "INVALID_MODE",
        "Select a configured execution mode.",
        { supported_modes: EXECUTION_MODES }
      );
    }

    const numericHours = estimated_hours;
    if (!Number.isFinite(numericHours) || numericHours < 0.5 || numericHours > 40) {
      throw new GroundCallError(
        "INVALID_HOURS",
        "estimated_hours must be a finite number between 0.5 and 40 inclusive."
      );
    }

    const resolvedCity = typeof city === "string" && city.trim().length > 0
      ? city.trim()
      : regionConfig.cities[0];

    const modeConfig = regionConfig.modes[resolvedMode];
    const billableHours = Math.max(Math.ceil(numericHours), modeConfig.min_hours);
    const subtotalUsd = billableHours * modeConfig.hourly_rate_usd;

    const { category, legacy_alias } = resolveServiceCategory(task_category);
    const requiredEvidence = category.id === "local_platform_verification"
      ? [...category.required_evidence]
      : resolvedMode === "remote"
        ? ["verification_checklist", "english_summary"]
        : ["geotagged_photos", "verification_checklist", "english_summary"];

    return {
      quotable: true,
      region,
      region_name: regionConfig.name,
      route: regionConfig.route,
      city: resolvedCity,
      city_coverage: "example_city",
      mode: resolvedMode,
      task_category,
      service_category: category.id,
      legacy_alias,
      compliance,
      pricing: {
        currency: regionConfig.currency,
        hourly_rate_usd: modeConfig.hourly_rate_usd,
        requested_hours: numericHours,
        minimum_hours: modeConfig.min_hours,
        billable_hours: billableHours,
        subtotal_usd: subtotalUsd,
        travel_expenses_policy: "Travel is excluded from this simulated quote."
      },
      estimated_window_hours: { ...modeConfig.window_hours },
      required_evidence: requiredEvidence,
      payment_mode: "sandbox_invoice_approval"
    };
  }

  createOrder(input = {}) {
    // Screen the original payload before dropping any fields or looking up a key.
    const quote = this.quoteTask(input);
    if (quote.status === "waitlist") {
      throw new GroundCallError("REGION_WAITLIST", "No sandbox orders in this region.");
    }
    if (quote.compliance.decision === "NEEDS_HUMAN_REVIEW") {
      throw new GroundCallError("NEEDS_HUMAN_REVIEW", quote.compliance.reason,
        { compliance: quote.compliance });
    }
    if (!quote.quotable || !quote.compliance.allowed) {
      throw new GroundCallError(
        "COMPLIANCE_REJECTED",
        `Order rejected by compliance screener: ${quote.compliance.reason}`,
        { compliance: quote.compliance }
      );
    }

    const { task_description, target_location = "", requester_reference = "", idempotency_key = "" } = input;
    const fingerprint = crypto.createHash("sha256")
      .update(JSON.stringify(Object.entries(input).sort(([a], [b]) => a.localeCompare(b))))
      .digest("hex");
    const prior = idempotency_key && this._requests.get(idempotency_key);
    if (prior) {
      if (prior.fingerprint !== fingerprint) {
        throw new GroundCallError("IDEMPOTENCY_CONFLICT", "This key already identifies a different sandbox request.");
      }
      return structuredClone(this._orders.get(prior.orderId));
    }

    const nowDate = this._now();
    const yyyymmdd = nowDate.toISOString().slice(0, 10).replace(/-/g, "");
    let sequence = this._orders.size;
    let orderId;
    do {
      const suffix = crypto.createHash("sha256").update(fingerprint + ":" + sequence++)
        .digest("hex").slice(0, 6).toUpperCase();
      orderId = `GC-${yyyymmdd}-${suffix}`;
    } while (this._orders.has(orderId));

    const timestamp = nowDate.toISOString();
    const order = {
      order_id: orderId,
      status: "pending_payment_approval",
      payment_status: "awaiting_invoice_approval",
      payment_mode: "sandbox_preview",
      payment_link: null,
      payment_note: "Local simulation only. No invoice, payment or dispatch is initiated.",
      requester_reference: requester_reference || null,
      task: {
        region: quote.region,
        region_name: quote.region_name,
        route: quote.route,
        city: quote.city,
        city_coverage: quote.city_coverage,
        mode: quote.mode,
        task_category: quote.task_category,
        service_category: quote.service_category,
        legacy_alias: quote.legacy_alias,
        task_description: task_description.trim(),
        target_location: target_location.trim(),
        purpose: input.purpose?.trim() ?? "",
        address: input.address?.trim() ?? "",
        notes: input.notes?.trim() ?? ""
      },
      compliance: quote.compliance,
      pricing: quote.pricing,
      estimated_window_hours: quote.estimated_window_hours,
      evidence: {
        required_deliverables: quote.required_evidence,
        geotagged_photos: [],
        verification_checklist: [],
        english_summary: null,
        completed_at: null
      },
      timeline: [
        {
          at: timestamp,
          event: "order_created",
          detail: "Sandbox screening passed. No request was sent."
        }
      ],
      created_at: timestamp,
      updated_at: timestamp
    };

    this._orders.set(orderId, order);
    if (idempotency_key) this._requests.set(idempotency_key, { fingerprint, orderId });
    return structuredClone(order);
  }

  getOrderStatus({ order_id } = {}) {
    if (typeof order_id !== "string" || order_id.trim().length === 0) {
      throw new GroundCallError("INVALID_ORDER_ID", "order_id must be a non-empty string.");
    }

    const order = this._orders.get(order_id.trim());
    if (!order) {
      throw new GroundCallError(
        "ORDER_NOT_FOUND",
        `Order "${order_id.trim()}" was not found in the current session store.`,
        { order_id: order_id.trim() }
      );
    }

    return structuredClone(order);
  }
}
