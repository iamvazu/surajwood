export interface LineItem {
  id: string;
  description: string;
  hsn: string;
  quantity: number;
  uom: string;
  rate: number;
}

export interface ProformaInvoiceData {
  id: string;
  copyType: "Original" | "Duplicate" | "Triplicate" | "Extra Copy";
  invoiceNo: string;
  invoiceDate: string;
  poNo: string;
  poDate: string;
  rrGrNo: string;
  rrGrDate: string;
  transportMode: string;
  vehicleNo: string;
  placeOfSupply: string;
  ewayChallanNo: string;
  ewayChallanDate: string;
  partyCin: string;
  partyGst: string;
  buyerName: string;
  buyerAddress: string;
  buyerState: string;
  items: LineItem[];
  discountType: "flat" | "percent";
  discountValue: number;
  freight: number;
  packingForwarding: number;
  gstMode: "auto" | "igst" | "cgst_sgst";
  gstRate: number;
  createdAt: string;
}

export const COMPANY_INFO = {
  name: "SURAJ WOOD PRODUCTS PRIVATE LIMITED",
  udyam: "UDYAM-HR-07-0007777",
  gstin: "06AANCS4340R1ZP",
  addressLine1: "Kh.No.599/543 MIN, Kila No.156/18/1/1,",
  addressLine2: "ROHAD, BAHADURGARH, HARYANA - 124507",
  phone: "+91 99999 95553",
  email: "sales@surajwood.com",
  bankName: "HDFC BANK",
  bankBranch: "",
  accountNo: "50200103476379",
  ifsc: "HDFC0006120",
  statutoryLine1: "For Supply of Taxable Goods from Registered Premises on Payment of Goods & Service Tax",
  statutoryLine2: "[see Section 31(1) of C-GST Act, 2017 & Rule-46 of Central GST Rules, 2017]",
  declaration:
    "Certified that the particulars given above are true and correct and the amount indicated represents the price actually charged and that there is no flow of additional consideration directly or indirectly from the buyer.",
  jurisdiction: "This is subject to Delhi jurisdiction",
};

export interface ProductPreset {
  label: string;
  description: string;
  hsn: string;
  uom: string;
  rate: number;
}

export const PRODUCT_PRESETS: ProductPreset[] = [
  { label: "HDHMR 16 MM (8×4 Board)", description: "HDHMR 16 MM", hsn: "44111400", uom: "BOARD", rate: 60 },
  { label: "HDHMR 18 MM (8×4 Board)", description: "HDHMR 18 MM", hsn: "44111400", uom: "BOARD", rate: 68 },
  { label: "1322 Anthracite Backer", description: "1322 ANTHRACITE BACKER", hsn: "44111400", uom: "NOS", rate: 1248 },
  { label: "Lamination Job Work (32 SQFT)", description: "LAMINATION JOB WORK , 32 SQFT *85", hsn: "998831", uom: "BOARD", rate: 85 },
  { label: "ACRYLUX 1mm High Gloss (8×4 Board)", description: "ACRYLUX 1MM HIGH GLOSS PRELAM PANEL (8x4 FT HDHMR)", hsn: "44111400", uom: "BOARD", rate: 360 },
  { label: "ACRYMATTE 1mm Nano-Matte (8×4 Board)", description: "ACRYMATTE 1MM NANO-MATTE PRELAM PANEL (8x4 FT HDHMR)", hsn: "44111400", uom: "BOARD", rate: 360 },
  { label: "ACRYSILK 1mm Satin (8×4 Board)", description: "ACRYSILK 1MM SATIN PRELAM PANEL (8x4 FT HDHMR)", hsn: "44111400", uom: "BOARD", rate: 390 },
  { label: "ACRYGLASS UNO 2mm Crystal (8×4 Board)", description: "ACRYGLASS UNO 2MM POLYMER GLASS PANEL (HDHMR)", hsn: "39205190", uom: "BOARD", rate: 600 },
  { label: "3D Membrane Shutter (Manual SQFT)", description: "3D SEAMLESS MEMBRANE SHUTTER (18MM HDMR)", hsn: "44111400", uom: "SQFT", rate: 240 },
  { label: "AL-PROFHAN Aluminum Profile (3m)", description: "AL-PROFHAN 6063-T5 ALUMINUM PROFILE (3 MTR)", hsn: "76042990", uom: "NOS", rate: 950 },
  { label: "1x23 ABS Matching Edgeband", description: "1X23 ABS MATCHING EDGEBAND TAPE", hsn: "39209999", uom: "MTR", rate: 44 },
];

