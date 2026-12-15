import React from "react";
import {
  COMPANY_INFO,
  ProformaInvoiceData,
  computeTotals,
  formatINR,
  getLineItemMath,
} from "../types/invoice";

interface InvoicePreviewProps {
  data: ProformaInvoiceData;
  sheetRef: React.RefObject<HTMLDivElement>;
}

function formatDisplayDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" });
}

export default function InvoicePreview({ data, sheetRef }: InvoicePreviewProps) {
  const totals = computeTotals(data);
  const minRows = Math.max(8, data.items.length);
  const emptyRowCount = Math.max(0, minRows - data.items.length);

  return (
    <div
      ref={sheetRef}
      className="print-only-sheet bg-white text-[#0F172A] shadow-2xl mx-auto overflow-hidden"
      style={{
        width: "794px", // Exact A4 width at 96dpi
        minHeight: "1123px", // Exact A4 height at 96dpi
        fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top Brand Accent Bar */}
      <div className="h-2 w-full bg-gradient-to-r from-[#0F172A] via-[#C0392B] to-[#0F172A]" />

      <div className="p-7 flex-1 flex flex-col justify-between">
        <div>
          {/* Top Copy Badge + Statutory Title */}
          <div className="flex items-start justify-between border-b-2 border-[#0F172A] pb-4 mb-4">
            <div className="flex items-start gap-4">
              <img
                src="/suraj-logo.png"
                alt="SurajWood Logo"
                className="h-14 w-auto object-contain mt-0.5"
                crossOrigin="anonymous"
              />
              <div>
                <h1 className="text-[17px] font-black tracking-tight text-[#0F172A] leading-tight">
                  {COMPANY_INFO.name}
                </h1>
                <p className="text-[10.5px] text-slate-600 mt-0.5 leading-snug">
                  {COMPANY_INFO.addressLine1} {COMPANY_INFO.addressLine2}
                </p>
                <p className="text-[10.5px] text-slate-600 leading-snug">
                  <span className="font-semibold text-slate-800">Ph:</span> {COMPANY_INFO.phone} &nbsp;|&nbsp;{" "}
                  <span className="font-semibold text-slate-800">Email:</span> {COMPANY_INFO.email}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[9.5px]">
                  <span className="whitespace-nowrap bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-semibold text-slate-800">
                    GSTIN: {COMPANY_INFO.gstin}
                  </span>
                  <span className="whitespace-nowrap bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-semibold text-slate-700">
                    UDYAM: {COMPANY_INFO.udyam}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="inline-block text-[9px] font-bold uppercase tracking-widest bg-slate-100 text-slate-600 border border-slate-300 px-2.5 py-0.5 rounded mb-1.5">
                {data.copyType} Copy
              </span>
              <div className="text-[22px] font-black tracking-wide text-[#C0392B] leading-none">
                PROFORMA INVOICE
              </div>
              <p className="text-[8.5px] text-slate-500 mt-1 max-w-[235px] leading-tight ml-auto">
                {COMPANY_INFO.statutoryLine1}
              </p>
              <p className="text-[8px] text-slate-400 leading-tight mt-0.5">
                {COMPANY_INFO.statutoryLine2}
              </p>
            </div>
          </div>

          {/* Buyer & Invoice Metadata Grid */}
          <div className="grid grid-cols-12 gap-3 mb-4">
            {/* Consignee / Buyer Card */}
            <div className="col-span-6 border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-[#0F172A] text-white text-[9.5px] font-bold uppercase tracking-widest px-3 py-1.5">
                Consignee / Buyer Details
              </div>
              <div className="p-3 text-[11px] space-y-1">
                <div className="text-[13px] font-extrabold text-[#0F172A] uppercase">
                  {data.buyerName || "—"}
                </div>
                <div className="text-slate-600 whitespace-pre-line leading-snug min-h-[30px]">
                  {data.buyerAddress || "—"}
                </div>
                <div className="pt-1.5 mt-1.5 border-t border-slate-200 grid grid-cols-2 gap-1 text-[10px]">
                  <div>
                    <span className="text-slate-500 font-semibold">State: </span>
                    <span className="font-bold text-slate-800">{data.buyerState || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold">Party GST: </span>
                    <span className="font-bold text-slate-800">{data.partyGst || "—"}</span>
                  </div>
                  {data.partyCin && (
                    <div className="col-span-2">
                      <span className="text-slate-500 font-semibold">Party CIN: </span>
                      <span className="font-bold text-slate-800">{data.partyCin}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Invoice & Dispatch Metadata Card */}
            <div className="col-span-6 border border-slate-300 rounded-lg overflow-hidden">
              <div className="bg-slate-100 text-[#0F172A] text-[9.5px] font-bold uppercase tracking-widest px-3 py-1.5 border-b border-slate-300">
                Invoice &amp; Dispatch Details
              </div>
              <div className="p-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px]">
                <div>
                  <span className="text-slate-500">Invoice No: </span>
                  <span className="font-extrabold text-[#C0392B]">{data.invoiceNo || "001"}</span>
                </div>
                <div>
                  <span className="text-slate-500">Date: </span>
                  <span className="font-bold text-slate-900">{formatDisplayDate(data.invoiceDate)}</span>
                </div>
                <div>
                  <span className="text-slate-500">PO No: </span>
                  <span className="font-semibold text-slate-800">{data.poNo || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">PO Date: </span>
                  <span className="font-semibold text-slate-800">{formatDisplayDate(data.poDate) || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">Place of Supply: </span>
                  <span className="font-semibold text-slate-800">{data.placeOfSupply || data.buyerState || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">Transport: </span>
                  <span className="font-semibold text-slate-800">{data.transportMode || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">Vehicle No: </span>
                  <span className="font-semibold text-slate-800">{data.vehicleNo || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">RR/GR No: </span>
                  <span className="font-semibold text-slate-800">{data.rrGrNo || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">E-Way/Challan: </span>
                  <span className="font-semibold text-slate-800">{data.ewayChallanNo || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-500">Challan Dt: </span>
                  <span className="font-semibold text-slate-800">{formatDisplayDate(data.ewayChallanDate) || "—"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-slate-300 rounded-lg overflow-hidden mb-4">
            <table className="w-full border-collapse text-[10.5px]">
              <thead>
                <tr className="bg-[#0F172A] text-white text-[9.5px] uppercase tracking-wider">
                  <th className="py-2 px-2 text-center w-10 border-r border-slate-700">S.No</th>
                  <th className="py-2 px-3 text-left border-r border-slate-700">Description &amp; Specification of Goods</th>
                  <th className="py-2 px-2 text-center w-24 border-r border-slate-700">HSN Code</th>
                  <th className="py-2 px-2 text-right w-16 border-r border-slate-700">Qty</th>
                  <th className="py-2 px-2 text-center w-14 border-r border-slate-700">UOM</th>
                  <th className="py-2 px-2.5 text-right w-24 border-r border-slate-700">Rate (₹)</th>
                  <th className="py-2 px-3 text-right w-28">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item, idx) => {
                  const m = getLineItemMath(item);
                  return (
                    <tr
                      key={item.id}
                      className={idx % 2 === 1 ? "bg-slate-50/80" : "bg-white"}
                    >
                      <td className="py-2 px-2 text-center font-semibold text-slate-600 border-r border-b border-slate-200">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3 font-semibold text-[#0F172A] border-r border-b border-slate-200">
                        <div>{item.description || "—"}</div>
                        {m.isBoard && (
                          <div className="text-[9px] font-medium text-slate-500 mt-0.5">
                            8×4 Board (32 SQFT/board • {formatINR(m.totalSqft, 0)} SQFT @ ₹{formatINR(m.rate, 0)}/SQFT)
                          </div>
                        )}
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-[10px] text-slate-600 border-r border-b border-slate-200">
                        {item.hsn || "—"}
                      </td>
                      <td className="py-2 px-2 text-right font-semibold text-slate-800 border-r border-b border-slate-200">
                        {formatINR(m.qty, 2)}
                      </td>
                      <td className="py-2 px-2 text-center text-slate-600 uppercase border-r border-b border-slate-200">
                        {item.uom || "NOS"}
                      </td>
                      <td className="py-2 px-2.5 text-right text-slate-800 border-r border-b border-slate-200">
                        {formatINR(m.effectiveUnitRate, 2)}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-[#0F172A] border-b border-slate-200">
                        {formatINR(m.amount, 0)}
                      </td>
                    </tr>
                  );
                })}
                {Array.from({ length: emptyRowCount }).map((_, i) => (
                  <tr key={`empty-${i}`} className="h-7">
                    <td className="border-r border-b border-slate-100" />
                    <td className="border-r border-b border-slate-100" />
                    <td className="border-r border-b border-slate-100" />
                    <td className="border-r border-b border-slate-100" />
                    <td className="border-r border-b border-slate-100" />
                    <td className="border-r border-b border-slate-100" />
                    <td className="border-b border-slate-100" />
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold text-[#0F172A] border-t-2 border-slate-300">
                  <td colSpan={3} className="py-2 px-3 text-right text-[10px] uppercase tracking-wider text-slate-600">
                    Total Quantity / Items Subtotal
                  </td>
                  <td className="py-2 px-2 text-right border-l border-slate-300">
                    {formatINR(totals.totalQty, 2)}
                  </td>
                  <td colSpan={2} className="py-2 px-2 text-right border-l border-slate-300" />
                  <td className="py-2 px-3 text-right border-l border-slate-300">
                    ₹ {formatINR(totals.itemsTotal, 0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Bottom Split: Bank Details + Words (Left) | Tax & Grand Total (Right) */}
          <div className="grid grid-cols-12 gap-4 items-stretch">
            {/* Left Column: Bank Details & Amount in Words */}
            <div className="col-span-7 flex flex-col justify-between gap-3">
              <div className="border border-slate-300 rounded-lg overflow-hidden">
                <div className="bg-slate-100 text-[#0F172A] text-[9.5px] font-bold uppercase tracking-widest px-3 py-1.5 border-b border-slate-300">
                  Company Bank Details (NEFT / RTGS / IMPS)
                </div>
                <div className="p-3 grid grid-cols-2 gap-y-1.5 text-[10.5px]">
                  <div className="text-slate-500 font-medium">Bank Name:</div>
                  <div className="font-bold text-[#0F172A]">{COMPANY_INFO.bankName}</div>
                  {COMPANY_INFO.bankBranch && (
                    <>
                      <div className="text-slate-500 font-medium">Branch:</div>
                      <div className="font-semibold text-slate-800">{COMPANY_INFO.bankBranch}</div>
                    </>
                  )}
                  <div className="text-slate-500 font-medium">Account No:</div>
                  <div className="font-mono font-bold text-[#0F172A]">{COMPANY_INFO.accountNo}</div>
                  <div className="text-slate-500 font-medium">RTGS / NEFT IFSC:</div>
                  <div className="font-mono font-bold text-[#C0392B]">{COMPANY_INFO.ifsc}</div>
                </div>
              </div>

              <div className="bg-[#FAF9F6] border border-[#C0392B]/30 rounded-lg p-3">
                <div className="text-[9px] font-bold uppercase tracking-widest text-[#C0392B] mb-0.5">
                  Total Invoice Value (In Words)
                </div>
                <div className="text-[11px] font-extrabold text-[#0F172A] leading-snug">
                  {totals.amountInWords}
                </div>
              </div>
            </div>

            {/* Right Column: Tax & Grand Total Summary */}
            <div className="col-span-5 border border-slate-300 rounded-lg overflow-hidden flex flex-col justify-between">
              <div className="divide-y divide-slate-200 text-[10.5px]">
                <div className="flex justify-between px-3 py-1.5">
                  <span className="text-slate-600">
                    Discount {data.discountType === "percent" && data.discountValue > 0 ? `(${data.discountValue}%)` : ""}
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {totals.discountAmount > 0 ? `- ₹ ${formatINR(totals.discountAmount, 0)}` : "—"}
                  </span>
                </div>
                <div className="flex justify-between px-3 py-1.5">
                  <span className="text-slate-600">Freight</span>
                  <span className="font-semibold text-slate-800">
                    {totals.freight > 0 ? `₹ ${formatINR(totals.freight, 0)}` : "—"}
                  </span>
                </div>
                <div className="flex justify-between px-3 py-1.5">
                  <span className="text-slate-600">Packing &amp; Forwarding</span>
                  <span className="font-semibold text-slate-800">
                    {totals.packing > 0 ? `₹ ${formatINR(totals.packing, 0)}` : "—"}
                  </span>
                </div>
                <div className="flex justify-between px-3 py-2 bg-slate-50 font-bold">
                  <span className="text-[#0F172A]">Taxable Sub-Total</span>
                  <span className="text-[#0F172A]">₹ {formatINR(totals.subTotal, 0)}</span>
                </div>

                {totals.isIntraState ? (
                  <>
                    <div className="flex justify-between px-3 py-1.5">
                      <span className="text-slate-600">SGST @ {data.gstRate / 2}%</span>
                      <span className="font-semibold text-slate-800">₹ {formatINR(totals.sgst, 0)}</span>
                    </div>
                    <div className="flex justify-between px-3 py-1.5">
                      <span className="text-slate-600">CGST @ {data.gstRate / 2}%</span>
                      <span className="font-semibold text-slate-800">₹ {formatINR(totals.cgst, 0)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between px-3 py-1.5">
                    <span className="text-slate-600">IGST @ {data.gstRate}%</span>
                    <span className="font-semibold text-slate-800">₹ {formatINR(totals.igst, 0)}</span>
                  </div>
                )}
              </div>

              <div className="bg-[#0F172A] text-white px-3.5 py-3 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider">Grand Total</span>
                <span className="text-[16px] font-black tracking-tight text-white">
                  ₹ {formatINR(totals.grandTotal, 0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Legal Footer & Authorized Signatory */}
        <div className="mt-6 pt-4 border-t border-slate-300 grid grid-cols-12 gap-4 items-end">
          <div className="col-span-7 text-[9px] text-slate-500 leading-relaxed">
            <p>{COMPANY_INFO.declaration}</p>
            <p className="font-bold text-slate-700 mt-1">{COMPANY_INFO.jurisdiction}</p>
          </div>
          <div className="col-span-5 text-right">
            <p className="text-[10px] font-extrabold text-[#0F172A]">
              for {COMPANY_INFO.name}
            </p>
            <div className="h-12" />
            <div className="inline-block border-t border-slate-400 pt-1 px-6 text-[9.5px] font-semibold text-slate-600">
              Authorized Signatory
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Thin Brand Bar */}
      <div className="h-1.5 w-full bg-[#C0392B]" />
    </div>
  );
}
