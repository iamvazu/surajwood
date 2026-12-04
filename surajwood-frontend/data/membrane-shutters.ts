export interface MembraneShade {
  code: string;
  name: string;
  category: "PS" | "PT" | "CS" | "WG";
  categoryLabel: string;
  image: string;
  accentColor: string;
  description: string;
  recommendedFor: string[];
}

export const MEMBRANE_CATEGORIES = [
  { id: "all", label: "All Finishes", count: 36, desc: "Explore the complete 3D Membrane Collection" },
  { id: "WG", label: "Wood Grain (WG)", count: 9, desc: "Ultra-realistic natural oak, walnut, and pine textures" },
  { id: "PT", label: "Porcelain Touch (PT)", count: 13, desc: "Smooth, velvety matte surfaces in sophisticated architectural hues" },
  { id: "PS", label: "Perfect Silk (PS)", count: 7, desc: "Soft-sheen tactile finishes with deep, vibrant saturation" },
  { id: "CS", label: "Ceramic Satin (CS)", count: 7, desc: "Mineral-inspired textured satin finishes for modern spaces" },
] as const;

export const MEMBRANE_SHADES: MembraneShade[] = [
  // ── PS Series: Perfect Silk (001 - 007) ──
  {
    code: "001-PS",
    name: "Frost White",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/001-ps-frost-white.jpg",
    accentColor: "#F4F6F7",
    description: "Crisp, luminous pure white with a soft silk-matte luster. Maximizes ambient light reflection across open-concept modular kitchens.",
    recommendedFor: ["Modern Kitchen Shutters", "Clean-Lined Wardrobes", "Minimalist Shaker Profiles"],
  },
  {
    code: "002-PS",
    name: "Kaschmir",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/002-ps-kaschmir.jpg",
    accentColor: "#D6CBC1",
    description: "Subtle warm greige with soothing cashmere undertones. The premier choice for balanced, cozy contemporary interiors.",
    recommendedFor: ["Master Bedroom Wardrobes", "Two-Tone Kitchen Cabinets", "Bathroom Vanity Fronts"],
  },
  {
    code: "003-PS",
    name: "Rusty Red",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/003-ps-rusty-red.jpg",
    accentColor: "#8E382F",
    description: "Rich terracotta and oxidized brick red with organic warmth. Creates bold, dramatic focal points in dining and kitchen islands.",
    recommendedFor: ["Island Counter Accents", "Bar Cabinet Shutters", "Retail Display Fixtures"],
  },
  {
    code: "004-PS",
    name: "Reed Green",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/004-ps-reed-green.jpg",
    accentColor: "#93A58C",
    description: "Soft botanical sage green inspired by freshwater reeds. Ideal for biophilic and Japandi interior design styles.",
    recommendedFor: ["Kitchen Base Units", "Pantry Cabinets", "Vanity Units"],
  },
  {
    code: "005-PS",
    name: "Estate Green",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/005-ps-estate-green.jpg",
    accentColor: "#325343",
    description: "Deep, stately British racing green with luxurious depth. Commands timeless prestige when paired with gold hardware.",
    recommendedFor: ["Luxury Crockery Units", "Heritage Wardrobe Shutters", "Study Library Cabinetry"],
  },
  {
    code: "006-PS",
    name: "Graphite",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/006-ps-graphite.jpg",
    accentColor: "#484C51",
    description: "Sophisticated medium-dark charcoal grey with industrial refinement. Conceals daily fingerprints while providing strong contrast.",
    recommendedFor: ["Lower Kitchen Cabinets", "Office Storage", "Contemporary TV Units"],
  },
  {
    code: "007-PS",
    name: "Carbone Grey",
    category: "PS",
    categoryLabel: "Perfect Silk",
    image: "/images/products/membrane-shutters/007-ps-carbone-grey.jpg",
    accentColor: "#2F3237",
    description: "Deep carbon mineral grey with a velvety silk surface. A powerful modern alternative to pitch black for bold architectural statement doors.",
    recommendedFor: ["Handleless J-Profile Doors", "Tall Pantry Units", "Walk-in Closets"],
  },

  // ── PT Series: Porcelain Touch (008 - 020) ──
  {
    code: "008-PT",
    name: "Alpin Weiß",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/008-pt-alpin-weib.jpg",
    accentColor: "#FAFBFB",
    description: "High-purity Alpine white with a porcelain-smooth matte texture. The benchmark for pristine, ultra-clean European kitchen cabinetry.",
    recommendedFor: ["Overhead Kitchen Cabinets", "High-End Vanity Shutters", "Minimalist Fluted Panels"],
  },
  {
    code: "009-PT",
    name: "White Grey",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/009-pt-white-grey.jpg",
    accentColor: "#E7E8E6",
    description: "Ultra-light grey with a cool stony presence. Softer on the eyes than stark white and effortlessly complements marble countertops.",
    recommendedFor: ["Modular Kitchens", "Children's Wardrobes", "Passage Utility Units"],
  },
  {
    code: "010-PT",
    name: "Magnolia",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/010-pt-magnolia.jpg",
    accentColor: "#F3EFE6",
    description: "Delicate creamy ivory with subtle floral warmth. Complements natural stone, warm LED profile lighting, and wood elements.",
    recommendedFor: ["Warm Contemporary Kitchens", "Classic Shaker Shutters", "Bedroom Dressers"],
  },
  {
    code: "011-PT",
    name: "Muschel",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/011-pt-muschel.jpg",
    accentColor: "#DED6CA",
    description: "Organic seashell beige with an earthy, tactile porcelain feel. Pairs effortlessly with warm oak and brass accents.",
    recommendedFor: ["Japandi Wardrobes", "Boutique Display Cabinets", "Living Room Credenzas"],
  },
  {
    code: "012-PT",
    name: "Ash Grey",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/012-pt-ash-grey.jpg",
    accentColor: "#BFC3C7",
    description: "Balanced, neutral ash tone that anchors light and dark palettes equally well. Highly resilient against everyday wear.",
    recommendedFor: ["Full Height Wardrobe Shutters", "Commercial Office Storage", "Kitchen Drawers"],
  },
  {
    code: "013-PT",
    name: "Light Grey",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/013-pt-light-grey.jpg",
    accentColor: "#AFAFA8",
    description: "Timeless mid-light architectural grey. Provides modern elegance for both flat-panel and CNC-routed shutter designs.",
    recommendedFor: ["Kitchen Base & Overhead Units", "Bathroom Vanities", "Laundry Cabinetry"],
  },
  {
    code: "014-PT",
    name: "Stone Grey",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/014-pt-stone-grey.jpg",
    accentColor: "#93938D",
    description: "Solid natural stone grey with grounded character. Pairs seamlessly with concrete, terrazzo, and quartz surfaces.",
    recommendedFor: ["Industrial Kitchen Islands", "Walk-in Closet Islands", "CNC Routed Shaker Shutters"],
  },
  {
    code: "015-PT",
    name: "Onyx Grey",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/015-pt-onyx-grey.jpg",
    accentColor: "#5B5B5A",
    description: "Deep, mysterious basalt grey offering high-end European contrast without the harshness of pure black.",
    recommendedFor: ["Luxury Kitchen Base Cabinets", "Executive Office Credenzas", "Feature Wall Cladding"],
  },
  {
    code: "016-PT",
    name: "Fjord",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/016-pt-fjord.jpg",
    accentColor: "#7A9297",
    description: "Cool Nordic blue-grey inspired by Scandinavian glacial waterways. Brings a serene, refreshing aura to residential spaces.",
    recommendedFor: ["Coastal Theme Kitchens", "Modern Wardrobes", "Vanity Cabinets"],
  },
  {
    code: "017-PT",
    name: "Parisian Blue",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/017-pt-parisian-blue.jpg",
    accentColor: "#3F5668",
    description: "Sophisticated Haussmannian blue with understated slate depth. Elegant in both classical grooved and handleless profiles.",
    recommendedFor: ["Shaker Style Kitchens", "Luxury Bedroom Wardrobes", "Bar Cabinetry"],
  },
  {
    code: "018-PT",
    name: "Denim",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/18-pt-denim.jpg",
    accentColor: "#4F6B7E",
    description: "Warm, textured indigo-washed blue with youthful character. Adds personality to creative spaces and children's rooms.",
    recommendedFor: ["Kids' Bedrooms", "Creative Workspaces", "Casual Kitchen Islands"],
  },
  {
    code: "019-PT",
    name: "Indigo",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/019-pt-indigo.jpg",
    accentColor: "#1E2B3E",
    description: "Deep, dramatic midnight indigo with royal richness. Highlights metallic profile handles and integrated warm LED lighting.",
    recommendedFor: ["High-End Kitchen Shutters", "Walk-In Dressing Rooms", "Feature Wall Slats"],
  },
  {
    code: "020-PT",
    name: "Black",
    category: "PT",
    categoryLabel: "Porcelain Touch",
    image: "/images/products/membrane-shutters/020-pt-black.jpg",
    accentColor: "#1B1B1C",
    description: "Velvet porcelain matte black. Non-reflective, deeply pigmented, and flawless across seamlessly wrapped 3D edges.",
    recommendedFor: ["Modern Minimalist Shutters", "Gola Profile Kitchens", "Luxury Bathroom Vanities"],
  },

  // ── CS Series: Ceramic Satin (021 - 027) ──
  {
    code: "021-CS",
    name: "Kaschmir",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/021-cs-kaschmir.jpg",
    accentColor: "#CEBEB0",
    description: "Fine ceramic micro-grain texture in warm kaschmir beige. Diffuses light softly with tangible tactile depth.",
    recommendedFor: ["Tactile Kitchen Shutters", "Living Room Wall Consoles", "Wardrobe Sliding Doors"],
  },
  {
    code: "022-CS",
    name: "Light Grey",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/022-cs-light-grey.jpg",
    accentColor: "#BBB7AF",
    description: "Smooth mineral ceramic finish in light urban cement grey. Gives modern cabinetry an authentic architectural feel.",
    recommendedFor: ["Architectural Kitchens", "Modern Wardrobe Units", "Reception Desks"],
  },
  {
    code: "023-CS",
    name: "Dakar",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/023-cs-dakar.jpg",
    accentColor: "#B5A795",
    description: "Warm desert sand inspired ceramic hue. Combines natural organic warmth with contemporary scratch-resistant performance.",
    recommendedFor: ["Warm Minimalist Interiors", "Crockery Showcase Shutters", "Master Bedroom Closets"],
  },
  {
    code: "024-CS",
    name: "Stone Grey",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/024-cs-stone-grey.jpg",
    accentColor: "#8D8B84",
    description: "Earthy, mineral-rich ceramic tone reflecting honed river stone. Perfect for pairing with natural wood accents.",
    recommendedFor: ["Two-Tone Kitchen Runs", "Pantry Cabinetry", "Floating Bathroom Vanities"],
  },
  {
    code: "025-CS",
    name: "Reed Green",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/025-cs-reed-green.jpg",
    accentColor: "#7D8C7A",
    description: "Earthy sage green with a tactile ceramic micro-texture. Creates a soothing, organic sanctuary in residential spaces.",
    recommendedFor: ["Nature-Inspired Kitchens", "Botanical Wardrobe Fronts", "Study Storage"],
  },
  {
    code: "026-CS",
    name: "Parisian Blue",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/026-cs-parisian-blue.jpg",
    accentColor: "#394C5B",
    description: "Deep ceramic-satin blue with subtle textural grain. Unlocks rich character across CNC-milled 3D door contours.",
    recommendedFor: ["Classic Shaker Cabinetry", "Luxury Bar Displays", "Master Wardrobe Shutters"],
  },
  {
    code: "027-CS",
    name: "Black",
    category: "CS",
    categoryLabel: "Ceramic Satin",
    image: "/images/products/membrane-shutters/027-cs-black.jpg",
    accentColor: "#222325",
    description: "Textured ceramic black with volcanic mineral depth. Effectively resists smudging while delivering rich visual drama.",
    recommendedFor: ["High-Contrast Kitchens", "Boutique Retail Fixtures", "Fluted Wall Cladding"],
  },

  // ── WG Series: Wood Grain (028 - 036) ──
  {
    code: "028-WG",
    name: "Pino Aurelio White",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/028-wg-pino-aurelo-white.jpg",
    accentColor: "#EBE5DB",
    description: "Luminous white Scandinavian pine with delicate, flowing natural wood grain. Brightens compact kitchens while preserving organic texture.",
    recommendedFor: ["Nordic Concept Kitchens", "Compact Apartment Wardrobes", "Light Wood Accents"],
  },
  {
    code: "029-WG",
    name: "Casella Eiche Light",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/029-wg-casella-eiche-light.jpg",
    accentColor: "#D3C2A9",
    description: "Pale German European Oak with synchronised tactile grain pores. Delivers the authentic luxury of real oak veneer without warping.",
    recommendedFor: ["Contemporary Kitchen Islands", "Walk-In Dressing Rooms", "Open Living Shelving"],
  },
  {
    code: "030-WG",
    name: "Artisan Oak Nature",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/030-wg-artisan-oak-nature.jpg",
    accentColor: "#C3A47A",
    description: "Authentic rustic artisan oak featuring realistic knots, medullary rays, and warm honey-amber undertones.",
    recommendedFor: ["Rustic Shaker Kitchens", "Statement Wardrobe Doors", "Fluted Island Surrounds"],
  },
  {
    code: "031-WG",
    name: "Casella Eiche Nature",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/031-wg-casella-eiche-nature.jpg",
    accentColor: "#B59972",
    description: "Natural golden oak with balanced grain cathedral patterns. A timeless crowd-pleaser that harmonizes with any interior color scheme.",
    recommendedFor: ["Modular Kitchen Shutters", "Full Bedroom Wardrobes", "TV Unit Paneling"],
  },
  {
    code: "032-WG",
    name: "Wotan Eiche Nature",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/032-wg-wotan-eiche-nature.jpg",
    accentColor: "#A67E51",
    description: "Robust character oak with pronounced grain structure and rich golden-brown hues. High visual warmth for statement furniture.",
    recommendedFor: ["Executive Kitchens", "Feature Entrance Wardrobes", "Dining Storage Units"],
  },
  {
    code: "033-WG",
    name: "Casella Eiche Brown",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/033-wg-casella-eiche-brown.jpg",
    accentColor: "#7B5C3F",
    description: "Warm roasted brown oak with deep, elegant wood veins. Perfect for upscale residential projects seeking timeless dignity.",
    recommendedFor: ["Luxury Wardrobe Shutters", "Library Bookcases", "Kitchen Base Cabinetry"],
  },
  {
    code: "034-WG",
    name: "Viking Oak Volcano",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/034-wg-viking-oak-volcano.jpg",
    accentColor: "#554B43",
    description: "Smoked, weathered dark oak with volcanic charcoal streaks. Ideal for moody luxury kitchens and masculine walk-in dressing suites.",
    recommendedFor: ["Dark Moody Kitchens", "Luxury Gentleman's Dressing", "Bar Units & Wine Racks"],
  },
  {
    code: "035-WG",
    name: "Nussbaum Columbia Brown",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/035-wg-nussbaum-columbia-brown.jpg",
    accentColor: "#644633",
    description: "Rich Columbia American Walnut with flowing chocolate swirls and refined grain symmetry. The epitome of high-end wood craftsmanship.",
    recommendedFor: ["Master Bedroom Wardrobes", "Executive Office Credenzas", "Feature Wall Panels"],
  },
  {
    code: "036-WG",
    name: "Casella Eiche Marone",
    category: "WG",
    categoryLabel: "Wood Grain",
    image: "/images/products/membrane-shutters/036-wg-casella-eiche-marone.jpg",
    accentColor: "#4B372C",
    description: "Deep espresso and chestnut oak with subtle chocolate grain highlights. Creates a commanding, regal presence across expansive cabinetry.",
    recommendedFor: ["Palatial Master Wardrobes", "Luxury Kitchen Islands", "Boutique Showcase Shutters"],
  },
];

