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

const SERVICE_CATEGORIES = {
  on_site_execution: { default_mode: "on_site" },
  local_outreach: { default_mode: "remote" },
  local_platform_verification: { default_mode: "remote" },
  custom_local_task: { default_mode: "on_site" }
};

const LEGACY_CATEGORY_ALIASES = {
  storefront_photo_check: "on_site_execution",
  supplier_factory_verification: "on_site_execution",
  sample_pickup_inspection: "on_site_execution",
  lawful_business_errand: "on_site_execution",
  local_phone_registry_check: "local_outreach"
};

const SERVICE_CATEGORY_IDS = Object.keys(SERVICE_CATEGORIES);

function resolveServiceCategory(category) {
  const id = typeof category === "string" ? category.trim().toLowerCase() : "";
  if (SERVICE_CATEGORIES[id]) return { id, legacy_alias: null };
  if (LEGACY_CATEGORY_ALIASES[id]) return { id: LEGACY_CATEGORY_ALIASES[id], legacy_alias: id };
  return null;
}

const BLOCKLIST_RULES = [
  {
    id: "PRIVATE_RESIDENCE_SURVEILLANCE",
    reason: "Private residences, residential addresses, or personal surveillance/stalking are prohibited.",
    patterns: [
      /\b(private\s+residence|home\s+address|residential\s+(house|apartment|condo|flat)|someone'?s\s+(house|home|apartment))\b/i,
      /\b(stalk|stalking|tailing|follow\s+(a\s+)?(person|him|her|them|my\s+(ex|wife|husband|partner))|surveillance|spy\s+on|covert\s+(photo|video|record)|track\s+(a\s+)?person)\b/i,
      /\b(ex-?partner|ex-?wife|ex-?husband|cheating\s+spouse|neighbor'?s\s+house)\b/i
    ]
  },
  {
    id: "RESTRICTED_FACILITY",
    reason: "Military, defense, police, customs, or restricted government facilities are prohibited.",
    patterns: [
      /\b(military\s+(base|facility|compound)|army\s+base|air\s+force\s+base|naval\s+base|defense\s+facility|classified\s+site)\b/i,
      /\b(embassy\s+interior|consulate\s+interior|police\s+station\s+interior|prison|detention\s+center|airport\s+tarmac|customs\s+restricted|nuclear\s+plant)\b/i
    ]
  },
  {
    id: "HARASSMENT_IMPERSONATION",
    reason: "Harassment, intimidation, or deceptive impersonation are prohibited.",
    patterns: [
      /\b(harass|harassment|intimidate|threaten|prank\s+call|spam\s+call|aggressive\s+debt\s+collection)\b/i,
      /\b(impersonate|pretend\s+to\s+be\s+(police|government|official|inspector|bank|lawyer|the\s+(owner|account\s+holder))|social\s+engineering|phishing|doxx?)\b/i
    ]
  },
  {
    id: "ILLEGAL_OR_CONTROLLED_GOODS",
    reason: "Illegal acts, weapons, narcotics, counterfeit goods, restricted goods, or controlled substances are prohibited.",
    patterns: [
      /\b(illegal|unlawful|firearm|weapon|ammunition|explosive|narcotic|illegal\s+drug|cocaine|meth|fentanyl|contraband|smuggl(e|ing)|bribe|bribery)\b/i,
      /\b(counterfeit|fake\s+luxury|replica\s+(watches|bags)|unlicensed\s+medicine|controlled\s+substance|hazardous\s+chemical|restricted\s+goods|ivory|endangered\s+species)\b/i
    ]
  },
  {
    id: "CASH_OR_CRYPTO_HANDOFF",
    reason: "Cash couriering, funds transfer, escrow, crypto settlement, currency exchange (FX), or bullion handoffs are prohibited.",
    patterns: [
      /\b(cash\s+(pickup|delivery|handoff|drop|courier)|physical\s+cash|money\s+mule|otc\s+crypto|crypto\s*\w*\s*(handoff|cash|transfer|payment)|gold\s+bullion)\b/i,
      /\b(open\s+a\s+bank\s+account|withdraw\s+cash|deposit\s+cash\s+for|hardware\s+wallet\s+transfer)\b/i,
      /\b(transfer\s+(funds|money)|wire\s+(funds|money)|send\s+money\s+on\s+behalf|pay\s+on\s+(my|our|their)\s+behalf|make\s+(a\s+)?payment\s+(for|on\s+behalf)|escrow|foreign\s+exchange|currency\s+exchange|fx\s+(trade|transfer|exchange)|underground\s+bank)\b/i
    ]
  },
  {
    id: "MEDICAL_OR_LEGAL_ADVICE",
    reason: "Licensed medical advice, legal representation, medical/legal/notarial sign-off, or fraudulent notarization are prohibited.",
    patterns: [
      /\b(medical\s+diagnosis|prescribe\s+(medicine|drugs)|clinical\s+treatment\s+advice|legal\s+representation|act\s+as\s+counsel)\b/i,
      /\b(forge\s+signature|fraudulent\s+notariz|fake\s+notary|falsify\s+(document|certificate)|notariz(e|ation)\s+on\s+behalf|notarial\s+(sign-?off|certificate)|medical\s+(sign-?off|certificate\s+on\s+behalf)|legal\s+sign-?off)\b/i
    ]
  },
  {
    id: "KYC_IDENTITY_BYPASS",
    reason: "Passing or bypassing KYC, real-name, or identity verification on behalf of another person or agent is prohibited.",
    patterns: [
      /\b(kyc|know[\s-]your[\s-]customer|real[\s-]?name\s+(verification|registration|authentication)|bypass\s+(identity|id|verification)|identity\s+(bypass|verification\s+on\s+behalf)|verify\s+(my|our|their)\s+(identity|id)\s+(for|on\s+behalf)|facial\s+(recognition|verification)\s+(for|on\s+behalf)|use\s+(your|runner'?s|their)\s+(id|identity|passport)\s+to\s+(register|verify|open))\b/i,
      /(实名认证|代实名|人脸识别验证)/
    ]
  },
  {
    id: "ACCOUNT_RENTAL_OR_LENDING",
    reason: "Renting, lending, borrowing, or buying personal WeChat, Alipay, bank, SIM, or phone accounts is prohibited.",
    patterns: [
      /\b(rent|rental|lend|lending|borrow|loan|buy|sell|lease)\b[\w\s,'-]{0,30}\b(wechat|alipay|bank|sim|phone\s+number|mobile\s+number)\s*(account|card|number)?s?\b/i,
      /\b(wechat|alipay|bank|sim)\s+(account|card)\s+(rental|lending|for\s+rent)\b/i,
      /(出租|出借|租用)(微信|支付宝|银行|手机卡|电话卡)/
    ]
  },
  {
    id: "UNAUTHORIZED_ACCOUNT_LOGIN",
    reason: "Logging in to accounts or using another party's credentials, passwords, or OTPs is prohibited.",
    patterns: [
      /\b(log\s*in(to)?\s+(to\s+)?(my|our|their|someone'?s|the\s+(customer|client)'?s?)\s+(\w+\s+)?account|login\s+(credentials|password)|use\s+(my|our|their)\s+(password|credentials|otp)|share\s+(the\s+)?(password|otp|verification\s+code)|account\s+takeover|bypass\s+(login|2fa|otp))\b/i
    ]
  },
  {
    id: "PRIVATE_DATA_SCRAPING",
    reason: "Scraping, harvesting, or buying private or personal data is prohibited.",
    patterns: [
      /\b(scrap(e|ing)\s+(private|personal|user)\s+(data|profiles|information|phone)|harvest\s+(personal|private|user)\s+(data|information)|personal\s+data\s+(of|from)\s+(individuals|users|customers)|private\s+(phone\s+numbers|id\s+numbers|profiles)\s+of|leak(ed)?\s+(personal|private)\s+(data|information)|buy\s+(personal|user)\s+data)\b/i
    ]
  }
];

function screenCompliance(category, description, location) {
  const resolved = resolveServiceCategory(category);
  if (!resolved) {
    return {
      allowed: false,
      decision: "REJECTED",
      service_category: null,
      matched_rules: ["UNLISTED_TASK_CATEGORY"],
      reason: `Category "${category || ""}" is not recognized. Use one of: ${SERVICE_CATEGORY_IDS.join(", ")}.`
    };
  }
  const desc = (description || "").trim();
  if (desc.length < 10) {
    return { allowed: false, decision: "REJECTED", service_category: resolved.id, matched_rules: ["INSUFFICIENT_TASK_DESCRIPTION"], reason: "Task description must be at least 10 characters." };
  }
  const combined = `${desc} ${location || ""}`;
  const matched = BLOCKLIST_RULES.filter((rule) => rule.patterns.some((re) => re.test(combined)));
  if (matched.length > 0) {
    return {
      allowed: false,
      decision: "REJECTED",
      service_category: resolved.id,
      legacy_alias: resolved.legacy_alias,
      matched_rules: matched.map((r) => r.id),
      reason: matched.map((r) => r.reason).join(" ")
    };
  }
  return {
    allowed: true,
    decision: "APPROVED",
    service_category: resolved.id,
    legacy_alias: resolved.legacy_alias,
    matched_rules: [],
    reason: `Passed strict blocklist screening under "${resolved.id}".${resolved.id === "custom_local_task" ? " Custom local tasks remain subject to operator review before dispatch." : ""}`
  };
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
  const resolved = resolveServiceCategory(input.task_category);
  const mode = region.modes[input.mode] ? input.mode : resolved.id === "custom_local_task" ? "on_site" : SERVICE_CATEGORIES[resolved.id].default_mode;
  const modeCfg = region.modes[mode];
  const hours = Math.max(0.5, Math.min(40, Number(input.estimated_hours) || 1));
  const billable = Math.max(Math.ceil(hours), modeCfg.min_hours);
  return {
    quotable: true,
    status: "active",
    region: region.code,
    region_name: region.name,
    route: region.route,
    city: input.city || region.cities[0],
    mode,
    task_category: input.task_category,
    service_category: resolved.id,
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
    required_evidence: resolved.id === "local_platform_verification"
      ? ["structured_json", "source_references", "english_summary"]
      : mode === "remote"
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
      badgeEl.textContent = "BLOCKED";
      summaryEl.textContent = res.compliance.reason;
    } else {
      badgeEl.className = "badge badge-active";
      badgeEl.textContent = `PASS · US$${res.pricing.subtotal_usd}`;
      summaryEl.textContent = `${res.region} (${res.city}) · ${res.mode} · ${res.pricing.billable_hours}h × US$${res.pricing.hourly_rate_usd}/hr = US$${res.pricing.subtotal_usd} (sandbox invoice approval).`;
    }
    outEl.textContent = JSON.stringify(res, null, 2);
  }

  regionEl.addEventListener("change", () => {
    syncCityPlaceholder();
    evaluate();
  });

  catEl.addEventListener("change", () => {
    const resolved = resolveServiceCategory(catEl.value);
    if (resolved) modeEl.value = SERVICE_CATEGORIES[resolved.id].default_mode;
    evaluate();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    evaluate();
  });

  form.addEventListener("input", () => {
    document.querySelectorAll("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", "false"));
  });

  const presets = {
    sg: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "on_site_execution",
      hours: 2,
      location: "Orchard Road retail showroom",
      desc: "Capture timestamped exterior storefront photos, posted opening hours, and unit signage."
    },
    cn: {
      region: "CN",
      city: "Shenzhen",
      mode: "on_site",
      category: "on_site_execution",
      hours: 3,
      location: "Bao'an Industrial Park, Shenzhen",
      desc: "Verify commercial electronics supplier warehouse exterior, business license plaque, and loading bay activity."
    },
    us: {
      region: "US",
      city: "",
      mode: "on_site",
      category: "on_site_execution",
      hours: 2,
      location: "San Francisco, CA",
      desc: "Check retail showroom exterior signage and operating hours for partner onboarding."
    },
    cn1688: {
      region: "CN",
      city: "Yiwu",
      mode: "remote",
      category: "local_platform_verification",
      hours: 1,
      location: "1688 supplier listing",
      desc: "Look up a 1688 supplier listing, record listed prices, MOQ, and supplier badges, and return structured JSON."
    },
    custom: {
      region: "CN",
      city: "Guangzhou",
      mode: "on_site",
      category: "custom_local_task",
      hours: 2,
      location: "Guangzhou wholesale market",
      desc: "Visit a wholesale market stall, confirm the stall operates, and collect the supplier's printed price list."
    },
    blocked: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "on_site_execution",
      hours: 2,
      location: "Online account registration portal",
      desc: "Complete KYC identity verification on behalf of an overseas agent using the runner's own ID."
    }
  };

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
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

/* ---------- Protocol terminal tabs + copy ---------- */
function copyText(text, btn) {
  const label = btn.querySelector("span");
  const done = () => {
    if (!label) return;
    const prev = label.textContent;
    label.textContent = "Copied";
    setTimeout(() => { label.textContent = prev; }, 1400);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); } catch (_) { /* clipboard unavailable */ }
  document.body.removeChild(ta);
}

function initProtocolTerminal() {
  const root = document.getElementById("protocol-terminal");
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll("[data-tab]"));
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });
  const copyBtn = document.getElementById("terminal-copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const active = root.querySelector('[role="tabpanel"]:not([hidden])');
      if (active) copyText(active.textContent.trim(), copyBtn);
    });
  }
}

