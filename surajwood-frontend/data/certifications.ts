export interface CertificationItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  certNumber: string;
  authority: string;
  validThrough: string;
  scope: string;
  badgeColor: string;
  previewImage: string;
  pdfUrl: string;
  secondaryPdfUrl?: string;
  secondaryPdfLabel?: string;
}

export const SURAJWOOD_CERTIFICATIONS: CertificationItem[] = [
  {
    id: "zed-gold",
    code: "ZED GOLD",
    title: "MSME Sustainable (ZED) Gold",
    subtitle: "Zero Defect • Zero Effect Manufacturing",
    certNumber: "18092024_329189",
    authority: "Ministry of MSME, Govt. of India",
    validThrough: "Sep 2027",
    scope: "Highest Gold-tier national rating for Zero Defect quality control & Zero Effect eco-sustainable manufacturing (UDYAM-HR-07-0007777).",
    badgeColor: "#D4AF37",
    previewImage: "/images/certificates/msme-zed-gold-v2.jpg",
    pdfUrl: "/certificates/msme-zed-gold.pdf",
    secondaryPdfUrl: "/certificates/msme-zed-gold-assessment-report.pdf",
    secondaryPdfLabel: "28-Page Audit Report",
  },
  {
    id: "greenguard",
    code: "GREENGUARD",
    title: "GREENGUARD Low-Emission Compliance",
    subtitle: "Indoor Air Quality & Low-VOC Standard",
    certNumber: "US-SJTS-26-02525510",
    authority: "U.S. Certification (IAB Accredited)",
    validThrough: "01 Dec 2029",
    scope: "Certified low-emitting prelaminated boards and modular furniture surfaces safe for residential homes, schools, and healthcare interiors.",
    badgeColor: "#16A34A",
    previewImage: "/images/certificates/greenguard-compliance-v2.jpg",
    pdfUrl: "/certificates/greenguard-compliance.pdf",
  },
  {
    id: "bifma-level-3",
    code: "BIFMA LEVEL 3",
    title: "BIFMA Level 3 Compliance",
    subtitle: "Highest Furniture Sustainability Tier",
    certNumber: "US-SJTS-26-02525555",
    authority: "U.S. Certification (IAB Accredited)",
    validThrough: "01 Dec 2029",
    scope: "Top-tier BIFMA Level 3 certification for institutional, corporate office, and modular furniture board manufacturing excellence.",
    badgeColor: "#2563EB",
    previewImage: "/images/certificates/bifma-level-3-v2.jpg",
    pdfUrl: "/certificates/bifma-level-3.pdf",
  },
  {
    id: "iso-9001",
    code: "ISO 9001:2015",
    title: "Quality Management System",
    subtitle: "International Quality Assurance",
    certNumber: "US-SJTS-26-02525551",
    authority: "U.S. Certification (IAB Accredited)",
    validThrough: "01 Dec 2029",
    scope: "End-to-end quality management across automated German PUR flat-lamination, 3D thermoforming, and precision panel calibration.",
    badgeColor: "#C0392B",
    previewImage: "/images/certificates/iso-9001-2015-v2.jpg",
    pdfUrl: "/certificates/iso-9001-2015.pdf",
  },
  {
    id: "iso-14001",
    code: "ISO 14001:2015",
    title: "Environmental Management System",
    subtitle: "Eco-Responsible Plant Operations",
    certNumber: "US-SJTS-26-02525552",
    authority: "U.S. Certification (IAB Accredited)",
    validThrough: "01 Dec 2029",
    scope: "Audited environmental stewardship, cleanroom dust extraction, waste reduction, and resource conservation at our Bahadurgarh hub.",
    badgeColor: "#0D9488",
    previewImage: "/images/certificates/iso-14001-2015-v2.jpg",
    pdfUrl: "/certificates/iso-14001-2015.pdf",
  },
  {
    id: "iso-45001",
    code: "ISO 45001:2018",
    title: "Occupational Health & Safety",
    subtitle: "Safe Industrial Manufacturing",
    certNumber: "US-SJTS-26-02525553",
    authority: "U.S. Certification (IAB Accredited)",
    validThrough: "01 Dec 2029",
    scope: "Certified workplace safety systems, operator protection, and rigorous machinery safety governance across all production lines.",
    badgeColor: "#D97706",
    previewImage: "/images/certificates/iso-45001-2018-v2.jpg",
    pdfUrl: "/certificates/iso-45001-2018.pdf",
  },
  {
    id: "ce-compliance",
    code: "CE CERTIFIED",
    title: "European CE Compliance",
    subtitle: "Directive 2006/42/EC Standards",
    certNumber: "US-SJTS-26-02525558",
    authority: "U.S. Certification (IAB Accredited)",
    validThrough: "01 Dec 2029",
    scope: "Product quality and technical file compliance aligned with European safety, health, and manufacturing directives.",
    badgeColor: "#0F172A",
    previewImage: "/images/certificates/ce-compliance-v2.jpg",
    pdfUrl: "/certificates/ce-compliance.pdf",
  },
];