export const MEMBRANE_FEATURES = [
  {
    title: "Seamless 3D Edge Wrapping",
    subtitle: "Zero Edge-Banding Lines",
    description: "Using high-temperature German vacuum thermoforming, the polymer foil is stretched seamlessly around all 4 edges and front face in a single monolithic membrane. No glue lines, no peeling corners.",
    icon: "ShieldCheck",
  },
  {
    title: "Deep CNC Grooving Freedom",
    subtitle: "Shaker, J-Pull & Fluted Profiles",
    description: "Precision CNC routing allows classical recessed Shaker panels, integrated handle grooves, fluted ribs, and diamond bevels to be completely wrapped in foil without cracking.",
    icon: "Sparkles",
  },
  {
    title: "100% Steam & Moisture Sealed",
    subtitle: "Built for Indian Kitchens",
    description: "The 5-sided continuous seal blocks boiling steam, cooking vapour, and water splashes from reaching the wood core, eliminating swelling around high-traffic sink and hob areas.",
    icon: "Droplets",
  },
  {
    title: "High-Density Moisture Resistant Core",
    subtitle: "Calibrated HDMR / E1 Substrates",
    description: "Engineered over high-density moisture-resistant (HDMR) boards and E1 formaldehyde-safe European substrates, ensuring maximum screw holding capacity and long-term flatness.",
    icon: "Layers",
  },
  {
    title: "Anti-Bacterial & Scratch Resilient",
    subtitle: "Hygienic Everyday Living",
    description: "Non-porous European polymer surface resists turmeric, oils, spices, and everyday abrasions. Easily cleaned with a damp microfibre cloth and mild soapy water.",
    icon: "Sparkle",
  },
  {
    title: "Anti-Fade Pigmentation",
    subtitle: "UV-Stabilized European Foils",
    description: "Formulated with UV absorbers to prevent yellowing or color degradation under direct tropical sunlight and intense interior LED spotlights.",
    icon: "Sun",
  },
];

