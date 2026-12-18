export const BASE_URL = "https://agents.talentpool.com.sg";
export const REPO_URL = "https://github.com/Jefflowfuleex/groundcall-mcp";
export const WAITLIST_URL = "https://github.com/Jefflowfuleex/groundcall-mcp/discussions";
export const VERSION = "0.3.0";

export const REGIONS = Object.freeze({
  SG: {
    code: "SG",
    name: "Singapore",
    status: "active",
    route: "/sg/",
    country_codes: ["SG"],
    cities: ["Singapore"],
    currency: "USD",
    modes: {
      on_site: {
        hourly_rate_usd: 50,
        min_hours: 2,
        min_total_usd: 100,
        sla_hours: { min: 4, max: 12 },
        summary: "On-site execution in Singapore: factory, warehouse, store, trade-show, sample, and document tasks."
      },
      remote: {
        hourly_rate_usd: 35,
        min_hours: 1,
        min_total_usd: 35,
        sla_hours: { min: 2, max: 6 },
        summary: "Remote local outreach or public registry and platform verification in Singapore."
      }
    }
  },
  CN: {
    code: "CN",
    name: "China",
    status: "active",
    route: "/cn/",
    flagship: true,
    country_codes: ["CN"],
    cities: ["Shenzhen", "Shanghai", "Beijing", "Guangzhou", "Yiwu", "Hangzhou", "Suzhou"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        sla_hours: { min: 2, max: 6 },
        summary: "Remote Mandarin/Cantonese supplier calls, WeChat business quote and stock checks, and public research on Chinese platforms (1688, Dianping, Xiaohongshu, registries)."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 3,
        min_total_usd: 90,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site factory, warehouse, store, trade-show, sample, and document execution across mainland China."
      }
    }
  },
  MY: {
    code: "MY",
    name: "Malaysia",
    status: "active",
    route: "/my/",
    country_codes: ["MY"],
    cities: ["Kuala Lumpur", "Penang", "Johor Bahru"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        sla_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Malaysia."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task across major Malaysian hubs."
      }
    }
  },
  SEA: {
    code: "SEA",
    name: "Southeast Asia (MY, TH, VN, ID, PH)",
    status: "active",
    route: "/my/",
    country_codes: ["MY", "TH", "VN", "ID", "PH"],
    cities: ["Kuala Lumpur", "Bangkok", "Jakarta", "Ho Chi Minh City", "Hanoi", "Manila"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        sla_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification across core SEA hubs."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task across MY, TH, VN, ID, and PH."
      }
    }
  },
  IN: {
    code: "IN",
    name: "India",
    status: "active",
    route: "/in/",
    country_codes: ["IN"],
    cities: ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        sla_hours: { min: 2, max: 8 },
        summary: "Remote Hindi/English business outreach or public GST/MCA registry and local platform verification in India."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task across major Indian hubs."
      }
    }
  },
  US: {
    code: "US",
    name: "United States",
    status: "waitlist",
    route: "/us/",
    country_codes: ["US"],
    cities: [],
    currency: "USD",
    modes: null,
    waitlist_note: "Global expansion region. Not yet accepting live dispatch orders; request priority coverage via GitHub Discussions."
  },
  UK: {
    code: "UK",
    name: "United Kingdom",
    status: "waitlist",
    route: "/us/#global-expansion",
    country_codes: ["GB", "UK"],
    cities: [],
    currency: "USD",
    modes: null,
    waitlist_note: "Global expansion region. Not yet accepting live dispatch orders; request priority coverage via GitHub Discussions."
  },
  EU: {
    code: "EU",
    name: "European Union",
    status: "waitlist",
    route: "/us/#global-expansion",
    country_codes: ["EU"],
    cities: [],
    currency: "USD",
    modes: null,
    waitlist_note: "Global expansion region. Not yet accepting live dispatch orders; request priority coverage via GitHub Discussions."
  },
  JP: {
    code: "JP",
    name: "Japan",
    status: "waitlist",
    route: "/us/#global-expansion",
    country_codes: ["JP"],
    cities: [],
    currency: "USD",
    modes: null,
    waitlist_note: "Global expansion region. Not yet accepting live dispatch orders; request priority coverage via GitHub Discussions."
  }
});

