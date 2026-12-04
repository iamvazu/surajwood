import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  WASocket,
} from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import pino from "pino";
import qrcodeTerminal from "qrcode-terminal";
import fs from "fs";
import path from "path";
import { enqueueMessage, registerHumanResponse } from "../handlers/messageQueue";
import { CONFIG } from "../config";

let sock: WASocket | null = null;
let latestQrCodeData: string | null = null;
let latestPairingCode: string | null = null;
let connectionStatus: "disconnected" | "connecting" | "qr_ready" | "connected" | "authenticated" = "disconnected";
let reconnectTimer: NodeJS.Timeout | null = null;
let isInitializing = false;
let lastDisconnectReason: string | null = null;

export function getStatus() {
  return {
    status: connectionStatus,
    hasQr: Boolean(latestQrCodeData),
    pairingCode: latestPairingCode,
    lastDisconnectReason,
    connected: connectionStatus === "connected" || connectionStatus === "authenticated",
  };
}

export function getLatestQrData() {
  return latestQrCodeData;
}

export function clearSessionFiles() {
  try {
    if (fs.existsSync(CONFIG.sessionDataPath)) {
      const files = fs.readdirSync(CONFIG.sessionDataPath);
      for (const file of files) {
        fs.rmSync(path.join(CONFIG.sessionDataPath, file), { recursive: true, force: true });
      }
      console.log(`🧹 [SessionReset] Cleared ${files.length} stale auth files in ${CONFIG.sessionDataPath}`);
    } else {
      fs.mkdirSync(CONFIG.sessionDataPath, { recursive: true });
    }
  } catch (err) {
    console.error("❌ [SessionReset] Failed to clear session directory:", err);
  }
}

export async function forceSessionReset(): Promise<void> {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  try {
    if (sock) {
      sock.ev.removeAllListeners("connection.update");
      sock.ev.removeAllListeners("creds.update");
      sock.ev.removeAllListeners("messages.upsert");
      sock.end(undefined);
      sock = null;
    }
  } catch {
    sock = null;
  }
  latestQrCodeData = null;
  latestPairingCode = null;
  connectionStatus = "disconnected";
  clearSessionFiles();
  await initWhatsAppBot();
}

export async function requestPhonePairingCode(phoneNumber: string): Promise<string> {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, "");
  if (cleanPhone.length < 10) {
    throw new Error("Please enter a valid phone number with country code (e.g., 919009171819)");
  }

  // Ensure a clean unauthenticated socket ready for pairing
  if (!sock || connectionStatus === "connected") {
    if (connectionStatus === "connected") {
      throw new Error("Bot is already connected to WhatsApp.");
    }
    await forceSessionReset();
    await new Promise((r) => setTimeout(r, 2000));
  }

  if (!sock) {
    throw new Error("WhatsApp socket is still initializing. Please try again in 3 seconds.");
  }

  const code = await sock.requestPairingCode(cleanPhone);
  const formatted = code?.match(/.{1,4}/g)?.join("-") || code;
  latestPairingCode = formatted;
  console.log(`🔑 [PairingCode] Generated pairing code for +${cleanPhone}: ${formatted}`);
  return formatted;
}

function scheduleReconnect(delayMs = 4000) {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    initWhatsAppBot().catch((err) => {
      console.error("❌ Reconnect error:", err);
      scheduleReconnect(10000);
    });
  }, delayMs);
}

