import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SchemaMarkup from "@/components/seo/SchemaMarkup";
import CertificationsShowcase from "@/components/sections/CertificationsShowcase";
import {
  generateOrganizationSchema,
  generateBreadcrumbSchema,
} from "@/lib/schema";

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title: "Top Acrylic Sheet Brand & Manufacturer in India | SurajWood",
  description:
    "SurajWood is one of India's leading acrylic sheet and prelaminated panel manufacturers in Bahadurgarh, Haryana. 15+ years engineering high-gloss & matte PMMA acrylic boards for kitchens and wardrobes.",
  openGraph: {
    title: "SurajWood - Top Acrylic Sheet Brand in India | 15+ Years Excellence",
    description:
      "Direct from our Bahadurgarh manufacturing plant: Optical-grade PMMA acrylic sheets and panels bonded with German PUR technology.",
    url: "https://www.surajwood.com/about",
    images: [{ url: "/images/about/about-bg.jpg", width: 1200, height: 630 }],
  },
  alternates: { canonical: "https://www.surajwood.com/about" },
};



const leadership = [
  {
    initials: "MS",
    name: "Mayank Singhal",
    role: "Director",
    bio: "Leads manufacturing operations and quality standards with a focus on continuous improvement and technological advancement.",
  },
  {
    initials: "DH",
    name: "Dhruv Singhal",
    role: "Director",
    bio: "Drives business development, dealer partnerships, and customer relationships across India's growing interior design market.",
  },
  {
    initials: "NS",
    name: "Nakul Singhal",
    role: "Director",
    bio: "Focuses on strategic growth, innovation, and enhancing SurajWood's presence in the architectural surfaces industry.",
  },
];

