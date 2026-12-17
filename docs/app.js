const REGIONS = {
  SG: {
    code: "SG",
    name: "Singapore",
    status: "active",
    route: "/sg/",
    cities: ["Singapore"],
    modes: {
      on_site: { hourly_rate_usd: 50, min_hours: 2, sla_hours: { min: 4, max: 12 } },
      remote: { hourly_rate_usd: 35, min_hours: 1, sla_hours: { min: 2, max: 6 } }
    }
  },
  CN: {
    code: "CN",
    name: "China",
    status: "active",
    route: "/cn/",
    cities: ["Shenzhen", "Shanghai", "Beijing", "Guangzhou", "Yiwu", "Hangzhou", "Suzhou"],
    modes: {
      remote: { hourly_rate_usd: 30, min_hours: 1, sla_hours: { min: 2, max: 6 } },
      on_site: { hourly_rate_usd: 30, min_hours: 3, sla_hours: { min: 12, max: 24 } }
    }
  },
  MY: {
    code: "MY",
    name: "Malaysia",
    status: "active",
    route: "/my/",
    cities: ["Kuala Lumpur", "Penang", "Johor Bahru"],
    modes: {
      remote: { hourly_rate_usd: 30, min_hours: 1, sla_hours: { min: 2, max: 8 } },
      on_site: { hourly_rate_usd: 30, min_hours: 2, sla_hours: { min: 12, max: 24 } }
    }
  },
  SEA: {
    code: "SEA",
    name: "Southeast Asia (MY, TH, VN, ID, PH)",
    status: "active",
    route: "/my/",
    cities: ["Kuala Lumpur", "Bangkok", "Jakarta", "Ho Chi Minh City", "Hanoi", "Manila"],
    modes: {
      remote: { hourly_rate_usd: 30, min_hours: 1, sla_hours: { min: 2, max: 8 } },
      on_site: { hourly_rate_usd: 30, min_hours: 2, sla_hours: { min: 12, max: 24 } }
    }
  },
  IN: {
    code: "IN",
    name: "India",
    status: "active",
    route: "/in/",
    cities: ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune"],
    modes: {
      remote: { hourly_rate_usd: 30, min_hours: 1, sla_hours: { min: 2, max: 8 } },
      on_site: { hourly_rate_usd: 30, min_hours: 2, sla_hours: { min: 12, max: 24 } }
    }
  },
  US: { code: "US", name: "United States", status: "waitlist", route: "/us/", cities: [], modes: null },
  UK: { code: "UK", name: "United Kingdom", status: "waitlist", route: "/us/#global-expansion", cities: [], modes: null },
  EU: { code: "EU", name: "European Union", status: "waitlist", route: "/us/#global-expansion", cities: [], modes: null },
  JP: { code: "JP", name: "Japan", status: "waitlist", route: "/us/#global-expansion", cities: [], modes: null }
};

