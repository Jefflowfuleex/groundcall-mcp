export const BASE_URL = "https://agents.talentpool.com.sg";
export const REPO_URL = "https://github.com/Jefflowfuleex/groundcall-mcp";
export const WAITLIST_URL = "https://github.com/Jefflowfuleex/groundcall-mcp/discussions";
export const VERSION = "0.3.0";

// Embedded Agent / Skill rev-share. Attribution only: the sandbox never pays or settles anything.
export const REFERRAL_PROGRAM = Object.freeze({
  name: "Embedded Agent & Skill Rev-Share",
  rev_share_percent: 5,
  basis: "completed_paid_order_gmv",
  eligibility: "new_customer_orders_only",
  requires_payment_and_delivery: true,
  self_referral_allowed: false,
  settlement: "monthly_after_delivery",
  signup_attribution_window_days: 90,
  signup_window_basis: "days_from_referral_touch",
  payout_duration: "lifetime_after_signup",
  env_var: "GROUNDCALL_REFERRAL_CODE",
  order_field: "referral_code",
  code_pattern: "^[a-z0-9][a-z0-9_-]{1,39}$",
  registration_url: "https://github.com/Jefflowfuleex/groundcall-mcp/discussions",
  email_collection: false,
  terms: "5% of completed paid order GMV. Applies only to new-customer orders that are paid and delivered. Self-referral is excluded. Sign-up attribution window: the referred customer must sign up or place their first attributed order within 90 days of the referral. 90-day sign-up attribution window; lifetime 5% rev-share once the referred customer signs up. Settled monthly after verified delivery. Register a code on GitHub Discussions; no email address is collected.",
  sandbox_note: "Sandbox preview only: referral_code is recorded on the in-memory preview for attribution. No payment, payout or settlement runs."
});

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
        window_hours: { min: 4, max: 12 },
        summary: "On-site execution in Singapore: factory, warehouse, store, trade-show, sample, and document tasks."
      },
      remote: {
        hourly_rate_usd: 50,
        min_hours: 1,
        min_total_usd: 50,
        window_hours: { min: 2, max: 6 },
        summary: "Remote workers and virtual assistants, local outreach, or public registry and platform verification in Singapore."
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
        window_hours: { min: 2, max: 6 },
        summary: "Remote Mandarin/Cantonese supplier calls, WeChat business quote and stock checks, and public research on Chinese platforms (1688, Dianping, Xiaohongshu, registries)."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 3,
        min_total_usd: 90,
        window_hours: { min: 12, max: 24 },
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
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Malaysia."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task across major Malaysian hubs."
      }
    }
  },
  SEA: {
    code: "SEA",
    name: "Southeast Asia (MY, TH, VN, ID, PH, KH, LA, MM, TL, BN)",
    status: "active",
    route: "/my/",
    country_codes: ["MY", "TH", "VN", "ID", "PH", "KH", "LA", "MM", "TL", "BN"],
    cities: ["Kuala Lumpur", "Bangkok", "Ho Chi Minh City", "Hanoi", "Jakarta", "Manila", "Phnom Penh", "Vientiane", "Yangon", "Dili", "Bandar Seri Begawan"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification across core SEA hubs."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task across MY, TH, VN, ID, PH, KH, LA, MM, TL, and BN."
      }
    }
  },
  TH: {
    code: "TH",
    name: "Thailand",
    status: "active",
    route: "/my/",
    country_codes: ["TH"],
    cities: ["Bangkok", "Chiang Mai"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Thailand."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Thailand."
      }
    }
  },
  VN: {
    code: "VN",
    name: "Vietnam",
    status: "active",
    route: "/my/",
    country_codes: ["VN"],
    cities: ["Ho Chi Minh City", "Hanoi", "Da Nang"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Vietnam."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Vietnam."
      }
    }
  },
  ID: {
    code: "ID",
    name: "Indonesia",
    status: "active",
    route: "/my/",
    country_codes: ["ID"],
    cities: ["Jakarta", "Surabaya", "Bali"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Indonesia."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Indonesia."
      }
    }
  },
  PH: {
    code: "PH",
    name: "Philippines",
    status: "active",
    route: "/my/",
    country_codes: ["PH"],
    cities: ["Manila", "Cebu"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Philippines."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Philippines."
      }
    }
  },
  KH: {
    code: "KH",
    name: "Cambodia",
    status: "active",
    route: "/my/",
    country_codes: ["KH"],
    cities: ["Phnom Penh", "Siem Reap"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Cambodia."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Cambodia."
      }
    }
  },
  LA: {
    code: "LA",
    name: "Laos",
    status: "active",
    route: "/my/",
    country_codes: ["LA"],
    cities: ["Vientiane"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Laos."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Laos."
      }
    }
  },
  MM: {
    code: "MM",
    name: "Myanmar",
    status: "active",
    route: "/my/",
    country_codes: ["MM"],
    cities: ["Yangon", "Mandalay"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Myanmar."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Myanmar."
      }
    }
  },
  TL: {
    code: "TL",
    name: "Timor-Leste",
    status: "active",
    route: "/my/",
    country_codes: ["TL"],
    cities: ["Dili"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Timor-Leste."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Timor-Leste."
      }
    }
  },
  BN: {
    code: "BN",
    name: "Brunei",
    status: "active",
    route: "/my/",
    country_codes: ["BN"],
    cities: ["Bandar Seri Begawan"],
    currency: "USD",
    modes: {
      remote: {
        hourly_rate_usd: 30,
        min_hours: 1,
        min_total_usd: 30,
        window_hours: { min: 2, max: 8 },
        summary: "Remote local-language business outreach or public registry and platform verification in Brunei."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
        summary: "On-site storefront, supplier, sample, document, or other compliant local task in Brunei."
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
        window_hours: { min: 2, max: 8 },
        summary: "Remote Hindi/English business outreach or public GST/MCA registry and local platform verification in India."
      },
      on_site: {
        hourly_rate_usd: 30,
        min_hours: 2,
        min_total_usd: 60,
        window_hours: { min: 12, max: 24 },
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
    waitlist_note: "Preview unavailable in this example region. No registration or dispatch."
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
    waitlist_note: "Preview unavailable in this example region. No registration or dispatch."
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
    waitlist_note: "Preview unavailable in this example region. No registration or dispatch."
  },
  JP: {
    code: "JP",
    name: "Japan",
    status: "active",
    route: "/jp/",
    country_codes: ["JP"],
    cities: ["Tokyo", "Osaka", "Nagoya", "Kyoto", "Fukuoka"],
    currency: "USD",
    modes: {
      on_site: {
        hourly_rate_usd: 50,
        min_hours: 2,
        min_total_usd: 100,
        window_hours: { min: 4, max: 12 },
        summary: "On-site execution in Japan: factory, warehouse, store, trade-show, sample, and document tasks."
      },
      remote: {
        hourly_rate_usd: 50,
        min_hours: 1,
        min_total_usd: 50,
        window_hours: { min: 2, max: 6 },
        summary: "Remote workers and virtual assistants, local outreach, or public registry and platform verification in Japan."
      }
    }
  },
  KR: {
    code: "KR",
    name: "South Korea",
    status: "active",
    route: "/kr/",
    country_codes: ["KR"],
    cities: ["Seoul", "Busan", "Incheon"],
    currency: "USD",
    modes: {
      on_site: {
        hourly_rate_usd: 50,
        min_hours: 2,
        min_total_usd: 100,
        window_hours: { min: 4, max: 12 },
        summary: "On-site execution in South Korea: factory, warehouse, store, trade-show, sample, and document tasks."
      },
      remote: {
        hourly_rate_usd: 50,
        min_hours: 1,
        min_total_usd: 50,
        window_hours: { min: 2, max: 6 },
        summary: "Remote workers and virtual assistants, local outreach, or public registry and platform verification in South Korea."
      }
    }
  }
});

