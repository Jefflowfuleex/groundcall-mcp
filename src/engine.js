import crypto from "node:crypto";
import {
  BASE_URL,
  WAITLIST_URL,
  REGIONS,
  SERVICE_CATEGORIES,
  SERVICE_CATEGORY_IDS,
  LEGACY_CATEGORY_ALIASES,
  LEGACY_CATEGORY_IDS,
  resolveServiceCategory,
  REGION_CODES,
  ACTIVE_REGION_CODES,
  WAITLIST_REGION_CODES,
  EXECUTION_MODES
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
  return region.trim().toUpperCase();
}

export class GroundCallEngine {
  constructor({ now = () => new Date() } = {}) {
    this._now = now;
    this._orders = new Map();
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
        cities: [...entry.cities],
        currency: entry.currency,
        modes,
        ...(isWaitlist ? { waitlist_note: entry.waitlist_note, waitlist_url: WAITLIST_URL } : {})
      };
    });

    return {
      service: "GroundCall",
      tagline: "Software has Tool Call. The physical world has GroundCall.",
      protocols: ["MCP", "A2A", "A2H"],
      payment_mode: "sandbox_invoice_approval",
      active_regions: ACTIVE_REGION_CODES,
      waitlist_regions: WAITLIST_REGION_CODES,
      regions,
      catalog_policy: "wide_menu_strict_blocklist",
      service_categories: SERVICE_CATEGORY_IDS.map((id) => {
        const c = SERVICE_CATEGORIES[id];
        return {
          id: c.id,
          label: c.label,
          default_mode: c.default_mode,
          description: c.description,
          scenarios: c.scenarios.map((s) => ({ ...s })),
          required_evidence: [...c.required_evidence]
        };
      }),
      legacy_category_aliases: { ...LEGACY_CATEGORY_ALIASES },
      compliance_blocklist: BLOCKLIST_RULES.map((r) => ({ id: r.id, label: r.label, reason: r.reason })),
      flagship: {
        id: "china_access",
        name: "China Access for Overseas AI Agents",
        route: "/cn/",
        route_url: `${BASE_URL}/cn/`,
        summary: "Compliant local execution and public commercial verification in mainland China for overseas AI agents: local-language outreach, public research on Chinese platforms, and on-site factory, sample, and document tasks."
      }
    };
  }

  quoteTask(input = {}) {
    const {
      region,
      city,
      mode,
      task_category,
      task_description,
      estimated_hours = 1,
      target_location = ""
    } = input;

    const normalizedRegion = normalizeRegionCode(region);
    if (!normalizedRegion || !REGION_CODES.includes(normalizedRegion)) {
      throw new GroundCallError(
        "INVALID_REGION",
        `Unsupported or missing region "${String(region ?? "")}". Active regions: ${ACTIVE_REGION_CODES.join(", ")}. Waitlist regions: ${WAITLIST_REGION_CODES.join(", ")}.`,
        {
          active_regions: ACTIVE_REGION_CODES,
          waitlist_regions: WAITLIST_REGION_CODES
        }
      );
    }

    const regionConfig = REGIONS[normalizedRegion];
    const resolvedCategory = resolveServiceCategory(task_category);
    const resolvedMode = mode ?? resolvedCategory?.category.default_mode ?? "on_site";

    if (!EXECUTION_MODES.includes(resolvedMode)) {
      throw new GroundCallError(
        "INVALID_MODE",
        `Unsupported mode "${String(resolvedMode)}". Supported modes: ${EXECUTION_MODES.join(", ")}.`,
        { supported_modes: EXECUTION_MODES }
      );
    }

    const numericHours = Number(estimated_hours);
    if (!Number.isFinite(numericHours) || numericHours <= 0 || numericHours > 40) {
      throw new GroundCallError(
        "INVALID_HOURS",
        "estimated_hours must be a finite number greater than 0 and at most 40."
      );
    }

    const compliance = screenTaskCompliance({
      task_category,
      task_description,
      target_location
    });

    if (regionConfig.status === "waitlist") {
      return {
        quotable: false,
        status: "waitlist",
        region: regionConfig.code,
        region_name: regionConfig.name,
        route: regionConfig.route,
        route_url: `${BASE_URL}${regionConfig.route}`,
        city: typeof city === "string" && city.trim().length > 0 ? city.trim() : null,
        mode: resolvedMode,
        task_category: task_category ?? null,
        compliance,
        pricing: null,
        estimated_sla_hours: null,
        required_evidence: [],
        payment_mode: "sandbox_invoice_approval",
        waitlist_url: WAITLIST_URL,
        message: `Region ${regionConfig.code} (${regionConfig.name}) is currently on the GroundCall global expansion waitlist. Active Day-1 fulfillment is live in ${ACTIVE_REGION_CODES.join(", ")}.`
      };
    }

    const resolvedCity = typeof city === "string" && city.trim().length > 0
      ? city.trim()
      : regionConfig.cities[0];

    const isCoreHub = regionConfig.cities.some(
      (hub) => hub.toLowerCase() === resolvedCity.toLowerCase()
    );

    const modeConfig = regionConfig.modes[resolvedMode];
    const billableHours = Math.max(Math.ceil(numericHours), modeConfig.min_hours);
    const subtotalUsd = billableHours * modeConfig.hourly_rate_usd;

    if (!compliance.allowed) {
      return {
        quotable: false,
        status: "rejected",
        region: regionConfig.code,
        region_name: regionConfig.name,
        route: regionConfig.route,
        route_url: `${BASE_URL}${regionConfig.route}`,
        city: resolvedCity,
        mode: resolvedMode,
        task_category: task_category ?? null,
        compliance,
        pricing: null,
        estimated_sla_hours: null,
        required_evidence: [],
        payment_mode: "sandbox_invoice_approval"
      };
    }

    const serviceCategory = resolvedCategory.category;
    let requiredEvidence;
    if (serviceCategory.id === "local_platform_verification") {
      requiredEvidence = [...serviceCategory.required_evidence];
    } else if (resolvedMode === "remote") {
      requiredEvidence = ["verification_checklist", "english_summary"];
    } else {
      requiredEvidence = ["geotagged_photos", "verification_checklist", "english_summary"];
    }

    return {
      quotable: true,
      status: "active",
      region: regionConfig.code,
      region_name: regionConfig.name,
      route: regionConfig.route,
      route_url: `${BASE_URL}${regionConfig.route}`,
      city: resolvedCity,
      city_coverage: isCoreHub ? "core_hub" : "extended_region",
      mode: resolvedMode,
      task_category,
      service_category: serviceCategory.id,
      legacy_alias: resolvedCategory.legacy_alias,
      compliance,
      pricing: {
        currency: regionConfig.currency,
        hourly_rate_usd: modeConfig.hourly_rate_usd,
        requested_hours: numericHours,
        minimum_hours: modeConfig.min_hours,
        billable_hours: billableHours,
        subtotal_usd: subtotalUsd,
        travel_expenses_policy: "Actual local transit receipts billed at cost only with prior approval."
      },
      estimated_sla_hours: { ...modeConfig.sla_hours },
      required_evidence: requiredEvidence,
      payment_mode: "sandbox_invoice_approval"
    };
  }

  createOrder(input = {}) {
    const {
      region,
      city,
      mode,
      task_category,
      task_description,
      estimated_hours = 1,
      target_location = "",
      requester_reference = "",
      idempotency_key = ""
    } = input;

    const quote = this.quoteTask({
      region,
      city,
      mode,
      task_category,
      task_description,
      estimated_hours,
      target_location
    });

    if (quote.status === "waitlist") {
      throw new GroundCallError(
        "REGION_WAITLIST",
        `Cannot dispatch live order in waitlist region "${quote.region}" (${quote.region_name}). Request priority coverage at ${WAITLIST_URL}.`,
        {
          region: quote.region,
          status: "waitlist",
          waitlist_url: WAITLIST_URL,
          active_regions: ACTIVE_REGION_CODES
        }
      );
    }

    if (!quote.quotable || !quote.compliance.allowed) {
      throw new GroundCallError(
        "COMPLIANCE_REJECTED",
        `Order rejected by compliance screener: ${quote.compliance.reason}`,
        { compliance: quote.compliance }
      );
    }

    const nowDate = this._now();
    const yyyymmdd = nowDate.toISOString().slice(0, 10).replace(/-/g, "");
    const hashSeed = idempotency_key
      ? `idem:${idempotency_key}`
      : `${yyyymmdd}|${quote.region}|${quote.city}|${quote.mode}|${quote.task_category}|${task_description.trim()}|${requester_reference}|${this._orders.size}`;
    const suffix = crypto.createHash("sha256").update(hashSeed).digest("hex").slice(0, 6).toUpperCase();
    const orderId = `GC-${yyyymmdd}-${suffix}`;

    if (idempotency_key && this._orders.has(orderId)) {
      return structuredClone(this._orders.get(orderId));
    }

    const timestamp = nowDate.toISOString();
    const order = {
      order_id: orderId,
      status: "pending_payment_approval",
      payment_status: "awaiting_invoice_approval",
      payment_mode: "sandbox_preview",
      payment_link: null,
      payment_note: "Sandbox preview mode: orders route through operator invoice approval. Live Stripe billing is disabled until approved per partner.",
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
        target_location: typeof target_location === "string" ? target_location.trim() : ""
      },
      compliance: quote.compliance,
      pricing: quote.pricing,
      estimated_sla_hours: quote.estimated_sla_hours,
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
          detail: "Compliance approved; queued for operator invoice approval."
        }
      ],
      created_at: timestamp,
      updated_at: timestamp
    };

    this._orders.set(orderId, order);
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
