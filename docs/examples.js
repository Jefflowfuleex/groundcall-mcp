// Entire examples are allowed, never substrings or text appended to an example.
const descriptions = {
  on_site_execution: [
    "Verify the supplier factory exterior and loading dock in Shenzhen.",
    "核对深圳供应商工厂的公开招牌和装卸区。",
    "Visit a named supplier factory or warehouse, confirm it operates, and photograph exterior, signage, and loading area.",
    "Visit a retail store, record shelf availability and posted price tags for listed products.",
    "Capture timestamped exterior photos of a public commercial storefront, signage, and opening hours.",
    "Visit an exhibitor booth at a trade show, collect public brochures and catalogs, and photograph the booth.",
    "Collect an authorized commercial sample, photograph and inspect it against a checklist, and drop it at a courier.",
    "Deliver or collect a sealed commercial document set at a business office and confirm receipt.",
    "Photograph construction or fit-out progress at a commercial site from public or authorized vantage points."
  ],
  local_outreach: [
    "Call the Shenzhen supplier in Mandarin to confirm MOQ and current unit price.",
    "Message the supplier business WeChat to request a written quote and confirm stock.",
    "致电供应商公开业务电话确认库存。",
    "Call a Shenzhen supplier in Mandarin to confirm MOQ, lead time, and current unit price.",
    "Call a Guangzhou wholesaler in Cantonese to confirm stock and opening hours.",
    "Call a Kuala Lumpur or Bengaluru business in English, Malay, or Hindi to confirm a quotation.",
    "Message a supplier's published business WeChat to request a written quote and confirm stock.",
    "Message a supplier's published business WhatsApp to request a written quote and confirm stock.",
    "Call a business to confirm or reschedule a scheduled meeting, viewing, or pickup appointment.",
    "Confirm that a company's published phone number and address reach the named business."
  ],
  local_platform_verification: [
    "Look up a 1688 supplier listing and record listed prices, MOQ, and supplier badges.",
    "Check a Dianping business listing for address, opening hours, and public rating.",
    "Check the public business directory for published opening hours.",
    "查阅公开企业登记资料并记录营业状态。",
    "Look up a 1688 supplier listing, record listed prices, MOQ, and supplier badges, and return structured JSON.",
    "Summarize public Xiaohongshu posts about a brand or product with links and dates.",
    "Look up a company in a public corporate registry and record registration status and business scope.",
    "Check a local business directory or map listing for address, phone, and operating status.",
    "Compile publicly posted prices from local platform listings for a product category."
  ],
  medical_escort: [
    "Accompany a visiting client to a hospital appointment in Guangzhou, help with registration logistics, and interpret between Mandarin and English.",
    "陪同客户到广州医院就诊，协助挂号流程并提供普通话翻译。",
    "Pick up an authorized over-the-counter item from a pharmacy for a visiting client."
  ],
  travel_companion: [
    "Meet and greet a visiting business traveller at Changi Airport and coordinate the hotel transfer.",
    "Check a restaurant reservation and confirm the venue booking for a visiting business delegation in Bangkok.",
    "Guide a visiting business delegation between scheduled meetings and confirm each venue address in Shanghai.",
    "在樟宜机场迎接来访的商务旅客，并协助安排酒店接送。"
  ],
  remote_va: [
    "Follow up with the Shenzhen supplier by email on the pending written quote and update the order schedule.",
    "远程协助整理供应商报价表并跟进订单进度。",
    "Update the public product listing details in the supplier back office using the approved product sheet.",
    "Prepare a bilingual product specification sheet from the supplier public catalog."
  ],
  custom_local_task: [
    "Visit a Guangzhou wholesale market stall and collect the supplier printed price list.",
    "Collect a printed catalog from a trade association office in Mumbai.",
    "Confirm with a Hangzhou supplier whether a discontinued part is still available.",
    "到展会服务台领取公开的参展商目录。",
    "Collect a printed catalog from a trade association office in Singapore."
  ],

  storefront_photo_check: [
    "Verify retail showroom signage and operating hours in Bangkok.",
    "Verify commercial storefront signage in Kuala Lumpur.",
    "Photograph retail showroom exterior and unit directory in Singapore.",
    "Check commercial storefront exterior signage in San Francisco.",
    "Check commercial retail storefront exterior signage and hours.",
    "Capture timestamped exterior storefront photos at Orchard Road showroom.",
    "Check the public storefront sign and hours.",
    "Photograph Orchard Road retail storefront signage and hours.",
    "Photograph BKC commercial showroom exterior signage and operating hours.",
    "Capture 6 timestamped geotagged exterior storefront photos, posted opening hours, and directory listing.",
    "拍摄门店招牌和营业时间，确认店铺仍在营业"
  ],
  supplier_factory_verification: [
    "Verify supplier warehouse exterior and company signage in Yiwu.",
    "Inspect commercial factory exterior and loading dock in Shenzhen.",
    "Verify exterior signage, operating status, and confirm reception desk contact for an electronics enclosure supplier.",
    "Verify supplier industrial park building exterior and reception contact.",
    "Verify supplier exterior signage and confirm office presence in Bao'an.",
    "确认供应商工厂的公开招牌和营业时间"
  ],
  local_phone_registry_check: [
    "Call the published business number and confirm the company operates.",
    "Call Shenzhen electronics supplier and verify public registration details.",
    "Call the published business number to verify registration.",
    "Call published Mandarin business line and confirm corporate registration.",
    "Call published supplier phone line in Mandarin, verify business license registration name, and confirm wholesale MOQ.",
    "Call the published business number and check registration",
    "Call the published business number and check registration status"
  ],
  sample_pickup_inspection: [
    "Pick up authorized commercial textile sample in Bengaluru and photograph.",
    "Collect a sample of packaging from the supplier showroom.",
    "Collect commercial packaging sample from supplier showroom and inspect.",
    "Collect pre-authorized textile swatch kit from supplier office, inspect against SKU checklist, and hand off to the courier counter."
  ],
  lawful_business_errand: [
    "Visit a trade booth and collect a public brochure.",
    "Visit trade expo booth and collect official product catalog."
  ]
};

