"use client";

import { useState } from "react";
import Image from "next/image";
import { Award, ShieldCheck, Download, ExternalLink, X, CheckCircle2, FileText } from "lucide-react";
import { SURAJWOOD_CERTIFICATIONS, type CertificationItem } from "@/data/certifications";

interface CertificationsShowcaseProps {
  variant?: "light" | "cream";
}

export default function CertificationsShowcase({ variant = "light" }: CertificationsShowcaseProps) {
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);

  const bgClass = variant === "cream" ? "bg-[#FAF9F6]" : "bg-white";

  return (
    <section id="certifications" className={`${bgClass} py-20 md:py-24 border-t border-gray-100 scroll-mt-24`}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C0392B]/10 border border-[#C0392B]/25 mb-3">
              <Award size={14} className="text-[#C0392B]" />
              <span className="text-[#C0392B] tracking-[0.22em] text-[10px] sm:text-xs uppercase font-black">
                Global &amp; Govt. of India Accreditations
              </span>
            </div>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl md:text-5xl text-[#0F172A] leading-tight">
              Certified Quality, Sustainability <br className="hidden sm:inline" />
              &amp; <span className="text-[#C0392B]">Zero-Defect Manufacturing</span>
            </h2>
            <p className="text-gray-600 mt-4 text-sm sm:text-base md:text-lg leading-relaxed">
              Suraj Wood Products Pvt. Ltd. holds the prestigious <strong>Govt. of India MSME ZED Gold</strong> rating alongside 
              <strong> GREENGUARD</strong>, <strong>BIFMA Level 3</strong>, <strong>CE</strong>, and <strong>ISO 9001 / 14001 / 45001</strong> certifications — 
              ready for corporate, government, healthcare, and luxury residential project tenders.
            </p>
          </div>

          {/* Quick Trust Pill */}
          <div className="bg-[#0F172A] text-white rounded-2xl p-5 border border-gray-800 shadow-xl shrink-0 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center shrink-0">
              <ShieldCheck size={26} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
                100% Verifiable Credentials
              </p>
              <p className="font-heading font-bold text-sm sm:text-base text-white">
                7 Official Accreditations
              </p>
              <p className="text-[11px] text-[#D4AF37] font-semibold">
                Click any certificate to view or download PDF
              </p>
            </div>
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SURAJWOOD_CERTIFICATIONS.map((cert, index) => {
            const isFeatured = index === 0; // ZED Gold spans nicely or stands out
            return (
              <div
                key={cert.id}
                onClick={() => setSelectedCert(cert)}
                className={`group cursor-pointer rounded-3xl overflow-hidden bg-white border transition-all duration-400 hover:-translate-y-1.5 hover:shadow-2xl flex flex-col ${
                  isFeatured
                    ? "border-[#D4AF37]/70 ring-1 ring-[#D4AF37]/30 shadow-md"
                    : "border-gray-200/90 hover:border-[#C0392B]/60 shadow-sm"
                }`}
              >
                {/* Framed Certificate Preview */}
                <div className="relative aspect-[3/4] bg-[#F4F2EE] p-4 overflow-hidden flex items-center justify-center">
                  <div className="relative w-full h-full rounded-xl overflow-hidden shadow-md border border-gray-200 bg-white">
                    <Image
                      src={cert.previewImage}
                      alt={`${cert.code} — ${cert.title} Certificate SurajWood`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Badge Pill */}
                  <span
                    className="absolute top-3 left-3 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md"
                    style={{ backgroundColor: cert.badgeColor }}
                  >
                    {cert.code}
                  </span>

                  {/* Hover Inspect Overlay */}
                  <div className="absolute inset-0 bg-[#0F172A]/0 group-hover:bg-[#0F172A]/40 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 bg-white text-[#0F172A] text-xs font-black px-4 py-2 rounded-full shadow-xl flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200">
                      <FileText size={14} className="text-[#C0392B]" /> Inspect Certificate
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 flex-grow flex flex-col justify-between bg-white">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                      {cert.authority}
                    </p>
                    <h3 className="font-heading font-bold text-base text-[#0F172A] group-hover:text-[#C0392B] transition-colors leading-snug">
                      {cert.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {cert.scope}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-gray-500 truncate">
                      #{cert.certNumber}
                    </span>
                    <a
                      href={cert.pdfUrl}
                      download
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-black text-[#C0392B] hover:underline shrink-0"
                    >
                      <Download size={12} /> PDF
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Full Certificate Inspection Modal ─── */}
      {selectedCert && (
        <div
          onClick={() => setSelectedCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-gray-200 flex flex-col md:flex-row max-h-[92vh]"
          >
            <button
              onClick={() => setSelectedCert(null)}
              aria-label="Close certificate preview"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors"
            >
              <X size={20} />
            </button>

            {/* Left: Crisp Full Certificate Image */}
            <div className="relative w-full md:w-1/2 aspect-[3/4] bg-[#F4F2EE] p-4 shrink-0">
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-white shadow-inner border border-gray-200">
                <Image
                  src={selectedCert.previewImage}
                  alt={selectedCert.title}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>

            {/* Right: Metadata & Direct PDF Actions */}
            <div className="p-6 md:p-8 w-full md:w-1/2 flex flex-col justify-between overflow-y-auto">
              <div>
                <span
                  className="inline-block text-white text-xs font-black uppercase tracking-widest px-3.5 py-1 rounded-full mb-3"
                  style={{ backgroundColor: selectedCert.badgeColor }}
                >
                  {selectedCert.code}
                </span>
                <h3 className="font-heading font-black text-2xl sm:text-3xl text-[#0F172A] mb-1">
                  {selectedCert.title}
                </h3>
                <p className="text-xs font-bold text-[#C0392B] uppercase tracking-wider mb-5">
                  {selectedCert.subtitle}
                </p>

                <p className="text-gray-600 text-sm leading-relaxed mb-6">
                  {selectedCert.scope}
                </p>

                <div className="bg-[#FAF9F6] rounded-2xl p-4 border border-gray-200/80 space-y-2.5 text-xs mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Certificate Number:</span>
                    <span className="font-mono font-bold text-[#0F172A]">{selectedCert.certNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Issuing Body:</span>
                    <span className="font-bold text-[#0F172A] text-right">{selectedCert.authority}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Valid Through:</span>
                    <span className="font-bold text-emerald-700">{selectedCert.validThrough}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Certified Entity:</span>
                    <span className="font-bold text-[#0F172A]">Suraj Wood Products Pvt. Ltd.</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold mb-6">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>Approved for Architectural, OEM, BIFMA &amp; Govt. Tender Submittals</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={selectedCert.pdfUrl}
                    download
                    className="flex-1 bg-[#C0392B] hover:bg-[#A93226] text-white font-bold py-3.5 px-5 rounded-xl transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#C0392B]/20"
                  >
                    <Download size={15} />
                    <span>Download Official PDF</span>
                  </a>
                  <a
                    href={selectedCert.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#0F172A] hover:bg-gray-800 text-white font-bold py-3.5 px-5 rounded-xl transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <ExternalLink size={15} />
                    <span>Open Full PDF</span>
                  </a>
                </div>

                {selectedCert.secondaryPdfUrl && (
                  <a
                    href={selectedCert.secondaryPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full border border-[#D4AF37] bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#0F172A] font-bold py-3 px-4 rounded-xl transition-all text-xs flex items-center justify-center gap-2"
                  >
                    <FileText size={15} className="text-[#B8860B]" />
                    <span>Download {selectedCert.secondaryPdfLabel} (PDF)</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
