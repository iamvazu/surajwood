import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendCatalogEmail, sendContactConfirmationEmail, sendLeadTeamNotification } from "@/lib/email";

// ---------------------------------------------------------------------------
// Validation schema
// ---------------------------------------------------------------------------

const leadSchema = z.object({
  full_name: z.string().min(2).optional(),
  name: z.string().min(2).optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  company: z.string().optional(),
  user_type: z.string().optional(),
  userType: z.string().optional(),
  product_interest: z.union([z.string(), z.array(z.string())]).optional(),
  inquiry_type: z.string().optional(),
  inquiryType: z.string().optional(),
  message: z.string().optional(),
  city: z.string().optional(),
  source_page: z.string().optional(),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  // Honeypot: must be empty — bots typically fill this
  honeypot: z.string().max(0, "Bot detected").optional(),
});

const PERFEX_VALID_USER_TYPES = new Set([
  "Architect",
  "Interior Designer",
  "Homeowner",
  "Dealer",
  "OEM Manufacturer",
  "Other",
]);

const PERFEX_VALID_PRODUCTS = new Set([
  "ACRYLUX",
  "ACRYSILK",
  "ACRYMATTE",
  "ACRYGLASS",
  "ACRYGLASS MATTE",
]);

function normalizePerfexUserType(raw?: string): string {
  if (!raw) return "Other";
  if (PERFEX_VALID_USER_TYPES.has(raw)) return raw;
  const lower = raw.toLowerCase();
  if (lower.includes("architect")) return "Architect";
  if (lower.includes("interior") || lower.includes("designer")) return "Interior Designer";
  if (lower.includes("dealer") || lower.includes("distributor")) return "Dealer";
  if (lower.includes("oem") || lower.includes("manufacturer")) return "OEM Manufacturer";
  if (lower.includes("home")) return "Homeowner";
  return "Other";
}

function normalizePerfexProducts(raw?: string | string[]): string[] {
  const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const valid = arr
    .map((p) => p.toUpperCase().trim())
    .filter((p) => PERFEX_VALID_PRODUCTS.has(p));
  return valid.length > 0 ? valid : ["ACRYLUX"];
}

function normalizePerfexInquiryType(raw?: string): string {
  if (!raw) return "Other";
  const lower = raw.toLowerCase();
  if (lower.includes("sample")) return "Sample Kit";
  if (lower.includes("quote") || lower.includes("price") || lower.includes("cost") || lower.includes("estimate") || lower.includes("bulk")) return "Request Quote";
  if (lower.includes("dealer")) return "Dealer Enquiry";
  if (lower.includes("tech")) return "Technical Query";
  return "Other";
}

type LeadPayload = Omit<z.infer<typeof leadSchema>, "honeypot">;

// ---------------------------------------------------------------------------
// POST /api/lead
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    // -----------------------------------------------------------------------
    // Parse + validate
    // -----------------------------------------------------------------------
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const result = leadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.issues,
        },
        { status: 400 }
      );
    }

    // Destructure out the honeypot — never forward it
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { honeypot, ...rawLead } = result.data;
    const cleanPhoneDigits = rawLead.phone.replace(/\D/g, "").slice(-10) || "9999999999";
    const leadData = {
      ...rawLead,
      full_name: rawLead.full_name || rawLead.name || "Website Visitor",
      email: rawLead.email && rawLead.email.includes("@") ? rawLead.email : `lead-${cleanPhoneDigits}@surajwood.com`,
      user_type: rawLead.user_type || rawLead.userType || "Other",
      inquiry_type: rawLead.inquiry_type || rawLead.inquiryType || "Other",
    };

    // -----------------------------------------------------------------------
    // Forward to Perfex CRM if configured
    // -----------------------------------------------------------------------
    const perfexUrl = process.env.PERFEX_API_URL;
    const perfexKey = process.env.PERFEX_API_KEY;

    if (perfexUrl && perfexKey) {
      try {
        const perfexResponse = await fetch(perfexUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": perfexKey,
          },
          // Send exactly what Perfex Website_leads controller expects (strictly normalized enums)
          body: JSON.stringify({
            full_name: leadData.full_name,
            email: leadData.email,
            phone: cleanPhoneDigits,
            company: leadData.company ?? "",
            user_type: normalizePerfexUserType(leadData.user_type),
            product_interest: normalizePerfexProducts(leadData.product_interest),
            inquiry_type: normalizePerfexInquiryType(leadData.inquiry_type),
            city: leadData.city ?? "",
            message: [
              leadData.inquiry_type ? `[Form: ${leadData.inquiry_type}]` : "",
              leadData.product_interest ? `[Requested: ${Array.isArray(leadData.product_interest) ? leadData.product_interest.join(", ") : leadData.product_interest}]` : "",
              leadData.message ?? "",
            ].filter(Boolean).join(" "),
            source_page: leadData.source_page ?? "",
            utm_source: leadData.utm_source ?? "",
            utm_medium: leadData.utm_medium ?? "",
            utm_campaign: leadData.utm_campaign ?? "",
            consent: true,
            honeypot: "",
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!perfexResponse.ok) {
          console.error(
            "Perfex CRM error:",
            perfexResponse.status,
            await perfexResponse.text()
          );
        }
      } catch (crmError) {
        // CRM unavailability must never surface as an error to the user
        console.error("Perfex CRM submission failed:", crmError);
      }
    }

    // -----------------------------------------------------------------------
    // Forward to Hostinger Backend (surajwood-wa-agent) Lead Store
    // -----------------------------------------------------------------------
    const waAgentUrl = process.env.WA_AGENT_API_URL || "http://127.0.0.1:3005/api/leads";
    try {
      await fetch(waAgentUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadData),
        signal: AbortSignal.timeout(4000),
      });
    } catch (waError) {
      console.error("[SurajWood] Backend agent lead sync error:", waError);
    }

    // -----------------------------------------------------------------------
    // Automated Email Delivery & Team Notification
    // -----------------------------------------------------------------------
    try {
      const isCatalogRequest =
        leadData.source_page?.includes("downloads") ||
        leadData.inquiry_type?.toLowerCase().includes("sample") ||
        leadData.inquiry_type?.toLowerCase().includes("download");

      if (isCatalogRequest) {
        // Send high-res catalog email with download links to user
        await sendCatalogEmail({
          to: leadData.email,
          fullName: leadData.full_name,
          userType: leadData.user_type,
          company: leadData.company,
        });
      } else {
        // Send personalized inquiry / factory tour confirmation email to user
        await sendContactConfirmationEmail({
          to: leadData.email,
          fullName: leadData.full_name,
          inquiryType: leadData.inquiry_type || "General Inquiry",
          userType: leadData.user_type,
        });
      }

      // Send lead notification to Sales & BD team (sales@surajwood.com, bd@surajwood.com)
      await sendLeadTeamNotification({
        lead: leadData,
      });
    } catch (emailError) {
      console.error("[SurajWood] Email notification error:", emailError);
    }

    // -----------------------------------------------------------------------
    // Local logging
    // -----------------------------------------------------------------------
    console.log("[SurajWood] New lead received:", JSON.stringify(leadData as LeadPayload, null, 2));

    // -----------------------------------------------------------------------
    // Success
    // -----------------------------------------------------------------------
    return NextResponse.json({
      success: true,
      message: "Thank you! We'll be in touch within 24 hours.",
    });
  } catch (error) {
    console.error("Lead API unhandled error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
