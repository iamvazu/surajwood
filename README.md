# 🌟 SurajWood Enterprise Ecosystem
### The Complete B2B/B2C Digital Showroom, Autonomous WhatsApp AI Agent, Sales Intelligence CRM & Cloud Infrastructure

Welcome to the central repository for the **Suraj Wood Products Pvt. Ltd.** digital transformation engine. This ecosystem integrates a high-performance Next.js 14 e-commerce showroom (with **1,926 programmatic SEO routes**), an autonomous 24/7 **WhatsApp AI Sales & Technical Agent**, a self-hosted **Perfex Enterprise CRM**, and automated B2B lead generation & sales intelligence pipelines—all unified on dedicated cloud infrastructure.

---

## 🗺️ System Overview & Production Architecture

The entire SurajWood digital platform is self-hosted on a **Hostinger KVM 2 VPS (`187.127.148.61` / `srv1566293.hstgr.cloud`)** behind **Traefik Reverse Proxy** with automated Let's Encrypt SSL, connected to **Perfex CRM** (hosted on GoDaddy cPanel) and **Sanity CMS**.

```text
                           ┌──────────────────────────────────────────────┐
                           │            PUBLIC INTERNET & DNS             │
                           │      (GoDaddy DNS: ns33/ns34.domaincontrol)  │
                           └──────────────────────┬───────────────────────┘
                                                  │
                     ┌────────────────────────────┴────────────────────────────┐
                     │                                                         │
                     ▼ (A: 187.127.148.61)                                     ▼ (A: 68.178.145.118)
┌──────────────────────────────────────────────────────────┐    ┌──────────────────────────────────────┐
│        HOSTINGER KVM 2 VPS (srv1566293.hstgr.cloud)      │    │          GODADDY CPANEL SERVER       │
│                  IP: 187.127.148.61                      │    │           IP: 68.178.145.118         │
│                                                          │    │                                      │
│  ┌────────────────────────────────────────────────────┐  │    │  ┌────────────────────────────────┐  │
│  │        TRAEFIK v3 REVERSE PROXY (:80 / :443)       │  │    │  │     PERFEX ENTERPRISE CRM      │  │
│  │       (Auto Let's Encrypt SSL + HTTP->HTTPS)       │  │    │  │    https://crm.surajwood.com   │  │
│  └───────────┬────────────────────────────┬───────────┘  │    │  │                                │  │
│              │                            │              │    │  │  • POST /api/leads/create      │  │
│              ▼                            ▼              │    │  │  • GET  /api/leads/health      │  │
│  ┌───────────────────────┐    ┌───────────────────────┐  │    │  └───────────────▲────────────────┘  │
│  │  surajwood-frontend   │    │  surajwood-wa-agent   │  │    └──────────────────┼───────────────────┘
│  │   (Docker :3000)      │    │   (Docker :3005)      │                          │
│  │                       │    │                       │                          │
│  │ • surajwood.com       │    │ • wa.surajwood.com    │                          │
│  │ • www.surajwood.com   │    │ • Baileys WA Socket   │                          │
│  │ • Next.js 14 (1,926   │    │ • OpenRouter / Claude │                          │
│  │   Static SEO Routes)  │    │ • Live Cost Estimator │                          │
│  │ • POST /api/lead ─────┼───►│ • POST /api/leads     │                          │
│  │         │             │    │ • GET  /qr & /health  │                          │
│  └─────────┼─────────────┘    └───────────────────────┘                          │
│            │                                                                     │
│            └────────────────────────── (X-API-Key POST) ─────────────────────────┘
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │        OTHER CO-HOSTED DOCKER SERVICES ON VPS      │  │
│  │ • openwa-api (:2785)                               │  │
│  │ • brightbean-studio (:8000 -> socials.surajwood)   │  │
│  │ • paperclip-ad9y (:47259 -> :3100)                 │  │
│  │ • jicreations_wordpress, agentlabs, hermes, buzz   │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

---

## 🌐 Domain, DNS & Hosting Matrix

All DNS records are managed via **GoDaddy DNS** (`ns33.domaincontrol.com` / `ns34.domaincontrol.com`):

| Domain / Subdomain | DNS Type | Target / IP | Hosted On | Container / Service | Port | SSL Provider |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`surajwood.com`** | `A` (`@`) | `187.127.148.61` | Hostinger VPS | `surajwood-frontend` | `3000` | Let's Encrypt (Traefik) |
| **`www.surajwood.com`** | `A` / `CNAME` | `187.127.148.61` | Hostinger VPS | `surajwood-frontend` | `3000` | Let's Encrypt (Traefik) |
| **`wa.surajwood.com`** | `A` (`wa`) | `187.127.148.61` | Hostinger VPS | `surajwood-wa-agent` | `3005` | Let's Encrypt (Traefik) |
| **`socials.surajwood.com`** | `A` (`socials`) | `187.127.148.61` | Hostinger VPS | `brightbean-studio-app-1` | `8000` | Let's Encrypt (Traefik) |
| **`crm.surajwood.com`** | `A` (`crm`) | `68.178.145.118` | GoDaddy cPanel | Perfex CRM (PHP/MySQL) | `443` | cPanel AutoSSL |

---

## 📦 Core Subsystems & Directory Structure

### 1. Premium E-Commerce Showroom (`surajwood-frontend/`)
A high-speed, SEO-engineered web application built with **Next.js 14.2.35 (App Router)**, **React 18**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Sanity CMS**.

* **VPS Location**: `/var/www/surajwood_repo/surajwood-frontend`
* **Docker Container**: `surajwood-frontend` (Port `3000:3000`, `restart: always`)
* **Key Features**:
  * **1,926 Static Programmatic SEO Routes**: Dynamically pre-rendered landing pages across products (`acrylux`, `acrymatte`, `acrysilk`, `acryglass`, `membrane-shutters`, `aluminum-profiles`), applications (`kitchens`, `wardrobes`, `commercial`, `offices`, `bathroom-vanities`, `wall-panels`), and 50+ Indian cities.
  * **Complete Product Catalogs**:
    * **Acrylic Panels**: ACRYLUX (92+ GU High Gloss), ACRYMATTE (Nano-Matte Anti-Fingerprint), ACRYSILK, ACRYGLASS UNO (1.5mm/2mm Polymer Glass).
    * **3D Membrane Shutters**: CNC-routed Classical Shaker, Fluted Grooved, Modern Minimalist, and Woodgrain PVC foil shutters (`data/membrane-shutters.ts`).
    * **Architectural Aluminum Profiles**: 6063-T5 Anodized profiles across **Ottimo** (Handleless Gola/Edge), **Aerolinea** (Slim Frame Glass Doors), **Luminare** (LED Integrated), and **Velaro** (Wardrobe Sliding Systems).
  * **AEO / GEO Optimization**: Full `llms.txt` and `llms-full.txt` support (`public/llms.txt`, `public/llms-full.txt`) plus rich JSON-LD Schema markup (`Organization`, `Product`, `FAQPage`, `LocalBusiness`) for AI search engines (ChatGPT, Perplexity, Google AI Overviews).
  * **Unified Lead Ingestion (`app/api/lead/route.ts`)**: Validates form submissions via Zod + honeypot protection and simultaneously:
    1. Pushes the lead to **Perfex CRM** (`https://crm.surajwood.com/api/leads/create`).
    2. Pushes the lead to the local **Hostinger Backend Agent** (`http://host.docker.internal:3005/api/leads`) for unified tracking in `leads.json`.
    3. Sends automated confirmation/catalog emails via Nodemailer (`lib/email.ts`).