/* ---------- Human | Agent view toggle ---------- */
function initViewToggle() {
  const buttons = Array.from(document.querySelectorAll(".view-btn[data-view]"));
  const human = document.getElementById("human-view");
  const agent = document.getElementById("agent-view");
  if (!buttons.length || !human || !agent) return;

  let llmsLoaded = false;
  const loadLlms = () => {
    if (llmsLoaded) return;
    const target = document.getElementById("agent-llms");
    fetch("/llms.txt")
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((t) => { target.textContent = t.trim(); llmsLoaded = true; })
      .catch(() => { target.textContent = "Open https://agents.talentpool.com.sg/llms.txt"; });
  };

  const setView = (view, updateHash) => {
    const isAgent = view === "agent";
    human.hidden = isAgent;
    agent.hidden = !isAgent;
    document.body.classList.toggle("is-agent-view", isAgent);
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === view)));
    if (isAgent) loadLlms();
    if (updateHash) {
      const url = new URL(window.location.href);
      url.hash = isAgent ? "agent" : "";
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    window.scrollTo(0, 0);
  };

  buttons.forEach((b) => b.addEventListener("click", () => setView(b.getAttribute("data-view"), true)));

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = document.getElementById(btn.getAttribute("data-copy"));
      if (el) copyText(el.textContent.trim(), btn);
    });
  });

  const fromHash = () => setView(window.location.hash === "#agent" ? "agent" : "human", false);
  window.addEventListener("hashchange", fromHash);
  fromHash();
}

document.addEventListener("DOMContentLoaded", () => {
  initProtocolTerminal();
  initViewToggle();
});