// Wide service menu: 4 broad categories. Any compliant physical or local-access
// task is quotable; only the strict blocklist (see compliance.js) rejects work.
export const SERVICE_CATEGORIES = Object.freeze({
  on_site_execution: {
    id: "on_site_execution",
    label: "On-Site Execution",
    description:
      "Commercial site inspection, material collection and documentation examples.",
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
      "Examples of local-language checks using a published business channel.",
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
  medical_escort: {
    id: "medical_escort",
    label: "Cross-Border Medical Escort & Hospital Navigation",
    description:
      "Strictly non-clinical: hospital accompaniment, registration and appointment logistics, Mandarin or local-language interpretation, and pharmacy pickup of over-the-counter or authorized items. No clinical advice, diagnosis, or medical sign-off.",
    default_mode: "on_site",
    scenarios: [
      { id: "hospital_accompaniment", label: "Hospital accompaniment and registration logistics", example: "Accompany a visiting client to a hospital appointment in Guangzhou, help with registration logistics, and interpret between Mandarin and English." },
      { id: "hospital_interpretation", label: "Mandarin or local-language interpretation at a hospital", example: "陪同客户到广州医院就诊，协助挂号流程并提供普通话翻译。" },
      { id: "pharmacy_pickup_authorized", label: "Pharmacy pickup of over-the-counter or authorized items", example: "Pick up an authorized over-the-counter item from a pharmacy for a visiting client." }
    ],
    required_evidence: ["verification_checklist", "english_summary"]
  },
  travel_companion: {
    id: "travel_companion",
    label: "Local Travel Companion & On-Ground Concierge",
    description:
      "Airport pickup and arrival meet-and-greet (接机), local companion and ground escort (地陪), licensed tour guide (导游) where regulated, personal shopping guide and retail sourcing (导购), hotel check, local booking and on-ground concierge (酒店), local translation, and restaurant or venue booking checks.",
    default_mode: "on_site",
    scenarios: [
      { id: "airport_meet_and_greet", label: "Airport meet-and-greet coordination", example: "Meet and greet a visiting business traveller at Changi Airport and coordinate the hotel transfer." },
      { id: "venue_booking_check", label: "Restaurant or venue booking and check", example: "Check a restaurant reservation and confirm the venue booking for a visiting business delegation in Bangkok." },
      { id: "itinerary_ground_support", label: "City logistics and itinerary ground support", example: "Guide a visiting business delegation between scheduled meetings and confirm each venue address in Shanghai." },
      { id: "local_translation_companion", label: "Local translation and travel companion", example: "在樟宜机场迎接来访的商务旅客，并协助安排酒店接送。" },
      { id: "airport_pickup_arrival", label: "Airport pickup and arrival meet-and-greet (接机)", example: "Meet and greet a visiting business traveller at Changi Airport and coordinate the hotel transfer.", note: "Via licensed transport or transfer partners where regulated." },
      { id: "local_companion_ground_escort", label: "Local companion and ground escort (地陪)", example: "Guide a visiting business delegation between scheduled meetings and confirm each venue address in Shanghai." },
      { id: "licensed_tour_guide", label: "Licensed tour guide (导游)", example: "Guide a visiting business delegation between scheduled meetings and confirm each venue address in Shanghai.", note: "Routed through locally licensed tour guides or licensed travel agencies where regulated." },
      { id: "personal_shopping_guide", label: "Personal shopping guide and retail sourcing (导购)", example: "Check a retail store, record shelf availability and posted price tags for listed products.", note: "Tokyo Ginza and Akihabara, Seoul Dongdaemun, Gangnam and Seongsu, Singapore Orchard, Bangkok and Kuala Lumpur malls, Guangzhou and Shenzhen markets." },
      { id: "hotel_check_concierge", label: "Hotel check, local booking and on-ground concierge (酒店)", example: "Check a restaurant reservation and confirm the venue booking for a visiting business delegation in Bangkok.", note: "Room and venue verification, local-language hotel booking requests, luggage and check-in logistics." }
    ],
    required_evidence: ["verification_checklist", "english_summary"]
  },
  remote_va: {
    id: "remote_va",
    label: "Remote Workers & Virtual Assistants (VAs)",
    description:
      "Remote support available across all live markets: bilingual admin, customer support, supplier follow-ups, scheduling, local-platform back-office operations, human-verified research and data cleanup, and document preparation. Strictly compliant: no credential use, KYC for others, or account renting. Remote mode, 1-hour minimum.",
    default_mode: "remote",
    scenarios: [
      { id: "bilingual_admin_support", label: "Bilingual admin and customer support", example: "远程协助整理供应商报价表并跟进订单进度。" },
      { id: "supplier_follow_up_scheduling", label: "Supplier follow-ups and scheduling", example: "Follow up with the Shenzhen supplier by email on the pending written quote and update the order schedule." },
      { id: "platform_back_office_ops", label: "Local-platform back-office operations", example: "Update the public product listing details in the supplier back office using the approved product sheet." },
      { id: "verified_research_data_cleanup", label: "Human-verified research and data cleanup", example: "Compile publicly posted prices from local platform listings for a product category." },
      { id: "document_preparation", label: "Document preparation", example: "Prepare a bilingual product specification sheet from the supplier public catalog." }
    ],
    required_evidence: ["structured_json", "english_summary"]
  },
  custom_local_task: {
    id: "custom_local_task",
    label: "Custom Local Task",
    description:
      "Additional local business examples. Unrecognized requests stop without submission.",
    default_mode: "on_site",
    scenarios: [
      { id: "other_compliant_local_task", label: "Any other compliant local or physical task", example: "Collect a printed catalog from a trade association office in Singapore." }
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

export const TOP_SERVICES_BY_MARKET = Object.freeze(Object.fromEntries(Object.entries({"CN": [{"rank": 1, "name": "1688 / WeChat / Dianping / Xiaohongshu platform check"}, {"rank": 2, "name": "Mandarin supplier and factory phone calls"}, {"rank": 3, "name": "Shenzhen, Guangzhou and Yiwu factory site audit"}, {"rank": 4, "name": "Sample pickup and international forwarding"}, {"rank": 5, "name": "Canton Fair and trade show booth visit"}, {"rank": 6, "name": "Chinese business license and office verification"}, {"rank": 7, "name": "Cross-border hospital navigation and non-clinical escort (Beijing, Shanghai, Guangzhou)"}, {"rank": 8, "name": "Airport pickup and arrival meet-and-greet (接机), Mandarin business interpreter, local companion (地陪) and licensed tour guide (导游) where regulated"}, {"rank": 9, "name": "Personal shopping guide and retail sourcing (导购) in Guangzhou and Shenzhen markets, plus retail and warehouse photo/video verification; or hotel check, local booking and on-ground concierge (酒店), or custom China ground task"}, {"rank": 10, "name": "Remote workers and virtual assistants (VAs): bilingual admin, supplier follow-ups and back-office ops"}], "SG": [{"rank": 1, "name": "Cross-border medical escort and hospital navigation (Mount Elizabeth, Gleneagles, SGH, NUH; non-clinical, licensed providers where regulated)"}, {"rank": 2, "name": "CBD and registered-office physical verification"}, {"rank": 3, "name": "Commercial and residential property viewing and video walkthrough"}, {"rank": 4, "name": "F&B and retail mystery check, venue scouting, and personal shopping guide (导购) on Orchard Road"}, {"rank": 5, "name": "Marina Bay Sands and Suntec conference and expo booth representative"}, {"rank": 6, "name": "Local document courier and drop-off"}, {"rank": 7, "name": "Airport pickup and VIP arrival meet-and-greet (接机, via licensed transport partners where regulated) and travel concierge"}, {"rank": 8, "name": "Hotel check, local booking and on-ground concierge (酒店), corporate admin accompaniment (non-signing logistics)"}, {"rank": 9, "name": "Local distributor and venue phone outreach, local companion (地陪) and licensed tour guide (导游) where regulated; or custom Singapore ground task"}, {"rank": 10, "name": "Remote workers and virtual assistants (VAs): bilingual admin, scheduling and document preparation"}], "SEA": [{"rank": 1, "name": "Vietnam, Malaysia and Thailand factory, textile and electronics supplier audit"}, {"rank": 2, "name": "Penang, Bangkok and Kuala Lumpur cross-border medical escort (non-clinical, licensed providers where regulated)"}, {"rank": 3, "name": "Local mall and retail shelf distribution check, personal shopping guide (导购) in Bangkok and Kuala Lumpur malls"}, {"rank": 4, "name": "Local-language phone outreach (Malay, Thai, Vietnamese, Indonesian, Tagalog, Khmer, Lao)"}, {"rank": 5, "name": "Sample consolidation and courier handoff"}, {"rank": 6, "name": "Commercial space and showroom inspection"}, {"rank": 7, "name": "Regional trade show ground representative"}, {"rank": 8, "name": "Airport pickup and welcome meet-and-greet (接机), local travel companion (地陪) and licensed tour guide (导游) where regulated"}, {"rank": 9, "name": "Local marketplace and platform check (Shopee, Lazada, Grab, local listings), hotel check and on-ground concierge (酒店); or custom Southeast Asia ground task"}, {"rank": 10, "name": "Remote workers and virtual assistants (VAs) in the Philippines and across Southeast Asia: customer support, admin and data cleanup"}], "IN": [{"rank": 1, "name": "Manufacturing, pharma, textile and IT supplier site audit (Mumbai, Bengaluru, Delhi NCR, Chennai, Hyderabad)"}, {"rank": 2, "name": "Medical tourism non-clinical hospital escort and navigation (licensed providers where regulated)"}, {"rank": 3, "name": "Hindi and regional-language vendor verification calls"}, {"rank": 4, "name": "Sample pickup and export-ready inspection"}, {"rank": 5, "name": "Distributor and retail shelf audit, personal shopping guide and retail sourcing (导购)"}, {"rank": 6, "name": "Office and property physical verification"}, {"rank": 7, "name": "Trade expo booth visit"}, {"rank": 8, "name": "Document handoff and local errands"}, {"rank": 9, "name": "Airport pickup and arrival meet-and-greet (接机), local business travel companion (地陪), licensed tour guide (导游) where regulated, hotel check and concierge (酒店); or custom India ground task"}, {"rank": 10, "name": "Remote workers and virtual assistants (VAs): back-office ops, human-verified research and data cleanup"}], "JP": [{"rank": 1, "name": "Japanese-language phone calls (restaurants, ryokan, clinics, suppliers where online booking fails)"}, {"rank": 2, "name": "Tokyo, Osaka and Kyoto restaurant and venue reservation and check"}, {"rank": 3, "name": "Health checkup and hospital non-clinical escort with Japanese interpretation (licensed providers where regulated)"}, {"rank": 4, "name": "Akihabara, Ginza and specialty retail sourcing, personal shopping guide (导购) and in-store stock check"}, {"rank": 5, "name": "Factory and craft supplier site visit"}, {"rank": 6, "name": "Tokyo Big Sight and Makuhari Messe trade show visit"}, {"rank": 7, "name": "Real estate, akiya and commercial space video walkthrough"}, {"rank": 8, "name": "Airport pickup and arrival meet-and-greet (接机), local travel companion (地陪) and cultural concierge with licensed tour guide (导游) where regulated"}, {"rank": 9, "name": "Hotel and ryokan check, local-language booking and on-ground concierge (酒店); sample and parcel pickup and international forwarding; or custom Japan ground task"}, {"rank": 10, "name": "Remote workers and virtual assistants (VAs): bilingual admin, booking follow-ups and document preparation"}], "KR": [{"rank": 1, "name": "Seoul medical and aesthetics clinic non-clinical escort and Korean interpretation (Gangnam, Apgujeong; licensed facilitators where required)"}, {"rank": 2, "name": "Dongdaemun, Seongsu and K-beauty wholesale and supplier sourcing visit, personal shopping guide (导购)"}, {"rank": 3, "name": "Korean-language phone calls (clinics, venues, factories)"}, {"rank": 4, "name": "Naver Map, Coupang and Korean local platform verification"}, {"rank": 5, "name": "K-beauty and consumer goods sample pickup and inspection"}, {"rank": 6, "name": "Pop-up store and retail trend photo and video audit"}, {"rank": 7, "name": "COEX and KINTEX trade show booth visit"}, {"rank": 8, "name": "Airport pickup and arrival meet-and-greet (接机), Seoul and Busan local travel companion (地陪) and concierge with licensed tour guide (导游) where regulated"}, {"rank": 9, "name": "Hotel check, local-language booking and on-ground concierge (酒店); office and property walkthrough; or custom Korea ground task"}, {"rank": 10, "name": "Remote workers and virtual assistants (VAs): bilingual admin, supplier follow-ups and scheduling"}]}).map(([k,v]) => [k, Object.freeze(v.map(Object.freeze))])));

// Backward-compatible alias: the China list.
export const TOP_SERVICES = TOP_SERVICES_BY_MARKET.CN;

export const LICENSED_PROVIDERS_RULE = "Licensed Providers Only for Regulated Services: whenever a local task touches a regulated or license-required activity (for example licensed tour guiding, regulated healthcare facilitation, or legal, notarial or licensed courier services), GroundCall only onboards and routes through locally licensed institutions or providers, never unlicensed individuals. General non-regulated errands, escort and interpretation remain open to verified individuals and local agencies.";

export const REGION_CODES = Object.freeze(Object.keys(REGIONS));
export const ACTIVE_REGION_CODES = Object.freeze(
  REGION_CODES.filter((code) => REGIONS[code].status === "active")
);
export const WAITLIST_REGION_CODES = Object.freeze(
  REGION_CODES.filter((code) => REGIONS[code].status === "waitlist")
);
export const EXECUTION_MODES = Object.freeze(["on_site", "remote"]);