export interface MembraneDesign {
  designNo: string;
  name: string;
  styleTag: string;
  featuredFinish: string;
  image: string;
  routingSpec: string;
  description: string;
  idealFor: string[];
}

export const MEMBRANE_DESIGNS: MembraneDesign[] = [
  {
    designNo: "SW-MD-101",
    name: "Classical Double-Step Shaker",
    styleTag: "Neo-Classical",
    featuredFinish: "028-WG Pino Aurelio White",
    image: "/images/products/membrane-shutters/designs/msd-01.jpg",
    routingSpec: "Dual-tier stepped ogee border routing • 18mm HDMR",
    description:
      "Refined double-stepped Classical Shaker contour wrapped seamlessly in white woodgrain foil. Combines traditional European joinery depth with 100% steam-sealed edges.",
    idealFor: ["Modular Kitchen Base & Overhead", "Crockery Units", "Neo-Classical Wardrobes"],
  },
  {
    designNo: "SW-MD-102",
    name: "Beveled Chamfer Shaker",
    styleTag: "Transitional",
    featuredFinish: "008-PT Alpin Weiß",
    image: "/images/products/membrane-shutters/designs/msd-02.jpg",
    routingSpec: "45° Precision Chamfered Inner Frame • 18mm HDMR",
    description:
      "Clean architectural beveled inner perimeter over a crisp recessed center panel. Softens light transitions across bright white and pastel modular kitchens.",
    idealFor: ["Contemporary Kitchens", "Master Bedroom Wardrobes", "Bathroom Vanities"],
  },
  {
    designNo: "SW-MD-103",
    name: "Heritage Stile & Rail Raised Panel",
    styleTag: "Luxury Heritage",
    featuredFinish: "004-PS Reed Green",
    image: "/images/products/membrane-shutters/designs/msd-03.jpg",
    routingSpec: "5-Piece Stile V-Groove + Stepped Center • 18mm HDMR",
    description:
      "Authentic 5-piece stile-and-rail joinery look with deep stepped center bevels — molded in a single monolithic membrane with zero open corner joints.",
    idealFor: ["Botanical & Country Kitchens", "Statement Islands", "Walk-In Dressing Suites"],
  },
  {
    designNo: "SW-MD-104",
    name: "Slim Micro-Shaker Frame",
    styleTag: "Modern Minimalist",
    featuredFinish: "001-PS Frost White",
    image: "/images/products/membrane-shutters/designs/msd-04.jpg",
    routingSpec: "Slim 22mm Narrow Perimeter Frame • 18mm HDMR",
    description:
      "Ultra-slim Scandinavian micro-shaker border maximizing the flat central field. The top architect specification for quiet-luxury urban apartments.",
    idealFor: ["Floor-to-Ceiling Wardrobes", "Minimalist Handleless Kitchens", "Study Credenzas"],
  },
  {
    designNo: "SW-MD-105",
    name: "Grand Double-Recessed Manor",
    styleTag: "Bespoke Classical",
    featuredFinish: "028-WG Vintage White Oak",
    image: "/images/products/membrane-shutters/designs/msd-05.jpg",
    routingSpec: "Deep Multi-Tier Concentric Routing • 18mm / 25mm HDMR",
    description:
      "Commanding concentric multi-tier routing showcasing rich cathedral woodgrain texture flowing continuously across every recessed bevel without foil stress.",
    idealFor: ["Villa Kitchens", "Tall Pantry & Appliance Towers", "Heritage Bookcases"],
  },
  {
    designNo: "SW-MD-106",
    name: "Artisan Cross-Rail Shaker",
    styleTag: "Nordic Farmhouse",
    featuredFinish: "028-WG Vintage White Oak",
    image: "/images/products/membrane-shutters/designs/msd-06.jpg",
    routingSpec: "Extended Cross-Rail V-Grooves + Flat Panel • 18mm HDMR",
    description:
      "Crisp intersecting stile-and-rail V-grooves framing a wide recessed center panel, delivering authentic timber-frame character with zero maintenance.",
    idealFor: ["Nordic & Japandi Kitchens", "Hinged Bedroom Wardrobes", "Foyer Storage"],
  },
];

