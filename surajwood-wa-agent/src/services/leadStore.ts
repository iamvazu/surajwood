import fs from "fs";
import path from "path";

export interface LeadRecord {
  id: string;
  timestamp: string;
  senderPhone: string;
  senderName?: string;
  userType?: string; // Architect, Interior Designer, OEM, Contractor, Homeowner
  city?: string;
  inquiryType: "quote" | "sample_box" | "technical" | "general";
  details: Record<string, any>;
  status: "new" | "contacted" | "dispatched" | "closed";
}

const LEADS_FILE = path.resolve("./data/leads.json");

function ensureFileExists() {
  const dir = path.dirname(LEADS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export function saveLead(lead: Omit<LeadRecord, "id" | "timestamp" | "status">): LeadRecord {
  ensureFileExists();
  const raw = fs.readFileSync(LEADS_FILE, "utf-8");
  let leads: LeadRecord[] = [];
  try {
    leads = JSON.parse(raw);
  } catch (e) {
    leads = [];
  }

  const newRecord: LeadRecord = {
    id: `LEAD-${Date.now()}`,
    timestamp: new Date().toISOString(),
    status: "new",
    ...lead,
  };

  leads.unshift(newRecord);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");

  // Auto-sync WhatsApp leads (skip leads already coming from website to avoid double-syncing)
  if (newRecord.details?.source !== "website") {
    syncWhatsAppLeadToPerfex(newRecord).catch((err) =>
      console.error("[PerfexSync] Background sync failed:", err?.message || err)
    );
  }

  return newRecord;
}

async function syncWhatsAppLeadToPerfex(lead: LeadRecord) {
  const rawPhone = String(lead.details?.phone || lead.senderPhone || "");
  let digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return; // Skip @lid IDs without a 10-digit Indian phone

  const perfexUrl = process.env.PERFEX_API_URL || "https://crm.surajwood.com/api/leads/create";
  const perfexKey = process.env.PERFEX_API_KEY || "7f8d3c1a9e2b6d5f0c4a8b7d9e1f2c3a";

  const validUserTypes = new Set(["Architect", "Interior Designer", "Homeowner", "Dealer", "OEM Manufacturer", "Other"]);
  const userType = validUserTypes.has(lead.userType || "") ? lead.userType : "Other";
  const inquiryMap: Record<string, string> = {
    sample_box: "Sample Kit",
    quote: "Request Quote",
    technical: "Technical Query",
    general: "Other",
  };

  await fetch(perfexUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": perfexKey,
    },
    body: JSON.stringify({
      full_name: lead.senderName || lead.details?.name || "WhatsApp Lead",
      email: `wa-${digits}@surajwood.com`,
      phone: digits,
      company: lead.details?.firmOrStudio || "",
      user_type: userType,
      product_interest: ["ACRYLUX"],
      inquiry_type: inquiryMap[lead.inquiryType] || "Other",
      city: lead.city || lead.details?.city || "",
      message: `[WhatsApp AI Bot] ${JSON.stringify(lead.details).slice(0, 600)}`,
      source_page: "https://wa.surajwood.com",
      consent: true,
      honeypot: "",
    }),
    signal: AbortSignal.timeout(8000),
  });
}

export function getRecentLeads(limit = 20): LeadRecord[] {
  ensureFileExists();
  try {
    const raw = fs.readFileSync(LEADS_FILE, "utf-8");
    const leads: LeadRecord[] = JSON.parse(raw);
    return leads.slice(0, limit);
  } catch (e) {
    return [];
  }
}