export default function AboutPage() {
  const schemas = [
    generateOrganizationSchema(),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://www.surajwood.com" },
      { name: "About Us", url: "https://www.surajwood.com/about" },
    ]),
  ];

  return (
    <>
      <SchemaMarkup schemas={schemas} />

      {/* ------------------------------------------------------------------ */}
      {/* Section 1 — Hero Banner (Cinematic Alignment)                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative h-screen flex flex-col justify-between overflow-hidden">
        {/* Background Image with Ken Burns (Matching Home) */}
        <div className="absolute inset-0 z-0">
          <div className="relative w-full h-full animate-ken-burns">
            <Image
              src="/images/about/about-bg.jpg"
              alt="SurajWood Bahadurgarh Acrylic Manufacturing Facility"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>

        {/* Sophisticated Gradients for crystal clear text contrast on all backgrounds */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-navy/95 via-navy/50 to-transparent" />
        <div className="absolute inset-0 z-[1] bg-gradient-to-t from-navy/70 via-transparent to-transparent" />

        {/* Spacer to clear sticky navbar */}
        <div className="h-32 lg:h-40" />

        {/* Content Area (Left Aligned - Matching Home) */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 flex-grow flex flex-col justify-center py-8">
          <div className="max-w-3xl">
            {/* Eyebrow badge matching Home Hero */}
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-6 md:w-8 h-[2px] bg-copper shadow-sm shrink-0" />
              <p className="inline-flex items-center text-copper font-extrabold tracking-[0.2em] text-[10px] sm:text-xs uppercase bg-black/60 backdrop-blur-md px-3.5 py-1 rounded-full border border-copper/40 shadow-lg">
                TOP ACRYLIC SHEET MANUFACTURER SINCE 2011
              </p>
            </div>

            {/* H1: Playfair Display Serif - Matching Home & Application Scale */}
            <h1 className="font-playfair text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-[1.15] mb-5 drop-shadow-md">
              India&apos;s Leading <br />
              <span className="text-copper-light font-bold">Acrylic Sheet Brand</span>
            </h1>

            {/* Sub-headline - Matching Home Style */}
            <p className="text-white/80 text-sm md:text-lg max-w-lg leading-relaxed mb-8 font-light italic">
              From our automated Bahadurgarh facility, SurajWood manufactures high-gloss and matte PMMA acrylic panels that set the benchmark across India.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="bg-copper hover:bg-copper-light text-white font-black px-9 py-4 rounded-xl transition-all duration-300 shadow-2xl shadow-copper/40 hover:-translate-y-1 text-sm md:text-base group"
              >
                Plan a Visit
                <span className="inline-block ml-3 group-hover:translate-x-1 transition-transform font-bold">→</span>
              </Link>
              <Link
                href="/contact#sample"
                className="bg-white/10 backdrop-blur-xl border border-white/30 text-white hover:bg-white hover:text-navy font-black px-9 py-4 rounded-xl transition-all duration-300 hover:-translate-y-1 text-sm md:text-base shadow-xl"
              >
                Request Sample
              </Link>
            </div>
          </div>
        </div>

        {/* Subtle Bottom Accent (Matching Home fold feel) */}
        <div className="relative z-10 w-full h-1 bg-gradient-to-r from-copper/50 to-transparent" />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section 2 — The Factory Edge                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-cream -z-10 rounded-full" />
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-cream">
                <Image
                  src="/images/about/palex.jpg"
                  alt="Precision Lamination Line"
                  width={600}
                  height={800}
                  className="w-full h-auto"
                />
              </div>
              {/* Floating Badge */}
              <div className="absolute -bottom-6 -right-6 bg-navy text-white p-8 rounded-2xl shadow-xl">
                <div className="text-3xl font-bold text-copper">100%</div>
                <div className="text-xs uppercase tracking-widest font-semibold mt-1">Zero Delamination</div>
              </div>
            </div>

            <div>
              <h2 className="text-3xl md:text-5xl font-heading font-bold text-navy mb-8 leading-tight">
                Behind the Surface: <br/>The Bahadurgarh Advantage
              </h2>
              <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
                <p>
                  At Suraj Wood Products, we don&apos;t just sell panels; we engineer them. Located at <strong className="text-navy">45 KM Stone, VPO Rohad, Bahadurgarh, Distt. Jhajjar, Haryana - 124501</strong>, our facility is designed around a single goal: absolute surface perfection.
                </p>
                <p>
                  Unlike local manual lamination, our **Factory-Direct** process uses automated flat-lamination lines. We utilize <strong className="text-navy">German PUR (Polyurethane) Hotmelt</strong>, which creates a chemical bond that is impervious to the humidity and heat of the Indian climate.
                </p>
                <div className="grid grid-cols-2 gap-4 mt-8">
                   <div className="bg-cream/50 p-4 rounded-xl border border-cream">
                      <div className="font-bold text-navy">Optical-Grade</div>
                      <div className="text-sm">PMMA Polymer</div>
                   </div>
                   <div className="bg-cream/50 p-4 rounded-xl border border-cream">
                      <div className="font-bold text-navy">3H Hardness</div>
                      <div className="text-sm">Scratch Resistance</div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section 3 — Visual Tour (m1, m2, m3)                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-heading font-bold text-navy mb-16 uppercase tracking-widest">Manufacturing Blueprint</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { img: "blueprint-pur-lamination.jpg", title: "PUR Lamination Line", desc: "Automated German flat lamination line for zero-delamination bonding." },
              { img: "blueprint-calibration.jpg", title: "Precision Calibration", desc: "Optical laser sensors ensure micron-level thickness and surface flatness." },
              { img: "blueprint-cleanroom.jpg", title: "Dust-Free Environment", desc: "Positive-pressure cleanroom for flawless 95% mirror-like optical clarity." }
            ].map((item, i) => (
              <div key={i} className="group flex flex-col bg-white rounded-3xl p-4 shadow-sm hover:shadow-2xl transition-all">
                <div className="relative aspect-video rounded-2xl overflow-hidden mb-6">
                  <Image 
                    src={`/images/about/${item.img}`}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <h3 className="text-xl font-bold text-navy mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Official Certifications & Accreditations                           */}
      {/* ------------------------------------------------------------------ */}
      <CertificationsShowcase variant="light" />

      {/* ------------------------------------------------------------------ */}
      {/* Section 4 — The Directors                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-heading font-bold text-navy mb-16">The Directors</h2>
          <div className="grid md:grid-cols-3 gap-8">
             {leadership.map((person) => (
               <div key={person.name} className="flex flex-col items-center bg-cream/30 p-8 rounded-[32px] border border-cream group hover:bg-white hover:shadow-2xl transition-all duration-500">
                  <div className="w-24 h-24 rounded-full bg-navy border-4 border-copper mb-6 shadow-lg flex items-center justify-center text-copper font-playfair font-bold text-2xl group-hover:scale-105 transition-transform">
                    {person.initials}
                  </div>
                  <h3 className="text-xl font-bold text-navy">{person.name}</h3>
                  <div className="text-copper font-semibold text-xs uppercase tracking-widest mt-2 mb-4">{person.role}</div>
                  <p className="text-gray-600 leading-relaxed text-xs">{person.bio}</p>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="factory" className="py-24 bg-navy relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <Image src="/images/about/m1.jpg" alt="bg" fill className="object-cover" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
           <h2 className="text-3xl md:text-5xl font-heading font-bold text-white mb-8">Ready for a Factory Tour?</h2>
           <p className="text-white/70 text-lg mb-12">Visit our Bahadurgarh facility to see the ACRYLUX production line in action.</p>
           <div className="flex flex-wrap justify-center gap-6">
              <Link href="/contact?inquiry=Factory+Tour" className="bg-copper text-white px-10 py-4 rounded-full font-bold hover:bg-copper-light transition-all shadow-xl shadow-copper/20">Schedule a Factory Visit</Link>
              <Link href="/contact?inquiry=Request+Sample+Kit" className="border border-white/30 text-white px-10 py-4 rounded-full font-bold hover:bg-white/10 transition-all">Request Samples</Link>
           </div>
        </div>
      </section>
    </>
  );
}