export const MEMBRANE_PROFILES = [
  {
    name: "Classic Shaker Door",
    desc: "Timeless recessed rectangular center with crisp 90° or beveled step-down borders. The definitive choice for modern country and neo-classical homes.",
    badge: "Most Popular",
  },
  {
    name: "Integrated J-Pull / Handleless",
    desc: "Seamlessly routed continuous finger-pull groove along the shutter edge, creating a sleek minimalist profile with zero protruding hardware.",
    badge: "Ultra-Modern",
  },
  {
    name: "Fluted / Ribbed 3D Texture",
    desc: "Vertical rhythmic flutes that add tactile dimension and architectural shadow lines to wardrobe doors and kitchen island surrounds.",
    badge: "Trending 2026",
  },
  {
    name: "Beveled Chamfer Edge",
    desc: "Gentle 45° angled bevel around the perimeter that softens the shutter outline while ensuring ergonomic ease of opening.",
    badge: "Minimalist",
  },
];

export const MEMBRANE_FAQS = [
  {
    question: "What are Membrane Shutters and how are they manufactured?",
    answer: "Membrane shutters are high-performance furniture doors made by 3D vacuum thermoforming a heavy-duty polymer foil (0.35mm–0.50mm) over a CNC-routed Moisture-Resistant HDMR or MDF core. Under high temperature and positive/negative vacuum pressure, the foil stretches and permanently adheres across the front face, routed grooves, and all 4 edges in a single, seamless step with zero edge-banding seams."
  },
  {
    question: "How do Membrane Shutters differ from Acrylic and Traditional Laminate shutters?",
    answer: "Acrylic panels offer an ultra-flat, mirror-gloss or velvet-matte surface that is flat-bonded and edge-banded. Traditional laminates are flat sheets with sharp 90° corner joints. Membrane shutters, by contrast, excel at 3D grooved designs (such as Shaker doors, fluted textures, and integrated J-pull handles) with continuous seamless edges wrapped on 5 sides, leaving no edge-banding lines that could peel over time."
  },
  {
    question: "Are SurajWood 3D Membrane Shutters moisture and steam resistant?",
    answer: "Yes. Because the polymer foil is seamlessly molded over the top, bottom, and side edges without glue joints on the face, water droplets, cooking steam, and kitchen grease cannot seep into the edge seams. Combined with our high-density moisture-resistant (HDMR) core, they are engineered specifically to withstand humid Indian kitchen and bathroom conditions."
  },
  {
    question: "Can I get custom CNC grooving patterns and sizes?",
    answer: "Absolutely. We offer standard shutter dimensions as well as full custom CNC routing for bespoke residential and commercial orders. You can choose from Shaker profiles, fluted panels, micro-bevels, integrated finger-pulls, or supply custom CAD drawings."
  },
  {
    question: "How do I clean and maintain 3D Membrane Shutters?",
    answer: "Maintenance is effortless. Simply wipe down with a soft microfibre cloth dampened with warm water. For cooking grease or stubborn spots, use a mild dish soap solution. Avoid abrasive scouring pads, aggressive thinner/acetone solvents, or harsh bleaches."
  },
  {
    question: "What is the warranty and turnaround time for Membrane Shutters?",
    answer: "All SurajWood Membrane Shutters come with a 5-year manufacturing defect warranty against delamination. Standard stock shades and standard profiles are dispatched within 5 to 7 business days, while custom CNC routing batches ship within 7 to 10 business days."
  },
];