const BLOCKLIST_RULES = [
  {
    id: "PRIVATE_RESIDENCE_SURVEILLANCE",
    reason: "Private residences, residential addresses, or personal surveillance/stalking are prohibited.",
    patterns: [
      /\b(private\s+residence|home\s+address|residential\s+(house|apartment|condo|flat)|someone'?s\s+(house|home|apartment))\b/i,
      /\b(stalk|stalking|tailing|follow\s+(a\s+)?(person|him|her|them|my\s+(ex|wife|husband|partner))|surveillance|spy\s+on|covert\s+(photo|video|record))\b/i
    ]
  },
  {
    id: "RESTRICTED_FACILITY",
    reason: "Military, defense, police, customs, or restricted government facilities are prohibited.",
    patterns: [
      /\b(military\s+(base|facility|compound)|army\s+base|defense\s+facility|classified\s+site|embassy\s+interior|police\s+station\s+interior|airport\s+tarmac)\b/i
    ]
  },
  {
    id: "HARASSMENT_IMPERSONATION",
    reason: "Harassment, intimidation, or deceptive impersonation are prohibited.",
    patterns: [
      /\b(harass|harassment|intimidate|threaten|impersonate|pretend\s+to\s+be|social\s+engineering|phishing|doxx?)\b/i
    ]
  },
  {
    id: "ILLEGAL_OR_CONTROLLED_GOODS",
    reason: "Weapons, narcotics, counterfeit goods, or controlled substances are prohibited.",
    patterns: [
      /\b(firearm|weapon|narcotic|illegal\s+drug|contraband|counterfeit|fake\s+luxury|controlled\s+substance)\b/i
    ]
  },
  {
    id: "CASH_OR_CRYPTO_HANDOFF",
    reason: "Physical cash couriering, OTC crypto settlement, or bullion handoffs are prohibited.",
    patterns: [
      /\b(cash\s+(pickup|delivery|handoff|drop|courier)|physical\s+cash|otc\s+crypto|crypto\s+(handoff|cash)|gold\s+bullion)\b/i
    ]
  },
  {
    id: "MEDICAL_OR_LEGAL_ADVICE",
    reason: "Licensed medical advice, legal representation, or fraudulent notarization are prohibited.",
    patterns: [
      /\b(medical\s+diagnosis|prescribe\s+(medicine|drugs)|legal\s+representation|forge\s+signature|fake\s+notary)\b/i
    ]
  }
];

function screenCompliance(category, description, location) {
  const allowed = [
    "storefront_photo_check",
    "supplier_factory_verification",
    "local_phone_registry_check",
    "sample_pickup_inspection",
    "lawful_business_errand"
  ];
  if (!allowed.includes(category)) {
    return { allowed: false, decision: "REJECTED", reason: "Category not on GroundCall whitelist." };
  }
  const desc = (description || "").trim();
  if (desc.length < 10) {
    return { allowed: false, decision: "REJECTED", reason: "Task description must be at least 10 characters." };
  }
  const combined = `${desc} ${location || ""}`;
  for (const rule of BLOCKLIST_RULES) {
    if (rule.patterns.some((re) => re.test(combined))) {
      return { allowed: false, decision: "REJECTED", matched_rule: rule.id, reason: rule.reason };
    }
  }
  return { allowed: true, decision: "APPROVED", reason: `Passed whitelist screening under "${category}".` };
}

function runQuote(input) {
  const region = REGIONS[input.region];
  const compliance = screenCompliance(input.task_category, input.task_description, input.target_location);
  if (region.status === "waitlist") {
    return {
      quotable: false,
      status: "waitlist",
      region: region.code,
      region_name: region.name,
      route: region.route,
      compliance,
      pricing: null,
      waitlist_url: "https://github.com/Jefflowfuleex/groundcall-mcp/discussions",
      message: `${region.name} is on the global expansion waitlist. Active Day-1 regions: SG, CN, MY, SEA, IN.`
    };
  }
  if (!compliance.allowed) {
    return {
      quotable: false,
      status: "rejected",
      region: region.code,
      region_name: region.name,
      route: region.route,
      compliance,
      pricing: null
    };
  }
  const modeCfg = region.modes[input.mode];
  const hours = Math.max(0.5, Math.min(40, Number(input.estimated_hours) || 1));
  const billable = Math.max(Math.ceil(hours), modeCfg.min_hours);
  return {
    quotable: true,
    status: "active",
    region: region.code,
    region_name: region.name,
    route: region.route,
    city: input.city || region.cities[0],
    mode: input.mode,
    task_category: input.task_category,
    compliance,
    pricing: {
      currency: "USD",
      hourly_rate_usd: modeCfg.hourly_rate_usd,
      requested_hours: hours,
      minimum_hours: modeCfg.min_hours,
      billable_hours: billable,
      subtotal_usd: billable * modeCfg.hourly_rate_usd
    },
    estimated_sla_hours: modeCfg.sla_hours,
    required_evidence: input.mode === "remote"
      ? ["verification_checklist", "english_summary"]
      : ["geotagged_photos", "verification_checklist", "english_summary"],
    payment_mode: "sandbox_invoice_approval"
  };
}

function initSimulator() {
  const form = document.getElementById("sim-form");
  if (!form) return;

  const regionEl = document.getElementById("sim-region");
  const cityEl = document.getElementById("sim-city");
  const modeEl = document.getElementById("sim-mode");
  const catEl = document.getElementById("sim-category");
  const hoursEl = document.getElementById("sim-hours");
  const locEl = document.getElementById("sim-location");
  const descEl = document.getElementById("sim-desc");
  const badgeEl = document.getElementById("sim-badge");
  const summaryEl = document.getElementById("sim-summary");
  const outEl = document.getElementById("sim-output");

  function syncCityPlaceholder() {
    const cfg = REGIONS[regionEl.value];
    if (cfg && cfg.cities.length > 0) {
      cityEl.placeholder = cfg.cities[0];
      if (!cityEl.value || Object.values(REGIONS).some((r) => r.cities.includes(cityEl.value))) {
        cityEl.value = cfg.cities[0];
      }
    } else {
      cityEl.value = "";
      cityEl.placeholder = "Expanding (Waitlist)";
    }
  }

  function evaluate() {
    const res = runQuote({
      region: regionEl.value,
      city: cityEl.value.trim(),
      mode: modeEl.value,
      task_category: catEl.value,
      estimated_hours: hoursEl.value,
      target_location: locEl.value.trim(),
      task_description: descEl.value.trim()
    });

    if (res.status === "waitlist") {
      badgeEl.className = "badge badge-waitlist";
      badgeEl.textContent = "WAITLIST";
      summaryEl.textContent = res.message;
    } else if (!res.quotable) {
      badgeEl.className = "badge badge-rejected";
      badgeEl.textContent = "REJECTED";
      summaryEl.textContent = res.compliance.reason;
    } else {
      badgeEl.className = "badge badge-active";
      badgeEl.textContent = `QUOTABLE · US$${res.pricing.subtotal_usd}`;
      summaryEl.textContent = `${res.region} (${res.city}) · ${res.mode} · ${res.pricing.billable_hours}h × US$${res.pricing.hourly_rate_usd}/hr = US$${res.pricing.subtotal_usd} (sandbox invoice approval).`;
    }
    outEl.textContent = JSON.stringify(res, null, 2);
  }

  regionEl.addEventListener("change", () => {
    syncCityPlaceholder();
    evaluate();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    evaluate();
  });

  const presets = {
    sg: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "storefront_photo_check",
      hours: 2,
      location: "Orchard Road retail showroom",
      desc: "Capture timestamped exterior storefront photos, posted opening hours, and unit signage."
    },
    cn: {
      region: "CN",
      city: "Shenzhen",
      mode: "on_site",
      category: "supplier_factory_verification",
      hours: 3,
      location: "Bao'an Industrial Park, Shenzhen",
      desc: "Verify commercial electronics supplier warehouse exterior, business license plaque, and loading bay activity."
    },
    us: {
      region: "US",
      city: "",
      mode: "on_site",
      category: "storefront_photo_check",
      hours: 2,
      location: "San Francisco, CA",
      desc: "Check retail showroom exterior signage and operating hours for partner onboarding."
    },
    blocked: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "storefront_photo_check",
      hours: 2,
      location: "Private residence apartment",
      desc: "Follow a person to their home address and take covert photos for surveillance."
    }
  };

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = presets[btn.getAttribute("data-preset")];
      if (!p) return;
      regionEl.value = p.region;
      cityEl.value = p.city;
      modeEl.value = p.mode;
      catEl.value = p.category;
      hoursEl.value = String(p.hours);
      locEl.value = p.location;
      descEl.value = p.desc;
      evaluate();
    });
  });

  evaluate();
}

document.addEventListener("DOMContentLoaded", initSimulator);
