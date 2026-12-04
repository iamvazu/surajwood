"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Sparkles,
  Droplets,
  Layers,
  Sun,
  Search,
  Maximize2,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  X,
  ChevronRight,
  ChevronLeft,
  HelpCircle
} from "lucide-react";
import {
  MEMBRANE_CATEGORIES,
  MEMBRANE_SHADES,
  MEMBRANE_FEATURES,
  MEMBRANE_DESIGNS,
  MEMBRANE_PROFILES,
  MEMBRANE_FAQS,
  MembraneShade,
  MembraneDesign,
} from "@/data/membrane-shutters";

const HERO_SLIDES = [
  {
    id: 0,
    type: "Kitchen",
    title: "Classic Shaker Modular Kitchen",
    tagline: "Cashmere & Casella Oak 3D Seamless Shaker Shutters",
    image: "/images/products/membrane-shutters/hero/hero-kitchen-1.jpg",
  },
  {
    id: 1,
    type: "Kitchen",
    title: "Modern Botanical Island Kitchen",
    tagline: "Reed Green & Alpine White J-Pull Fluted Profiles",
    image: "/images/products/membrane-shutters/hero/hero-kitchen-2.jpg",
  },
  {
    id: 2,
    type: "Wardrobe",
    title: "Master Bedroom Floor-to-Ceiling Wardrobe",
    tagline: "Kaschmir Greige & Casella Oak Shaker Doors with Integrated LEDs",
    image: "/images/products/membrane-shutters/hero/hero-wardrobe-1.jpg",
  },
  {
    id: 3,
    type: "Wardrobe",
    title: "Penthouse Walk-In Dressing Suite",
    tagline: "Parisian Blue & Graphite Handleless Membrane Closets",
    image: "/images/products/membrane-shutters/hero/hero-wardrobe-2.jpg",
  },
];

