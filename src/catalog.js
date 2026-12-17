export const BASE_URL = "https://jefflowfuleex.github.io/groundcall-mcp";
export const REPO_URL = "https://github.com/Jefflowfuleex/groundcall-mcp";
export const WAITLIST_URL = "https://github.com/Jefflowfuleex/groundcall-mcp/discussions";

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
        summary: "On-site physical verification, storefront check, sample pickup, or commercial errand in Singapore."
      },
      remote: {
        hourly_rate_usd: 35,
        min_hours: 1,
        min_total_usd: 35,
        sla_hours: { min: 2, max: 6 },
        summary: "Remote local phone verification, ACRA business registry lookup, or commercial coordination in Singapore."
      }
    }
  },
  CN: {
    code: "CN",
    name: "China",
    status: "active",
    route: "/cn/",
    country_codes: ["CN"],
    cities: ["Shenzhen", "Shanghai", "Beijing", "Guangzhou", "Yiwu", "Hangzhou", "Suzhou"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        sla_hours: { min: 2, max: 6 },
        summary: "Remote Mandarin/Cantonese phone call, WeChat business verification, or public corporate registry check."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 3,
        min_total_usd: 90,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront photo check, supplier/factory exterior verification, or commercial sample inspection."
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
        summary: "Remote local-language business phone check or public SSM corporate registry verification in Malaysia."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, or lawful commercial errand across major Malaysian hubs."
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
        summary: "Remote local-language business phone check or public registry verification across core SEA hubs."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, or lawful commercial errand across MY, TH, VN, ID, and PH."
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
        summary: "Remote local business phone check or public GST/MCA corporate registry verification in India."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        sla_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, or lawful commercial errand across major Indian hubs."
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
    waitlist_note: "Global expansion region. Not yet accepting live on-site dispatch orders; request priority coverage via GitHub Discussions."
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
    waitlist_note: "Global expansion region. Not yet accepting live on-site dispatch orders; request priority coverage via GitHub Discussions."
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
    waitlist_note: "Global expansion region. Not yet accepting live on-site dispatch orders; request priority coverage via GitHub Discussions."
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
    waitlist_note: "Global expansion region. Not yet accepting live on-site dispatch orders; request priority coverage via GitHub Discussions."
  }
});

export const ALLOWED_TASK_CATEGORIES = Object.freeze({
  storefront_photo_check: {
    id: "storefront_photo_check",
    label: "Storefront Photo Check",
    description: "Timestamped, geotagged exterior photos of a public commercial storefront, signage, and operating hours.",
    default_mode: "on_site",
    required_evidence: ["geotagged_photos", "verification_checklist", "english_summary"]
  },
  supplier_factory_verification: {
    id: "supplier_factory_verification",
    label: "Supplier & Factory Verification",
    description: "Physical site presence check of a named commercial supplier, warehouse, or factory with authorized contact confirmation.",
    default_mode: "on_site",
    required_evidence: ["geotagged_photos", "verification_checklist", "english_summary"]
  },
  local_phone_registry_check: {
    id: "local_phone_registry_check",
    label: "Local Phone & Registry Check",
    description: "Local-language phone call to a published business number, WeChat/WhatsApp business confirmation, and public registry lookup.",
    default_mode: "remote",
    required_evidence: ["verification_checklist", "english_summary"]
  },
  sample_pickup_inspection: {
    id: "sample_pickup_inspection",
    label: "Sample Pickup & Inspection",
    description: "Authorized commercial sample pickup, unboxing photo inspection against checklist, and courier drop-off.",
    default_mode: "on_site",
    required_evidence: ["geotagged_photos", "verification_checklist", "english_summary"]
  },
  lawful_business_errand: {
    id: "lawful_business_errand",
    label: "Lawful Business Errand",
    description: "Lawful B2B commercial errand such as trade-show booth check, public brochure collection, or sealed document drop-off.",
    default_mode: "on_site",
    required_evidence: ["geotagged_photos", "verification_checklist", "english_summary"]
  }
});

export const REGION_CODES = Object.freeze(Object.keys(REGIONS));
export const ACTIVE_REGION_CODES = Object.freeze(
  REGION_CODES.filter((code) => REGIONS[code].status === "active")
);
export const WAITLIST_REGION_CODES = Object.freeze(
  REGION_CODES.filter((code) => REGIONS[code].status === "waitlist")
);
export const EXECUTION_MODES = Object.freeze(["on_site", "remote"]);
export const TASK_CATEGORY_IDS = Object.freeze(Object.keys(ALLOWED_TASK_CATEGORIES));
