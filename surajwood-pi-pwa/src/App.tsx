import React, { useState, useRef, useEffect } from "react";
import {
  Download,
  Plus,
  Trash2,
  Printer,
  History,
  FilePlus2,
  Share2,
  Lock,
  Eye,
  Edit3,
  CheckCircle2,
  X,
} from "lucide-react";
import PinLock from "./components/PinLock";
import InvoicePreview from "./components/InvoicePreview";
import { MaterialAutocomplete } from "./components/MaterialAutocomplete";
import { InventoryMaterial } from "./data/inventory";
import { generateVectorProformaPdf } from "./utils/generateVectorPdf";
import {
  INDIAN_STATES,
  PRODUCT_PRESETS,
  ProformaInvoiceData,
  computeTotals,
  formatINR,
  getLineItemMath,
} from "./types/invoice";

const STORAGE_KEY = "surajwood_pi_history_v1";
const COUNTER_KEY = "surajwood_pi_counter_v2";
const CUSTOM_MATERIALS_KEY = "surajwood_pi_custom_materials_v1";

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

function createBlankInvoice(seqNum: number): ProformaInvoiceData {
  return {
    id: `pi-${Date.now()}`,
    copyType: "Original",
    invoiceNo: String(seqNum).padStart(3, "0"),
    invoiceDate: getTodayISO(),
    poNo: "",
    poDate: "",
    rrGrNo: "",
    rrGrDate: "",
    transportMode: "",
    vehicleNo: "",
    placeOfSupply: "",
    ewayChallanNo: "",
    ewayChallanDate: "",
    partyCin: "",
    partyGst: "",
    buyerName: "",
    buyerAddress: "",
    buyerState: "Uttar Pradesh",
    items: [
      {
        id: `item-${Date.now()}-1`,
        description: "HDHMR 16 MM",
        hsn: "44111400",
        quantity: 1,
        uom: "BOARD",
        rate: 0,
      },
    ],
    discountType: "flat",
    discountValue: 0,
    freight: 0,
    packingForwarding: 0,
    gstMode: "auto",
    gstRate: 18,
    createdAt: new Date().toISOString(),
  };
}