---

### 2. 24/7 Autonomous WhatsApp AI Agent (`surajwood-wa-agent/`)
A multi-device WhatsApp AI sales & technical consultation server powered by **Baileys WebSocket**, **OpenRouter / Anthropic Claude 3.5 Sonnet**, and **Express**.

* **VPS Location**: `/var/www/surajwood-wa-agent` (synced with `/var/www/surajwood_repo/surajwood-wa-agent`)
* **Docker Container**: `surajwood-wa-agent` (Port `3005:3005`, `restart: always`)
* **Public Endpoints**:
  * **QR Code Device Linking UI**: `https://wa.surajwood.com/qr` (or `http://187.127.148.61:3005/qr`)
  * **Health Check**: `https://wa.surajwood.com/health`
  * **Captured Leads Feed (WhatsApp + Website)**: `https://wa.surajwood.com/api/leads` (`GET` to view recent 50 leads, `POST` to ingest new leads)
* **Key Capabilities**:
  * **Visual Shade & Swatch Dispatcher (`send_catalog_photos`)**: Automatically sends high-resolution swatch cards and shade images (`1302 White`, `3325`, `Ottimo`, `Membrane Shaker`, etc.) directly to customers on WhatsApp from local storage or `https://www.surajwood.com/images/shades/...`.
  * **Live 2026 Cost Calculator (`calculate_quote`)**: Computes exact square footage, sheet count, 1x23 ABS edgebanding, substrate pricing (`HDHMR`, `MDF`, `Birch`, `BWP`), backer (`HIPS`, `BSL`, `Melamine`), and 18% GST.
  * **Sample Kit Registration (`request_sample_kit`)**: Captures architect/designer studio addresses and requested finishes into `/var/www/surajwood-wa-agent/data/leads.json`.
  * **Smart Debouncing & Human Takeover**: Groups rapid customer messages within a 4-second window and automatically mutes the AI for 45 minutes whenever a human sales rep replies from the linked WhatsApp phone.