export default function MembraneClient() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeModalShade, setActiveModalShade] = useState<MembraneShade | null>(null);
  const [activeModalDesign, setActiveModalDesign] = useState<MembraneDesign | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formState, setFormState] = useState({ name: "", email: "", phone: "", city: "", shadePreference: "" });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const designParam = params.get("design");
      if (designParam) {
        setFormState((prev) => ({ ...prev, shadePreference: designParam }));
      }
    }
  }, []);

  // Hero Slideshow state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isPaused) return;
    autoPlayRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isPaused]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  // Filter shades based on category and search query
  const filteredShades = useMemo(() => {
    return MEMBRANE_SHADES.filter((shade) => {
      const matchesCat = selectedCategory === "all" || shade.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === "" ||
        shade.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shade.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shade.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shade.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: formState.name,
          email: formState.email,
          phone: formState.phone,
          city: formState.city,
          inquiry_type: "Request Sample Kit",
          product_interest: ["Membrane Shutters"],
          source_page: "/products/membrane-shutters",
          message: formState.shadePreference
            ? `Membrane Shutter Inquiry / Design Preference: ${formState.shadePreference}`
            : "3D Membrane Shutters Catalog & Pricing Inquiry",
        }),
      });
    } catch {
      // Non-blocking UI feedback
    }
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setFormState({ name: "", email: "", phone: "", city: "", shadePreference: "" });
    }, 6000);
  };

  return (
    <div className="bg-[#FAF9F6] text-[#1F1F1F] min-h-screen">
      {/* ─── Hero Section with 4-Image Slideshow ─── */}
      <section
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative min-h-[92vh] flex flex-col justify-between overflow-hidden bg-[#0A0E17] pt-40 sm:pt-44 md:pt-48 lg:pt-52 pb-16"
      >
        {/* Background Slideshow with Smooth Crossfade */}
        {HERO_SLIDES.map((slide, index) => {
          const isActive = currentSlide === index;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-40 scale-100" : "opacity-0 scale-105 pointer-events-none"
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                className="object-cover transition-transform duration-7000 ease-out transform"
              />
            </div>
          );
        })}

        {/* Deep architectural gradient overlays for high legibility */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#070B14] via-[#070B14]/90 to-[#070B14]/40" />
        <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#070B14] via-transparent to-[#070B14]/70" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full flex-grow flex flex-col justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Typography & CTAs */}
            <div className="lg:col-span-7 max-w-2xl">
              {/* Top Tag Pill (Comfortably cleared below navbar) */}
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#C0392B]/20 border border-[#C0392B]/40 mb-6 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-[#E06A55] animate-ping" />
                <span className="text-[#E06A55] text-xs font-black uppercase tracking-[0.25em]">
                  New 2026 Collection
                </span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white tracking-tight leading-[1.08] mb-6">
                Seamless 3D <br />
                <span className="bg-gradient-to-r from-[#E06A55] via-[#D4A373] to-amber-200 bg-clip-text text-transparent">
                  Membrane Shutters
                </span>
              </h1>

              <p className="text-gray-300 text-base sm:text-lg font-normal leading-relaxed mb-8">
                Precision 3D vacuum thermoforming over moisture-resistant HDMR cores. Seamless continuous edges, 
                intricate CNC Shaker profiles, and 36 curated European foils designed for high-performance Indian kitchens and wardrobes.
              </p>

              {/* CTA Group */}
              <div className="flex flex-wrap items-center gap-4 mb-10">
                <a
                  href="#shades-explorer"
                  className="bg-[#C0392B] hover:bg-[#A93226] text-white font-bold px-8 py-4 rounded-xl transition-all duration-300 shadow-xl shadow-[#C0392B]/25 hover:-translate-y-0.5 text-sm flex items-center gap-2.5 group"
                >
                  <span>Explore 36 Colors</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </a>
                <a
                  href="#inquire-form"
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-8 py-4 rounded-xl transition-all duration-300 backdrop-blur-md text-sm flex items-center gap-2"
                >
                  <span>Request Shade Card</span>
                </a>
                <a
                  href="tel:+919009171819"
                  className="inline-flex items-center gap-2 text-gray-300 hover:text-white px-4 py-3 text-sm font-semibold transition-colors"
                >
                  <PhoneCall size={16} className="text-[#E06A55]" />
                  <span>+91-9009171819</span>
                </a>
              </div>

              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-black text-white">36</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mt-0.5 font-medium">European Shades</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-black text-white">0%</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mt-0.5 font-medium">Edge Glue Seams</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-black text-white">3D</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mt-0.5 font-medium">Vacuum Press</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-black text-white">5 Yrs</p>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mt-0.5 font-medium">Warranty</p>
                </div>
              </div>
            </div>

            {/* Right Column: Floating Interactive Slideshow Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 sm:p-6 shadow-2xl">
                
                {/* Active Slide Image Window */}
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-4 group shadow-inner">
                  <Image
                    src={HERO_SLIDES[currentSlide].image}
                    alt={HERO_SLIDES[currentSlide].title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Category Pill on Image */}
                  <span className="absolute top-3 left-3 bg-[#C0392B] text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                    {HERO_SLIDES[currentSlide].type} Application
                  </span>

                  {/* Navigation Arrows on Slide */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <button
                      onClick={prevSlide}
                      aria-label="Previous slide"
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-[#C0392B] text-white flex items-center justify-center transition-colors backdrop-blur-md"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={nextSlide}
                      aria-label="Next slide"
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-[#C0392B] text-white flex items-center justify-center transition-colors backdrop-blur-md"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* Caption on image */}
                  <div className="absolute bottom-3 left-3 right-24 text-left">
                    <p className="text-white text-sm font-bold truncate">{HERO_SLIDES[currentSlide].title}</p>
                    <p className="text-gray-300 text-[11px] truncate">{HERO_SLIDES[currentSlide].tagline}</p>
                  </div>
                </div>

                {/* 4 Interactive Thumbnail Indicators (2 Kitchens, 2 Wardrobes) */}
                <div className="grid grid-cols-4 gap-2">
                  {HERO_SLIDES.map((slide, idx) => {
                    const active = currentSlide === idx;
                    return (
                      <button
                        key={slide.id}
                        onClick={() => setCurrentSlide(idx)}
                        className={`text-left p-2 rounded-xl transition-all duration-200 border ${
                          active
                            ? "bg-white/20 border-[#E06A55] shadow-md"
                            : "bg-black/20 border-transparent hover:bg-white/10"
                        }`}
                      >
                        <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-1.5">
                          <Image
                            src={slide.image}
                            alt={slide.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <p className={`text-[10px] font-bold truncate ${active ? "text-[#E06A55]" : "text-gray-300"}`}>
                          {slide.type} {idx % 2 + 1}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom edge gradient highlight */}
        <div className="relative z-10 w-full h-1.5 bg-gradient-to-r from-[#C0392B] via-[#D4A373] to-[#C0392B] mt-12" />
      </section>

      {/* ─── Highlights / Value Pillars ─── */}
      <section className="py-20 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[#C0392B] text-xs uppercase font-black tracking-[0.25em] mb-3">
              Next-Generation Manufacturing
            </p>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] leading-tight">
              Why 3D Membrane Shutters <br className="hidden sm:inline" />
              Surpass Traditional Cabinetry
            </h2>
            <p className="text-gray-600 mt-4 text-base sm:text-lg">
              Engineered with positive-negative vacuum thermoforming, each shutter wraps seamlessly 
              over top, bottom, and side bevels, eliminating water intrusion points entirely.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {MEMBRANE_FEATURES.map((feature, idx) => (
              <div
                key={idx}
                className="group relative p-8 rounded-3xl bg-[#FAF9F6] border border-gray-100 hover:border-[#C0392B]/30 hover:bg-white hover:shadow-xl transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#C0392B]/10 text-[#C0392B] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon === "ShieldCheck" && <ShieldCheck size={28} />}
                  {feature.icon === "Sparkles" && <Sparkles size={28} />}
                  {feature.icon === "Droplets" && <Droplets size={28} />}
                  {feature.icon === "Layers" && <Layers size={28} />}
                  {feature.icon === "Sparkle" && <Sparkles size={28} />}
                  {feature.icon === "Sun" && <Sun size={28} />}
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C0392B] mb-1">
                  {feature.subtitle}
                </p>
                <h3 className="font-heading font-bold text-xl text-[#0F172A] mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Signature CNC Shutter Design Catalog (SW-MD-101 to SW-MD-106) ─── */}
      <section id="shutter-designs" className="py-24 bg-[#FAF9F6] border-b border-gray-200/70 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div className="max-w-2xl">
              <span className="inline-block text-[#C0392B] bg-[#C0392B]/10 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-3">
                CNC Routed Shutter Designs
              </span>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] leading-tight">
                Signature Shutter Designs <br className="hidden sm:inline" />
                &amp; Model Numbers
              </h2>
              <p className="text-gray-600 mt-4 text-base sm:text-lg leading-relaxed">
                Specify by official design number (<strong className="text-[#0F172A]">SW-MD-101</strong> to <strong className="text-[#0F172A]">SW-MD-106</strong>). Every CNC-milled profile can be vacuum-thermoformed in any of our 36 Wood Grain, Porcelain Touch, Perfect Silk, or Ceramic Satin foils.
              </p>
            </div>
            <button
              onClick={() => document.getElementById("inquire-form")?.scrollIntoView({ behavior: "smooth" })}
              className="self-start md:self-end bg-[#0F172A] hover:bg-[#C0392B] text-white font-bold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2"
            >
              <span>Request Custom CNC Quote</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {MEMBRANE_DESIGNS.map((design) => (
              <div
                key={design.designNo}
                onClick={() => setActiveModalDesign(design)}
                className="group cursor-pointer bg-white rounded-3xl overflow-hidden border border-gray-200/90 hover:border-[#C0392B] shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5 flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-[#F3EFEA] overflow-hidden">
                  <Image
                    src={design.image}
                    alt={`${design.designNo} ${design.name} — SurajWood 3D Membrane Shutter`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/15 opacity-80 group-hover:opacity-90 transition-opacity" />

                  <span className="absolute top-4 left-4 bg-[#0F172A]/95 backdrop-blur-md text-white font-mono font-black text-xs tracking-wider px-3.5 py-1.5 rounded-xl border border-white/15 shadow-lg">
                    {design.designNo}
                  </span>
                  <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-[#0F172A] text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                    {design.styleTag}
                  </span>

                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="opacity-0 group-hover:opacity-100 bg-[#C0392B] text-white text-xs font-bold px-4 py-2 rounded-full shadow-xl flex items-center gap-1.5 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                      <Maximize2 size={13} /> View {design.designNo} Specs
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-5 right-5">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5B09E] mb-0.5">
                      Shown in {design.featuredFinish}
                    </p>
                    <h3 className="font-heading font-bold text-xl text-white leading-snug">
                      {design.name}
                    </h3>
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#C0392B] mb-2">
                      {design.routingSpec}
                    </p>
                    <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                      {design.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-500">
                      Available in all 36 Foils
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormState((prev) => ({
                          ...prev,
                          shadePreference: `Design ${design.designNo} (${design.name})`,
                        }));
                        document.getElementById("inquire-form")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="text-xs font-black text-[#C0392B] hover:underline flex items-center gap-1"
                    >
                      Select {design.designNo} <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4 Finish Categories Overview ─── */}
      <section className="py-20 bg-[#F4F2EE]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-6">
            <div>
              <p className="text-[#C0392B] text-xs uppercase font-black tracking-[0.25em] mb-2">
                Curated European Textures
              </p>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0F172A]">
                Four Distinct Surface Series
              </h2>
            </div>
            <p className="text-gray-600 max-w-md text-sm sm:text-base">
              From synchronised natural wood pores to ultra-smooth porcelain mattes, select the exact touch and feel for your project.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              onClick={() => { setSelectedCategory("WG"); document.getElementById("shades-explorer")?.scrollIntoView({ behavior: "smooth" }); }}
              className="cursor-pointer group bg-white rounded-3xl p-6 border border-gray-200/80 hover:border-[#C0392B] shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-5">
                <Image
                  src="/images/products/membrane-shutters/031-wg-casella-eiche-nature.jpg"
                  alt="Wood Grain Series"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#0F172A]/80 backdrop-blur-md text-white font-bold text-xs px-3 py-1 rounded-full">
                  9 Shades
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A] group-hover:text-[#C0392B] transition-colors">
                Wood Grain (WG)
              </h3>
              <p className="text-gray-500 text-xs mt-2 leading-relaxed">
                Authentic tactile oak, walnut, and pine reproductions with realistic synchronised grain.
              </p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#C0392B]">
                View Wood Series <ChevronRight size={14} />
              </div>
            </div>

            <div
              onClick={() => { setSelectedCategory("PT"); document.getElementById("shades-explorer")?.scrollIntoView({ behavior: "smooth" }); }}
              className="cursor-pointer group bg-white rounded-3xl p-6 border border-gray-200/80 hover:border-[#C0392B] shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-5">
                <Image
                  src="/images/products/membrane-shutters/017-pt-parisian-blue.jpg"
                  alt="Porcelain Touch Series"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#0F172A]/80 backdrop-blur-md text-white font-bold text-xs px-3 py-1 rounded-full">
                  13 Shades
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A] group-hover:text-[#C0392B] transition-colors">
                Porcelain Touch (PT)
              </h3>
              <p className="text-gray-500 text-xs mt-2 leading-relaxed">
                Silky, anti-fingerprint matte surfaces inspired by fine ceramic glazes and Parisian architecture.
              </p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#C0392B]">
                View Porcelain Series <ChevronRight size={14} />
              </div>
            </div>

            <div
              onClick={() => { setSelectedCategory("PS"); document.getElementById("shades-explorer")?.scrollIntoView({ behavior: "smooth" }); }}
              className="cursor-pointer group bg-white rounded-3xl p-6 border border-gray-200/80 hover:border-[#C0392B] shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-5">
                <Image
                  src="/images/products/membrane-shutters/004-ps-reed-green.jpg"
                  alt="Perfect Silk Series"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#0F172A]/80 backdrop-blur-md text-white font-bold text-xs px-3 py-1 rounded-full">
                  7 Shades
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A] group-hover:text-[#C0392B] transition-colors">
                Perfect Silk (PS)
              </h3>
              <p className="text-gray-500 text-xs mt-2 leading-relaxed">
                Soft-sheen tactile finishes with vibrant, rich saturation from Reed Green to Rusty Red.
              </p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#C0392B]">
                View Silk Series <ChevronRight size={14} />
              </div>
            </div>

            <div
              onClick={() => { setSelectedCategory("CS"); document.getElementById("shades-explorer")?.scrollIntoView({ behavior: "smooth" }); }}
              className="cursor-pointer group bg-white rounded-3xl p-6 border border-gray-200/80 hover:border-[#C0392B] shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-5">
                <Image
                  src="/images/products/membrane-shutters/023-cs-dakar.jpg"
                  alt="Ceramic Satin Series"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#0F172A]/80 backdrop-blur-md text-white font-bold text-xs px-3 py-1 rounded-full">
                  7 Shades
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A] group-hover:text-[#C0392B] transition-colors">
                Ceramic Satin (CS)
              </h3>
              <p className="text-gray-500 text-xs mt-2 leading-relaxed">
                Mineral-inspired textures that pair effortlessly with concrete, natural stone, and brass.
              </p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#C0392B]">
                View Ceramic Series <ChevronRight size={14} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Interactive Color Swatch Explorer ─── */}
      <section id="shades-explorer" className="py-24 max-w-7xl mx-auto px-6 scroll-mt-24">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block text-[#C0392B] bg-[#C0392B]/10 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-3">
            Membrane Color Catalog
          </span>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] mb-4">
            Browse All 36 European Membrane Shades
          </h2>
          <p className="text-gray-600 text-base sm:text-lg">
            Filter by finish series or search by shade name. Click any swatch for high-resolution 3D inspection and design specifications.
          </p>
        </div>

        {/* Filter Controls & Search Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-gray-200/80 mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {MEMBRANE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                    active
                      ? "bg-[#0F172A] text-white shadow-md shadow-[#0F172A]/20 scale-105"
                      : "bg-[#FAF9F6] text-gray-700 hover:bg-gray-100 border border-gray-200/60"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                      active ? "bg-[#C0392B] text-white" : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search shade, code, color..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAF9F6] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C0392B]/40 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Swatch Count Indicator */}
        <div className="flex items-center justify-between mb-6 px-2 text-xs font-semibold text-gray-500">
          <p>Showing <span className="text-[#0F172A] font-bold">{filteredShades.length}</span> of 36 Membrane Shades</p>
          {selectedCategory !== "all" && (
            <button
              onClick={() => setSelectedCategory("all")}
              className="text-[#C0392B] hover:underline"
            >
              Reset to All Finishes
            </button>
          )}
        </div>

        {/* ─── Shade Cards Grid ─── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredShades.map((shade) => (
            <div
              key={shade.code}
              onClick={() => setActiveModalShade(shade)}
              className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-gray-200/80 hover:border-[#C0392B] shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              {/* Swatch Image Frame */}
              <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                <Image
                  src={shade.image}
                  alt={`${shade.code} ${shade.name} Membrane Shutter Shade`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 bg-[#0F172A]/80 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                    <Maximize2 size={12} /> Inspect Shade
                  </span>
                </div>

                {/* Category Pill */}
                <span className="absolute top-2.5 left-2.5 bg-[#0F172A]/85 backdrop-blur-md text-white text-[10px] font-black px-2 py-0.5 rounded-md">
                  {shade.category}
                </span>

                {/* Accent Color Dot */}
                <span
                  className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full border border-white/60 shadow-sm"
                  style={{ backgroundColor: shade.accentColor }}
                />
              </div>

              {/* Swatch Details */}
              <div className="p-4 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-black uppercase text-[#C0392B] tracking-wider">
                      {shade.code}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium">
                      {shade.categoryLabel}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-[#0F172A] group-hover:text-[#C0392B] transition-colors line-clamp-1">
                    {shade.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {shade.description}
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] font-bold text-gray-600 group-hover:text-[#C0392B]">
                  <span>Specs & Pairings</span>
                  <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredShades.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
            <p className="text-gray-400 text-lg font-medium">No shades match your current search query.</p>
            <button
              onClick={() => { setSelectedCategory("all"); setSearchQuery(""); }}
              className="mt-4 px-6 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C0392B] transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {/* ─── CNC Grooving & Shutter Profiles ─── */}
      <section className="py-24 bg-[#0F172A] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl mb-16">
            <p className="text-[#E06A55] text-xs font-black uppercase tracking-[0.25em] mb-3">
              Architectural Freedom
            </p>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white leading-tight mb-6">
              Precision CNC Grooving <br />
              Without Edge Joints
            </h2>
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
              Unlike flat laminates that require separate edge banding, our German 3D membrane thermoforming 
              allows deep CNC-routed designs, recessed center panels, and integrated handles with a 100% continuous polymer skin.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MEMBRANE_PROFILES.map((profile, i) => (
              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-3xl p-8 hover:bg-white/10 hover:border-[#E06A55]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-[#C0392B] text-white px-3 py-1 rounded-full">
                      {profile.badge}
                    </span>
                    <span className="text-gray-400 font-mono text-xs">0{i + 1}</span>
                  </div>
                  <h3 className="font-heading font-bold text-2xl text-white mb-3">
                    {profile.name}
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {profile.desc}
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#E06A55] font-bold">
                  <span>Standard 18mm / 25mm HDMR</span>
                  <CheckCircle2 size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Technical Specifications Table ─── */}
      <section className="py-24 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[#C0392B] text-xs font-black uppercase tracking-[0.25em] mb-3">
              Engineering Excellence
            </p>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0F172A]">
              Technical Specifications
            </h2>
            <p className="text-gray-600 mt-3 text-base">
              Engineered to meet the highest European furniture standards for durability, moisture tolerance, and safety.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-[#FAF9F6] rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="divide-y divide-gray-200">
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center bg-white">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Substrate Core</span>
                <span className="text-gray-700 text-sm sm:col-span-2">High-Density Moisture Resistant (HDMR) / E1 Grade MDF</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Thermoforming Tech</span>
                <span className="text-gray-700 text-sm sm:col-span-2">Positive & Negative 3D Vacuum Thermoforming Press</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center bg-white">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Polymer Foil Gauge</span>
                <span className="text-gray-700 text-sm sm:col-span-2">0.35mm to 0.50mm High-Grade European PVC/PET Polymeric Foil</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Edge Seal Profile</span>
                <span className="text-gray-700 text-sm sm:col-span-2">Continuous Monolithic Wrap on Front + 4 Edges (Zero Glue Seam)</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center bg-white">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Available Thicknesses</span>
                <span className="text-gray-700 text-sm sm:col-span-2">18mm (Standard Shutter), 25mm (Statement Door / J-Profile)</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Backer Surface</span>
                <span className="text-gray-700 text-sm sm:col-span-2">Matching Balanced Melamine White / Off-White Core</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center bg-white">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Moisture & Steam</span>
                <span className="text-gray-700 text-sm sm:col-span-2">Tested against 100°C steam vapour and humidity cycle without bubbling</span>
              </div>
              <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 items-center">
                <span className="font-bold text-[#0F172A] text-sm sm:text-base">Warranty Coverage</span>
                <span className="text-gray-700 text-sm sm:col-span-2 font-semibold text-[#C0392B]">5-Year Manufacturing & Delamination Warranty</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Comparison Matrix ─── */}
      <section className="py-24 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[#C0392B] text-xs font-black uppercase tracking-[0.25em] mb-3">
              Material Comparison
            </p>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0F172A]">
              Membrane vs Acrylic vs Standard Laminate
            </h2>
            <p className="text-gray-600 mt-3 text-base">
              Choose the exact right surface technology based on your project requirements.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden text-left border-collapse">
              <thead>
                <tr className="bg-[#0F172A] text-white text-sm">
                  <th className="p-5 sm:p-6 font-bold">Feature</th>
                  <th className="p-5 sm:p-6 font-bold bg-[#C0392B] text-white">SurajWood Membrane</th>
                  <th className="p-5 sm:p-6 font-bold">SurajWood Acrylic</th>
                  <th className="p-5 sm:p-6 font-bold">Standard HPL Laminate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs sm:text-sm text-gray-700">
                <tr>
                  <td className="p-5 font-bold text-[#0F172A]">3D CNC Grooves & Shaker Routing</td>
                  <td className="p-5 bg-[#C0392B]/5 font-bold text-[#C0392B]">Yes (Seamless 3D Wrap)</td>
                  <td className="p-5">Flat Surfaces Only</td>
                  <td className="p-5">Flat Only (Cannot bend in grooves)</td>
                </tr>
                <tr>
                  <td className="p-5 font-bold text-[#0F172A]">Edge Banding Seams</td>
                  <td className="p-5 bg-[#C0392B]/5 font-bold text-[#C0392B]">Zero (Molded Continuous)</td>
                  <td className="p-5">Requires Edge Banding</td>
                  <td className="p-5">Visible Glue Joint / Tape</td>
                </tr>
                <tr>
                  <td className="p-5 font-bold text-[#0F172A]">Steam & Vapour Resistance</td>
                  <td className="p-5 bg-[#C0392B]/5 font-bold text-[#C0392B]">Superior (No seam for vapour)</td>
                  <td className="p-5">Excellent (PUR Bonded)</td>
                  <td className="p-5">Moderate (Edges can swell)</td>
                </tr>
                <tr>
                  <td className="p-5 font-bold text-[#0F172A]">Surface Aesthetic</td>
                  <td className="p-5 bg-[#C0392B]/5 font-bold text-[#C0392B]">Silk, Porcelain, Ceramic, Wood</td>
                  <td className="p-5">Ultra High Gloss & Nano Matte</td>
                  <td className="p-5">Printed Paper Texture</td>
                </tr>
                <tr>
                  <td className="p-5 font-bold text-[#0F172A]">Integrated J-Pull Handle</td>
                  <td className="p-5 bg-[#C0392B]/5 font-bold text-[#C0392B]">Yes (Direct CNC Routing)</td>
                  <td className="p-5">Requires Aluminum Profile</td>
                  <td className="p-5">Requires Post-Forming</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─── Interactive Design Modal (Zoom & Specs) ─── */}
      {activeModalDesign && (
        <div
          onClick={() => setActiveModalDesign(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-gray-200 flex flex-col md:flex-row max-h-[92vh]"
          >
            <button
              onClick={() => setActiveModalDesign(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
            >
              <X size={20} />
            </button>

            <div className="relative w-full md:w-1/2 aspect-[4/5] bg-[#F3EFEA] shrink-0">
              <Image
                src={activeModalDesign.image}
                alt={`${activeModalDesign.designNo} ${activeModalDesign.name}`}
                fill
                className="object-cover"
              />
              <span className="absolute top-4 left-4 bg-[#0F172A]/90 backdrop-blur-md text-white font-mono text-xs font-black px-3.5 py-1.5 rounded-xl">
                Design No: {activeModalDesign.designNo}
              </span>
            </div>

            <div className="p-6 md:p-8 w-full md:w-1/2 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="inline-block text-xs font-black uppercase tracking-widest text-[#C0392B] bg-[#C0392B]/10 px-3 py-1 rounded-full mb-3">
                  {activeModalDesign.styleTag} • {activeModalDesign.designNo}
                </span>
                <h3 className="font-heading font-black text-2xl sm:text-3xl text-[#0F172A] mb-2">
                  {activeModalDesign.name}
                </h3>
                <p className="text-xs font-bold text-gray-500 mb-4">
                  Shown in: <span className="text-[#0F172A]">{activeModalDesign.featuredFinish}</span>
                </p>
                <p className="text-gray-600 text-sm leading-relaxed mb-6">
                  {activeModalDesign.description}
                </p>

                <div className="bg-[#FAF9F6] rounded-2xl p-4 border border-gray-200/80 mb-6">
                  <p className="text-[11px] font-black uppercase tracking-wider text-gray-400 mb-1">
                    CNC Routing Specification
                  </p>
                  <p className="text-xs font-bold text-[#0F172A]">{activeModalDesign.routingSpec}</p>
                </div>

                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Ideal Applications:
                  </p>
                  <ul className="space-y-1.5">
                    {activeModalDesign.idealFor.map((app, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <CheckCircle2 size={14} className="text-[#C0392B]" />
                        <span>{app}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                onClick={() => {
                  setFormState((prev) => ({
                    ...prev,
                    shadePreference: `Design ${activeModalDesign.designNo} (${activeModalDesign.name})`,
                  }));
                  setActiveModalDesign(null);
                  document.getElementById("inquire-form")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full bg-[#C0392B] hover:bg-[#A93226] text-white font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#C0392B]/20"
              >
                <span>Request Quote for {activeModalDesign.designNo}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Interactive Swatch Modal (Zoom & Specs) ─── */}
      {activeModalShade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-gray-200 flex flex-col md:flex-row">
            {/* Close Button */}
            <button
              onClick={() => setActiveModalShade(null)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
            >
              <X size={20} />
            </button>

            {/* Modal Image View */}
            <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto bg-gray-100">
              <Image
                src={activeModalShade.image}
                alt={`${activeModalShade.code} ${activeModalShade.name}`}
                fill
                className="object-cover"
              />
              <span className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md text-white text-xs font-black px-3 py-1 rounded-md">
                {activeModalShade.code}
              </span>
            </div>

            {/* Modal Info View */}
            <div className="p-6 md:p-8 w-full md:w-1/2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-black text-[#C0392B] uppercase tracking-wider">
                    {activeModalShade.categoryLabel} ({activeModalShade.category})
                  </span>
                </div>
                <h3 className="font-heading font-black text-2xl sm:text-3xl text-[#0F172A] mb-3">
                  {activeModalShade.name}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-6">
                  {activeModalShade.description}
                </p>

                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Recommended Applications:
                  </p>
                  <ul className="space-y-1.5">
                    {activeModalShade.recommendedFor.map((app, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <CheckCircle2 size={14} className="text-[#C0392B]" />
                        <span>{app}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <button
                  onClick={() => {
                    setFormState((prev) => ({
                      ...prev,
                      shadePreference: `${activeModalShade.code} ${activeModalShade.name}`,
                    }));
                    setActiveModalShade(null);
                    document.getElementById("inquire-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full bg-[#C0392B] hover:bg-[#A93226] text-white font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#C0392B]/20"
                >
                  <span>Request Quote for {activeModalShade.code}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Instant Quote & Shade Card Request Form ─── */}
      <section id="inquire-form" className="py-24 bg-[#0F172A] text-white relative">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="inline-block text-[#E06A55] bg-[#E06A55]/10 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-3">
              Direct Factory Dispatch
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white mb-3">
              Request Physical Shade Card & Pricing
            </h2>
            <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
              Architects, interior designers, and modular furniture manufacturers: Receive our complete 
              36-shade Membrane Shutter Box with calibrated swatches.
            </p>
          </div>

          <div className="bg-white text-[#0F172A] p-8 sm:p-12 rounded-[36px] shadow-2xl border border-white/10">
            {formSubmitted ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="font-heading font-bold text-2xl text-[#0F172A] mb-2">
                  Thank You for Your Inquiry!
                </h3>
                <p className="text-gray-600 text-sm max-w-md mx-auto">
                  Our Bahadurgarh technical sales team will dispatch your requested sample catalog and project quotation within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full px-5 py-3.5 bg-[#FAF9F6] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C0392B]/40 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      className="w-full px-5 py-3.5 bg-[#FAF9F6] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C0392B]/40 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="rahul@interiors.com"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full px-5 py-3.5 bg-[#FAF9F6] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C0392B]/40 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      City / Location *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Delhi NCR, Bangalore, Mumbai"
                      value={formState.city}
                      onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                      className="w-full px-5 py-3.5 bg-[#FAF9F6] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C0392B]/40 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Shade or Profile Preference (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 031 Casella Oak Nature Shaker Shutters"
                    value={formState.shadePreference}
                    onChange={(e) => setFormState({ ...formState, shadePreference: e.target.value })}
                    className="w-full px-5 py-3.5 bg-[#FAF9F6] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C0392B]/40 focus:bg-white transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#C0392B] hover:bg-[#A93226] text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-[#C0392B]/25 text-base flex items-center justify-center gap-2"
                >
                  <span>Submit Inquiry & Request Shade Card</span>
                  <ArrowRight size={18} />
                </button>
                <p className="text-[11px] text-gray-400 text-center">
                  Direct supply from SurajWood Manufacturing, Bahadurgarh (Haryana). Confidential & No Spam.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ─── Frequently Asked Questions ─── */}
      <section className="py-24 bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#C0392B] text-xs font-black uppercase tracking-[0.25em] mb-3">
              Clear Answers
            </p>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0F172A]">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600 mt-2 text-sm sm:text-base">
              Everything you need to know about specifying 3D Membrane Shutters.
            </p>
          </div>

          <div className="space-y-6">
            {MEMBRANE_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="bg-[#FAF9F6] rounded-2xl p-6 sm:p-8 border border-gray-200/80 shadow-sm"
              >
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-3 flex items-start gap-3">
                  <HelpCircle size={20} className="text-[#C0392B] shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed pl-8">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Related Products & Ecosystem Navigation ─── */}
      <section className="py-16 bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <p className="text-[#E06A55] text-xs font-black uppercase tracking-widest mb-1">
                Explore More Surfaces
              </p>
              <h3 className="font-heading font-bold text-2xl text-white">
                Complete Architectural Surfacing Ecosystem
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/products/acrylux"
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
              >
                ACRYLUX Panels
              </Link>
              <Link
                href="/products/acrymatte"
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
              >
                ACRYMATTE
              </Link>
              <Link
                href="/products/aluminum-profiles"
                className="bg-[#C0392B] hover:bg-[#A93226] text-white font-bold px-6 py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
              >
                AL-PROFHAN Hardware
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