export default function App() {
  const [unlocked, setUnlocked] = useState(
    () => typeof window !== "undefined" && sessionStorage.getItem("sw_pi_auth") === "1"
  );
  const [history, setHistory] = useState<ProformaInvoiceData[]>([]);
  const [quickSearch, setQuickSearch] = useState("");
  const [customMaterials, setCustomMaterials] = useState<InventoryMaterial[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_MATERIALS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [showHistory, setShowHistory] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState("");
  const sheetRef = useRef<HTMLDivElement>(null);

  const [invoice, setInvoice] = useState<ProformaInvoiceData>(() => {
    const nextNum = Number(localStorage.getItem(COUNTER_KEY) || "450");
    return createBlankInvoice(nextNum);
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // ignore
    }
    fetch("/api/custom-materials")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.materials)) {
          setCustomMaterials((prev) => {
            const seen = new Set<string>();
            const merged: InventoryMaterial[] = [];
            for (const m of [...data.materials, ...prev]) {
              const k = String(m.name || "").toLowerCase();
              if (k && !seen.has(k)) {
                seen.add(k);
                merged.push(m);
              }
            }
            localStorage.setItem(CUSTOM_MATERIALS_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  const persistCustomMaterial = (name: string, hsn: string, uom: string) => {
    const newMat: InventoryMaterial = { name, category: "Custom", hsn, uom, stock: 0 };
    setCustomMaterials((prev) => {
      if (prev.some((m) => m.name.toLowerCase() === name.toLowerCase())) return prev;
      const updated = [newMat, ...prev];
      localStorage.setItem(CUSTOM_MATERIALS_KEY, JSON.stringify(updated));
      return updated;
    });
    fetch("/api/custom-materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMat),
    }).catch(() => {});
  };

  if (!unlocked) {
    return <PinLock onUnlock={() => setUnlocked(true)} />;
  }

  const totals = computeTotals(invoice);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const saveToHistory = (inv: ProformaInvoiceData) => {
    const updated = [inv, ...history.filter((h) => h.id !== inv.id)].slice(0, 50);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    const num = parseInt(inv.invoiceNo, 10);
    if (!isNaN(num)) {
      const currentCounter = Number(localStorage.getItem(COUNTER_KEY) || "450");
      if (num >= currentCounter) {
        localStorage.setItem(COUNTER_KEY, String(num + 1));
      }
    }
  };

  const handleNewInvoice = () => {
    const nextNum = Number(localStorage.getItem(COUNTER_KEY) || "450");
    setInvoice(createBlankInvoice(nextNum));
    showToast(`Started new Proforma Invoice #${String(nextNum).padStart(3, "0")}`);
  };

  const updateItem = (id: string, field: string, value: string | number) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
    }));
  };

  const addItem = (presetIndex?: number) => {
    const preset = presetIndex !== undefined ? PRODUCT_PRESETS[presetIndex] : null;
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          description: preset ? preset.description : "",
          hsn: preset ? preset.hsn : "44111400",
          quantity: 1,
          uom: preset ? preset.uom : "NOS",
          rate: preset ? preset.rate : 0,
        },
      ],
    }));
  };

  const removeItem = (id: string) => {
    if (invoice.items.length <= 1) return;
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const generatePdfBundle = async () => {
    const pdf = await generateVectorProformaPdf(invoice);

    const safeBuyer = (invoice.buyerName || "Customer")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 30);
    const filename = `PI-${invoice.invoiceNo}_${safeBuyer}_${invoice.invoiceDate}.pdf`;
    const blob = pdf.output("blob");

    // Archive PDF to Hostinger server (+ OneDrive sync if configured)
    try {
      const qs = new URLSearchParams({
        filename,
        invoiceNo: invoice.invoiceNo,
        buyerName: invoice.buyerName || "Customer",
      });
      fetch(`/api/save-pi?${qs.toString()}`, {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: blob,
      }).catch(() => {});
    } catch {
      // non-blocking archive
    }

    return { pdf, blob, filename };
  };

  const handleDownloadPDF = async () => {
    if (!sheetRef.current) return;
    setIsGenerating(true);
    saveToHistory(invoice);

    try {
      const bundle = await generatePdfBundle();
      if (!bundle) return;
      bundle.pdf.save(bundle.filename);
      showToast("Proforma Invoice PDF downloaded & saved to server!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      showToast("Could not generate PDF — try Print / Save PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWhatsAppShare = async () => {
    if (!sheetRef.current) return;
    setIsGenerating(true);
    saveToHistory(invoice);

    const summaryText =
      `*PROFORMA INVOICE #${invoice.invoiceNo}*\n` +
      `From: Suraj Wood Products Pvt. Ltd.\n` +
      `Buyer: ${invoice.buyerName || "Valued Client"}\n` +
      `Items: ${invoice.items.length} (${totals.totalQty} units)\n` +
      `Grand Total (incl. GST): *₹${formatINR(totals.grandTotal)}*\n\n` +
      `Bank: HDFC Bank | A/C: 50200103476379 | IFSC: HDFC0006120`;

    try {
      const bundle = await generatePdfBundle();
      if (bundle) {
        const pdfFile = new File([bundle.blob], bundle.filename, { type: "application/pdf" });
        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            files: [pdfFile],
            title: `Proforma Invoice #${invoice.invoiceNo}`,
            text: summaryText,
          });
          showToast("Shared PDF via WhatsApp!");
          return;
        }
        // Fallback for desktop browsers that don't support Web Share file attachments
        bundle.pdf.save(bundle.filename);
        showToast("PDF downloaded! Attach it in the WhatsApp chat.");
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(summaryText)}`, "_blank");
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        console.error("WhatsApp share failed:", err);
        window.open(`https://wa.me/?text=${encodeURIComponent(summaryText)}`, "_blank");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-30 bg-[#0F172A] text-white border-b-2 border-[#C0392B] shadow-lg">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-lg px-2.5 py-1">
              <img src="/suraj-logo.png" alt="SurajWood" className="h-7 object-contain" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base leading-tight">
                Proforma Invoice Studio
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block">
                Suraj Wood Products Pvt. Ltd. • Internal Staff PWA
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNewInvoice}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <FilePlus2 className="w-4 h-4 text-[#E06A55]" />
              <span className="hidden md:inline">New PI</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <History className="w-4 h-4 text-slate-300" />
              <span className="hidden md:inline">History ({history.length})</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => {
                saveToHistory(invoice);
                window.print();
              }}
              className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold hidden sm:flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleDownloadPDF}
              className="px-4 py-2 rounded-lg bg-[#C0392B] hover:bg-[#A93226] disabled:opacity-60 text-xs font-bold flex items-center gap-1.5 shadow-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{isGenerating ? "Building PDF..." : "Download PDF"}</span>
            </button>
            <button
              type="button"
              title="Lock App"
              onClick={() => {
                sessionStorage.removeItem("sw_pi_auth");
                setUnlocked(false);
              }}
              className="p-2 rounded-lg bg-slate-800 hover:bg-red-900/60 text-slate-400 hover:text-white transition-colors"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="lg:hidden grid grid-cols-2 border-t border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={`py-2.5 flex items-center justify-center gap-1.5 ${
              mobileTab === "edit" ? "bg-[#C0392B] text-white" : "text-slate-400"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit Invoice
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={`py-2.5 flex items-center justify-center gap-1.5 ${
              mobileTab === "preview" ? "bg-[#C0392B] text-white" : "text-slate-400"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Live A4 Preview
          </button>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-2xl border border-[#C0392B] flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Main Split Workspace */}
      <main className="max-w-[1600px] w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1">
        {/* LEFT: Invoice Editor Form */}
        <div
          className={`no-print lg:col-span-5 space-y-5 ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Card 1: Invoice & Buyer */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-sm text-[#0F172A] uppercase tracking-wider">
                1. Buyer &amp; Invoice Details
              </h2>
              <select
                value={invoice.copyType}
                onChange={(e) =>
                  setInvoice({ ...invoice, copyType: e.target.value as ProformaInvoiceData["copyType"] })
                }
                className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1"
              >
                <option value="Original">Original Copy</option>
                <option value="Duplicate">Duplicate Copy</option>
                <option value="Triplicate">Triplicate Copy</option>
                <option value="Extra Copy">Extra Copy</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Invoice No
                </label>
                <input
                  type="text"
                  value={invoice.invoiceNo}
                  onChange={(e) => setInvoice({ ...invoice, invoiceNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Invoice Date
                </label>
                <input
                  type="date"
                  value={invoice.invoiceDate}
                  onChange={(e) => setInvoice({ ...invoice, invoiceDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Consignee / Customer Name *
              </label>
              <input
                type="text"
                placeholder="e.g. THE PRODOT MODULAR"
                value={invoice.buyerName}
                onChange={(e) => setInvoice({ ...invoice, buyerName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Customer Address &amp; City
              </label>
              <textarea
                rows={2}
                placeholder="e.g. NOIDA, UP"
                value={invoice.buyerAddress}
                onChange={(e) => setInvoice({ ...invoice, buyerAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Buyer State (Auto GST)
                </label>
                <select
                  value={invoice.buyerState}
                  onChange={(e) =>
                    setInvoice({
                      ...invoice,
                      buyerState: e.target.value,
                      placeOfSupply: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st} {st === "Haryana" ? "(CGST + SGST)" : "(IGST)"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Party GST No (Optional)
                </label>
                <input
                  type="text"
                  placeholder="09XXXXX0000X1Z5"
                  value={invoice.partyGst}
                  onChange={(e) => setInvoice({ ...invoice, partyGst: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono uppercase"
                />
              </div>
            </div>

            <details className="pt-1">
              <summary className="text-xs font-bold text-[#C0392B] cursor-pointer select-none">
                + Optional Dispatch Details (PO No, Vehicle, Transport, E-Way)
              </summary>
              <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
                <input
                  type="text"
                  placeholder="PO No"
                  value={invoice.poNo}
                  onChange={(e) => setInvoice({ ...invoice, poNo: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="date"
                  value={invoice.poDate}
                  onChange={(e) => setInvoice({ ...invoice, poDate: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  placeholder="Transport Mode (e.g. By Road)"
                  value={invoice.transportMode}
                  onChange={(e) => setInvoice({ ...invoice, transportMode: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  placeholder="Vehicle No"
                  value={invoice.vehicleNo}
                  onChange={(e) => setInvoice({ ...invoice, vehicleNo: e.target.value.toUpperCase() })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  placeholder="E-Way / Challan No"
                  value={invoice.ewayChallanNo}
                  onChange={(e) => setInvoice({ ...invoice, ewayChallanNo: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  placeholder="RR / GR No"
                  value={invoice.rrGrNo}
                  onChange={(e) => setInvoice({ ...invoice, rrGrNo: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </details>
          </div>

          {/* Card 2: Products & Line Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="font-bold text-sm text-[#0F172A] uppercase tracking-wider">
                2. Products &amp; Pricing
              </h2>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value !== "") {
                    addItem(Number(e.target.value));
                    e.target.value = "";
                  }
                }}
                className="text-xs font-bold bg-[#0F172A] text-white rounded-lg px-3 py-1.5 cursor-pointer"
              >
                <option value="">+ Quick Add SurajWood Product</option>
                {PRODUCT_PRESETS.map((p, idx) => (
                  <option key={p.label} value={idx}>
                    {p.label} (₹{p.rate}/{p.uom})
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <label className="block text-[11px] font-bold text-[#0F172A] uppercase tracking-wide mb-1.5">
                Search Inventory (406 Materials) or Type Any New Product
              </label>
              <div className="flex gap-2 items-center">
                <div className="flex-1">
                  <MaterialAutocomplete
                    value={quickSearch}
                    onChange={setQuickSearch}
                    extraMaterials={customMaterials}
                    showSearchIcon
                    clearOnSelect
                    placeholder='Search stock or type any custom product (e.g. "Acrylux HDHMR 3315")...'
                    onSelectMaterial={(mat: InventoryMaterial) => {
                      const mappedUom = ["BOARD", "SQFT", "NOS", "MTR", "SET", "BOX"].includes(mat.uom.toUpperCase())
                        ? mat.uom.toUpperCase()
                        : "BOARD";
                      setInvoice((prev) => ({
                        ...prev,
                        items: [
                          ...prev.items,
                          {
                            id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            description: mat.name,
                            hsn: mat.hsn,
                            quantity: 1,
                            uom: mappedUom,
                            rate: 0,
                          },
                        ],
                      }));
                      showToast(`Added "${mat.name}"`);
                    }}
                    onAddCustom={(customName: string) => {
                      const lower = customName.toLowerCase();
                      const hsn =
                        lower.includes("profile") || lower.includes("alumin")
                          ? "76042990"
                          : lower.includes("edge") || lower.includes("tape")
                          ? "39205190"
                          : lower.includes("shutter") || lower.includes("membrane")
                          ? "998831"
                          : "44111400";
                      const uom =
                        lower.includes("edge") || lower.includes("tape")
                          ? "MTR"
                          : lower.includes("shutter") || lower.includes("membrane")
                          ? "SQFT"
                          : lower.includes("profile") || lower.includes("alumin")
                          ? "NOS"
                          : "BOARD";
                      setInvoice((prev) => ({
                        ...prev,
                        items: [
                          ...prev.items,
                          {
                            id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            description: customName,
                            hsn,
                            quantity: 1,
                            uom,
                            rate: 0,
                          },
                        ],
                      }));
                      persistCustomMaterial(customName, hsn, uom);
                      showToast(`Added & saved "${customName}" to material list!`);
                    }}
                  />
                </div>
                {quickSearch.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      const customName = quickSearch.trim();
                      const lower = customName.toLowerCase();
                      const hsn =
                        lower.includes("profile") || lower.includes("alumin")
                          ? "76042990"
                          : lower.includes("edge") || lower.includes("tape")
                          ? "39205190"
                          : lower.includes("shutter") || lower.includes("membrane")
                          ? "998831"
                          : "44111400";
                      const uom =
                        lower.includes("edge") || lower.includes("tape")
                          ? "MTR"
                          : lower.includes("shutter") || lower.includes("membrane")
                          ? "SQFT"
                          : lower.includes("profile") || lower.includes("alumin")
                          ? "NOS"
                          : "BOARD";
                      setInvoice((prev) => ({
                        ...prev,
                        items: [
                          ...prev.items,
                          {
                            id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            description: customName,
                            hsn,
                            quantity: 1,
                            uom,
                            rate: 0,
                          },
                        ],
                      }));
                      setQuickSearch("");
                      persistCustomMaterial(customName, hsn, uom);
                      showToast(`Added & saved "${customName}" to material list!`);
                    }}
                    className="px-3 py-2 rounded-lg bg-[#C0392B] hover:bg-[#a93226] text-white text-xs font-bold shrink-0 flex items-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {invoice.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-[#C0392B]">ITEM #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <MaterialAutocomplete
                    value={item.description}
                    onChange={(val) => updateItem(item.id, "description", val)}
                    extraMaterials={customMaterials}
                    placeholder="Type material name or search inventory..."
                    className="font-semibold border-slate-300"
                    onSelectMaterial={(mat: InventoryMaterial) => {
                      const mappedUom = ["BOARD", "SQFT", "NOS", "MTR", "SET", "BOX"].includes(mat.uom.toUpperCase())
                        ? mat.uom.toUpperCase()
                        : "BOARD";
                      setInvoice((prev) => ({
                        ...prev,
                        items: prev.items.map((it) =>
                          it.id === item.id
                            ? { ...it, description: mat.name, hsn: mat.hsn, uom: mappedUom }
                            : it
                        ),
                      }));
                    }}
                  />

                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">HSN</label>
                      <input
                        type="text"
                        value={item.hsn}
                        onChange={(e) => updateItem(item.id, "hsn", e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">
                        {item.uom === "BOARD" ? "Boards (×32)" : item.uom === "SQFT" ? "Total SQFT" : "Qty"}
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        placeholder="0"
                        value={item.quantity === 0 ? "" : item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, "quantity", e.target.value === "" ? 0 : Number(e.target.value))
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">UOM</label>
                      <select
                        value={item.uom}
                        onChange={(e) => updateItem(item.id, "uom", e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="BOARD">BOARD (32 sqft)</option>
                        <option value="SQFT">SQFT (Manual)</option>
                        <option value="NOS">NOS</option>
                        <option value="MTR">MTR</option>
                        <option value="SET">SET</option>
                        <option value="BOX">BOX</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">
                        {item.uom === "BOARD" || item.uom === "SQFT" ? "Rate (₹/SQFT)" : `Rate (₹/${item.uom})`}
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        placeholder="0"
                        value={item.rate === 0 ? "" : item.rate}
                        onChange={(e) =>
                          updateItem(item.id, "rate", e.target.value === "" ? 0 : Number(e.target.value))
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      />
                    </div>
                  </div>

                  {(() => {
                    const m = getLineItemMath(item);
                    if (m.isBoard) {
                      return (
                        <div className="text-[11px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1 text-slate-600">
                          <span>
                            <strong className="text-[#0F172A]">{m.qty}</strong> Boards × 32 ={" "}
                            <strong className="text-[#0F172A]">{formatINR(m.totalSqft, 0)} SQFT</strong>
                            {" · "}₹{formatINR(m.effectiveUnitRate, 0)}/board
                          </span>
                          <span className="font-bold text-[#C0392B]">= ₹{formatINR(m.amount, 0)}</span>
                        </div>
                      );
                    }
                    if (item.uom === "SQFT" && m.amount > 0) {
                      return (
                        <div className="text-[11px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-slate-600">
                          <span>
                            <strong className="text-[#0F172A]">{m.qty} SQFT</strong> × ₹{formatINR(m.rate, 0)}/sqft
                          </span>
                          <span className="font-bold text-[#C0392B]">= ₹{formatINR(m.amount, 0)}</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addItem()}
              className="w-full py-2.5 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#C0392B] text-slate-600 hover:text-[#C0392B] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Custom Line Item
            </button>
          </div>

          {/* Card 3: Discount, Charges & GST */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
            <h2 className="font-bold text-sm text-[#0F172A] uppercase tracking-wider border-b border-slate-100 pb-3">
              3. Discount, Freight &amp; GST
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Discount Type
                </label>
                <div className="grid grid-cols-2 rounded-lg border border-slate-300 overflow-hidden text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setInvoice({ ...invoice, discountType: "flat" })}
                    className={`py-2 ${
                      invoice.discountType === "flat" ? "bg-[#0F172A] text-white" : "bg-white text-slate-600"
                    }`}
                  >
                    Flat ₹
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvoice({ ...invoice, discountType: "percent" })}
                    className={`py-2 ${
                      invoice.discountType === "percent" ? "bg-[#0F172A] text-white" : "bg-white text-slate-600"
                    }`}
                  >
                    Percent %
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Discount {invoice.discountType === "percent" ? "(%)" : "(₹)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0"
                  value={invoice.discountValue === 0 ? "" : invoice.discountValue}
                  onChange={(e) =>
                    setInvoice({ ...invoice, discountValue: e.target.value === "" ? 0 : Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold text-emerald-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Freight (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={invoice.freight === 0 ? "" : invoice.freight}
                  onChange={(e) =>
                    setInvoice({ ...invoice, freight: e.target.value === "" ? 0 : Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  Packing &amp; Forwarding (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={invoice.packingForwarding === 0 ? "" : invoice.packingForwarding}
                  onChange={(e) =>
                    setInvoice({ ...invoice, packingForwarding: e.target.value === "" ? 0 : Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  GST Mode
                </label>
                <select
                  value={invoice.gstMode}
                  onChange={(e) =>
                    setInvoice({ ...invoice, gstMode: e.target.value as ProformaInvoiceData["gstMode"] })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="auto">Auto (Haryana = CGST+SGST)</option>
                  <option value="igst">Force IGST (18%)</option>
                  <option value="cgst_sgst">Force CGST + SGST (9%+9%)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  GST Rate (%)
                </label>
                <select
                  value={invoice.gstRate}
                  onChange={(e) => setInvoice({ ...invoice, gstRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value={18}>18% Standard</option>
                  <option value={12}>12%</option>
                  <option value={5}>5%</option>
                  <option value={0}>0% (Exempt)</option>
                </select>
              </div>
            </div>

            {/* Live Summary Bar */}
            <div className="bg-[#0F172A] text-white rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Grand Total ({totals.isIntraState ? "CGST+SGST" : "IGST"} {invoice.gstRate}%)
                </div>
                <div className="text-2xl font-black">₹ {formatINR(totals.grandTotal)}</div>
              </div>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleDownloadPDF}
                className="px-4 py-2.5 rounded-xl bg-[#C0392B] hover:bg-[#A93226] text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                {isGenerating ? "Saving..." : "Download PDF"}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Live A4 Proforma Invoice Preview */}
        <div
          className={`lg:col-span-7 overflow-x-auto pb-8 ${
            mobileTab === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <InvoicePreview data={invoice} sheetRef={sheetRef} />
        </div>
      </main>

      {/* Saved History Drawer */}
      {showHistory && (
        <div
          onClick={() => setShowHistory(false)}
          className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-4">
              <h3 className="font-bold text-lg text-[#0F172A]">Saved Proforma Invoices</h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-10">
                  No saved Proforma Invoices yet. Download or share an invoice to save it here.
                </p>
              ) : (
                history.map((h) => {
                  const t = computeTotals(h);
                  return (
                    <div
                      key={h.id}
                      onClick={() => {
                        setInvoice(h);
                        setShowHistory(false);
                        showToast(`Loaded PI #${h.invoiceNo}`);
                      }}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-[#C0392B] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-bold text-xs text-[#C0392B]">
                          PI #{h.invoiceNo}
                        </span>
                        <span className="text-[11px] text-slate-400">{h.invoiceDate}</span>
                      </div>
                      <div className="font-bold text-sm text-[#0F172A] truncate">
                        {h.buyerName || "Unnamed Customer"}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex justify-between">
                        <span>{h.items.length} item(s)</span>
                        <span className="font-bold text-[#0F172A]">₹ {formatINR(t.grandTotal)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