---

### 3. Self-Hosted Enterprise CRM (`perfex_crm/`)
An enterprise PHP/CodeIgniter Customer Relationship Management system hosted on GoDaddy cPanel at `https://crm.surajwood.com`.

* **Custom API Controller**: `perfex_crm/application/controllers/api/Website_leads.php`
* **Endpoints**:
  * `POST https://crm.surajwood.com/api/leads/create` (authenticated via `X-API-Key` header)
  * `GET  https://crm.surajwood.com/api/leads/health`
* **Smart Lead Routing**: Automatically maps `user_type` (Architect, Interior Designer, Dealer, OEM Manufacturer, Homeowner), `product_interest`, `inquiry_type`, `city`, and UTM parameters into custom CRM fields and categorizes leads into **ELITE (Luxury)**, **PREMIUM (Showroom)**, or **VOLUME (Essential)** pipelines.

---

### 4. Autonomous AI BDM Scout & Outreach Engine (`suraj_agent.py` / `suraj_engine.py`)
Python automation scripts that scrape Google Maps via `SearchAPI.io`, profile architectural studios and furniture manufacturers across Indian cities (Bangalore, Chennai, Delhi, Mumbai, Pune, Hyderabad, Kolkata, Kochi, Chandigarh, Coimbatore, Surat), extract business emails, generate tailored AI pitches, and sync leads directly to Perfex CRM.

---

### 5. Paperclip HR & Sales Intelligence (`paperclip-ad9y`)
Co-hosted on the Hostinger VPS (`port 47259 -> 3100`, `/docker/paperclip-ad9y`), providing multi-agent corporate signal monitoring (Scout, Hunter, Thought Leader, and SDR agents).

---

## 🛠️ Server Operations & Deployment Guide (Hostinger VPS)

### SSH Access
```bash
ssh root@187.127.148.61
```

### 1. Managing the Next.js Frontend (`surajwood-frontend`)
Located at `/var/www/surajwood_repo/surajwood-frontend`:

```bash
cd /var/www/surajwood_repo

# Pull latest changes from GitHub
git pull origin main

# Rebuild Next.js static/dynamic routes and restart the Docker container
cd /var/www/surajwood_repo/surajwood-frontend
NODE_OPTIONS='--max-old-space-size=3072' npm run build
docker compose up -d --build

# View live frontend logs
docker logs surajwood-frontend --tail 50 -f
```

### 2. Managing the WhatsApp AI Agent (`surajwood-wa-agent`)
Located at `/var/www/surajwood-wa-agent`:

```bash
cd /var/www/surajwood-wa-agent

# Rebuild and restart the WhatsApp agent container
docker compose up -d --build

# View live WhatsApp bot logs & QR status
docker logs surajwood-wa-agent --tail 50 -f

# Check health & connection status
curl -s https://wa.surajwood.com/health
```
* **To Link / Re-link WhatsApp Business Device**:
  1. Open `https://wa.surajwood.com/qr` in your browser.
  2. On the SurajWood WhatsApp Business phone, go to **Settings $\rightarrow$ Linked Devices $\rightarrow$ Link a Device** and scan the QR code.

### 3. Managing Traefik Reverse Proxy & SSL Certificates
Located at `/docker/traefik`:

```bash
cd /docker/traefik

# View Traefik routing & Let's Encrypt certificate logs
docker logs traefik-traefik-1 --tail 50

# Restart Traefik if needed
docker compose restart
```
* **Important Note on Traefik Labels**: Each domain (`surajwood.com`, `www.surajwood.com`, `wa.surajwood.com`) is configured with its own dedicated Traefik router rule in `docker-compose.yml` so Let's Encrypt issues independent SSL certificates without multi-domain SAN bottlenecks.

---

## 💻 Local Development Setup

### Frontend (`surajwood-frontend`)
```bash
cd surajwood-frontend
npm install --legacy-peer-deps
npm run dev
```
Open `http://localhost:3000`. Environment variables are stored in `surajwood-frontend/.env.local`.

### WhatsApp AI Agent (`surajwood-wa-agent`)
```bash
cd surajwood-wa-agent
npm install
npm run dev
```
Open `http://localhost:3005/qr` to view the local QR portal or `http://localhost:3005/api/leads` to inspect captured leads.

---

## 📈 Lead Conversion Tiers

| Tier | Category | Criteria | Product Focus | Outreach Channel |
| :--- | :--- | :--- | :--- | :--- |
| **ELITE** | Luxury Studios | > 4.5 Rating & > 20 Reviews | ACRYMATTE, ACRYGLASS & Luminare/Velaro Profiles | Priority Sample Box + Senior BDM Consultation |
| **PREMIUM** | Showrooms & Designers | > 4.0 Rating or "Design" Studio | ACRYLUX, ACRYSILK & 3D Membrane Shutters | Curated Dealership Catalog + WhatsApp AI Concierge |
| **VOLUME** | OEMs & Factories | Modular Factories & Plywood Dealers | Bulk Acrylic Boards, HDHMR/MDF & Ottimo Profiles | 48-72hr Dispatch Pricing + Bulk Quote Calculator |

---

## 🤝 Contact & Support
* **Company Headquarters**: Suraj Wood Products Pvt. Ltd., 45 KM Stone, VPO Rohad, Bahadurgarh, Distt. Jhajjar, Haryana - 124501 ([Google Maps](https://maps.app.goo.gl/iUHqrGrSFW4rcUgS9))
* **Primary Contact**: `+91 90091 71819` | `bd@surajwood.com` | `sales@surajwood.com`
* **Live Website**: [https://www.surajwood.com](https://www.surajwood.com)
* **WhatsApp AI Portal**: [https://wa.surajwood.com/qr](https://wa.surajwood.com/qr)
* **Enterprise CRM**: [https://crm.surajwood.com](https://crm.surajwood.com)
