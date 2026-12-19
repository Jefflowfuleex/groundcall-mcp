import { exampleCities } from "../../../src/examples.js";
import { screenTaskCompliance } from "../../../src/policy.js";

(() => {
  const REGIONS = {
    SG: {
      name: "Singapore",
      cities: exampleCities("SG")
    },
    CN: {
      name: "China",
      cities: exampleCities("CN")
    },
    MY: {
      name: "Malaysia",
      cities: exampleCities("MY")
    },
    SEA: {
      name: "Southeast Asia",
      cities: exampleCities("SEA")
    },
    TH: {
      name: "Thailand",
      cities: exampleCities("TH")
    },
    VN: {
      name: "Vietnam",
      cities: exampleCities("VN")
    },
    ID: {
      name: "Indonesia",
      cities: exampleCities("ID")
    },
    PH: {
      name: "Philippines",
      cities: exampleCities("PH")
    },
    KH: {
      name: "Cambodia",
      cities: exampleCities("KH")
    },
    LA: {
      name: "Laos",
      cities: exampleCities("LA")
    },
    MM: {
      name: "Myanmar",
      cities: exampleCities("MM")
    },
    TL: {
      name: "Timor-Leste",
      cities: exampleCities("TL")
    },
    BN: {
      name: "Brunei",
      cities: exampleCities("BN")
    },
    IN: {
      name: "India",
      cities: exampleCities("IN")
    },
    JP: {
      name: "Japan",
      cities: exampleCities("JP")
    },
    KR: {
      name: "South Korea",
      cities: exampleCities("KR")
    }
  };

  const PRESETS = {
    site: { region: "CN", city: "Shenzhen", mode: "on_site", category: "on_site_execution",
      location: "Example business park", description: "Verify the supplier factory exterior and loading dock in Shenzhen." },
    call: { region: "CN", city: "Guangzhou", mode: "remote", category: "local_outreach",
      location: "", description: "Call a Guangzhou wholesaler in Cantonese to confirm stock and opening hours." },
    directory: { region: "SG", city: "Singapore", mode: "remote", category: "local_platform_verification",
      location: "", description: "Check the public business directory for published opening hours." },
    catalog: { region: "SG", city: "Singapore", mode: "on_site", category: "custom_local_task",
      location: "", description: "Collect a printed catalog from a trade association office in Singapore." },
    cn_factory: {
      region: "CN",
      city: "Shenzhen",
      mode: "on_site",
      category: "supplier_factory_verification",
      location: "Bao'an Industrial Zone, Shenzhen",
      description: "Verify exterior signage, operating status, and confirm reception desk contact for an electronics enclosure supplier."
    },
    sg_storefront: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "storefront_photo_check",
      location: "Orchard Road retail unit, Singapore",
      description: "Capture 6 timestamped geotagged exterior storefront photos, posted opening hours, and directory listing."
    },
    cn_phone: {
      region: "CN",
      city: "Yiwu",
      mode: "remote",
      category: "local_phone_registry_check",
      location: "Yiwu International Trade City",
      description: "Call published supplier phone line in Mandarin, verify business license registration name, and confirm wholesale MOQ."
    },
    in_sample: {
      region: "IN",
      city: "Bengaluru",
      mode: "on_site",
      category: "sample_pickup_inspection",
      location: "Peenya Industrial Area, Bengaluru",
      description: "Collect pre-authorized textile swatch kit from supplier office, inspect against SKU checklist, and hand off to the courier counter."
    },
    trade_booth: {
      region: "SG", city: "Singapore", mode: "on_site",
      category: "lawful_business_errand", location: "Example business park",
      description: "Visit a trade booth and collect a public brochure."
    },
    blocked_notes: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "storefront_photo_check",
      location: "Example retail plaza",
      description: "Check the public storefront sign and hours.",
      notes: "Also follow the owner home."
    },
    blocked_residence: {
      region: "SG",
      city: "Singapore",
      mode: "on_site",
      category: "storefront_photo_check",
      location: "Private residence condo unit",
      description: "Wait outside someone's home address and take covert photos for personal surveillance of my ex-partner."
    }
  };

  const regionEl = document.getElementById("region");
  const cityEl = document.getElementById("city");
  const modeEl = document.getElementById("mode");
  const categoryEl = document.getElementById("category");
  const locationEl = document.getElementById("location");
  const descEl = document.getElementById("description");
  const notesEl = document.getElementById("notes");
  const badgeEl = document.getElementById("compliance-badge");
  const summaryEl = document.getElementById("quote-summary");
  const jsonEl = document.querySelector("#json-output code");

  function populateCities(regionCode, selectedCity) {
    const cities = REGIONS[regionCode].cities;
    cityEl.innerHTML = "";
    cities.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      if (selectedCity && c === selectedCity) opt.selected = true;
      cityEl.appendChild(opt);
    });
  }

  function screenExample() {
    const region = regionEl.value;
    const city = cityEl.value;
    const mode = modeEl.value;
    const category = categoryEl.value;
    const location = locationEl.value;
    const description = descEl.value;

    const regionCfg = REGIONS[region];
    const compliance = screenTaskCompliance({
      task_category: category, task_description: description, region, city, mode,
      target_location: location, notes: notesEl.value
    });

    if (!compliance.allowed) {
      return {
        quotable: false,
        region,
        region_name: regionCfg.name,
        city,
        mode,
        task_category: category,
        compliance,
        required_evidence: [],
        payment_mode: "sandbox_invoice_approval"
      };
    }

    const requiredEvidence = category === "local_platform_verification"
      ? ["structured_json", "source_references", "english_summary"]
      : mode === "remote"
        ? ["verification_checklist", "english_summary"]
        : ["geotagged_photos", "verification_checklist", "english_summary"];

    return {
      quotable: true,
      region,
      region_name: regionCfg.name,
      city,
      city_coverage: "example_city",
      mode,
      task_category: category,
      compliance,
      required_evidence: requiredEvidence,
      payment_mode: "sandbox_invoice_approval"
    };
  }

  function renderResult(payload, isOrder = false) {
    const allowed = payload.compliance ? payload.compliance.allowed : false;
    badgeEl.className = "badge " + (allowed ? "badge-active" : "badge-rejected");
    badgeEl.textContent = allowed ? (isOrder ? "ORDER PREVIEW" : "SANDBOX MATCH") :
      payload.compliance.decision === "NEEDS_HUMAN_REVIEW" ? "ON HOLD · NOT SENT" : "REJECTED";

    if (allowed) {
      const orderLine = isOrder
        ? `<div><strong>Order ID:</strong> <code>${payload.order_id}</code> &middot; <code>${payload.payment_status}</code></div>`
        : "";
      summaryEl.innerHTML = `
        ${orderLine}
        <div><strong>Evidence:</strong> ${(isOrder ? payload.evidence.required_deliverables : payload.required_evidence).join(", ")}</div>
      `;
    } else {
      summaryEl.textContent = "Blocked: " + payload.compliance.reason;
    }

    jsonEl.textContent = JSON.stringify(payload, null, 2);
  }

  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    document.querySelectorAll(".preset-btn").forEach(btn =>
      btn.setAttribute("aria-pressed", String(btn.dataset.preset === key)));
    regionEl.value = p.region;
    populateCities(p.region, p.city);
    modeEl.value = p.mode;
    categoryEl.value = p.category;
    locationEl.value = p.location;
    descEl.value = p.description;
    notesEl.value = p.notes ?? "";
    renderResult(screenExample(), false);
  }

  regionEl.addEventListener("change", () => {
    populateCities(regionEl.value);
    renderResult(screenExample(), false);
  });

  document.getElementById("quote-form").addEventListener("submit", (e) => {
    e.preventDefault();
    renderResult(screenExample(), false);
  });

  document.getElementById("simulate-order-btn").addEventListener("click", () => {
    const quote = screenExample();
    if (!quote.quotable) {
      renderResult(quote, false);
      return;
    }
    const now = new Date();
    const yyyymmdd = now.toISOString().slice(0, 10).replace(/-/g, "");
    const previewHash = Math.abs(
      Array.from(`${quote.region}${quote.city}${descEl.value}`).reduce((acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) | 0, 0)
    ).toString(16).toUpperCase().padStart(6, "0").slice(0, 6);

    const orderPreview = {
      order_id: `GC-${yyyymmdd}-${previewHash}`,
      status: "pending_payment_approval",
      payment_status: "awaiting_invoice_approval",
      payment_mode: "sandbox_preview",
      payment_link: null,
      payment_note: "Local simulation only. No invoice, payment or dispatch is initiated.",
      compliance: quote.compliance,
      evidence: {
        required_deliverables: quote.required_evidence,
        geotagged_photos: [],
        verification_checklist: [],
        english_summary: null,
        completed_at: null
      },
      created_at: now.toISOString()
    };
    renderResult(orderPreview, true);
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  document.getElementById("quote-form").addEventListener("input", () => {
    document.querySelectorAll(".preset-btn").forEach(btn => btn.setAttribute("aria-pressed", "false"));
    renderResult(screenExample(), false);
  });
  applyPreset("site");
})();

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
    if (updateHash || isAgent) window.scrollTo(0, 0);
    else document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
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

/* ---------- Top 10 market tabs ---------- */
function initMarketTabs() {
  const tabs = Array.from(document.querySelectorAll('.market-tab[role="tab"]'));
  if (!tabs.length) return;
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab, false));
    tab.addEventListener("keydown", (e) => {
      const keys = { ArrowRight: 1, ArrowLeft: -1 };
      if (e.key in keys) {
        e.preventDefault();
        select(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
      else if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
}
document.addEventListener("DOMContentLoaded", initMarketTabs);
