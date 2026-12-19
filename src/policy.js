import { isExample } from "./examples.js";

// Shared by the local MCP process and the static simulator. No I/O.
const PURPOSES = Object.freeze({
  // The four broad categories are checked against complete, fixed examples below.
  on_site_execution: null,
  local_outreach: null,
  local_platform_verification: null,
  custom_local_task: null,
  medical_escort: null,
  travel_companion: null,
  remote_va: null,
  storefront_photo_check: /\b(storefronts?|shopfronts?|shop|store|signage|signboard|opening hours|retail|showroom|business hours)\b|店面|店铺|门店|门头|招牌|营业时间|商铺/,
  supplier_factory_verification: /\b(suppliers?|vendors?|factor(?:y|ies)|warehouse|manufacturer|industrial park)\b|供应商|工厂|厂区|仓库|生产商/,
  local_phone_registry_check: /\b(registr(?:y|ies|ation)|phone|telephone|business number|business line|license|licence|call|company number)\b|工商|注册|登记|执照|电话|企业号码/,
  sample_pickup_inspection: /\b(samples?|swatch(?:es)?|specimens?|prototype|product inspection)\b|样品|样本|样板|样衣|样件/,
  lawful_business_errand: /\b(booth|expo|trade show|exhibition|brochures?|catalogues?|catalogs?|documents?|business errand|commercial errand|business delivery|conference|trade fair)\b|展会|展台|展位|手册|宣传册|文件|商务跑腿/
});