// Wide service menu: 4 broad categories. Any compliant physical or local-access
// task is quotable; only the strict blocklist (see compliance.js) rejects work.
export const SERVICE_CATEGORIES = Object.freeze({
  on_site_execution: {
    id: "on_site_execution",
    label: "On-Site Execution",
    description:
      "A verified local runner is physically present at a commercial site to inspect, photograph, collect, or deliver.",
    default_mode: "on_site",
    scenarios: [
      { id: "factory_warehouse_verification", label: "Factory or warehouse verification", example: "Visit a named supplier factory or warehouse, confirm it operates, and photograph exterior, signage, and loading area." },
      { id: "store_shelf_price_check", label: "Store, shelf, and offline price-tag check", example: "Visit a retail store, record shelf availability and posted price tags for listed products." },
      { id: "storefront_photo_check", label: "Storefront photo check", example: "Capture timestamped exterior photos of a public commercial storefront, signage, and opening hours." },
      { id: "trade_show_booth_pickup", label: "Trade-show booth visit and material pickup", example: "Visit an exhibitor booth at a trade show, collect public brochures and catalogs, and photograph the booth." },
      { id: "sample_pickup_courier_dropoff", label: "Sample pickup and courier drop-off", example: "Collect an authorized commercial sample, photograph and inspect it against a checklist, and drop it at a courier." },
      { id: "document_dropoff_collection", label: "Document drop-off or collection", example: "Deliver or collect a sealed commercial document set at a business office and confirm receipt." },
      { id: "site_progress_photo_log", label: "Site progress photo log", example: "Photograph construction or fit-out progress at a commercial site from public or authorized vantage points." }
    ],
    required_evidence: ["geotagged_photos", "verification_checklist", "english_summary"]
  },
  local_outreach: {
    id: "local_outreach",
    label: "Local Outreach",
    description:
      "A local-language runner contacts a business by phone, WeChat, or WhatsApp on behalf of the requesting agent and reports what was confirmed.",
    default_mode: "remote",
    scenarios: [
      { id: "mandarin_supplier_call", label: "Mandarin supplier phone call", example: "Call a Shenzhen supplier in Mandarin to confirm MOQ, lead time, and current unit price." },
      { id: "cantonese_supplier_call", label: "Cantonese supplier phone call", example: "Call a Guangzhou wholesaler in Cantonese to confirm stock and opening hours." },
      { id: "english_malay_hindi_call", label: "English, Malay, or Hindi business call", example: "Call a Kuala Lumpur or Bengaluru business in English, Malay, or Hindi to confirm a quotation." },
      { id: "wechat_quote_stock_check", label: "WeChat supplier quote and stock verification", example: "Message a supplier's published business WeChat to request a written quote and confirm stock." },
      { id: "whatsapp_quote_stock_check", label: "WhatsApp supplier quote and stock verification", example: "Message a supplier's published business WhatsApp to request a written quote and confirm stock." },
      { id: "appointment_confirmation", label: "Appointment confirmation", example: "Call a business to confirm or reschedule a scheduled meeting, viewing, or pickup appointment." },
      { id: "business_contact_verification", label: "Published business contact verification", example: "Confirm that a company's published phone number and address reach the named business." }
    ],
    required_evidence: ["verification_checklist", "english_summary"]
  },
  local_platform_verification: {
    id: "local_platform_verification",
    label: "Local Platform Verification",
    description:
      "Public commercial research on China and local platforms that overseas agents often cannot reach, returned as structured JSON.",
    default_mode: "remote",
    scenarios: [
      { id: "alibaba_1688_listing_check", label: "1688 listing and supplier check", example: "Look up a 1688 supplier listing, record listed prices, MOQ, and supplier badges, and return structured JSON." },
      { id: "dianping_business_check", label: "Dianping business listing check", example: "Check a Dianping business listing for address, opening hours, and public rating." },
      { id: "xiaohongshu_brand_check", label: "Xiaohongshu public brand or product check", example: "Summarize public Xiaohongshu posts about a brand or product with links and dates." },
      { id: "public_registry_lookup", label: "Public corporate registry lookup", example: "Look up a company in a public corporate registry and record registration status and business scope." },
      { id: "local_directory_check", label: "Local directory or map listing check", example: "Check a local business directory or map listing for address, phone, and operating status." },
      { id: "offline_price_tag_survey", label: "Offline price-tag survey (public listings)", example: "Compile publicly posted prices from local platform listings for a product category." }
    ],
    required_evidence: ["structured_json", "source_references", "english_summary"]
  },
  custom_local_task: {
    id: "custom_local_task",
    label: "Custom Local Task",
    description:
      "Any other compliant physical or local-access task not listed above, priced transparently by hourly rate and regional minimum, subject to strict blocklist screening and operator review.",
    default_mode: "on_site",
    scenarios: [
      { id: "other_compliant_local_task", label: "Any other compliant local or physical task", example: "Describe the task, location, and expected deliverable; it is quoted by hourly rate and regional minimum if it passes blocklist screening." }
    ],
    required_evidence: ["verification_checklist", "english_summary"]
  }
});

