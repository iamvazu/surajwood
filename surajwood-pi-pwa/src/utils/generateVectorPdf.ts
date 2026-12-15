import { jsPDF } from "jspdf";
import {
  COMPANY_INFO,
  ProformaInvoiceData,
  computeTotals,
  formatINR,
  getLineItemMath,
} from "../types/invoice";

function formatDisplayDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" });
}

async function loadLogoDataUrl(): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL("image/png"),
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = "/suraj-logo.png";
  });
}

function rs(val: number, decimals = 0): string {
  return `Rs. ${formatINR(val, decimals)}`;
}

export async function generateVectorProformaPdf(data: ProformaInvoiceData): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const totals = computeTotals(data);

  const pageW = 210;
  const pageH = 297;
  const M = 12; // margin
  const W = pageW - M * 2; // 186mm usable width

  const NAVY: [number, number, number] = [15, 23, 42];
  const CRIMSON: [number, number, number] = [192, 57, 43];
  const SLATE_700: [number, number, number] = [51, 65, 85];
  const SLATE_500: [number, number, number] = [100, 116, 139];
  const SLATE_200: [number, number, number] = [226, 232, 240];
  const SLATE_100: [number, number, number] = [241, 245, 249];
  const SLATE_50: [number, number, number] = [248, 250, 252];
  const EMERALD: [number, number, number] = [4, 120, 87];

  // Top brand accent bar
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW * 0.35, 2.5, "F");
  doc.setFillColor(...CRIMSON);
  doc.rect(pageW * 0.35, 0, pageW * 0.3, 2.5, "F");
  doc.setFillColor(...NAVY);
  doc.rect(pageW * 0.65, 0, pageW * 0.35, 2.5, "F");

  let y = 9;

  // LEFT COLUMN (x = 12mm to 122mm, max width 110mm) — Logo stacked cleanly above company info
  const logo = await loadLogoDataUrl();
  let leftY = y;
  if (logo) {
    const logoH = 12.5;
    const logoW = (logo.width / logo.height) * logoH;
    doc.addImage(logo.dataUrl, "PNG", M, leftY, logoW, logoH, undefined, "FAST");
    leftY += logoH + 3.5;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...NAVY);
  doc.text(COMPANY_INFO.name, M, leftY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...SLATE_700);
  doc.text(`${COMPANY_INFO.addressLine1} ${COMPANY_INFO.addressLine2}`, M, leftY + 4.2);
  doc.text(`Ph: ${COMPANY_INFO.phone}  |  Email: ${COMPANY_INFO.email}`, M, leftY + 8);

  // Single-line crisp GSTIN & UDYAM badges
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  const gstText = `GSTIN: ${COMPANY_INFO.gstin}`;
  const udyamText = `UDYAM: ${COMPANY_INFO.udyam}`;
  const gstW = doc.getTextWidth(gstText) + 4.5;
  const udyamW = doc.getTextWidth(udyamText) + 4.5;

  doc.setFillColor(...SLATE_100);
  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.25);
  doc.roundedRect(M, leftY + 10, gstW, 5, 1, 1, "FD");
  doc.setTextColor(...NAVY);
  doc.text(gstText, M + 2.2, leftY + 13.4);

  doc.setFillColor(...SLATE_100);
  doc.roundedRect(M + gstW + 2.5, leftY + 10, udyamW, 5, 1, 1, "FD");
  doc.setTextColor(...SLATE_700);
  doc.text(udyamText, M + gstW + 4.7, leftY + 13.4);

  // RIGHT COLUMN (x = 132mm to 198mm, right-aligned, guaranteed zero overlap)
  const copyLabel = `${data.copyType.toUpperCase()} COPY`;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  const copyW = doc.getTextWidth(copyLabel) + 5;
  doc.setFillColor(...SLATE_100);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(pageW - M - copyW, y, copyW, 5.2, 1, 1, "FD");
  doc.setTextColor(...SLATE_700);
  doc.text(copyLabel, pageW - M - copyW + 2.5, y + 3.6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...CRIMSON);
  doc.text("PROFORMA INVOICE", pageW - M, y + 12.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...SLATE_500);
  const stat1 = doc.splitTextToSize(COMPANY_INFO.statutoryLine1, 66);
  doc.text(stat1, pageW - M, y + 16.8, { align: "right" });
  const stat2 = doc.splitTextToSize(COMPANY_INFO.statutoryLine2, 66);
  doc.text(stat2, pageW - M, y + 23.2, { align: "right" });

  // Header divider below both columns
  y = leftY + 18.5;
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.7);
  doc.line(M, y, pageW - M, y);

  // Buyer & Invoice Metadata Cards
  y += 4;
  const cardGap = 4;
  const cardW = (W - cardGap) / 2;
  const cardH = 35;

  // Left card: Consignee / Buyer
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(M, y, cardW, cardH, 1.8, 1.8, "S");
  doc.setFillColor(...NAVY);
  doc.roundedRect(M, y, cardW, 6.5, 1.8, 1.8, "F");
  doc.rect(M, y + 4.5, cardW, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text("CONSIGNEE / BUYER DETAILS", M + 3, y + 4.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text((data.buyerName || "—").toUpperCase(), M + 3, y + 12.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_700);
  const addrLines = doc.splitTextToSize(data.buyerAddress || "—", cardW - 6);
  doc.text(addrLines.slice(0, 3), M + 3, y + 16.8);

  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.25);
  doc.line(M + 3, y + 26.5, M + cardW - 3, y + 26.5);

  doc.setFontSize(7.5);
  doc.setTextColor(...SLATE_500);
  doc.text("State:", M + 3, y + 31.2);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...NAVY);
  doc.text(data.buyerState || "—", M + 12, y + 31.2);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...SLATE_500);
  doc.text("Party GST:", M + cardW / 2, y + 31.2);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...NAVY);
  doc.text(data.partyGst || "—", M + cardW / 2 + 15.5, y + 31.2);

  // Right card: Invoice & Dispatch Details
  const rightX = M + cardW + cardGap;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(rightX, y, cardW, cardH, 1.8, 1.8, "S");
  doc.setFillColor(...SLATE_100);
  doc.roundedRect(rightX, y, cardW, 6.5, 1.8, 1.8, "F");
  doc.rect(rightX, y + 4.5, cardW, 2, "F");
  doc.setDrawColor(...SLATE_200);
  doc.line(rightX, y + 6.5, rightX + cardW, y + 6.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...NAVY);
  doc.text("INVOICE & DISPATCH DETAILS", rightX + 3, y + 4.5);

  const metaRows: [string, string, string, string][] = [
    ["Invoice No:", data.invoiceNo || "—", "Date:", formatDisplayDate(data.invoiceDate)],
    ["PO No:", data.poNo || "—", "PO Date:", formatDisplayDate(data.poDate)],
    ["Place of Supply:", data.placeOfSupply || data.buyerState || "—", "Transport:", data.transportMode || "—"],
    ["Vehicle No:", data.vehicleNo || "—", "RR/GR No:", data.rrGrNo || "—"],
    ["E-Way/Challan:", data.ewayChallanNo || "—", "Challan Dt:", formatDisplayDate(data.ewayChallanDate)],
  ];

  let my = y + 11.5;
  metaRows.forEach(([l1, v1, l2, v2], idx) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_500);
    doc.text(l1, rightX + 3, my);
    doc.setFont("helvetica", "bold");
    if (idx === 0) doc.setTextColor(...CRIMSON);
    else doc.setTextColor(...NAVY);
    doc.text(v1, rightX + 24, my);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...SLATE_500);
    doc.text(l2, rightX + cardW / 2 + 2, my);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...NAVY);
    doc.text(v2, rightX + cardW / 2 + 18, my);
    my += 5.2;
  });

  // Items Table
  y += cardH + 5;
  const colX = [M, M + 11, M + 96, M + 116, M + 131, M + 145, M + 165, M + W];
  // Cols: S.NO (11), DESCRIPTION (85), HSN (20), QTY (15), UOM (14), RATE (20), AMOUNT (21)

  // Table header
  doc.setFillColor(...NAVY);
  doc.roundedRect(M, y, W, 7.5, 1.5, 1.5, "F");
  doc.rect(M, y + 5, W, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(255, 255, 255);
  doc.text("S.NO", colX[0] + 5.5, y + 5, { align: "center" });
  doc.text("DESCRIPTION & SPECIFICATION OF GOODS", colX[1] + 2.5, y + 5);
  doc.text("HSN CODE", (colX[2] + colX[3]) / 2, y + 5, { align: "center" });
  doc.text("QTY", colX[4] - 2, y + 5, { align: "right" });
  doc.text("UOM", (colX[4] + colX[5]) / 2, y + 5, { align: "center" });
  doc.text("RATE (Rs.)", colX[6] - 2, y + 5, { align: "right" });
  doc.text("AMOUNT (Rs.)", colX[7] - 2.5, y + 5, { align: "right" });

  let ty = y + 7.5;
  const minRows = Math.max(7, data.items.length);

  for (let i = 0; i < minRows; i++) {
    const item = data.items[i];
    const rowH = item && getLineItemMath(item).isBoard ? 10.5 : 8;

    if (i % 2 === 1) {
      doc.setFillColor(...SLATE_50);
      doc.rect(M, ty, W, rowH, "F");
    }

    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.2);
    doc.line(M, ty + rowH, M + W, ty + rowH);

    if (item) {
      const m = getLineItemMath(item);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...SLATE_700);
      doc.text(String(i + 1), colX[0] + 5.5, ty + 5.2, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      const desc = (item.description || "—").slice(0, 56);
      doc.text(desc, colX[1] + 2.5, ty + (m.isBoard ? 4.6 : 5.2));

      if (m.isBoard) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.6);
        doc.setTextColor(...SLATE_500);
        doc.text(
          `8x4 Board (32 SQFT/board | ${formatINR(m.totalSqft, 0)} SQFT @ Rs.${formatINR(m.rate, 0)}/SQFT)`,
          colX[1] + 2.5,
          ty + 8.6
        );
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...SLATE_700);
      doc.text(item.hsn || "—", (colX[2] + colX[3]) / 2, ty + 5.2, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...NAVY);
      doc.text(formatINR(m.qty, 2), colX[4] - 2, ty + 5.2, { align: "right" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...SLATE_700);
      doc.text((item.uom || "NOS").toUpperCase(), (colX[4] + colX[5]) / 2, ty + 5.2, { align: "center" });

      doc.setFontSize(8);
      doc.setTextColor(...NAVY);
      doc.text(formatINR(m.effectiveUnitRate, 2), colX[6] - 2, ty + 5.2, { align: "right" });

      doc.setFont("helvetica", "bold");
      doc.text(formatINR(m.amount, 0), colX[7] - 2.5, ty + 5.2, { align: "right" });
    }

    ty += rowH;
  }

  // Table footer (subtotal row)
  doc.setFillColor(...SLATE_100);
  doc.rect(M, ty, W, 8, "F");
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(M, ty, M + W, ty);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...SLATE_700);
  doc.text("TOTAL QUANTITY / ITEMS SUBTOTAL", colX[3] - 3, ty + 5.2, { align: "right" });
  doc.setTextColor(...NAVY);
  doc.text(formatINR(totals.totalQty, 2), colX[4] - 2, ty + 5.2, { align: "right" });
  doc.setFontSize(8.5);
  doc.text(rs(totals.itemsTotal, 0), colX[7] - 2.5, ty + 5.2, { align: "right" });

  // Outer table border & vertical lines
  const tableBottom = ty + 8;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(M, y, W, tableBottom - y, 1.5, 1.5, "S");
  for (let c = 1; c < colX.length - 1; c++) {
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.2);
    doc.line(colX[c], y + 7.5, colX[c], ty);
  }

  // Bottom Section: Bank Details + Amount in Words (Left) | Tax & Grand Total (Right)
  y = tableBottom + 5;
  const leftColW = W * 0.56;
  const rightColX = M + leftColW + 4;
  const rightColW = W - leftColW - 4;

  // Bank Details Card
  const bankH = 26;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(M, y, leftColW, bankH, 1.8, 1.8, "S");
  doc.setFillColor(...SLATE_100);
  doc.roundedRect(M, y, leftColW, 6.5, 1.8, 1.8, "F");
  doc.rect(M, y + 4.5, leftColW, 2, "F");
  doc.setDrawColor(...SLATE_200);
  doc.line(M, y + 6.5, M + leftColW, y + 6.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...NAVY);
  doc.text("COMPANY BANK DETAILS (NEFT / RTGS / IMPS)", M + 3, y + 4.5);

  doc.setFontSize(8);
  const bRows: [string, string, boolean][] = [
    ["Bank Name:", COMPANY_INFO.bankName, false],
    ["Account No:", COMPANY_INFO.accountNo, false],
    ["RTGS / NEFT IFSC:", COMPANY_INFO.ifsc, true],
  ];
  let by = y + 11.8;
  bRows.forEach(([lbl, val, isCrimson]) => {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...SLATE_500);
    doc.text(lbl, M + 3, by);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...(isCrimson ? CRIMSON : NAVY));
    doc.text(val, M + 36, by);
    by += 5.4;
  });

  // Amount in Words Card
  const wordsY = y + bankH + 3.5;
  const wordsH = 16;
  doc.setFillColor(250, 249, 246);
  doc.setDrawColor(230, 175, 170);
  doc.setLineWidth(0.3);
  doc.roundedRect(M, wordsY, leftColW, wordsH, 1.8, 1.8, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.setTextColor(...CRIMSON);
  doc.text("TOTAL INVOICE VALUE (IN WORDS)", M + 3, wordsY + 4.8);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  const wLines = doc.splitTextToSize(totals.amountInWords, leftColW - 6);
  doc.text(wLines, M + 3, wordsY + 9.5);

  // Right Column: Tax & Grand Total Summary
  const taxRows: { label: string; value: string; bold?: boolean; bg?: boolean; green?: boolean }[] = [
    {
      label: `Discount${data.discountType === "percent" && data.discountValue > 0 ? ` (${data.discountValue}%)` : ""}`,
      value: totals.discountAmount > 0 ? `- ${rs(totals.discountAmount, 0)}` : "—",
      green: totals.discountAmount > 0,
    },
    { label: "Freight", value: totals.freight > 0 ? rs(totals.freight, 0) : "—" },
    { label: "Packing & Forwarding", value: totals.packing > 0 ? rs(totals.packing, 0) : "—" },
    { label: "Taxable Sub-Total", value: rs(totals.subTotal, 0), bold: true, bg: true },
  ];

  if (totals.isIntraState) {
    taxRows.push({ label: `SGST @ ${data.gstRate / 2}%`, value: rs(totals.sgst, 0) });
    taxRows.push({ label: `CGST @ ${data.gstRate / 2}%`, value: rs(totals.cgst, 0) });
  } else {
    taxRows.push({ label: `IGST @ ${data.gstRate}%`, value: rs(totals.igst, 0) });
  }

  const taxRowH = 6.2;
  const grandBarH = 10;
  const summaryH = taxRows.length * taxRowH + grandBarH;

  let sy = y;
  taxRows.forEach((tr) => {
    if (tr.bg) {
      doc.setFillColor(...SLATE_50);
      doc.rect(rightColX, sy, rightColW, taxRowH, "F");
    }
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.2);
    doc.line(rightColX, sy + taxRowH, rightColX + rightColW, sy + taxRowH);

    doc.setFont("helvetica", tr.bold ? "bold" : "normal");
    doc.setFontSize(8);
    doc.setTextColor(...(tr.bold ? NAVY : SLATE_700));
    doc.text(tr.label, rightColX + 3, sy + 4.3);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...(tr.green ? EMERALD : NAVY));
    doc.text(tr.value, rightColX + rightColW - 3, sy + 4.3, { align: "right" });
    sy += taxRowH;
  });

  // Grand Total Navy Bar
  doc.setFillColor(...NAVY);
  doc.roundedRect(rightColX, sy, rightColW, grandBarH, 1.8, 1.8, "F");
  doc.rect(rightColX, sy, rightColW, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text("GRAND TOTAL", rightColX + 3.5, sy + 6.5);
  doc.setFontSize(12);
  doc.text(rs(totals.grandTotal, 0), rightColX + rightColW - 3.5, sy + 6.7, { align: "right" });

  // Outer border for summary box
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(rightColX, y, rightColW, summaryH, 1.8, 1.8, "S");

  // Legal Footer & Authorized Signatory (anchored near bottom of A4)
  const footerY = Math.max(wordsY + wordsH + 10, pageH - 34);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(M, footerY, pageW - M, footerY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...SLATE_500);
  const declLines = doc.splitTextToSize(COMPANY_INFO.declaration, 112);
  doc.text(declLines, M, footerY + 5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...SLATE_700);
  doc.text(COMPANY_INFO.jurisdiction, M, footerY + 14.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text(`for ${COMPANY_INFO.name}`, pageW - M, footerY + 5.5, { align: "right" });

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.line(pageW - M - 42, footerY + 19, pageW - M, footerY + 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...SLATE_700);
  doc.text("Authorized Signatory", pageW - M - 21, footerY + 23, { align: "center" });

  // Bottom brand bar
  doc.setFillColor(...CRIMSON);
  doc.rect(0, pageH - 2, pageW, 2, "F");

  return doc;
}
