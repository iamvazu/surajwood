import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

const PORT = Number(process.env.PORT || 80);
const DIST_DIR = path.resolve("dist");
const SAVE_DIR = process.env.SAVE_DIR || "/data/saved-pis";
const CUSTOM_MATERIALS_FILE = path.join(SAVE_DIR, "custom-materials.json");
const ONEDRIVE_FOLDER = process.env.ONEDRIVE_FOLDER || "";

fs.mkdirSync(SAVE_DIR, { recursive: true });

function readCustomMaterials() {
  try {
    if (!fs.existsSync(CUSTOM_MATERIALS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(CUSTOM_MATERIALS_FILE, "utf-8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".webmanifest": "application/manifest+json",
};

function sanitizeFilename(name) {
  const base = path.basename(name || `PI-${Date.now()}.pdf`).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

function syncToOneDrive(filePath) {
  if (!ONEDRIVE_FOLDER) return;
  const rcloneConf = "/root/.config/rclone/rclone.conf";
  if (!fs.existsSync(rcloneConf)) return;
  execFile("rclone", ["copy", filePath, `onedrive:${ONEDRIVE_FOLDER}`], (err) => {
    if (err) {
      console.error("[OneDrive Sync] Error:", err.message);
    } else {
      console.log(`[OneDrive Sync] Uploaded ${path.basename(filePath)} -> onedrive:${ONEDRIVE_FOLDER}`);
    }
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  // GET /api/custom-materials -> shared list of staff-added materials
  if (req.method === "GET" && url.pathname === "/api/custom-materials") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" });
    res.end(JSON.stringify({ ok: true, materials: readCustomMaterials() }));
    return;
  }

  // POST /api/custom-materials -> persist a new custom material for all staff
  if (req.method === "POST" && url.pathname === "/api/custom-materials") {
    let body = "";
    req.on("data", (chunk) => {
      if (body.length < 64 * 1024) body += chunk.toString("utf-8");
    });
    req.on("end", () => {
      try {
        const item = JSON.parse(body);
        const name = String(item?.name || "").trim();
        if (!name) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: false, error: "Missing material name" }));
          return;
        }
        const list = readCustomMaterials();
        const exists = list.some((m) => String(m.name || "").toLowerCase() === name.toLowerCase());
        if (!exists) {
          list.unshift({
            name,
            category: "Custom",
            hsn: String(item.hsn || "44111400"),
            uom: String(item.uom || "BOARD"),
            stock: 0,
          });
          fs.writeFileSync(CUSTOM_MATERIALS_FILE, JSON.stringify(list, null, 2), "utf-8");
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, materials: list }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  // POST /api/save-pi -> save PDF to /data/saved-pis + sync to OneDrive
  if (req.method === "POST" && url.pathname === "/api/save-pi") {
    const filename = sanitizeFilename(url.searchParams.get("filename"));
    const chunks = [];
    let totalBytes = 0;
    const MAX_BYTES = 25 * 1024 * 1024; // 25MB

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes <= MAX_BYTES) chunks.push(chunk);
    });
    req.on("end", () => {
      if (totalBytes === 0 || totalBytes > MAX_BYTES) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: "Invalid PDF size" }));
        return;
      }
      const outPath = path.join(SAVE_DIR, filename);
      fs.writeFile(outPath, Buffer.concat(chunks), (err) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: false, error: err.message }));
          return;
        }
        console.log(`[PI Archive] Saved ${filename} (${totalBytes} bytes)`);
        syncToOneDrive(outPath);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, filename, bytes: totalBytes, onedriveConfigured: Boolean(ONEDRIVE_FOLDER) }));
      });
    });
    return;
  }

  // GET /api/saved-pis -> list archived PDFs
  if (req.method === "GET" && url.pathname === "/api/saved-pis") {
    try {
      const files = fs
        .readdirSync(SAVE_DIR)
        .filter((f) => f.toLowerCase().endsWith(".pdf"))
        .map((f) => {
          const st = fs.statSync(path.join(SAVE_DIR, f));
          return { filename: f, size: st.size, mtime: st.mtime.toISOString() };
        })
        .sort((a, b) => b.mtime.localeCompare(a.mtime));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, count: files.length, files }));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
    return;
  }

  // Static files from dist/
  let reqPath = decodeURIComponent(url.pathname);
  if (reqPath === "/") reqPath = "/index.html";
  let filePath = path.join(DIST_DIR, reqPath);
  if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=86400",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`SurajWood PI PWA listening on :${PORT} (archive: ${SAVE_DIR})`);
});
