import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Aurora Living database...");

  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const customerPasswordHash = await bcrypt.hash("Customer@123", 10);

  // 1. Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@auroraliving.in" },
    update: {},
    create: {
      name: "Varsha — Aurora Admin",
      email: "admin@auroraliving.in",
      passwordHash: adminPasswordHash,
      phone: "+91 98765 43210",
      role: "ADMIN",
      isActive: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@auroraliving.in" },
    update: {},
    create: {
      name: "Ananya Krishnan",
      email: "customer@auroraliving.in",
      passwordHash: customerPasswordHash,
      phone: "+91 98401 22334",
      role: "CUSTOMER",
      isActive: true,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "priya@example.com" },
    update: {},
    create: {
      name: "Priya Menon",
      email: "priya@example.com",
      passwordHash: customerPasswordHash,
      phone: "+91 98409 88776",
      role: "CUSTOMER",
      isActive: true,
    },
  });

  // 2. Addresses (idempotent check)
  const existingAddr = await prisma.address.count({ where: { userId: customer.id } });
  if (existingAddr === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: customer.id,
          label: "Home",
          fullName: "Ananya Krishnan",
          phone: "+91 98401 22334",
          line1: "42, Boat Club Road, RA Puram",
          line2: "Apartment 3B, Palm Crest",
          city: "Chennai",
          state: "Tamil Nadu",
          postalCode: "600028",
          country: "India",
          isDefault: true,
        },
        {
          userId: customer2.id,
          label: "Studio",
          fullName: "Priya Menon",
          phone: "+91 98409 88776",
          line1: "18, Indiranagar 100ft Road",
          line2: "Suite 204",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560038",
          country: "India",
          isDefault: true,
        },
      ],
    });
  }

  // 3. Categories (7 required)
  const categoryData = [
    {
      name: "Premium Furniture",
      slug: "premium-furniture",
      description: "Sculptural silhouettes crafted in solid white oak, travertine, and performance bouclé.",
      imageUrl: "/images/cat-furniture.png",
      sortOrder: 1,
    },
    {
      name: "Home Decor",
      slug: "home-decor",
      description: "Hand-thrown ceramics, fluted stone vessels, and quiet tabletop objects.",
      imageUrl: "/images/cat-decor.png",
      sortOrder: 2,
    },
    {
      name: "Lighting Products",
      slug: "lighting-products",
      description: "Warm architectural lighting shaped in brushed brass, alabaster, and natural linen.",
      imageUrl: "/images/cat-lighting.png",
      sortOrder: 3,
    },
    {
      name: "Wall Art",
      slug: "wall-art",
      description: "Gallery-grade textured plaster reliefs and limited-edition minimalist compositions.",
      imageUrl: "/images/cat-wall-art.png",
      sortOrder: 4,
    },
    {
      name: "Kitchen Accessories",
      slug: "kitchen-accessories",
      description: "Matte stoneware dinnerware, brushed brass flatware, and tactile hosting essentials.",
      imageUrl: "/images/cat-kitchen.png",
      sortOrder: 5,
    },
    {
      name: "Luxury Bedding",
      slug: "luxury-bedding",
      description: "Breathable stone-washed Belgian linen designed for serene, restorative sleep.",
      imageUrl: "/images/cat-bedding.png",
      sortOrder: 6,
    },
    {
      name: "Indoor Plants",
      slug: "indoor-plants",
      description: "Curated botanical specimens paired with sculptural sandstone and travertine planters.",
      imageUrl: "/images/cat-plants.png",
      sortOrder: 7,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.slug] = record.id;
  }

  // 4. Products (16 curated items across all 7 categories)
  const productsSeed = [
    {
      slug: "solace-curved-boucle-sofa",
      name: "Solace Curved Bouclé Sofa",
      subtitle: "Low-profile 3-seater upholstered in Belgian oatmeal bouclé",
      description:
        "Designed as the quiet anchor of a modern living space, the Solace Sofa balances sweeping organic curves with a kiln-dried solid white oak plinth. Generously cushioned with feather-wrapped high-resilience foam for lasting editorial poise.",
      materials: "Solid European white oak base, 100% stain-resistant Belgian bouclé, high-density HR foam core.",
      dimensions: "W 238 cm × D 96 cm × H 74 cm | Seat Height: 41 cm",
      careInstructions: "Vacuum gently with a soft brush attachment. Blot spills immediately with a clean dry linen cloth.",
      categorySlug: "premium-furniture",
      basePrice: 89000,
      discountPrice: 76500,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: true,
      soldCount: 48,
      viewCount: 642,
      images: [
        { url: "/images/prod-sofa.png", alt: "Solace Curved Bouclé Sofa front view" },
        { url: "/images/hero-living.png", alt: "Solace Sofa in warm minimalist living room" },
        { url: "/images/promo-collection.png", alt: "Solace Sofa interior detail" },
      ],
      variants: [
        { sku: "AL-SOL-IV-3S", size: "3-Seater", colorName: "Warm Ivory", colorHex: "#EFEADF", price: 76500, stock: 8 },
        { sku: "AL-SOL-SD-3S", size: "3-Seater", colorName: "Sand Beige", colorHex: "#D8C7AE", price: 76500, stock: 3 },
        { sku: "AL-SOL-IV-4S", size: "4-Seater", colorName: "Warm Ivory", colorHex: "#EFEADF", price: 92000, stock: 5 },
      ],
    },
    {
      slug: "atelier-oak-lounge-chair",
      name: "Atelier Oak Lounge Chair",
      subtitle: "Sculpted white oak frame with oatmeal bouclé upholstery",
      description:
        "Inspired by mid-century Nordic joinery, the Atelier Lounge Chair pairs wide tapered oak armrests with a softly pitched bouclé seat. Effortlessly poised beside a reading lamp or paired across a travertine coffee table.",
      materials: "FSC-certified matte white oak, textured oatmeal bouclé, concealed brass joinery.",
      dimensions: "W 74 cm × D 78 cm × H 72 cm | Seat Height: 40 cm",
      careInstructions: "Dust oak frame with a dry microfiber cloth. Spot clean fabric professionally.",
      categorySlug: "premium-furniture",
      basePrice: 34500,
      discountPrice: 29900,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: false,
      soldCount: 63,
      viewCount: 518,
      images: [
        { url: "/images/cat-furniture.png", alt: "Atelier Oak Lounge Chair" },
        { url: "/images/hero-living.png", alt: "Atelier Chair styled in living room" },
      ],
      variants: [
        { sku: "AL-ATL-IV-STD", size: "Standard", colorName: "Oatmeal Ivory", colorHex: "#ECE5D8", price: 29900, stock: 12 },
        { sku: "AL-ATL-CH-STD", size: "Standard", colorName: "Charcoal Linen", colorHex: "#36332F", price: 31500, stock: 2 },
      ],
    },
    {
      slug: "palazzo-travertine-coffee-table",
      name: "Palazzo Travertine Coffee Table",
      subtitle: "Organic oval plinth table in honed Roman travertine",
      description:
        "Carved from naturally veined warm beige travertine, each Palazzo table carries one-of-a-kind mineral depth. Fluted column supports give the stone silhouette an architectural lightness.",
      materials: "Honed solid Roman travertine stone, sealed matte finish.",
      dimensions: "L 130 cm × W 70 cm × H 36 cm",
      careInstructions: "Use coasters under acidic beverages. Wipe with pH-neutral stone cleaner.",
      categorySlug: "premium-furniture",
      basePrice: 52000,
      discountPrice: null,
      isBestSeller: true,
      isNewArrival: true,
      isFeatured: true,
      isExclusive: true,
      soldCount: 29,
      viewCount: 412,
      images: [
        { url: "/images/prod-coffee-table.png", alt: "Palazzo Travertine Coffee Table" },
        { url: "/images/hero-living.png", alt: "Travertine table in sunlit living room" },
      ],
      variants: [
        { sku: "AL-PAL-TR-130", size: "130 cm", colorName: "Warm Travertine", colorHex: "#D8C7AE", price: 52000, stock: 6 },
        { sku: "AL-PAL-TR-150", size: "150 cm", colorName: "Warm Travertine", colorHex: "#D8C7AE", price: 61500, stock: 4 },
      ],
    },
    {
      slug: "verona-oak-dining-table",
      name: "Verona Solid Oak Dining Table",
      subtitle: "Architectural minimalist dining table for six to eight guests",
      description:
        "Clean chamfered edges and sculptural leg planes give the Verona Dining Table timeless calm. Hand-oiled in a matte warm tone that deepens gracefully over decades of gatherings.",
      materials: "Solid European oak planks with natural low-VOC matte oil finish.",
      dimensions: "L 210 cm × W 95 cm × H 75 cm",
      careInstructions: "Wipe immediately after spills. Refresh with matte wood oil annually.",
      categorySlug: "premium-furniture",
      basePrice: 78000,
      discountPrice: 69500,
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: true,
      isExclusive: true,
      soldCount: 19,
      viewCount: 380,
      images: [
        { url: "/images/prod-dining.png", alt: "Verona Solid Oak Dining Table" },
        { url: "/images/about-studio.png", alt: "Oak craftsmanship finish" },
      ],
      variants: [
        { sku: "AL-VER-OK-6S", size: "6-Seater (180 cm)", colorName: "Natural Oak", colorHex: "#C9B08C", price: 62500, stock: 5 },
        { sku: "AL-VER-OK-8S", size: "8-Seater (210 cm)", colorName: "Natural Oak", colorHex: "#C9B08C", price: 69500, stock: 3 },
      ],
    },
    {
      slug: "kyoto-ceramic-vase-trio",
      name: "Kyoto Ceramic Vessel Trio",
      subtitle: "Hand-thrown matte stoneware vases in warm ivory",
      description:
        "Shaped individually on the wheel, this trio of matte unglazed stoneware vessels plays with subtle height and proportion. Water-sealed interiors welcome fresh branches or stand beautifully empty.",
      materials: "High-fired matte stoneware with waterproof inner glaze.",
      dimensions: "Heights: 18 cm, 24 cm, 31 cm",
      careInstructions: "Hand wash gently with lukewarm water.",
      categorySlug: "home-decor",
      basePrice: 6800,
      discountPrice: 5490,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: false,
      soldCount: 112,
      viewCount: 790,
      images: [
        { url: "/images/cat-decor.png", alt: "Kyoto Ceramic Vessel Trio" },
        { url: "/images/promo-collection.png", alt: "Ceramic styling detail" },
      ],
      variants: [
        { sku: "AL-KYO-IV-SET", size: "Set of 3", colorName: "Warm Ivory", colorHex: "#F0EAE0", price: 5490, stock: 22 },
        { sku: "AL-KYO-SD-SET", size: "Set of 3", colorName: "Raw Sand", colorHex: "#D2C0A6", price: 5490, stock: 14 },
      ],
    },
    {
      slug: "aurelia-fluted-travertine-bowl",
      name: "Aurelia Fluted Travertine Bowl",
      subtitle: "Sculptural centerpiece carved from natural stone",
      description:
        "Precision-fluted along its outer curve, the Aurelia Bowl brings tactile warmth to dining tables, entry consoles, and coffee tables alike.",
      materials: "Hand-carved solid travertine stone.",
      dimensions: "Ø 30 cm × H 11 cm",
      careInstructions: "Wipe with a soft damp cloth; avoid abrasive soaps.",
      categorySlug: "home-decor",
      basePrice: 7500,
      discountPrice: null,
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: false,
      isExclusive: false,
      soldCount: 44,
      viewCount: 295,
      images: [
        { url: "/images/cat-decor.png", alt: "Aurelia Fluted Travertine Bowl" },
        { url: "/images/prod-coffee-table.png", alt: "Travertine bowl styled on table" },
      ],
      variants: [
        { sku: "AL-AUR-TR-30", size: "30 cm", colorName: "Sand Travertine", colorHex: "#D8C7AE", price: 7500, stock: 9 },
        { sku: "AL-AUR-TR-38", size: "38 cm", colorName: "Sand Travertine", colorHex: "#D8C7AE", price: 9800, stock: 4 },
      ],
    },
    {
      slug: "lumiere-travertine-table-lamp",
      name: "Lumière Travertine Table Lamp",
      subtitle: "Fluted stone base with brushed brass stem and linen shade",
      description:
        "Casting a serene diffused glow across bedrooms and living consoles, Lumière blends architectural stone weight with warm muted brass hardware and a natural slub linen drum shade.",
      materials: "Honed travertine base, brushed brass stem, woven Belgian linen shade, braided silk cord.",
      dimensions: "H 54 cm × Shade Ø 34 cm | E27 Warm LED included",
      careInstructions: "Dust shade gently with a lint roller; wipe stone with dry cloth.",
      categorySlug: "lighting-products",
      basePrice: 14500,
      discountPrice: 11900,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: false,
      soldCount: 87,
      viewCount: 684,
      images: [
        { url: "/images/cat-lighting.png", alt: "Lumière Travertine Table Lamp" },
        { url: "/images/promo-collection.png", alt: "Lumière lamp ambient lighting" },
      ],
      variants: [
        { sku: "AL-LUM-BR-STD", size: "Standard (54 cm)", colorName: "Brass / Linen", colorHex: "#B89B62", price: 11900, stock: 16 },
        { sku: "AL-LUM-CH-STD", size: "Standard (54 cm)", colorName: "Charcoal / Linen", colorHex: "#242424", price: 11900, stock: 7 },
      ],
    },
    {
      slug: "solstice-alabaster-pendant",
      name: "Solstice Alabaster Dome Pendant",
      subtitle: "Sculptural Spanish alabaster dome suspended in brushed brass",
      description:
        "Each translucent alabaster dome carries unique cloud-like veining that softly glows once illuminated. Suspended by an understated muted brass stem for dining spaces and kitchen islands.",
      materials: "Natural Spanish alabaster stone, satin brushed brass canopy & rod.",
      dimensions: "Ø 38 cm × H 24 cm | Adjustable drop 40–140 cm",
      careInstructions: "Turn off power and wipe gently with a dry microfiber cloth.",
      categorySlug: "lighting-products",
      basePrice: 22500,
      discountPrice: 18900,
      isBestSeller: true,
      isNewArrival: true,
      isFeatured: true,
      isExclusive: true,
      soldCount: 51,
      viewCount: 562,
      images: [
        { url: "/images/prod-pendant.png", alt: "Solstice Alabaster Dome Pendant" },
        { url: "/images/cat-lighting.png", alt: "Warm alabaster glow" },
      ],
      variants: [
        { sku: "AL-SLS-AL-38", size: "38 cm Dome", colorName: "Alabaster & Brass", colorHex: "#B89B62", price: 18900, stock: 11 },
        { sku: "AL-SLS-AL-48", size: "48 cm Dome", colorName: "Alabaster & Brass", colorHex: "#B89B62", price: 24500, stock: 2 },
      ],
    },
    {
      slug: "horizon-plaster-relief-art",
      name: "Horizon Plaster Relief Artwork",
      subtitle: "Hand-troweled mineral plaster framed in pale oak",
      description:
        "Composed in subtle layered arcs of warm ivory and sand mineral plaster, Horizon shifts softly with natural light throughout the day—turning a quiet wall into a calm focal point.",
      materials: "Archival mineral plaster on linen canvas, solid white oak floating frame.",
      dimensions: "90 cm × 120 cm × 4 cm",
      careInstructions: "Dust lightly with a dry feather duster; avoid direct moisture.",
      categorySlug: "wall-art",
      basePrice: 18500,
      discountPrice: 15500,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: true,
      soldCount: 64,
      viewCount: 492,
      images: [
        { url: "/images/cat-wall-art.png", alt: "Horizon Plaster Relief Artwork" },
        { url: "/images/about-studio.png", alt: "Hand-crafted studio relief art" },
      ],
      variants: [
        { sku: "AL-HOR-IV-MD", size: "60 × 80 cm", colorName: "Ivory Oak Frame", colorHex: "#E8DEC9", price: 11500, stock: 10 },
        { sku: "AL-HOR-IV-LG", size: "90 × 120 cm", colorName: "Ivory Oak Frame", colorHex: "#E8DEC9", price: 15500, stock: 6 },
      ],
    },
    {
      slug: "terra-minimalist-triptych",
      name: "Terra Minimalist Plaster Diptych",
      subtitle: "Paired textured relief panels in sand and charcoal tones",
      description:
        "A balanced two-panel composition echoing desert dunes and quiet architectural lines. Delivered ready to hang with concealed French cleats.",
      materials: "Textured limewash & gesso on birch panel, matte charcoal steel frame.",
      dimensions: "Each panel: 55 cm × 75 cm",
      careInstructions: "Hang away from direct afternoon sunlight; dust with dry cloth.",
      categorySlug: "wall-art",
      basePrice: 21000,
      discountPrice: null,
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: false,
      isExclusive: false,
      soldCount: 23,
      viewCount: 310,
      images: [
        { url: "/images/cat-wall-art.png", alt: "Terra Minimalist Plaster Diptych" },
        { url: "/images/hero-living.png", alt: "Wall art in interior" },
      ],
      variants: [
        { sku: "AL-TER-CH-SET", size: "Pair (55 × 75 cm)", colorName: "Sand / Charcoal", colorHex: "#242424", price: 21000, stock: 5 },
      ],
    },
    {
      slug: "artisan-stoneware-dining-set",
      name: "Artisan 16-Piece Stoneware Set",
      subtitle: "Matte warm cream dinnerware crafted for everyday rituals",
      description:
        "Subtle organic rims and satin matte glaze give our 16-piece stoneware set effortless restaurant poise at home. Includes dinner plates, side plates, pasta bowls, and mugs for four.",
      materials: "Lead-free vitrified stoneware, dishwasher & microwave safe.",
      dimensions: "16 Pieces (4 Place Settings)",
      careInstructions: "Dishwasher safe on gentle cycle; avoid thermal shock.",
      categorySlug: "kitchen-accessories",
      basePrice: 9800,
      discountPrice: 8200,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: false,
      soldCount: 95,
      viewCount: 625,
      images: [
        { url: "/images/cat-kitchen.png", alt: "Artisan Stoneware Dining Set" },
        { url: "/images/prod-dining.png", alt: "Styled on Verona Dining Table" },
      ],
      variants: [
        { sku: "AL-STN-CR-16", size: "16-Piece (4 Guests)", colorName: "Matte Cream", colorHex: "#F2EDE3", price: 8200, stock: 18 },
        { sku: "AL-STN-CH-16", size: "16-Piece (4 Guests)", colorName: "Matte Charcoal", colorHex: "#2E2C29", price: 8600, stock: 7 },
      ],
    },
    {
      slug: "sable-ceramic-carafe-set",
      name: "Sable Carafe & Brass Serving Set",
      subtitle: "Matte charcoal pouring carafe paired with satin brass cutlery",
      description:
        "A refined table pairing featuring a hand-glazed charcoal ceramic carafe and balanced brushed brass serving pieces for effortless hosting.",
      materials: "Stoneware ceramic, 304 stainless steel with brushed PVD gold finish.",
      dimensions: "Carafe 1.2 L | 5-piece serving set",
      careInstructions: "Hand wash brassware to preserve its brushed satin patina.",
      categorySlug: "kitchen-accessories",
      basePrice: 5400,
      discountPrice: 4490,
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: false,
      isExclusive: false,
      soldCount: 58,
      viewCount: 344,
      images: [
        { url: "/images/cat-kitchen.png", alt: "Sable Carafe and Brass Set" },
      ],
      variants: [
        { sku: "AL-SAB-CH-SET", size: "Complete Set", colorName: "Charcoal / Gold", colorHex: "#B89B62", price: 4490, stock: 15 },
      ],
    },
    {
      slug: "nordic-belgian-linen-duvet",
      name: "Nordic Belgian Linen Bedding Set",
      subtitle: "Stone-washed 180 GSM European flax duvet & pillowcases",
      description:
        "Loomed from long-staple Belgian flax and garment-washed for lived-in softness from night one. Breathable in warm Indian summers and quietly insulating in cooler months.",
      materials: "100% OEKO-TEX certified European flax linen, mother-of-pearl buttons.",
      dimensions: "King (240 × 220 cm) | Queen (220 × 200 cm)",
      careInstructions: "Machine wash cold gentle cycle. Line dry for relaxed natural drape.",
      categorySlug: "luxury-bedding",
      basePrice: 16800,
      discountPrice: 13900,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: true,
      soldCount: 104,
      viewCount: 830,
      images: [
        { url: "/images/cat-bedding.png", alt: "Nordic Belgian Linen Bedding Set" },
        { url: "/images/promo-collection.png", alt: "Warm linen bedroom palette" },
      ],
      variants: [
        { sku: "AL-LIN-IV-KG", size: "King", colorName: "Warm Ivory", colorHex: "#F5F1E8", price: 13900, stock: 14 },
        { sku: "AL-LIN-SD-KG", size: "King", colorName: "Sand Beige", colorHex: "#D8C7AE", price: 13900, stock: 9 },
        { sku: "AL-LIN-IV-QN", size: "Queen", colorName: "Warm Ivory", colorHex: "#F5F1E8", price: 12200, stock: 11 },
      ],
    },
    {
      slug: "serene-textured-cushion-set",
      name: "Serene Bouclé & Linen Cushion Pair",
      subtitle: "Hand-loomed accent cushions with duck feather inserts",
      description:
        "Effortlessly layer depth onto sofas and beds with two complementary tactile weaves in Sand Beige and Warm Ivory.",
      materials: "Linen-bouclé blend covers, concealed brass zip, plush feather-down fill.",
      dimensions: "50 cm × 50 cm (Set of 2)",
      careInstructions: "Remove cover and dry clean or cold gentle wash.",
      categorySlug: "luxury-bedding",
      basePrice: 4600,
      discountPrice: null,
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: false,
      isExclusive: false,
      soldCount: 73,
      viewCount: 390,
      images: [
        { url: "/images/cat-bedding.png", alt: "Serene Cushion Pair" },
        { url: "/images/prod-sofa.png", alt: "Cushions styled on sofa" },
      ],
      variants: [
        { sku: "AL-SER-SD-PAIR", size: "50 × 50 cm (Pair)", colorName: "Ivory & Sand", colorHex: "#D8C7AE", price: 4600, stock: 20 },
      ],
    },
    {
      slug: "mediterranean-olive-tree-planter",
      name: "Sculpted Olive Tree & Stone Planter",
      subtitle: "Architectural indoor olive tree in matte travertine cylinder",
      description:
        "Bring tranquil Mediterranean movement indoors. Our mature faux-botanical olive tree sits nestled in a weighted matte sandstone cylinder finished with natural river pebbles.",
      materials: "UV-resistant artisan foliage, handcrafted sandstone/travertine planter.",
      dimensions: "Total Height: 165 cm | Planter Ø 36 cm",
      careInstructions: "Zero watering required. Wipe leaves occasionally with a damp soft cloth.",
      categorySlug: "indoor-plants",
      basePrice: 12500,
      discountPrice: 9900,
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
      isExclusive: false,
      soldCount: 81,
      viewCount: 605,
      images: [
        { url: "/images/cat-plants.png", alt: "Sculpted Olive Tree in Travertine Planter" },
        { url: "/images/hero-living.png", alt: "Olive tree styled in living corner" },
      ],
      variants: [
        { sku: "AL-OLV-TR-165", size: "165 cm Tall", colorName: "Sandstone Planter", colorHex: "#D8C7AE", price: 9900, stock: 12 },
        { sku: "AL-OLV-CH-165", size: "165 cm Tall", colorName: "Charcoal Planter", colorHex: "#2E2C29", price: 10200, stock: 3 },
      ],
    },
    {
      slug: "monolith-travertine-floor-planter",
      name: "Monolith Cylinder Floor Planter",
      subtitle: "Hand-finished matte stone planter for indoor botanicals",
      description:
        "A minimalist cylindrical silhouette designed for fiddle leaf figs, bird of paradise, or olive branches. Includes discreet drainage plug and waterproof liner tray.",
      materials: "Mineral composite with hand-troweled matte travertine texture.",
      dimensions: "Medium: Ø 30 × H 38 cm | Large: Ø 40 × H 50 cm",
      careInstructions: "Wipe exterior gently; suitable for indoor and covered balconies.",
      categorySlug: "indoor-plants",
      basePrice: 6400,
      discountPrice: 5200,
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: false,
      isExclusive: false,
      soldCount: 37,
      viewCount: 274,
      images: [
        { url: "/images/cat-plants.png", alt: "Monolith Cylinder Floor Planter" },
      ],
      variants: [
        { sku: "AL-MON-IV-MD", size: "Medium (38 cm)", colorName: "Warm Ivory", colorHex: "#EDE7DC", price: 5200, stock: 14 },
        { sku: "AL-MON-IV-LG", size: "Large (50 cm)", colorName: "Warm Ivory", colorHex: "#EDE7DC", price: 6900, stock: 4 },
      ],
    },
  ];

  const productMap: Record<string, { id: string; name: string; image: string; variantId: string; price: number }> = {};

  for (const p of productsSeed) {
    const existing = await prisma.product.findUnique({
      where: { slug: p.slug },
      include: { images: true, variants: true },
    });

    if (!existing) {
      const created = await prisma.product.create({
        data: {
          slug: p.slug,
          name: p.name,
          subtitle: p.subtitle,
          description: p.description,
          materials: p.materials,
          dimensions: p.dimensions,
          careInstructions: p.careInstructions,
          categoryId: categoryMap[p.categorySlug],
          basePrice: p.basePrice,
          discountPrice: p.discountPrice,
          isBestSeller: p.isBestSeller,
          isNewArrival: p.isNewArrival,
          isFeatured: p.isFeatured,
          isExclusive: p.isExclusive,
          soldCount: p.soldCount,
          viewCount: p.viewCount,
          ratingAvg: 4.8,
          reviewCount: 2,
          images: {
            create: p.images.map((img, idx) => ({
              url: img.url,
              alt: img.alt,
              sortOrder: idx,
            })),
          },
          variants: {
            create: p.variants,
          },
        },
        include: { images: true, variants: true },
      });

      productMap[p.slug] = {
        id: created.id,
        name: created.name,
        image: created.images[0]?.url ?? "/images/cat-decor.png",
        variantId: created.variants[0].id,
        price: created.variants[0].price,
      };

      // Seed verified customer reviews
      await prisma.review.createMany({
        data: [
          {
            productId: created.id,
            userId: customer.id,
            userName: "Ananya Krishnan",
            rating: 5,
            title: "Quietly elevates the entire room",
            comment: "The material texture and proportions feel truly international. Arrived beautifully crated with zero transit marks.",
            isVerified: true,
          },
          {
            productId: created.id,
            userId: customer2.id,
            userName: "Priya Menon",
            rating: 5,
            title: "Worth every rupee",
            comment: "Exactly matches the warm ivory tones shown online. Customer service over WhatsApp was wonderfully responsive.",
            isVerified: true,
          },
        ],
      });
    } else {
      productMap[p.slug] = {
        id: existing.id,
        name: existing.name,
        image: existing.images[0]?.url ?? "/images/cat-decor.png",
        variantId: existing.variants[0].id,
        price: existing.variants[0].price,
      };
    }
  }

  // 5. Coupons
  const coupons = [
    {
      code: "AURORA10",
      description: "10% off orders above ₹5,000 (up to ₹4,000)",
      discountType: "PERCENT",
      discountValue: 10,
      minOrderAmount: 5000,
      maxDiscount: 4000,
      usageLimit: 500,
      usedCount: 38,
      expiresAt: new Date("2027-12-31"),
      isActive: true,
    },
    {
      code: "WELCOME1500",
      description: "Flat ₹1,500 off your first curated order above ₹12,000",
      discountType: "FIXED",
      discountValue: 1500,
      minOrderAmount: 12000,
      maxDiscount: 1500,
      usageLimit: 300,
      usedCount: 19,
      expiresAt: new Date("2027-12-31"),
      isActive: true,
    },
    {
      code: "FESTIVE15",
      description: "15% off orders above ₹15,000 (up to ₹7,500)",
      discountType: "PERCENT",
      discountValue: 15,
      minOrderAmount: 15000,
      maxDiscount: 7500,
      usageLimit: 200,
      usedCount: 24,
      expiresAt: new Date("2027-12-31"),
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  // 6. Banners
  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "Spaces Shaped in Quiet Light",
          subtitle: "Timeless furniture, natural stone, and Belgian linen crafted for calm, modern living.",
          ctaLabel: "Shop Collection",
          ctaHref: "/shop",
          imageUrl: "/images/hero-living.png",
          placement: "HERO",
          isActive: true,
          sortOrder: 1,
        },
        {
          title: "The Warm Minimalist Edit",
          subtitle: "Enjoy 10% off your first curated space with code AURORA10 on orders above ₹5,000.",
          ctaLabel: "Explore Exclusive",
          ctaHref: "/shop?collection=exclusive",
          imageUrl: "/images/promo-collection.png",
          placement: "PROMO",
          isActive: true,
          sortOrder: 2,
        },
      ],
    });
  }

  // 7. Blog Posts
  const blogPosts = [
    {
      slug: "designing-with-warm-ivory-and-travertine",
      title: "Designing with Warm Ivory & Natural Travertine",
      excerpt: "How restrained neutral palettes create depth, calm, and longevity in sunlit Indian homes.",
      category: "Interior Architecture",
      author: "Varsha — Founder",
      readTime: "5 min read",
      coverImage: "/images/hero-living.png",
      content: `A truly peaceful home rarely shouts for attention. Instead, it relies on tactile honesty—limewashed plaster, honed Roman travertine, raw white oak, and breathable flax linen.

At Aurora Living, our signature palette begins with Warm Ivory (#F5F1E8). Unlike stark gallery white, ivory softens harsh tropical sunlight and pairs naturally with Sand Beige textiles and subtle Muted Gold hardware.

Start with one sculptural anchor piece—such as a curved bouclé sofa or fluted travertine coffee table—then leave generous negative space around it. When every object has room to breathe, even a modest apartment feels serene and architectural.

Layer three textures in every room: one matte stone surface, one woven natural fabric, and one warm timber or botanical element. This simple rule eliminates clutter while keeping minimalist interiors inviting.`,
    },
    {
      slug: "guide-to-layered-ambient-lighting",
      title: "A Quiet Guide to Layered Ambient Lighting",
      excerpt: "Replace harsh overhead glare with sculpted alabaster pendants and warm travertine lamps.",
      category: "Lighting",
      author: "Aurora Editorial",
      readTime: "4 min read",
      coverImage: "/images/cat-lighting.png",
      content: `Lighting shapes mood faster than any furniture purchase. Most living rooms suffer from a single overly bright ceiling fixture that flattens texture and creates visual fatigue.

Aim for three soft points of light around 2700K–3000K: an architectural alabaster pendant for gathering spaces, a low stone table lamp along your credenza, and a subtle warm accent lamp near a reading armchair.

Natural linen shades and translucent alabaster diffuse light softly—highlighting plaster wall reliefs, ceramic glazes, and the gentle grain of solid oak.`,
    },
    {
      slug: "caring-for-belgian-linen-bedding",
      title: "Why Belgian Linen Gets Better Every Year",
      excerpt: "Discover the breathable comfort and effortless care behind our stone-washed flax bedding.",
      category: "Living & Care",
      author: "Aurora Editorial",
      readTime: "3 min read",
      coverImage: "/images/cat-bedding.png",
      content: `True European flax linen is uniquely suited for warm climates. Its hollow fibers naturally regulate temperature—cool and airy through humid evenings, comfortably weighted during cooler nights.

Unlike crisp cotton percale that wrinkles harshly, stone-washed linen embraces an effortless, relaxed drape. Simply wash cold on a gentle cycle and line dry in indirect shade. With every wash, the yarns soften without losing strength.`,
    },
    {
      slug: "styling-minimalist-kitchen-shelves",
      title: "Artful Hosting: Styling Matte Stoneware",
      excerpt: "Elevate daily dining rituals with cohesive neutral ceramics and brushed brass details.",
      category: "Hosting",
      author: "Varsha — Founder",
      readTime: "4 min read",
      coverImage: "/images/cat-kitchen.png",
      content: `Minimalist open shelving looks calmest when repetition replaces variety. A stack of matte cream dinner plates, a single charcoal carafe, and warm brass serving spoons turn ordinary daily use into a curated display.

Stick to two complementary finishes across your table—for instance, matte cream stoneware anchored by charcoal linen napkins—so seasonal food and fresh botanicals become the natural color story.`,
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  // 8. Seed Realistic Historical Orders for Admin Charts & Order Tracking
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const sampleOrders = [
      {
        orderNumber: "AUR-2026-10421",
        userId: customer.id,
        email: customer.email,
        status: "DELIVERED",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        slug: "solace-curved-boucle-sofa",
        qty: 1,
        daysAgo: 88,
        city: "Chennai",
        state: "Tamil Nadu",
        name: "Ananya Krishnan",
      },
      {
        orderNumber: "AUR-2026-10488",
        userId: customer2.id,
        email: customer2.email,
        status: "DELIVERED",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        slug: "palazzo-travertine-coffee-table",
        qty: 1,
        daysAgo: 62,
        city: "Bengaluru",
        state: "Karnataka",
        name: "Priya Menon",
      },
      {
        orderNumber: "AUR-2026-10514",
        userId: customer.id,
        email: customer.email,
        status: "DELIVERED",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        slug: "atelier-oak-lounge-chair",
        qty: 2,
        daysAgo: 40,
        city: "Chennai",
        state: "Tamil Nadu",
        name: "Ananya Krishnan",
      },
      {
        orderNumber: "AUR-2026-10567",
        userId: customer2.id,
        email: customer2.email,
        status: "SHIPPED",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        slug: "solstice-alabaster-pendant",
        qty: 1,
        daysAgo: 18,
        city: "Bengaluru",
        state: "Karnataka",
        name: "Priya Menon",
      },
      {
        orderNumber: "AUR-2026-10602",
        userId: customer.id,
        email: customer.email,
        status: "PROCESSING",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        slug: "nordic-belgian-linen-duvet",
        qty: 2,
        daysAgo: 5,
        city: "Chennai",
        state: "Tamil Nadu",
        name: "Ananya Krishnan",
      },
      {
        orderNumber: "AUR-2026-10619",
        userId: customer2.id,
        email: customer2.email,
        status: "PENDING",
        paymentMethod: "COD",
        paymentStatus: "PENDING",
        slug: "lumiere-travertine-table-lamp",
        qty: 2,
        daysAgo: 1,
        city: "Bengaluru",
        state: "Karnataka",
        name: "Priya Menon",
      },
    ];

    for (const o of sampleOrders) {
      const p = productMap[o.slug];
      if (!p) continue;
      const subtotal = p.price * o.qty;
      const taxAmount = Math.round(subtotal * 0.18);
      const shippingAmount = subtotal >= 5000 ? 0 : 299;
      const totalAmount = subtotal + taxAmount + shippingAmount;
      const createdAt = new Date(Date.now() - o.daysAgo * 24 * 60 * 60 * 1000);

      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          userId: o.userId,
          email: o.email,
          status: o.status,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          subtotal,
          discountAmount: 0,
          taxAmount,
          shippingAmount,
          totalAmount,
          shippingName: o.name,
          shippingPhone: "+91 98401 22334",
          shippingLine1: "42, Boat Club Road",
          shippingCity: o.city,
          shippingState: o.state,
          shippingPostal: "600028",
          razorpayOrderId: o.paymentMethod === "RAZORPAY" ? `order_sim_${o.orderNumber}` : null,
          razorpayPaymentId: o.paymentMethod === "RAZORPAY" ? `pay_sim_${o.orderNumber}` : null,
          trackingNumber: `ALX${o.orderNumber.slice(-5)}IN`,
          estimatedDelivery: "5–7 business days",
          createdAt,
          items: {
            create: [
              {
                productId: p.id,
                variantId: p.variantId,
                productName: p.name,
                variantLabel: "Standard",
                imageUrl: p.image,
                unitPrice: p.price,
                quantity: o.qty,
                lineTotal: subtotal,
              },
            ],
          },
          events: {
            create: [
              { status: "PENDING", note: "Order placed on Aurora Living.", createdAt },
              ...(o.status !== "PENDING"
                ? [{ status: "CONFIRMED", note: "Payment verified and order confirmed.", createdAt }]
                : []),
              ...(o.status === "SHIPPED" || o.status === "DELIVERED"
                ? [{ status: "SHIPPED", note: "Dispatched from Chennai Studio via Aurora Logistics.", createdAt }]
                : []),
              ...(o.status === "DELIVERED"
                ? [{ status: "DELIVERED", note: "Delivered safely to recipient.", createdAt }]
                : []),
            ],
          },
        },
      });
    }
  }

  // 9. Sample newsletter & contact
  await prisma.newsletterSubscriber.upsert({
    where: { email: "ananya.k@example.com" },
    update: {},
    create: { email: "ananya.k@example.com" },
  });

  const msgCount = await prisma.contactMessage.count();
  if (msgCount === 0) {
    await prisma.contactMessage.create({
      data: {
        name: "Karthik Subramanian",
        email: "karthik@example.com",
        phone: "+91 99402 55661",
        subject: "Interior Styling Consultation",
        message: "We are furnishing our new 3BHK apartment in Adyar and would love to view the Solace Sofa and Verona Dining Table fabrics.",
        status: "NEW",
      },
    });
  }

  console.log(`Seed complete! Admin: ${admin.email} | Demo Customer: ${customer.email}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
