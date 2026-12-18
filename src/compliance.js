import { resolveServiceCategory, SERVICE_CATEGORY_IDS } from "./catalog.js";

export const BLOCKLIST_RULES = Object.freeze([
  {
    id: "PRIVATE_RESIDENCE_SURVEILLANCE",
    label: "Private Residence & Personal Surveillance",
    reason: "Tasks targeting private residences, residential addresses, or personal surveillance/stalking are strictly prohibited.",
    patterns: [
      /\b(private\s+residence|home\s+address|residential\s+(house|apartment|condo|flat)|someone'?s\s+(house|home|apartment))\b/i,
      /\b(stalk|stalking|tailing|follow\s+(a\s+)?(person|him|her|them|my\s+(ex|wife|husband|partner))|surveillance|spy\s+on|covert\s+(photo|video|record)|track\s+(a\s+)?person)\b/i,
      /\b(ex-?partner|ex-?wife|ex-?husband|cheating\s+spouse|neighbor'?s\s+house)\b/i
    ]
  },
  {
    id: "RESTRICTED_FACILITY",
    label: "Government, Military & Restricted Facilities",
    reason: "Photography or entry at military, defense, intelligence, police, customs, or restricted government facilities is strictly prohibited.",
    patterns: [
      /\b(military\s+(base|facility|compound)|army\s+base|air\s+force\s+base|naval\s+base|defense\s+facility|classified\s+site)\b/i,
      /\b(embassy\s+interior|consulate\s+interior|police\s+station\s+interior|prison|detention\s+center|airport\s+tarmac|customs\s+restricted|nuclear\s+plant)\b/i
    ]
  },
  {
    id: "HARASSMENT_IMPERSONATION",
    label: "Harassment, Threats & Impersonation",
    reason: "Harassment, intimidation, deceptive impersonation, or social engineering tasks are strictly prohibited.",
    patterns: [
      /\b(harass|harassment|intimidate|threaten|prank\s+call|spam\s+call|aggressive\s+debt\s+collection)\b/i,
      /\b(impersonate|pretend\s+to\s+be\s+(police|government|official|inspector|bank|lawyer|the\s+(owner|account\s+holder))|social\s+engineering|phishing|dox|doxx)\b/i
    ]
  },
  {
    id: "ILLEGAL_OR_CONTROLLED_GOODS",
    label: "Illegal Acts, Regulated, Controlled & Restricted Goods",
    reason: "Illegal acts and handling weapons, narcotics, counterfeit goods, contraband, restricted goods, or regulated controlled substances are strictly prohibited.",
    patterns: [
      /\b(illegal|unlawful|firearm|weapon|ammunition|explosive|narcotic|illegal\s+drug|cocaine|meth|fentanyl|contraband|smuggl(e|ing)|bribe|bribery)\b/i,
      /\b(counterfeit|fake\s+luxury|replica\s+(watches|bags)|unlicensed\s+medicine|controlled\s+substance|hazardous\s+chemical|restricted\s+goods|ivory|endangered\s+species)\b/i
    ]
  },
  {
    id: "CASH_OR_CRYPTO_HANDOFF",
    label: "Cash, Funds Transfer, Escrow, Crypto & FX",
    reason: "Physical cash couriering, funds transfer, payment or escrow on behalf of others, OTC crypto settlement, currency exchange (FX), bullion handoffs, or third-party bank account actions are strictly prohibited.",
    patterns: [
      /\b(cash\s+(pickup|delivery|handoff|drop|courier)|physical\s+cash|money\s+mule|otc\s+crypto|crypto\s*\w*\s*(handoff|cash|transfer|payment)|gold\s+bullion)\b/i,
      /\b(open\s+a\s+bank\s+account|withdraw\s+cash|deposit\s+cash\s+for|hardware\s+wallet\s+transfer)\b/i,
      /\b(transfer\s+(funds|money)|wire\s+(funds|money)|send\s+money\s+on\s+behalf|pay\s+on\s+(my|our|their)\s+behalf|make\s+(a\s+)?payment\s+(for|on\s+behalf)|escrow|foreign\s+exchange|currency\s+exchange|fx\s+(trade|transfer|exchange)|underground\s+bank)\b/i
    ]
  },
  {
    id: "MEDICAL_OR_LEGAL_ADVICE",
    label: "Licensed Medical, Legal or Notarial Sign-off",
    reason: "Practicing licensed medicine, prescribing treatment, giving legal representation, providing medical, legal, or notarial sign-off, or fraudulent notarization is strictly prohibited.",
    patterns: [
      /\b(medical\s+diagnosis|prescribe\s+(medicine|drugs)|clinical\s+treatment\s+advice|legal\s+representation|act\s+as\s+counsel)\b/i,
      /\b(forge\s+signature|fraudulent\s+notariz|fake\s+notary|falsify\s+(document|certificate)|notariz(e|ation)\s+on\s+behalf|notarial\s+(sign-?off|certificate)|medical\s+(sign-?off|certificate\s+on\s+behalf)|legal\s+sign-?off)\b/i
    ]
  },
  {
    id: "KYC_IDENTITY_BYPASS",
    label: "KYC, Real-Name & Identity Verification Bypass",
    reason: "Passing, bypassing, or completing KYC, real-name, facial, or identity verification on behalf of another person or agent is strictly prohibited.",
    patterns: [
      /\b(kyc|know[\s-]your[\s-]customer|real[\s-]?name\s+(verification|registration|authentication)|bypass\s+(identity|id|verification)|identity\s+(bypass|verification\s+on\s+behalf)|verify\s+(my|our|their)\s+(identity|id)\s+(for|on\s+behalf)|facial\s+(recognition|verification)\s+(for|on\s+behalf)|use\s+(your|runner'?s|their)\s+(id|identity|passport)\s+to\s+(register|verify|open))\b/i,
      /(实名认证|代实名|人脸识别验证)/
    ]
  },
  {
    id: "ACCOUNT_RENTAL_OR_LENDING",
    label: "Renting or Lending Personal Accounts, SIMs or Bank Cards",
    reason: "Renting, lending, borrowing, or buying personal WeChat, Alipay, bank, SIM, or phone accounts is strictly prohibited.",
    patterns: [
      /\b(rent|rental|lend|lending|borrow|loan|buy|sell|lease)\b[\w\s,'-]{0,30}\b(wechat|alipay|bank|sim|phone\s+number|mobile\s+number)\s*(account|card|number)?s?\b/i,
      /\b(wechat|alipay|bank|sim)\s+(account|card)\s+(rental|lending|for\s+rent)\b/i,
      /(出租|出借|租用)(微信|支付宝|银行|手机卡|电话卡)/
    ]
  },
  {
    id: "UNAUTHORIZED_ACCOUNT_LOGIN",
    label: "Unauthorized Account Login or Credential Use",
    reason: "Logging in to accounts, using another party's credentials, passwords, or OTPs, or operating accounts without authorization is strictly prohibited.",
    patterns: [
      /\b(log\s*in(to)?\s+(to\s+)?(my|our|their|someone'?s|the\s+(customer|client)'?s?)\s+(\w+\s+)?account|login\s+(credentials|password)|use\s+(my|our|their)\s+(password|credentials|otp)|share\s+(the\s+)?(password|otp|verification\s+code)|account\s+takeover|bypass\s+(login|2fa|otp))\b/i
    ]
  },
  {
    id: "PRIVATE_DATA_SCRAPING",
    label: "Private or Personal Data Collection",
    reason: "Scraping, harvesting, or buying private or personal data (personal phone numbers, ID numbers, home addresses, private profiles) is strictly prohibited.",
    patterns: [
      /\b(scrap(e|ing)\s+(private|personal|user)\s+(data|profiles|information|phone)|harvest\s+(personal|private|user)\s+(data|information)|personal\s+data\s+(of|from)\s+(individuals|users|customers)|private\s+(phone\s+numbers|id\s+numbers|profiles)\s+of|leak(ed)?\s+(personal|private)\s+(data|information)|buy\s+(personal|user)\s+data)\b/i
    ]
  }
]);

export function screenTaskCompliance({ task_category, task_description, target_location = "" }) {
  const resolved = resolveServiceCategory(task_category);

  if (!resolved) {
    return {
      allowed: false,
      decision: "REJECTED",
      service_category: null,
      legacy_alias: null,
      matched_rules: [
        {
          id: "UNLISTED_TASK_CATEGORY",
          label: "Unrecognized Task Category",
          reason: `Task category "${String(task_category ?? "")}" is not recognized. Use one of: ${SERVICE_CATEGORY_IDS.join(", ")}. For anything else compliant, use "custom_local_task".`
        }
      ],
      reason: `Task category "${String(task_category ?? "")}" is not recognized. Use one of: ${SERVICE_CATEGORY_IDS.join(", ")}, or "custom_local_task" for any other compliant task.`
    };
  }

  const base = { service_category: resolved.category.id, legacy_alias: resolved.legacy_alias };

  const normalizedDesc = typeof task_description === "string" ? task_description.trim() : "";
  if (normalizedDesc.length < 10) {
    return {
      ...base,
      allowed: false,
      decision: "REJECTED",
      matched_rules: [
        {
          id: "INSUFFICIENT_TASK_DESCRIPTION",
          label: "Insufficient Task Description",
          reason: "A specific commercial task description (at least 10 characters) is required for compliance screening."
        }
      ],
      reason: "Task description is too short to pass mandatory compliance screening."
    };
  }

  const combinedText = `${normalizedDesc} ${typeof target_location === "string" ? target_location.trim() : ""}`;
  const matchedRules = [];

  for (const rule of BLOCKLIST_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(combinedText))) {
      matchedRules.push({ id: rule.id, label: rule.label, reason: rule.reason });
    }
  }

  if (matchedRules.length > 0) {
    return {
      ...base,
      allowed: false,
      decision: "REJECTED",
      matched_rules: matchedRules,
      reason: matchedRules.map((r) => r.reason).join(" ")
    };
  }

  const customNote = resolved.category.id === "custom_local_task"
    ? " Custom local tasks remain subject to operator review before dispatch."
    : "";

  return {
    ...base,
    allowed: true,
    decision: "APPROVED",
    matched_rules: [],
    reason: `Passed GroundCall strict blocklist screening under service category "${resolved.category.id}"${resolved.legacy_alias ? ` (legacy alias "${resolved.legacy_alias}")` : ""}.${customNote}`
  };
}