export async function initWhatsAppBot(): Promise<WASocket | null> {
  if (isInitializing) return sock;
  isInitializing = true;

  try {
    console.log("🚀 Initializing SurajWood WhatsApp Bot with Baileys WebSocket...");
    connectionStatus = "connecting";

    fs.mkdirSync(CONFIG.sessionDataPath, { recursive: true });
    const { state, saveCreds } = await useMultiFileAuthState(CONFIG.sessionDataPath);
    const { version, isLatest } = await fetchLatestBaileysVersion();
    console.log(`Using WA Web protocol v${version.join(".")}, isLatest: ${isLatest}`);

    sock = makeWASocket({
      version,
      logger: pino({ level: "silent" }) as any,
      printQRInTerminal: false,
      auth: state,
      generateHighQualityLinkPreview: true,
      browser: ["Ubuntu", "Chrome", "120.0.6099.109"],
      syncFullHistory: false,
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        latestQrCodeData = qr;
        connectionStatus = "qr_ready";
        console.log("\n==================== SCAN WHATSAPP QR CODE ====================");
        qrcodeTerminal.generate(qr, { small: true });
        console.log("===============================================================\n");
        console.log(`👉 Web QR Code: https://wa.surajwood.com/qr\n`);
      }

      if (connection === "close") {
        const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
        const errMsg = (lastDisconnect?.error as Error)?.message || String(statusCode || "unknown");
        lastDisconnectReason = `${statusCode || ""}: ${errMsg}`;

        const isLoggedOutOrUnauthorized =
          statusCode === DisconnectReason.loggedOut ||
          statusCode === 401 ||
          statusCode === 403 ||
          statusCode === DisconnectReason.badSession ||
          errMsg.toLowerCase().includes("conflict") ||
          errMsg.toLowerCase().includes("device_removed");

        console.log(
          "❌ Connection closed:",
          lastDisconnectReason,
          "| loggedOutOrBadSession:",
          isLoggedOutOrUnauthorized
        );

        connectionStatus = "disconnected";
        latestQrCodeData = null;

        if (isLoggedOutOrUnauthorized) {
          console.log("♻️ Session expired/logged-out (401/badSession). Auto-wiping stale session to generate a fresh QR code...");
          clearSessionFiles();
          latestPairingCode = null;
          scheduleReconnect(2500);
        } else {
          scheduleReconnect(4000);
        }
      } else if (connection === "open") {
        console.log("✅ SurajWood WhatsApp Client Connected & Authenticated via WebSocket!");
        connectionStatus = "connected";
        latestQrCodeData = null;
        latestPairingCode = null;
        lastDisconnectReason = null;
      }
    });

    // Listen to incoming messages
    sock.ev.on("messages.upsert", async ({ messages, type }) => {
      if (type !== "notify") return;

      for (const msg of messages) {
        if (!msg.message) continue;

        const senderJid = msg.key.remoteJid;
        if (!senderJid || senderJid.endsWith("@g.us") || senderJid === "status@broadcast") {
          continue;
        }

        // If message was sent by human sales rep from the business phone
        if (msg.key.fromMe) {
          registerHumanResponse(senderJid);
          continue;
        }

        const text =
          msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          msg.message.imageMessage?.caption ||
          "";

        const senderName = msg.pushName || "Customer";

        if (!text || text.trim().length === 0) continue;

        console.log(`📩 [Incoming WA] ${senderJid} (${senderName}): "${text}"`);

        enqueueMessage(senderJid, text, senderName, async (targetJid, reply) => {
          try {
            if (!sock) return;

            // 1. Send queued swatch/design/certificate photos
            if (reply.images && reply.images.length > 0) {
              for (const img of reply.images) {
                try {
                  let imagePayload: any = null;
                  const urlPath = img.url.replace(/^https?:\/\/[^\/]+/, "");
                  const possibleLocalPaths = [
                    path.join(process.cwd(), "public", urlPath),
                    path.join("/app/public", urlPath),
                    path.join("/var/www/surajwood-wa-agent/public", urlPath),
                  ];

                  let foundPath: string | null = null;
                  for (const p of possibleLocalPaths) {
                    if (fs.existsSync(p)) {
                      foundPath = p;
                      break;
                    }
                  }

                  if (foundPath) {
                    imagePayload = fs.readFileSync(foundPath);
                    console.log(`🖼️ [Photo Loaded Locally from ${foundPath}]`);
                  } else {
                    imagePayload = { url: img.url };
                    console.log(`🖼️ [Photo Loading from URL: ${img.url}]`);
                  }

                  await sock.sendMessage(targetJid, {
                    image: imagePayload,
                    caption: img.caption || "",
                  });
                  console.log(`🖼️ [Photo Sent to] ${targetJid}: ${img.url}`);
                } catch (imgErr) {
                  console.error(`❌ Failed to send image to ${targetJid}:`, imgErr);
                }
              }
            }

            // 2. Send the main text reply
            if (reply.text && reply.text.trim().length > 0) {
              await sock.sendMessage(targetJid, { text: reply.text });
              console.log(`📤 [AI Replied to] ${targetJid}`);
            }
          } catch (sendErr) {
            console.error(`❌ Failed to send reply to ${targetJid}:`, sendErr);
          }
        });
      }
    });

    return sock;
  } finally {
    isInitializing = false;
  }
}