// Legacy v0.2 narrow-whitelist category IDs, mapped to the wide menu for backward compatibility.
export const LEGACY_CATEGORY_ALIASES = Object.freeze({
  storefront_photo_check: "on_site_execution",
  supplier_factory_verification: "on_site_execution",
  sample_pickup_inspection: "on_site_execution",
  lawful_business_errand: "on_site_execution",
  local_phone_registry_check: "local_outreach"
});

export const SERVICE_CATEGORY_IDS = Object.freeze(Object.keys(SERVICE_CATEGORIES));
export const LEGACY_CATEGORY_IDS = Object.freeze(Object.keys(LEGACY_CATEGORY_ALIASES));
export const TASK_CATEGORY_IDS = Object.freeze([...SERVICE_CATEGORY_IDS, ...LEGACY_CATEGORY_IDS]);

export function resolveServiceCategory(taskCategory) {
  if (typeof taskCategory !== "string") return null;
  const id = taskCategory.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(SERVICE_CATEGORIES, id)) {
    return { category: SERVICE_CATEGORIES[id], legacy_alias: null };
  }
  if (Object.prototype.hasOwnProperty.call(LEGACY_CATEGORY_ALIASES, id)) {
    return { category: SERVICE_CATEGORIES[LEGACY_CATEGORY_ALIASES[id]], legacy_alias: id };
  }
  return null;
}

// Backward-compatible export name (v0.2). Now holds the wide menu plus legacy aliases.
export const ALLOWED_TASK_CATEGORIES = Object.freeze({
  ...SERVICE_CATEGORIES,
  ...Object.fromEntries(
    LEGACY_CATEGORY_IDS.map((id) => {
      const parent = SERVICE_CATEGORIES[LEGACY_CATEGORY_ALIASES[id]];
      return [id, { id, label: id, description: `Legacy alias for ${parent.id}.`, default_mode: id === "local_phone_registry_check" ? "remote" : "on_site", required_evidence: parent.required_evidence, legacy_alias_for: parent.id }];
    })
  )
});

export const REGION_CODES = Object.freeze(Object.keys(REGIONS));
export const ACTIVE_REGION_CODES = Object.freeze(
  REGION_CODES.filter((code) => REGIONS[code].status === "active")
);
export const WAITLIST_REGION_CODES = Object.freeze(
  REGION_CODES.filter((code) => REGIONS[code].status === "waitlist")
);
export const EXECUTION_MODES = Object.freeze(["on_site", "remote"]);