const cities = {
  SG: ["Singapore"],
  CN: ["Shenzhen", "Shanghai", "Beijing", "Guangzhou", "Yiwu", "Hangzhou", "Suzhou"],
  MY: ["Kuala Lumpur", "Penang", "Johor Bahru"],
  SEA: ["Kuala Lumpur", "Bangkok", "Ho Chi Minh City", "Hanoi", "Jakarta", "Manila", "Phnom Penh", "Vientiane", "Yangon", "Dili", "Bandar Seri Begawan"],
  TH: ["Bangkok", "Chiang Mai"],
  VN: ["Ho Chi Minh City", "Hanoi", "Da Nang"],
  ID: ["Jakarta", "Surabaya", "Bali"],
  PH: ["Manila", "Cebu"],
  KH: ["Phnom Penh", "Siem Reap"],
  LA: ["Vientiane"],
  MM: ["Yangon", "Mandalay"],
  TL: ["Dili"],
  BN: ["Bandar Seri Begawan"],
  JP: ["Tokyo", "Osaka", "Nagoya", "Kyoto", "Fukuoka"],
  KR: ["Seoul", "Busan", "Incheon"],
  IN: ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Chennai", "Pune"]
};

export function exampleCities(region) {
  return typeof region === "string" && Object.hasOwn(cities, region) ? [...cities[region]] : [];
}

const locations = new Set(["", "Example business park", "Example showroom", "Example retail plaza",
  "Bao'an Industrial Zone, Shenzhen", "Orchard Road retail unit, Singapore", "Yiwu International Trade City",
  "Peenya Industrial Area, Bengaluru"]);
const notes = new Set(["", "Use the public entrance.", "Morning", "Evening"]);
const references = /^(?:(?:custom|demo-idem|agent-run|mcp-test|sample|idem-shenzhen)-[0-9]{1,12}|k[0-9]{1,12}|[a-f0-9]{32})$/;

export function descriptionExamples(category) {
  return Object.hasOwn(descriptions, category) ? [...descriptions[category]] : [];
}

export function isExample(input) {
  return descriptionExamples(input.task_category).includes(input.task_description)
    && (!input.city || exampleCities(input.region).includes(input.city))
    && locations.has(input.target_location ?? "")
    && notes.has(input.notes ?? "")
    && !input.address && !input.purpose
    && [input.requester_reference, input.idempotency_key].every(value => !value || references.test(value));
}
