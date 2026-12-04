import express, { Request, Response } from "express";
import cors from "cors";
import QRCode from "qrcode";
import { CONFIG } from "./config";
import {
  initWhatsAppBot,
  getStatus,
  getLatestQrData,
  forceSessionReset,
  requestPhonePairingCode,
} from "./bot/client";
import { getRecentLeads, saveLead } from "./services/leadStore";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req: Request, res: Response) => {
  res.redirect("/qr");
});

// ─── Web Dashboard, QR Scan & Phone Pairing Code UI ─────────────────────────
app.get("/qr", async (_req: Request, res: Response) => {
  const status = getStatus();
  const qrData = getLatestQrData();

  if (status.connected) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SurajWood WhatsApp AI Agent - Connected</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0B0F17; color: #fff; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
          .card { background: #151C28; border: 1px solid #1E293B; border-radius: 24px; padding: 40px; text-align: center; max-width: 460px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
          .badge { display: inline-flex; align-items: center; gap: 8px; background: #064E3B; color: #34D399; font-weight: bold; font-size: 13px; padding: 6px 14px; border-radius: 9999px; margin-bottom: 20px; }
          h1 { font-size: 22px; margin: 0 0 10px; color: #fff; }
          p { color: #94A3B8; font-size: 14px; line-height: 1.6; }
          .pulse { width: 10px; height: 10px; background: #10B981; border-radius: 50%; box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); animation: pulse 1.6s infinite; }
          @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); } 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); } }
          .btn-outline { margin-top: 16px; background: transparent; border: 1px solid #334155; color: #94A3B8; padding: 8px 14px; border-radius: 10px; font-size: 12px; cursor: pointer; }
          .btn-outline:hover { border-color: #EF4444; color: #F87171; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge"><div class="pulse"></div> BOT LIVE &amp; CONNECTED</div>
          <h1>SurajWood WhatsApp Agent Active</h1>
          <p>AI Agent (${CONFIG.aiProvider === "openrouter" ? CONFIG.openRouterModel : CONFIG.anthropicModel}) is actively answering inquiries, dispatching shade &amp; shutter design photos, calculating estimates, and logging sample requests.</p>
          <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid #1E293B; display: flex; flex-direction: column; gap: 10px; align-items: center;">
            <a href="/api/leads" style="color: #C28E5C; font-size: 13px; text-decoration: none; font-weight: bold;">View Recent Leads &amp; Quotes →</a>
            <form method="POST" action="/api/reset-session" onsubmit="return confirm('Disconnect current WhatsApp device and generate a new QR code?');">
              <button type="submit" class="btn-outline">Switch / Re-link WhatsApp Device</button>
            </form>
          </div>
        </div>
      </body>
      </html>
    `);
  }

  if (!qrData && !status.pairingCode) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SurajWood Bot - Generating QR Code...</title>
        <meta http-equiv="refresh" content="3">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0B0F17; color: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
          .card { background: #151C28; border: 1px solid #1E293B; border-radius: 20px; padding: 40px; text-align: center; max-width: 440px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
          .btn { margin-top: 18px; background: #C0392B; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: bold; cursor: pointer; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>🚀 Generating Fresh QR Code...</h2>
          <p style="color: #94A3B8; font-size: 14px;">Connecting to WhatsApp servers. This page refreshes automatically every 3 seconds.</p>
          <form method="POST" action="/api/reset-session">
            <button type="submit" class="btn">Force Fresh Session Reset</button>
          </form>
        </div>
      </body>
      </html>
    `);
  }

  const qrImage = qrData ? await QRCode.toDataURL(qrData, { width: 300, margin: 2 }) : null;

  return res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SurajWood WhatsApp Bot - Link Device</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      ${status.pairingCode ? "" : '<meta http-equiv="refresh" content="12">'}
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0B0F17; color: #fff; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
        .card { background: #151C28; border: 1px solid #1E293B; border-radius: 24px; padding: 32px; text-align: center; max-width: 480px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
        h1 { font-size: 21px; margin: 0 0 6px; }
        p { color: #94A3B8; font-size: 13px; line-height: 1.5; margin: 0 0 18px; }
        .qr-box { background: #fff; padding: 12px; border-radius: 16px; display: inline-block; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }
        .qr-box img { display: block; border-radius: 8px; width: 260px; height: 260px; }
        .pairing-box { margin-top: 20px; padding: 16px; background: #0B0F17; border: 1px solid #334155; border-radius: 14px; text-align: left; }
        .pairing-code { font-family: monospace; font-size: 26px; font-weight: 900; letter-spacing: 4px; color: #34D399; text-align: center; padding: 12px; background: #064E3B; border-radius: 12px; margin: 10px 0; }
        .row { display: flex; gap: 8px; margin-top: 8px; }
        input { flex: 1; background: #151C28; border: 1px solid #334155; color: #fff; padding: 10px 12px; border-radius: 10px; font-size: 13px; }
        button { background: #C0392B; color: #fff; border: none; padding: 10px 16px; border-radius: 10px; font-weight: bold; font-size: 12px; cursor: pointer; white-space: nowrap; }
        button:hover { background: #A93226; }
        .btn-secondary { background: #1E293B; color: #CBD5E1; width: 100%; margin-top: 12px; }
        .instructions { text-align: left; background: #0B0F17; padding: 14px 16px; border-radius: 12px; margin-top: 18px; font-size: 12px; color: #CBD5E1; border: 1px solid #1E293B; }
        .instructions ol { margin: 6px 0 0; padding-left: 18px; }
        .instructions li { margin-bottom: 5px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>Link SurajWood WhatsApp AI</h1>
        <p>Scan the QR code below with your SurajWood WhatsApp Business phone — or link using a 8-digit phone pairing code.</p>

        ${
          status.pairingCode
            ? `<div class="pairing-box" style="text-align:center;">
                <div style="font-size:12px; color:#94A3B8; font-weight:bold; text-transform:uppercase;">Enter This Code on WhatsApp</div>
                <div class="pairing-code">${status.pairingCode}</div>
                <div style="font-size:12px; color:#CBD5E1;">On your phone: <strong>Linked Devices → Link a Device → Link with phone number instead</strong></div>
                <button class="btn-secondary" onclick="window.location.href='/qr'">Refresh Connection Status</button>
              </div>`
            : qrImage
            ? `<div class="qr-box"><img src="${qrImage}" alt="WhatsApp QR Code" /></div>`
            : ""
        }

        <div class="pairing-box">
          <div style="font-size: 12px; font-weight: bold; color: #E2E8F0;">Option 2: Link with Phone Number (No Camera Needed)</div>
          <form id="pairForm" class="row">
            <input type="tel" id="phoneInput" value="919009171819" placeholder="919009171819" required />
            <button type="submit" id="pairBtn">Get 8-Digit Code</button>
          </form>
          <div id="pairMsg" style="font-size: 12px; color: #F87171; margin-top: 6px; display: none;"></div>
        </div>

        <div class="instructions">
          <strong>How to Link via QR:</strong>
          <ol>
            <li>Open <strong>WhatsApp / WhatsApp Business</strong> on your phone</li>
            <li>Tap <strong>Settings / Menu (⋮)</strong> &gt; <strong>Linked Devices</strong></li>
            <li>Tap <strong>Link a Device</strong> and scan the QR code above</li>
          </ol>
        </div>

        <form method="POST" action="/api/reset-session">
          <button type="submit" class="btn-secondary">Generate Fresh QR Session</button>
        </form>
      </div>

      <script>
        const form = document.getElementById('pairForm');
        if (form) {
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('pairBtn');
            const msg = document.getElementById('pairMsg');
            const phone = document.getElementById('phoneInput').value;
            btn.disabled = true;
            btn.textContent = 'Requesting...';
            msg.style.display = 'none';
            try {
              const res = await fetch('/api/pairing-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone })
              });
              const data = await res.json();
              if (data.success) {
                window.location.reload();
              } else {
                msg.textContent = data.error || 'Failed to get code';
                msg.style.display = 'block';
                btn.disabled = false;
                btn.textContent = 'Get 8-Digit Code';
              }
            } catch (err) {
              msg.textContent = 'Network error requesting pairing code';
              msg.style.display = 'block';
              btn.disabled = false;
              btn.textContent = 'Get 8-Digit Code';
            }
          });
        }
      </script>
    </body>
    </html>
  `);
});

// ─── Session Control Endpoints ───────────────────────────────────────────────
app.post("/api/reset-session", async (_req: Request, res: Response) => {
  try {
    await forceSessionReset();
    res.redirect("/qr");
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || "Failed to reset session" });
  }
});

app.post("/api/pairing-code", async (req: Request, res: Response) => {
  try {
    const phone = String(req.body?.phone || "919009171819");
    const code = await requestPhonePairingCode(phone);
    res.json({ success: true, code });
  } catch (err: any) {
    console.error("❌ Pairing code error:", err);
    res.status(400).json({ success: false, error: err?.message || "Could not generate pairing code" });
  }
});

// ─── Health & API Endpoints ──────────────────────────────────────────────────
app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    bot: getStatus(),
    company: CONFIG.companyName,
    provider: CONFIG.aiProvider,
    model: CONFIG.aiProvider === "openrouter" ? CONFIG.openRouterModel : CONFIG.anthropicModel,
  });
});

app.get("/api/leads", (_req: Request, res: Response) => {
  res.json({
    leads: getRecentLeads(50),
  });
});

app.post("/api/leads", (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const rawInquiry = String(body.inquiry_type || body.inquiryType || "general").toLowerCase();
    const inquiryType: "quote" | "sample_box" | "technical" | "general" =
      rawInquiry.includes("sample")
        ? "sample_box"
        : rawInquiry.includes("quote") || rawInquiry.includes("estimate")
        ? "quote"
        : rawInquiry.includes("tech")
        ? "technical"
        : "general";

    const record = saveLead({
      senderPhone: body.phone || body.senderPhone || "website",
      senderName: body.full_name || body.name || body.senderName || "Website Visitor",
      userType: body.user_type || body.userType || "Website Inquiry",
      city: body.city || "",
      inquiryType,
      details: {
        source: "website",
        ...body,
      },
    });

    res.json({ success: true, lead: record });
  } catch (err) {
    console.error("❌ Error saving website lead:", err);
    res.status(500).json({ success: false, error: "Failed to save lead" });
  }
});

// ─── Start Server & Bot ──────────────────────────────────────────────────────
app.listen(CONFIG.port, "0.0.0.0", () => {
  console.log(`\n🌐 SurajWood WhatsApp Agent Dashboard running at http://0.0.0.0:${CONFIG.port}`);
  console.log(`📱 Web QR Code Page: https://wa.surajwood.com/qr\n`);

  function startBot() {
    initWhatsAppBot().catch((err) => {
      console.error("❌ WhatsApp initialization error:", err);
      console.log("🔄 Retrying initialization in 10 seconds...");
      setTimeout(startBot, 10000);
    });
  }

  startBot();
});