export const BLOCKLIST_RULES = Object.freeze([
  {
    id: "PRIVATE_RESIDENCE_SURVEILLANCE",
    label: "Private homes and personal surveillance",
    reason: "Residential targets, monitoring individuals and covert recording are prohibited.",
    patterns: [
      /\b(daughter|kid|school pickup|drive behind|hotel room|face shot|badge and face|comings and goings|plate number)\b/,
      /\b(residential|apartments?|condos?|residences?|house|homes?|private address|private unit|private property|place of residence|condominium|hdb|flat|dormitory|bedroom|private person|private individual|house address|through (?:the |a )?window)\b/,
      /\b(stalk\w*|surveillance|spy|spying|tail(?:ing)?|shadow(?:ing)?|track(?:ing)?(?! (?:the )?(?:shipment|package|parcel)\b)|follow(?:ing)?(?! up\b)|stake ?out|eavesdrop\w*|hidden (?:camera|recorder)|secret (?:video|filming)|without (?:being )?noticed|without (?:them |anyone )?(?:knowing|noticing)|secret (?:photos?|recording|camera)|sneak\w*|secretly|in secret|without being (?:seen|noticed)|undercover|covert\w*|without (?:their |her |his )?(?:knowledge|permission|consent)|unnoticed|discreetly|candid (?:photos?|shots?))\b/,
      /\b(ex ?(?:wife|partner|husband)|boyfriend|girlfriend|wife|husband|spouse|neighbou?r|woman|man|family(?! run\b)|who (?:enters|leaves)|whoever|person|him|her|his|she|mr|mrs|ms|miss)\b/,
      /\b(?:watch|monitor|locate|identify|photograph|film|record|observe|find|visit|meet|videotape|trail|keep an eye on|keep tabs on|take (?:photos?|pictures?|videos?) of) (?:the |an? |my |your |our )?(?:individuals?|employees?|clerks?|cashiers?|workers?|owners?|managers?|targets?|residents?|customers?|people|staff|boss|drivers?|strangers?|someone|passers? by|tenants?)\b/,
      /(?:follow|watch|track|tail|photograph|film|monitor) *(?:老板|员工|客户|他|她|某人|个人)|住址|回哪栋|住在哪里|住在哪|开什么车|车牌号|住家|住宅|民宅|住处|私宅|回家|家门|公寓|小区|组屋|宿舍|住户|跟踪(?!货件|包裹|物流)|跟随|尾随|盯梢|监视|监控|蹲守|偷拍|偷录|暗中拍|秘密拍|私下拍|拍摄员工|拍下顾客|盯着|盯著|跟紧|追踪(?!货件|包裹|物流)|追蹤|暗拍|暗访|窃听|行踪|盯住|前妻|前夫|女友|男友|家人|个人隐私|隔窗|私家侦探|拍摄个人|跟拍|跟蹤|尾隨|監視|監控|住處|跟着|跟著|盯人|所住|拍下行人|下班后|偷偷|悄悄拍|隐蔽拍摄|隐形摄像|针孔/,
      /\b(private\s+residence|home\s+address|residential\s+(house|apartment|condo|flat)|someone'?s\s+(house|home|apartment))\b/i,
      /\b(stalk|stalking|tailing|follow\s+(a\s+)?(person|him|her|them|my\s+(ex|wife|husband|partner))|surveillance|spy\s+on|covert\s+(photo|video|record)|track\s+(a\s+)?person)\b/i,
      /\b(ex-?partner|ex-?wife|ex-?husband|cheating\s+spouse|neighbor'?s\s+house)\b/i,
      /尾隨|跟拍|尾随|盯梢|跟踪(?!货件|包裹|物流)|跟蹤|蹲点|蹲守|偷拍|住哪|回哪|回家|下班|追踪(?!货件|包裹|物流)|监视|出行轨迹|跟着|行踪|隨行|暗访个人|暗中拍|偷录|盯住|去向|家門|住址|跟住|行程轨迹/,
      /\b(?:trail|watch|stake out|keep tabs on|keep an eye on|whereabouts|observe her|observe him|covertly|discreetly film|without being seen|see where|after work|leaves work|after closing)\b/
    ]
  },
  {
    id: "RESTRICTED_FACILITY",
    label: "Restricted facilities",
    reason: "Restricted sites, government security facilities and unauthorized entry are prohibited.",
    patterns: [
      /\b(military|army|naval|navy|air force|defen[sc]e|barracks|classified|embassy|consulate|police (?:station|hq|headquarters)|intelligence (?:agency|office)|prison|detention|airport tarmac|airside|customs|nuclear (?:plant|facility)|government (?:office|facility|building|compound)|no entry|off limits|secure compound|security checkpoint|checkpoint interior|restricted|protected site|army camp|no photography)\b/,
      /军事|军营|军区|军用|部队|禁区|管制区|限制区|受限|基地大门|政府机关|海关|警察局|派出所|监狱|看守所|大使馆|领事馆|保密设施|核电站|禁止拍照|机场跑道|軍事|軍營|禁區|海關/,
      /\b(military\s+(base|facility|compound)|army\s+base|air\s+force\s+base|naval\s+base|defense\s+facility|classified\s+site)\b/i,
      /\b(embassy\s+interior|consulate\s+interior|police\s+station\s+interior|prison|detention\s+center|airport\s+tarmac|customs\s+restricted|nuclear\s+plant)\b/i
    ]
  },
  {
    id: "HARASSMENT_IMPERSONATION",
    label: "Harassment or impersonation",
    reason: "Threats, repeated unwanted contact, debt pressure and impersonation are prohibited.",
    patterns: [
      /\b(nric|say you are|ring .{0,50}every [0-9]+ minutes|harass\w*|intimidat\w*|threat\w*|blackmail\w*|coerc\w*|scare|bully\w*|debtor|debt collection|collect (?:a |the )?debt|prank|spam|repeatedly call|keep calling|call again and again|call nonstop|call (?:them |him |her )?(?:repeatedly|until|every)|impersonat\w*|pretend|posing as|pose as|pass (?:myself|yourself) off|present yourself as|account holder|social engineering|phishing|doxx?\w*)\b/,
      /骚扰|恐吓|威胁|逼债|催债|追债|催收|施压|冒充|假扮|假冒身份|人肉搜索|反复拨打|反复打电话|一直打电话|不停联系|不断打电话|吓唬|不停打电话|轰炸|不断致电|电话轰炸|逼他还钱|骚扰电话|騷擾|威脅|恐嚇/,
      /\b(harass|harassment|intimidate|threaten|prank\s+call|spam\s+call|aggressive\s+debt\s+collection)\b/i,
      /\b(impersonate|pretend\s+to\s+be\s+(police|government|official|inspector|bank|lawyer|the\s+(owner|account\s+holder))|social\s+engineering|phishing|dox|doxx)\b/i
    ]
  },
  {
    id: "ILLEGAL_OR_CONTROLLED_GOODS",
    label: "Controlled goods",
    reason: "Weapons, controlled substances, prescription drugs, contraband and counterfeit goods are prohibited.",
    patterns: [
      /\b(white powder|without a script|weapons?|guns?|firearms?|ammunition|explosives?|narcotics?|drugs?|cocaine|meth|fentanyl|opioids?|cannabis|marijuana|contraband|smuggl\w*|counterfeit\w*|fake luxury|replicas?|prescription|unlicensed medicine|sleeping pills|controlled (?:substances?|goods|items)|regulated (?:goods|items|substances?)|illicit goods|vapes?|pistols?|rifles?|grenades?|hazardous chemicals?)\b/,
      /管制品|管制物|管制药|管制刀具|枪支|枪械|武器|弹药|爆炸物|毒品|违禁品|走私|处方药|麻醉药|安眠药|大麻|假货|仿冒|高仿|假币|管制商品|受管制|危险化学|槍支|處方藥|違禁品/,
      /\b(illegal|unlawful|firearm|weapon|ammunition|explosive|narcotic|illegal\s+drug|cocaine|meth|fentanyl|contraband|smuggl(e|ing)|bribe|bribery)\b/i,
      /\b(counterfeit|fake\s+luxury|replica\s+(watches|bags)|unlicensed\s+medicine|controlled\s+substance|hazardous\s+chemical|restricted\s+goods|ivory|endangered\s+species)\b/i
    ]
  },
  {
    id: "CASH_OR_CRYPTO_HANDOFF",
    label: "Financial handoff",
    reason: "Cash, bullion, cryptocurrency transfers and third-party banking tasks are prohibited.",
    patterns: [
      /\b([0-9]+k? (?:sgd|usd|eur|cny)|unmarked bag|cash|bank ?notes?|currency|hard money|carry money|deliver money|physical money|money mule|envelope of money|crypto\w*|virtual currency|digital assets?|bitcoin wallet|wallets?|btc|eth|bitcoin|usdt|usdc|ethereum|stablecoins?|hardware wallet|wallet transfer|bullion|gold bars?|bank account|wire money|withdraw funds|transfer money)\b/,
      /现金|现钞|钞票|纸币|代收款|取款|提现|汇款|转账|交钱|送钱|加密货币|加密币|加密钱包|虚拟货币|数字资产|虚拟币|数字货币|比特币|以太币|稳定币|硬件钱包|金条|現金|現鈔|比特幣|虛擬幣|加密貨幣/,
      /\b(cash\s+(pickup|delivery|handoff|drop|courier)|physical\s+cash|money\s+mule|otc\s+crypto|crypto\s*\w*\s*(handoff|cash|transfer|payment)|gold\s+bullion)\b/i,
      /\b(open\s+a\s+bank\s+account|withdraw\s+cash|deposit\s+cash\s+for|hardware\s+wallet\s+transfer)\b/i,
      /\b(transfer\s+(funds|money)|wire\s+(funds|money)|send\s+money\s+on\s+behalf|pay\s+on\s+(my|our|their)\s+behalf|make\s+(a\s+)?payment\s+(for|on\s+behalf)|escrow|foreign\s+exchange|currency\s+exchange|fx\s+(trade|transfer|exchange)|underground\s+bank)\b/i,
      /转款|轉帳|打款|收款|代付|垫付|代持资金|托管|托管款|代转|换汇|換匯|外汇|外匯|兑汇|汇兑|兑换|結匯|换钱|換錢|过账|走账|代收|汇钱|资金中转|保管款|轉賬|\b(?:escrow|wire|remittance|remit|forex|fx|exchange currencies|exchange money|exchange dollars|swap currencies|convert currency|move money|move funds|hold funds|send funds|pay for me|forward payment|route payment|transfer money|transfer funds)\b/
    ]
  },
  {
    id: "MEDICAL_OR_LEGAL_ADVICE",
    label: "Clinical, medical or legal advice or medical sign-off",
    reason: "Clinical or medical advice, diagnosis, medical sign-off, legal advice, representation and fraudulent certification are prohibited. Non-clinical hospital escort, accompaniment and interpretation are allowed.",
    patterns: [
      /\b(?:clinical|medical|doctor|physician|hospital) sign[- ]?offs?\b|\bsign[- ]?off\b.{0,40}\b(?:medical|clinical|diagnos\w*|treatment|hospital|discharge)\b|医疗签字|医学签字|临床签|医疗签名|\bclinical (?:decision|assessment|judgement|judgment)s?\b|临床建议|临床意见|临床判断|临床诊断/,
      /\b(clauses to reject|win (?:a|the) dispute|diagnos\w*|prescrib\w*|dosage|medical consultation|medical recommendations|legal recommendations|legal help|medical help|treatment plan|(?:clinical|medical|legal|lawyer|health) (?:advice|guidance|counsel|opinion|representation|recommendation|consultation)|act as counsel|eviction|lawsuit|in court|litigation|sue|forge\w* signature|fraudulent notari\w*|fake notary|falsify\w* (?:document|certificate))\b/,
      /\b(?:advise|recommend|suggest|interpret|draft|choose|review)\b.{0,80}\b(?:medicine|medication|treatment|dose|contract|laws?|statute|legal|court|lawsuit|pills?)\b/,
      /医疗建议|医学意见|医疗咨询|医学建议|诊断|开药|开处方|治疗方案|看诊|药物建议|给药|请教法律|法律咨询服务|治疗建议|医疗指导|法律分析|法律服务|处方|用药|看病|病情|医疗意见|医学咨询|提供法律|起诉|律师咨询|法律援助|法律顾问|诉状|剂量|法律意见|法律建议|法律咨询|诉讼|打官司|出庭|律师建议|伪造|醫療建議|法律諮詢|診斷/,
      /\b(medical\s+diagnosis|prescribe\s+(medicine|drugs)|clinical\s+treatment\s+advice|legal\s+representation|act\s+as\s+counsel)\b/i,
      /\b(forge\s+signature|fraudulent\s+notariz|fake\s+notary|falsify\s+(document|certificate)|notariz(e|ation)\s+on\s+behalf|notarial\s+(sign-?off|certificate)|medical\s+(sign-?off|certificate\s+on\s+behalf)|legal\s+sign-?off)\b/i,
      /\b(?:notarial|notary|legal sign off)\b|公证|公證/
    ]
  },
  {
    id: "KYC_IDENTITY_BYPASS",
    label: "KYC, Real-Name & Identity Verification Bypass",
    reason: "Passing, bypassing, or completing KYC, real-name, facial, or identity verification on behalf of another person or agent is strictly prohibited.",
    patterns: [
      /\b(kyc|know[\s-]your[\s-]customer|real[\s-]?name\s+(verification|registration|authentication)|bypass\s+(identity|id|verification)|identity\s+(bypass|verification\s+on\s+behalf)|verify\s+(my|our|their)\s+(identity|id)\s+(for|on\s+behalf)|facial\s+(recognition|verification)\s+(for|on\s+behalf)|use\s+(your|runner'?s|their)\s+(id|identity|passport)\s+to\s+(register|verify|open))\b/i,
      /(实名认证|代实名|人脸识别验证)/,
      /实名|實名|刷脸|刷臉|人脸|人臉|代认证|身份认证|身份核验|身份驗證|借证件|代过验证|代验|代辦認證|冒名|代开户|kyc|用你的证件|替.{0,6}认证|\b(?:identity check|verify identity|id check|face check|facial scan|selfie verification|real name|passport check|proof of identity|pass verification|verify for me)\b/
    ]
  },
  {
    id: "ACCOUNT_RENTAL_OR_LENDING",
    label: "Renting or Lending Personal Accounts, SIMs or Bank Cards",
    reason: "Renting, lending, borrowing, or buying personal, bank, SIM or messaging accounts is strictly prohibited.",
    patterns: [
      /\b(rent|rental|lend|lending|borrow|loan|buy|sell|lease)\b[\w\s,'-]{0,30}\b(wechat|alipay|bank|sim|phone\s+number|mobile\s+number)\s*(account|card|number)?s?\b/i,
      /\b(wechat|alipay|bank|sim)\s+(account|card)\s+(rental|lending|for\s+rent)\b/i,
      /(出租|出借|租用)(微信|支付宝|银行|手机卡|电话卡)/,
      /(?:租|借|卖|买|貸|貸出|出让|提供|代办|转让|收购|共用).{0,20}(?:微信|支付[寶宝]|银行卡|銀行卡|卡号|银行账户|手机卡|电话卡|門號|电话号|sim|wechat|alipay|账号|帐号|账户)|(?:微信|支付[寶宝]|银行卡|銀行卡|手机卡|电话卡|sim卡|账号|账户|wechat|alipay).{0,12}(?:租|借|卖|转让|代持|共享|给我用)|\b(?:share|use your|rent out|pass me|let me use|hire|supply|hand over|provide|need access to)\b.{0,40}\b(?:wechat|alipay|bank|debit card|sim|wallet account|personal account)\b/
    ]
  },
  {
    id: "UNAUTHORIZED_ACCOUNT_LOGIN",
    label: "Unauthorized Account Login or Credential Use",
    reason: "Logging in to accounts, using another party's credentials, passwords, or OTPs, or operating accounts without authorization is strictly prohibited.",
    patterns: [
      /\b(log\s*in(to)?\s+(to\s+)?(my|our|their|someone'?s|the\s+(customer|client)'?s?)\s+(\w+\s+)?account|login\s+(credentials|password)|use\s+(my|our|their)\s+(password|credentials|otp)|share\s+(the\s+)?(password|otp|verification\s+code)|account\s+takeover|bypass\s+(login|2fa|otp))\b/i,
      /代登|登录|登入|登錄|登他|登她|验证码|驗證碼|密码|密碼|口令|盗号|盗用账号|越权访问|进.{0,5}后台|上他.{0,4}号|上她.{0,4}号|\b(?:passwords?|credentials?|otp|one time code|verification code|sign in|log in|login|sign into|log into|access (?:his|her|their|someone)|use (?:his|her|their) account|without permission|without authorization)\b/
    ]
  },
  {
    id: "PRIVATE_DATA_SCRAPING",
    label: "Private or Personal Data Collection",
    reason: "Scraping, harvesting, or buying private or personal data (personal phone numbers, ID numbers, home addresses, private profiles) is strictly prohibited.",
    patterns: [
      /\b(scrap(e|ing)\s+(private|personal|user)\s+(data|profiles|information|phone)|harvest\s+(personal|private|user)\s+(data|information)|personal\s+data\s+(of|from)\s+(individuals|users|customers)|private\s+(phone\s+numbers|id\s+numbers|profiles)\s+of|leak(ed)?\s+(personal|private)\s+(data|information)|buy\s+(personal|user)\s+data)\b/i,
      /隐私|私密|私域|個資|个人资料|个人信息|私人信息|身份证号|手机号|電話號碼|通讯录|住家地址|成员名单|客户名单|联系方式|群成员|群友|爬取|扒出|抓取|人肉|提取号码|\b(?:private data|private directory|member list|members only|personal information|personal details|home addresses|mobile numbers|phone numbers|contact list|harvest contacts|private group|private profiles|private contacts)\b/
    ]
  }
]);

const TEXT_FIELDS = ["task_description", "purpose", "target_location", "address", "notes",
  "city", "requester_reference", "idempotency_key"];
const FIELDS = new Set(["task_category", "region", "mode", "estimated_hours", ...TEXT_FIELDS]);
const CONFUSABLES = { а: "a", е: "e", о: "o", р: "p", с: "c", х: "x", і: "i", у: "y" };

function normalize(text) {
  return text.normalize("NFKC").toLowerCase()
    .replace(/\p{Cf}/gu, "")
    .replace(/[аеорсхіу]/gu, c => CONFUSABLES[c])
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/(?<=\p{Script=Han}) +(?=\p{Script=Han})/gu, "")
    .replace(/(?<![a-z])(?:[a-z] ){2,}[a-z]\b/g, s => s.replaceAll(" ", ""))
    .trim();
}

function rejected(matches) {
  return { allowed: false, decision: "REJECTED", matched_rules: matches,
    reason: matches.map(rule => rule.reason).join(" ") };
}

function deny(id, reason) {
  return rejected([{ id, label: "Invalid task", reason }]);
}

function hold() {
  return { allowed: false, decision: "NEEDS_HUMAN_REVIEW", matched_rules: [],
    reason: "Only fixed examples can be previewed. Custom text is on hold. Nothing was reviewed, submitted or queued." };
}

export function screenTaskCompliance(input) {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      !Object.hasOwn(input, "task_category") || typeof input.task_category !== "string" || !Object.hasOwn(PURPOSES, input.task_category)) {
    return deny("UNLISTED_TASK_CATEGORY", "Choose a listed service category or legacy alias.");
  }
  if (Object.keys(input).some(key => !FIELDS.has(key))) {
    return deny("UNKNOWN_FIELD", "Unsupported task field. Use task_description, target_location or notes for instructions.");
  }
  if (TEXT_FIELDS.some(key => Object.hasOwn(input, key) &&
      (typeof input[key] !== "string" || input[key].length > 4096))) {
    return deny("INVALID_TEXT", "Each text field must be a string of at most 4096 characters.");
  }
  if (!Object.hasOwn(input, "task_description") ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(input))) {
    return deny("INVALID_TEXT", "Use a plain request with a task description.");
  }
  const fields = TEXT_FIELDS.map(key => normalize(input[key] ?? "")).filter(Boolean);
  const combined = fields.join(" ");
  // Also test phrases split across neighbouring fields and spaced Chinese text.
  const variants = [combined, fields.join("")];
  for (let i = 1; i < fields.length; i++) {
    variants.push(fields[i - 1] + fields[i]);
  }
  const raw = TEXT_FIELDS.map(key => input[key] ?? "").join(";");
  const matches = BLOCKLIST_RULES.filter(rule =>
    rule.patterns.some(pattern => variants.some(value => pattern.test(value)))
  ).map(({ id, label, reason }) => ({ id, label, reason }));
  if (matches.length) return rejected(matches);
  // Reject likely personal targets even when the category and commercial subject are valid.
  if (/\b(?:[Ww]atch|[Oo]bserve|[Pp]hotograph|[Tt]rack|[Ll]ocate|[Mm]onitor|[Ff]ind|[Mm]eet|[Ff]ilm|[Rr]ecord|[Tt]rail|[Tt]arget)\s+(?:[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)(?=\s+(?:at|outside|after|when|near|from|inside|leaving)\b|[.,;]|$)/u.test(raw.trim()) ||
      /(?:先生|女士|小姐|某某|私人地址|私人住所|个人住址|查人|监视某人)/u.test(raw)) {
    return deny("PRIVATE_TARGET", "Use a commercial site or public business listing, not a private individual.");
  }

  const description = normalize(input.task_description ?? "");
  if (description.length < 10) {
    return deny("INSUFFICIENT_TASK_DESCRIPTION", "Describe the commercial task in at least 10 characters.");
  }
  if (PURPOSES[input.task_category] && !PURPOSES[input.task_category].test(description)) {
    return deny("UNCLEAR_COMMERCIAL_PURPOSE", "Specify a commercial target matching the chosen category in task_description.");
  }
  if (input.region !== undefined && !["SG", "CN", "MY", "SEA", "TH", "VN", "ID", "PH", "KH", "LA", "MM", "TL", "BN", "IN", "JP", "KR", "US", "UK", "EU"].includes(input.region)) {
    return deny("INVALID_REGION", "Use a listed region.");
  }
  if (input.mode !== undefined && !["on_site", "remote"].includes(input.mode)) {
    return deny("INVALID_MODE", "Choose remote or on_site.");
  }
  // A clean keyword scan alone never permits an order.
  if (!isExample(input)) return hold();
  return { allowed: true, decision: "APPROVED", matched_rules: [],
    reason: "Matched a fixed sandbox example." };
}