export const INDIAN_STATES = [
  "Haryana",
  "Delhi",
  "Uttar Pradesh",
  "Maharashtra",
  "Karnataka",
  "Gujarat",
  "Tamil Nadu",
  "Telangana",
  "Rajasthan",
  "Punjab",
  "Chandigarh",
  "West Bengal",
  "Kerala",
  "Madhya Pradesh",
  "Andhra Pradesh",
  "Bihar",
  "Odisha",
  "Assam",
  "Uttarakhand",
  "Himachal Pradesh",
  "Goa",
  "Jharkhand",
  "Chhattisgarh",
  "Jammu & Kashmir",
];

const ONES = [
  "", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE",
  "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN", "FIFTEEN", "SIXTEEN",
  "SEVENTEEN", "EIGHTEEN", "NINETEEN",
];
const TENS = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? ONES[h] + " HUNDRED" + (rem ? " " : "") : ""}${rem ? twoDigits(rem) : ""}`;
}

export function numberToIndianRupeesWords(amount: number): string {
  const rounded = Math.round(Math.max(0, amount));
  if (rounded === 0) return "RUPEES ZERO ONLY";

  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const rest = rounded % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} CRORE`);
  if (lakh) parts.push(`${twoDigits(lakh)} LAKH`);
  if (thousand) parts.push(`${twoDigits(thousand)} THOUSAND`);
  if (rest) parts.push(threeDigits(rest));

  return `RUPEES ${parts.join(" ")} ONLY`;
}

export function formatINR(value: number, decimals = 0): string {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export const BOARD_SQFT = 32; // Standard 8ft x 4ft board

export function getLineItemMath(item: LineItem) {
  const qty = Number(item.quantity) || 0;
  const rate = Number(item.rate) || 0;
  const isBoard = item.uom === "BOARD";
  const totalSqft = isBoard ? qty * BOARD_SQFT : item.uom === "SQFT" ? qty : 0;
  const effectiveUnitRate = isBoard ? rate * BOARD_SQFT : rate;
  const amount = qty * effectiveUnitRate;
  return { qty, rate, isBoard, totalSqft, effectiveUnitRate, amount };
}

export function computeTotals(data: ProformaInvoiceData) {
  const totalQty = data.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const itemsTotal = data.items.reduce((sum, item) => sum + getLineItemMath(item).amount, 0);

  const discountAmount =
    data.discountType === "percent"
      ? (itemsTotal * (Number(data.discountValue) || 0)) / 100
      : Number(data.discountValue) || 0;

  const freight = Number(data.freight) || 0;
  const packing = Number(data.packingForwarding) || 0;
  const subTotal = Math.max(0, itemsTotal - discountAmount + freight + packing);

  const isIntraState =
    data.gstMode === "cgst_sgst" ||
    (data.gstMode === "auto" &&
      (data.buyerState.toLowerCase().includes("haryana") ||
        data.placeOfSupply.toLowerCase().includes("haryana") ||
        data.partyGst.trim().startsWith("06")));

  const rate = Number(data.gstRate) || 18;
  const cgst = isIntraState ? Math.round((subTotal * (rate / 2)) / 100) : 0;
  const sgst = isIntraState ? Math.round((subTotal * (rate / 2)) / 100) : 0;
  const igst = !isIntraState ? Math.round((subTotal * rate) / 100) : 0;
  const grandTotal = Math.round(subTotal + cgst + sgst + igst);

  return {
    totalQty,
    itemsTotal,
    discountAmount,
    freight,
    packing,
    subTotal,
    isIntraState,
    cgst,
    sgst,
    igst,
    grandTotal,
    amountInWords: numberToIndianRupeesWords(grandTotal),
  };
}
