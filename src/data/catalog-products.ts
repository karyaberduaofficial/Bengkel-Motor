import type { FitmentRecord, ProductItem } from "@/lib/types";
import type { ManufacturerMake } from "@/data/vehicle-models";

export const CATALOG_CATEGORIES = [
  "Semua Kategori",
  "Exhaust System",
  "Brake System",
  "Suspension",
  "Handlebar & Steering",
  "Footstep & Rearset",
  "Body Kit & Fairing",
  "Wheel & Tire",
  "Lighting & Electrical",
  "Air Filter & Intake",
  "Engine, Oil & Filters",
  "Chain & Sprocket",
  "Protection Accessories",
] as const;

export type CatalogCategory = Exclude<(typeof CATALOG_CATEGORIES)[number], "Semua Kategori">;

interface CategoryBluePrint {
  category: CatalogCategory;
  binPrefix: string;
  safetyCritical: boolean;
  images: string[];
  oemSpecs: {
    sub: string;
    make: ManufacturerMake;
    model: string;
    yFrom: number;
    yTo: number;
    name: string;
    price: number;
    spec: string;
    note?: string;
  }[];
  aftermarketSpecs: {
    sub: string;
    brand: string;
    make: ManufacturerMake;
    model: string;
    yFrom: number;
    yTo: number;
    name: string;
    price: number;
    spec: string;
    cond?: string;
  }[];
  modSpecs: {
    sub: string;
    brand: string;
    make: ManufacturerMake;
    model: string;
    yFrom: number;
    yTo: number;
    name: string;
    price: number;
    spec: string;
    cond: string;
  }[];
}

const BLUEPRINTS: CategoryBluePrint[] = [
  {
    category: "Exhaust System",
    binPrefix: "EX",
    safetyCritical: false,
    images: ["/images/motocraft/part_exhaust.jpg", "/images/motocraft/ducati_hero.jpg", "/images/motocraft/aprilia_rsv4.jpg"],
    oemSpecs: [
      { sub: "Silencer OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Underbelly Silencer Assembly", price: 19800000, spec: "Stainless Euro-5 homologated, katup exhaust terintegrasi" },
      { sub: "Header OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Front Exhaust Header Pipe", price: 9400000, spec: "Stainless steel AISI 304, port sensor O2 M18" },
      { sub: "Heat Shield OEM", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Rear Cylinder Exhaust Heat Shield", price: 2150000, spec: "Pelindung termal manifold belakang OEM" },
      { sub: "Silencer OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Motorrad Genuine Titanium Rear Silencer", price: 17500000, spec: "OEM titanium canister, bobot 1,9 kg, plug-and-play" },
      { sub: "Exhaust Valve OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Exhaust Flap Actuator & Cable", price: 4850000, spec: "Servo katup buang OEM Boxer 1254 cc" },
      { sub: "Gasket OEM", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "BMW Genuine Header Graphite Gasket Set (4 Pcs)", price: 680000, spec: "Set 4 paking manifold tahan suhu 900 °C" },
      { sub: "Silencer OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Titanium Slip-On Muffler", price: 14200000, spec: "OEM Kawasaki KRT titanium body dengan catalytic collector" },
      { sub: "Header OEM", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine 4-2-1 Stainless Collector Pipe", price: 8900000, spec: "Konfigurasi 4-2-1 sesuai spesifikasi emisi pabrik" },
      { sub: "Silencer OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Euro-5 V4 Side Muffler", price: 16500000, spec: "OEM Piaggio Group dengan bracket baut torsi 25 Nm" },
      { sub: "Gasket OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Exhaust Manifold Gasket & Clamp Kit", price: 540000, spec: "Gasket tembaga OEM 2-silinder 659 cc + klem stainless" },
      { sub: "Silencer OEM", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Kawasaki Genuine Ninja ZX-4RR Stainless Euro-5 Silencer", price: 9850000, spec: "Silencer standar pabrikan Kawasaki 399 cc inline-4, sesuai batas emisi & kebisingan OEM" },
    ],
    aftermarketSpecs: [
      { sub: "Slip-On Titanium", brand: "Akrapovic", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Akrapovic Slip-On Line Titanium ZX-10R", price: 18500000, spec: "Grade-1 Titanium, Carbon End-Cap, -2,1 kg" },
      { sub: "Slip-On Carbon", brand: "SC-Project", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "SC-Project SC1-R Carbon Slip-On RSV4 1100", price: 15800000, spec: "Carbon matte shell, DB-killer removable, Euro-5" },
      { sub: "Slip-On Titanium", brand: "Termignoni", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "Termignoni Homologated Titanium Slip-On Monster 937", price: 19200000, spec: "Titanium sleeve + carbon cap, bracket OEM fit" },
      { sub: "Slip-On Titanium", brand: "Akrapovic", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Akrapovic Slip-On Line Titanium S 1000 RR", price: 17900000, spec: "EC/ECE type-approved, titanium outer sleeve" },
      { sub: "Slip-On Titanium", brand: "Arrow", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "Arrow Sonora Titanium Silencer R 1250 GS", price: 14600000, spec: "Kompatibel boks pannier OEM BMW tanpa adaptor" },
      { sub: "Slip-On Stainless", brand: "Yoshimura", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Yoshimura AT2 Stainless Slip-On ZX-6R 636", price: 11900000, spec: "Stainless matte finish + carbon cone tip" },
      { sub: "Slip-On Titanium", brand: "Mivv", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Mivv Dakar Titanium Slip-On Tuareg 660", price: 10800000, spec: "Dirancang untuk rally & ground clearance adventure" },
      { sub: "Slip-On Carbon", brand: "LeoVince", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "LeoVince LV-10 Full Carbon Slip-On Z900", price: 7850000, spec: "Full carbon body, las TIG presisi, ringan 1,1 kg" },
      { sub: "Mid-Pipe", brand: "Spark Exhaust", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Spark Grid-O Titanium Slip-On Panigale V2", price: 18900000, spec: "Grid titanium outlet khas Moto2, braket CNC", cond: "Direkomendasikan cek AFR setelah pemasangan" },
      { sub: "Slip-On Titanium", brand: "Remus", make: "BMW Motorrad", model: "R nineT", yFrom: 2017, yTo: 2024, name: "Remus 8 Dual-Outlet Black Stainless R nineT", price: 15400000, spec: "Finish hitam keramik tahan panas, sertifikasi EC" },
      // 5 Distinct Verified Aftermarket Slip-On Models for Kawasaki Ninja ZX-4RR (plus 1 OEM + 1 Mod = 7 distinct ZX-4RR models!)
      { sub: "Slip-On Carbon", brand: "Akrapovic", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Akrapovic Slip-On Line Carbon S-K4SO6-APC (Ninja ZX-4RR)", price: 12900000, spec: "Outer sleeve serat karbon + link pipe stainless, bobot lebih ringan 1,9 kg, plug-and-play" },
      { sub: "Slip-On Stainless", brand: "Yoshimura", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Yoshimura AT2 Stainless-Carbon Slip-On (Ninja ZX-4RR)", price: 10850000, spec: "Profil AT2 compact + carbon end-cap + heat shield laser-cut khusus ZX-4RR 399 cc" },
      { sub: "Slip-On Titanium", brand: "SC-Project", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "SC-Project CR-T Titanium Slip-On Exhaust (Ninja ZX-4RR)", price: 13400000, spec: "Canister titanium ultra-ringan gaya MotoGP + mesh outlet, torsi pemasangan 25 Nm", cond: "Level suara tinggi; disarankan cek kebutuhan penggunaan jalan raya/track" },
      { sub: "Slip-On Nichrom", brand: "Arrow", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Arrow Pro-Race Nichrom Dark Slip-On (Ninja ZX-4RR)", price: 8950000, spec: "Desain megaphone Pro-Race Nichrom hitam matte buatan Italia, dB-killer dapat dilepas" },
      { sub: "Slip-On Titanium", brand: "LeoVince", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "LeoVince LV-10 Titanium Slip-On Exhaust (Ninja ZX-4RR)", price: 7950000, spec: "Grade-1 titanium dengan las TIG terbuka + flame arrestor mesh, bobot 1,05 kg" },
    ],
    modSpecs: [
      { sub: "Full System Racing", brand: "Akrapovic", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Akrapovic Full Titanium Under-Seat Dual Evolution V4", price: 96500000, spec: "Full titanium 4-2-1-2, -5,5 kg, wajib Ducati Up-Map", cond: "Khusus track/sirkuit; wajib remap ECU & lepas standar emisi" },
      { sub: "Full System Racing", brand: "Termignoni", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Termignoni 4Uscite Full Titanium Exhaust System", price: 78000000, spec: "4-outlet titanium + T800 Up-Map module", cond: "Wajib pemasangan lower fairing kit khusus 4Uscite" },
      { sub: "Full System Titanium", brand: "Akrapovic", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Akrapovic Evolution Line Full Titanium S 1000 RR", price: 48500000, spec: "Full titanium header + link pipe + carbon hanger", cond: "Disarankan ECU calibration & pemeriksaan sensor lambda" },
      { sub: "Full System Titanium", brand: "SC-Project", make: "BMW Motorrad", model: "M 1000 R", yFrom: 2023, yTo: 2025, name: "SC-Project CR-T Full Titanium Racing M 1000 R", price: 42900000, spec: "Titanium MotoGP-style canister + mesh outlet", cond: "Hanya untuk penggunaan lintasan tertutup; butuh remap" },
      { sub: "Full System Titanium", brand: "Beet Nassert", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Beet Nassert Evolution Type II Full Titanium ZX-10R", price: 39800000, spec: "Blue-heat titanium header buatan Jepang, -4,8 kg", cond: "Wajib cek clearance oil cooler & remap bahan bakar" },
      { sub: "Full System Racing", brand: "Vandemon", make: "Kawasaki", model: "Ninja H2 SX", yFrom: 2022, yTo: 2025, name: "Vandemon Full Brushed Titanium Exhaust H2 SX", price: 36500000, spec: "Ti-1 thin-wall titanium untuk aliran supercharger", cond: "Wajib penyesuaian AFR supercharger di dyno" },
      { sub: "Full System Racing", brand: "SC-Project", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "SC-Project Factory Full Titanium 4-2-1 RSV4", price: 46500000, spec: "Header titanium + carbon bracket, kompatibel Race Map", cond: "Wajib aktivasi Aprilia Race ECU Map" },
      { sub: "Full System 2-1", brand: "SC-Project", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "SC-Project SC1-R Full System 2-1 RS 660", price: 24900000, spec: "Header stainless + silencer karbon, +4,2 hp midrange", cond: "Wajib kalibrasi ECU UpMap RS 660" },
      { sub: "GP1R Titanium Slip-On", brand: "Austin Racing", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Austin Racing GP1R Titanium Slip-On (Ninja ZX-4RR)", price: 15600000, spec: "Titanium canister 150 mm + CNC billet end-cap, karakter suara high-RPM 15.000 RPM", cond: "Disarankan remap bahan bakar & penggunaan DB-killer untuk jalan raya" },
    ],
  },
  {
    category: "Brake System",
    binPrefix: "BR",
    safetyCritical: true,
    images: ["/images/motocraft/part_brembo.jpg", "/images/motocraft/part_monobloc.jpg", "/images/motocraft/part_wheel.jpg"],
    oemSpecs: [
      { sub: "Brake Pads OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Front Brembo Stylema Pad Set", price: 2450000, spec: "Sintered OEM compound untuk rotor 330 mm (2 kaliper)" },
      { sub: "Brake Disc OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine 330 mm Semi-Floating Front Rotor", price: 5850000, spec: "Tebal standar 5,0 mm (MIN TH 4,5 mm), 5-bolt carrier" },
      { sub: "Master Cylinder OEM", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Radial Front Brake Master Cylinder", price: 6200000, spec: "Piston 16 mm radial OEM dengan reservoir terpisah" },
      { sub: "Brake Pads OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Front Sintered Brake Pads (Pair)", price: 2290000, spec: "Kompon OEM BMW untuk kaliper radial standar/M" },
      { sub: "Brake Disc OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine 305 mm Front Brake Rotor + ABS Ring", price: 4950000, spec: "Tebal 4,5 mm OEM dengan tone wheel ABS Pro" },
      { sub: "Brake Fluid OEM", make: "BMW Motorrad", model: "K 1600 GTL", yFrom: 2018, yTo: 2025, name: "BMW Genuine DOT 4 LV Low-Viscosity Brake Fluid (500ml)", price: 285000, spec: "Viskositas rendah khusus modul ABS Integral BMW" },
      { sub: "Brake Pads OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Brembo M50 Front Pad Kit", price: 2350000, spec: "OEM sintered pad untuk kaliper M50 108 mm" },
      { sub: "Brake Hose OEM", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Kawasaki Genuine Front ABS Brake Hose Assembly", price: 1850000, spec: "Selang rem OEM tervalidasi tekanan modul KIBS" },
      { sub: "Brake Pads OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Stylema Front Sintered Pad Set", price: 2490000, spec: "OEM Piaggio Group 4-piston dual-disc front" },
      { sub: "Rear Disc OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine 220 mm Rear Brake Disc", price: 2150000, spec: "Stainless rotor belakang OEM tebal 5,0 mm" },
      { sub: "Brake Pads OEM", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Kawasaki Genuine Front Dual-Disc Brake Pad Set (Ninja ZX-4RR)", price: 1450000, spec: "Kompon OEM Kawasaki untuk cakram ganda 290 mm Ninja ZX-4RR" },
    ],
    aftermarketSpecs: [
      { sub: "Brake Pads Sinter", brand: "Brembo", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Brembo Z04 Sintered Racing Front Brake Pads", price: 1850000, spec: "Kompon Z04 high-friction, isi 1 set per kaliper" },
      { sub: "Brake Caliper", brand: "Brembo", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Brembo GP4-RX CNC Radial Caliper Kit 108 mm", price: 16400000, spec: "Nickel-coated CNC, piston 4×32 mm, torsi 45 Nm" },
      { sub: "Master Cylinder", brand: "Brembo", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Brembo 19 RCS Corsa Corta Radial Master Cylinder", price: 5950000, spec: "3 mode bite point (N/S/R), ratio 18/20 mm adjustable" },
      { sub: "Brake Pads", brand: "SBS", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "SBS 841HS Street Sinter Front Brake Pads", price: 890000, spec: "Kompon touring segala cuaca, daya gigit basah stabil" },
      { sub: "Brake Pads", brand: "EBC", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "EBC Double-H Sintered Front Brake Pads (FA379HH)", price: 940000, spec: "Rating friksi HH buatan AS, umur pakai panjang" },
      { sub: "Braided Lines", brand: "HEL Performance", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "HEL Stainless Braided ABS Brake Line Kit ZX-6R", price: 2350000, spec: "PTFE inner core + stainless banjo, anti-ekspansi" },
      { sub: "Floating Rotor", brand: "Brembo", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Brembo Serie Oro 330 mm Floating Front Disc Pair", price: 8600000, spec: "Tebal 5,0 mm, bobbins duralumin, langsung pas OEM" },
      { sub: "Brake Fluid", brand: "Motul", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Motul RBF 660 Factory Line DOT 4 (500ml)", price: 365000, spec: "Dry boiling point 328 °C, anti vapor lock" },
      { sub: "Master Cylinder", brand: "GaleSpeed", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "GaleSpeed Elaborate VRE 19mm Master Cylinder", price: 7850000, spec: "Forged CNC aluminium, lever ratio 18–20 mm presisi" },
      { sub: "Brake Pads", brand: "Vesrah", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Vesrah RJL Sintered Front Brake Pads RS 660", price: 1350000, spec: "Initial bite linear, minim debu kampas" },
      { sub: "Brake Pads Sinter", brand: "Brembo", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Brembo SA Sintered Front Brake Pads (Ninja ZX-4RR)", price: 1250000, spec: "Kompon sinter SA performa jalan & track ringan untuk kaliper radial 4-piston ZX-4RR" },
    ],
    modSpecs: [
      { sub: "Caliper Upgrade", brand: "Brembo", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Brembo GP4-MS 100mm Billet Monobloc Upgrade Kit", price: 49500000, spec: "Machined from solid billet, ventilasi sirip pendingin", cond: "Wajib bleeding DOT 4 LV & cek clearance velg depan" },
      { sub: "T-Drive Disc", brand: "Brembo", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Brembo T-Drive 330mm×5.5mm Track Rotor Set", price: 15900000, spec: "Tebal 5,5 mm dengan sistem T-Drive anti-distorsi termal", cond: "Perlu verifikasi spacer kaliper 330 mm" },
      { sub: "Master Upgrade", brand: "Brembo", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Brembo 19 RCS Corsa Corta RR Race Replica Kit", price: 8950000, spec: "Billet body anodized gelap + switch rem mikro", cond: "Wajib pemasangan adaptor konektor cruise/ABS switch" },
      { sub: "Thumb Brake", brand: "IMA Special Parts", make: "BMW Motorrad", model: "M 1000 RR", yFrom: 2021, yTo: 2025, name: "IMA Billet Rear Thumb Brake Master Kit 13mm", price: 9800000, spec: "Kontrol rem belakang dengan ibu jari kiri di tikungan kanan", cond: "Memerlukan selang rem custom & bleeding sirkuit ganda" },
      { sub: "Rotor Upgrade", brand: "Brembo", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Brembo SuperSport 330mm×5.5mm Floating Rotor Kit", price: 13400000, spec: "Carrier billet gold + ketebalan 5,5 mm tahan panas", cond: "Hanya untuk velg OEM/Marchesini 5-bolt ZX-10R" },
      { sub: "Brake Cooling", brand: "Ducabike / Carbonin", make: "Kawasaki", model: "Ninja ZX-10RR", yFrom: 2021, yTo: 2025, name: "Carbon Brake Caliper Air Cooling Duct Kit 108mm", price: 4250000, spec: "Autoclave carbon fiber, menurunkan suhu kaliper hingga 18 °C", cond: "Pemasangan di baut kaliper 108 mm dengan torsi 45 Nm" },
      { sub: "Caliper Upgrade", brand: "Brembo", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Brembo Stylema R Titanium Piston Caliper Set 100mm", price: 24500000, spec: "Piston berventilasi radial, anti-fade di pengereman berat", cond: "Wajib cek panjang baut M10×60 & bleeding penuh" },
      { sub: "Master Upgrade", brand: "Accossato", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Accossato PRS 19×17-18-19 CNC Master Cylinder Kit", price: 5450000, spec: "3 rasio dapat disetel + tuas lipat RST", cond: "Wajib cek ruang clearance fairing depan saat belok penuh" },
    ],
  },
  {
    category: "Suspension",
    binPrefix: "SU",
    safetyCritical: true,
    images: ["/images/motocraft/part_shock.jpg", "/images/motocraft/ducati_v4.jpg", "/images/motocraft/bmw_r1250gs.jpg"],
    oemSpecs: [
      { sub: "Fork Seal OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati / Ohlins Genuine 43mm Fork Oil & Dust Seal Kit", price: 1290000, spec: "Seal fork NIX30 43 mm rendah friksi (sepasang)" },
      { sub: "Steering Damper OEM", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Ohlins Electronic Steering Damper", price: 8900000, spec: "Terintegrasi Smart EC 2.0" },
      { sub: "Fork Oil OEM", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Ohlins R&T 01309-01 Fork Fluid (1L)", price: 520000, spec: "Viskositas 19 cSt @ 40 °C sesuai spesifikasi NIX" },
      { sub: "Fork Seal OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Marzocchi 45mm Fork Seal & Bushing Kit", price: 1450000, spec: "Seal oli + dust wiper + slide bushing 45 mm" },
      { sub: "ESA Sensor OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Dynamic ESA Ride-Height Sensor", price: 3950000, spec: "Sensor posisi suspensi Telelever/Paralever OEM" },
      { sub: "Rear Link OEM", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "BMW Genuine Swingarm Linkage Needle Bearing Kit", price: 1650000, spec: "Set bearing linkage belakang + seal debu OEM" },
      { sub: "Fork Seal OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Showa BFF 43mm Fork Seal Kit", price: 1180000, spec: "Oil seal + dust seal asli Showa Balance Free Fork" },
      { sub: "Rear Shock OEM", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine Ohlins S46DR1S Rear Shock Z900 SE", price: 12800000, spec: "Preload adjuster hidrolik OEM Z900 SE" },
      { sub: "Fork Seal OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Ohlins 43mm Oil Seal & Circlip Kit", price: 1240000, spec: "OEM Piaggio untuk RSV4 Factory EC 2.0" },
      { sub: "Fork Bushing OEM", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Aprilia Genuine Kayaba 43mm Fork Overhaul Kit", price: 1380000, spec: "Kit servis lengkap fork travel 240 mm" },
    ],
    aftermarketSpecs: [
      { sub: "Rear Shock", brand: "Ohlins", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Ohlins TTX GP Rear Shock Absorber (KA 468)", price: 24200000, spec: "Twin-tube TTX36, preload & damping terpisah", cond: "Perlu bracket remote preload pada ZX-10R 2024+" },
      { sub: "Fork Cartridge", brand: "Ohlins", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Ohlins NIX 30 Street Fork Cartridge Kit RS 660", price: 19800000, spec: "Kompresi kaki kiri, rebound kaki kanan, spring sesuai bobot" },
      { sub: "Rear Shock", brand: "K-Tech", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "K-Tech DDS Pro Rear Shock ZX-6R 636", price: 21500000, spec: "Direct Damping System 32-click, buatan Inggris" },
      { sub: "Fork Seal", brand: "SKF", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "SKF Green Low-Friction 43mm Fork Seal Kit", price: 980000, spec: "Mengurangi stiction hingga 20% dibanding seal standar" },
      { sub: "Steering Damper", brand: "Ohlins", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Ohlins SD 008 Adjustable Steering Damper 68mm", price: 6950000, spec: "16 klik redaman presisi, anti tank-slapper" },
      { sub: "Rear Shock", brand: "Nitron", make: "BMW Motorrad", model: "R nineT", yFrom: 2017, yTo: 2024, name: "Nitron NTR R3 Rear Shock R nineT", price: 18400000, spec: "3-way adjustable (high/low comp + rebound)" },
      { sub: "Rear Shock", brand: "Touratech", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "Touratech Suspension Plug & Travel DDA Shock", price: 29500000, spec: "Kompatibel penuh soket Dynamic ESA BMW" },
      { sub: "Fork Cartridge", brand: "Andreani", make: "Kawasaki", model: "Z650", yFrom: 2020, yTo: 2025, name: "Andreani Misano Evo Cartridge Kit 41mm", price: 11200000, spec: "Upgrade cartridge adjustable untuk fork konvensional" },
      { sub: "Lowering Link", brand: "Lust Racing", make: "Ducati", model: "DesertX", yFrom: 2022, yTo: 2025, name: "Lust Racing -25mm Suspension Lowering Link Kit", price: 2450000, spec: "Baja CNC tahan korosi, menurunkan tinggi jok 25 mm", cond: "Wajib penyesuaian tinggi tabung fork depan agar geometri seimbang" },
      { sub: "Fork Spring", brand: "Hyperpro", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Hyperpro Progressive Front & Rear Spring Kit", price: 5450000, spec: "Pegas progresif stabil saat muatan touring penuh" },
    ],
    modSpecs: [
      { sub: "Front Fork Complete", brand: "Ohlins", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ohlins FGRT 214 Complete Front Fork Set V4", price: 58500000, spec: "Tabung emas 43 mm NIX30 race-spec, radial 100 mm", cond: "Perlu pembatalan modul suspensi elektronik jika dipasang di V4 S" },
      { sub: "Rear Shock Race", brand: "Ohlins", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Ohlins TTX GP DU 468 Rear Shock Panigale V2", price: 24800000, spec: "Twin-tube race valving + spring custom bobot rider", cond: "Wajib pengukuran static & rider sag pasca instalasi" },
      { sub: "Cartridge Kit", brand: "Ohlins", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Ohlins FKR 124 Pressurized Spring Cartridge Kit", price: 32500000, spec: "Teknologi pressurized gas Moto2 untuk fork 45 mm", cond: "Wajib DDC emulator plug pada varian Dynamic Damping Control" },
      { sub: "Rear Shock Race", brand: "Bitubo", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "Bitubo XXZ31V2 Racing Rear Shock S 1000 R", price: 22900000, spec: "4-way adjustment + hydraulic preload", cond: "Perlu pengecekan clearance hugger belakang" },
      { sub: "Front Fork", brand: "Ohlins", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Ohlins FGRT 204 Road & Track Front Fork ZX-10R", price: 54000000, spec: "NIX30 cartridge terintegrasi, pitch kaliper 108 mm", cond: "Periksa diameter triple clamp atas/bawah 50/56 mm" },
      { sub: "Rear Linkage", brand: "Evol Technology", make: "Kawasaki", model: "Ninja ZX-10RR", yFrom: 2021, yTo: 2025, name: "Evol Technology Linear Track Suspension Linkage", price: 7650000, spec: "Aluminium 7075 billet, kurva progresif lebih linear", cond: "Wajib setup ulang spring rate & tinggi buritan" },
      { sub: "Cartridge Kit", brand: "Ohlins", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Ohlins FKR 102 Pressurized Cartridge Kit RSV4", price: 31900000, spec: "Valving balap konsisten sepanjang sesi track", cond: "Khusus tabung Sachs/Ohlins non-EC atau dengan emulator" },
      { sub: "Steering Damper", brand: "Matris", make: "Aprilia", model: "Tuono V4", yFrom: 2021, yTo: 2025, name: "Matris SDR Titanium-Cylinder Steering Damper", price: 7950000, spec: "16-posisi klik dengan tabung luar titanium", cond: "Dilengkapi bracket CNC spesifik rangka Tuono V4" },
    ],
  },
  {
    category: "Handlebar & Steering",
    binPrefix: "HS",
    safetyCritical: true,
    images: ["/images/motocraft/ducati_streetfighter.jpg", "/images/motocraft/bmw_s1000r.jpg", "/images/motocraft/kawasaki_z900.jpg"],
    oemSpecs: [
      { sub: "Clip-On OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Right/Left Clip-On Handlebar Tube", price: 2650000, spec: "Aluminium OEM sudut 7°, lubang locator switch pabrik" },
      { sub: "Steering Bearing OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Steering Head Tapered Bearing Kit", price: 1480000, spec: "Bearing komstir atas & bawah + dust seal OEM" },
      { sub: "Handlebar OEM", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Variable-Section Tapered Handlebar", price: 2450000, spec: "Diameter clamp 28,6 mm tapering 22 mm" },
      { sub: "Heated Grip OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Heated Grip Set (Left & Right)", price: 4200000, spec: "Soket plug-and-play terintegrasi kontrol dasbor" },
      { sub: "Clip-On OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Clip-On Handlebar & Clamp Assembly", price: 3850000, spec: "Clamp 55 mm presisi, siap sensor ride-by-wire" },
      { sub: "Steering Bearing OEM", make: "BMW Motorrad", model: "R nineT", yFrom: 2017, yTo: 2024, name: "BMW Genuine Steering Stem Bearing Kit", price: 1590000, spec: "Bearing bola sudut OEM torsi penyetelan pabrik" },
      { sub: "Clip-On OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Forged Clip-On Handlebar Pair", price: 3150000, spec: "Fork tube 50 mm OEM dengan bar-end internal thread" },
      { sub: "Handlebar OEM", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine Fatbar Handlebar Z900", price: 1750000, spec: "Finish hitam anodized OEM, lubang pin saklar presisi" },
      { sub: "Clip-On OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Semimanubrio Clip-On Bar Pair", price: 3250000, spec: "Aluminium alloy OEM dengan pin anti-rotasi" },
      { sub: "Throttle Tube OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Ride-by-Wire Throttle Grip Sensor", price: 2890000, spec: "Sensor throttle elektronik OEM tanpa kabel mekanis" },
    ],
    aftermarketSpecs: [
      { sub: "Lever Set", brand: "Rizoma", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Rizoma 3D Adjustable Brake & Clutch Lever Set", price: 6450000, spec: "Billet aluminium aerodinamis, lipat anti-patah" },
      { sub: "Clip-On", brand: "Woodcraft", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Woodcraft 50mm Split-Clamp Clip-On Set", price: 3450000, spec: "Desain 2-piece mudah ganti pipa tanpa lepas triple tree" },
      { sub: "Handlebar", brand: "LSL", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "LSL X01 Fatbar Tapered Handlebar 28.6mm", price: 1950000, spec: "Sertifikasi TUV Jerman, sweep ergonomis sport" },
      { sub: "Bar-End Mirror", brand: "Rizoma", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Rizoma Spy-R 80 CNC Bar-End Mirror Pair", price: 5850000, spec: "Kaca cembung anti-silau + adaptor spesifik Ducati" },
      { sub: "Handlebar Riser", brand: "SW-Motech", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "SW-Motech Barback Riser +30mm Up / +22mm Back", price: 2250000, spec: "Posisi berdiri off-road lebih santai, kabel OEM cukup" },
      { sub: "Lever Guard", brand: "Lightech", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Lightech Carbon Brake Lever Guard Kit", price: 2650000, spec: "Pelindung tuas rem wajib track day, adaptor Aprilia" },
      { sub: "Grips", brand: "Domino", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Domino A450 Road Racing Dual-Compound Grips", price: 345000, spec: "Kompon lembut anti-getar + alur safety wire" },
      { sub: "Steering Bearing", brand: "All Balls Racing", make: "Kawasaki", model: "Ninja 650", yFrom: 2020, yTo: 2025, name: "All Balls Tapered Roller Steering Bearing Kit", price: 780000, spec: "Upgrade dari ball bearing ke tapered roller lebih awet" },
      { sub: "Lever Set", brand: "Gilles Tooling", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Gilles Factor-X Folding Lever Set S 1000 RR", price: 5400000, spec: "35 langkah penyetelan jarak jari, TUV certified" },
      { sub: "Handlebar", brand: "Renthal", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Renthal Fatbar 827 Adventure Handlebar", price: 2150000, spec: "Alloy 7010 T6 peredam vibrasi off-road" },
    ],
    modSpecs: [
      { sub: "Triple Clamp", brand: "Ducabike", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducabike CNC Billet Top Triple Clamp V4", price: 7950000, spec: "Ergal 7075 CNC dengan baut titanium, bobot lebih ringan", cond: "Wajib torsi nut stem & cek jarak kunci kontak" },
      { sub: "Clip-On Racing", brand: "Bonamici Racing", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Bonamici Zero-Offset Adjustable Clip-On 53mm", price: 4650000, spec: "Sudut 6,5° billet CNC buatan Italia", cond: "Perlu pengecekan clearance fairing & tangki saat belok penuh" },
      { sub: "Triple Clamp", brand: "IMA Special Parts", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "IMA Adjustable Offset Triple Clamp Kit S 1000 RR", price: 14900000, spec: "Offset dapat diubah 28–32 mm untuk karakter belok track", cond: "Wajib pemasangan & penyetelan komstir oleh teknisi spesialis" },
      { sub: "Clip-On Comfort", brand: "Gilles Tooling", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Gilles Variobar2 Adjustable Clip-On Riser Kit", price: 8900000, spec: "Tinggi dapat dinaikkan hingga +40 mm untuk ergonomi touring", cond: "Pastikan panjang selang rem depan memadai pada posisi tertinggi" },
      { sub: "Clip-On Racing", brand: "Attack Performance", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Attack Performance Zero-Offset Clip-On 50mm", price: 4850000, spec: "Billet 7075 + pipa dapat diganti cepat", cond: "Cek penempatan switch cluster kiri agar tidak menyentuh tangki" },
      { sub: "Switch Cube", brand: "Jetprime", make: "Kawasaki", model: "Ninja ZX-10RR", yFrom: 2021, yTo: 2025, name: "Jetprime CNC Racing Left Handlebar Switch (Plug-in)", price: 6250000, spec: "Billet IP67 tahan air, tombol pit-limiter & TC cepat", cond: "Khusus soket ECU Kawasaki ZX-10R/RR 2021–2025" },
      { sub: "Triple Clamp", brand: "Spider Racing", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Spider CNC Upper Triple Clamp RSV4 Factory", price: 6850000, spec: "Billet Ergal 7075, presisi 51 mm fork Ohlins", cond: "Verifikasi diameter fork (51 mm Ohlins vs 51 mm Sachs)" },
      { sub: "Clip-On Racing", brand: "Spider Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Spider Under-Clamp Racing Clip-On Kit RS 660", price: 4250000, spec: "Menurunkan posisi setang 20 mm untuk postur track", cond: "Wajib cek sudut belok agar tidak mengenai panel fairing atas" },
    ],
  },
  {
    category: "Footstep & Rearset",
    binPrefix: "FR",
    safetyCritical: false,
    images: ["/images/motocraft/workshop_service.jpg", "/images/motocraft/ducati_v4.jpg", "/images/motocraft/kawasaki_zx10r.jpg"],
    oemSpecs: [
      { sub: "Footpeg OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Rider Footpeg & Heel Guard Set", price: 3450000, spec: "Aluminium cast OEM kanan/kiri dengan knurling anti-slip" },
      { sub: "Shift Pedal OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Gear Shift Lever & Rubber Tip", price: 1850000, spec: "Pedal persneling OEM siap sensor DQS up/down" },
      { sub: "Brake Pedal OEM", make: "Ducati", model: "Diavel V4", yFrom: 2023, yTo: 2025, name: "Ducati Genuine Forged Rear Brake Pedal", price: 2250000, spec: "Pedal rem belakang OEM dengan pin pegas kembali" },
      { sub: "Footrest OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Rider Footrest Plate Assembly", price: 4150000, spec: "Braket footstep OEM kanan/kiri kompatibel Shift Assist Pro" },
      { sub: "Enduro Peg OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Wide Stainless Enduro Footpegs", price: 3250000, spec: "Tapak lebar bergerigi untuk kontrol berdiri off-road" },
      { sub: "Passenger Peg OEM", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "BMW Genuine Passenger Footrest Bracket Kit", price: 3600000, spec: "Set pijakan pembonceng OEM + karet peredam getaran" },
      { sub: "Footstep OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Rider Step Holder Assembly", price: 2950000, spec: "Bracket OEM aluminium dengan sensor KQS linkage" },
      { sub: "Shift Linkage OEM", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Kawasaki Genuine Shift Rod & Ball Joint Kit", price: 890000, spec: "Batang penghubung persneling presisi bebas oblak" },
      { sub: "Rearset OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Rider Footrest Support Pair", price: 3550000, spec: "Braket pijakan kaki OEM Piaggio Group" },
      { sub: "Footpeg OEM", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Aprilia Genuine Adventure Footpeg + Removable Rubber", price: 1650000, spec: "Karet dapat dilepas saat melintasi jalur tanah/lumpur" },
    ],
    aftermarketSpecs: [
      { sub: "Adjustable Rearset", brand: "Gilles Tooling", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Gilles VCR38GT Adjustable Rearset S 1000 RR", price: 9850000, spec: "Penyetelan rotasi tak bertahap + double ball bearing" },
      { sub: "Adjustable Rearset", brand: "Lightech", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Lightech R-Version Carbon Heel Guard Rearset V4", price: 11900000, spec: "Billet 7075 + baut titanium + heel guard karbon" },
      { sub: "Adjustable Rearset", brand: "Sato Racing", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Sato Racing Multi-Position Rearset ZX-10R", price: 9450000, spec: "8 posisi penyetelan, dukung standar & GP reverse shift" },
      { sub: "Adjustable Rearset", brand: "Bonamici Racing", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Bonamici CNC Rearset Kit RSV4 1100", price: 9250000, spec: "Bearing tertutup anti debu, kompatibel quickshifter OEM" },
      { sub: "Adjustable Rearset", brand: "Rizoma", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Rizoma RRC Rearset Control Kit Streetfighter V4", price: 10800000, spec: "Desain Italia, TUV approved, 12 kombinasi posisi" },
      { sub: "Adjustable Rearset", brand: "Attack Performance", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Attack Performance CNC Rearset ZX-6R 636", price: 8950000, spec: "Footpeg knurling agresif untuk grip boot balap" },
      { sub: "Touring Footpeg", brand: "SW-Motech", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "SW-Motech EVO Adjustable Touring Footrest Kit", price: 2950000, spec: "36 posisi sudut & ketinggian untuk touring jarak jauh" },
      { sub: "Rearset", brand: "Spider Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Spider Racing Adjustable Rearset RS 660", price: 8450000, spec: "Mendukung standar & reverse shift tanpa ganti sensor" },
      { sub: "Rearset", brand: "Vortex", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Vortex V3 2.0 Adjustable Rearset Z900", price: 7850000, spec: "Billet aluminium anodized hitam, switch lampu rem siap" },
      { sub: "Heel Guard", brand: "R&G Racing", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "R&G Boot Guard & CNC Heel Plate Kit", price: 1450000, spec: "Melindungi swingarm dan frame dari gesekan sepatu" },
    ],
    modSpecs: [
      { sub: "Rearset Track", brand: "Ducati Performance by Rizoma", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Performance Billet Adjustable Rearset V4", price: 19800000, spec: "Kolaborasi resmi Rizoma, dukung GP Shift & folding pegs", cond: "Perlu penyesuaian panjang shift rod untuk mode GP shift" },
      { sub: "Rearset Carbon", brand: "CNC Racing", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "CNC Racing RPS Adjustable Rearset Monster 937", price: 10900000, spec: "6 posisi + karbon heel guard, kompatibel DQS", cond: "Wajib cek free-play switch lampu rem belakang" },
      { sub: "M Billet Rearset", brand: "BMW M Performance", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW M Billet Footrest System S 1000 RR", price: 16500000, spec: "Laser-engraved M logo, carbon heel guard, multi-position", cond: "Kompatibel sensor Shift Assistant Pro standar & terbalik" },
      { sub: "M Billet Pack", brand: "BMW M Performance", make: "BMW Motorrad", model: "M 1000 R", yFrom: 2023, yTo: 2025, name: "BMW M Rider Footrest System M 1000 R", price: 15900000, spec: "CNC anodized alloy + ground clearance meningkat", cond: "Pemasangan menggunakan baut mikro-enkapsulasi torsi 24 Nm" },
      { sub: "Rearset Race", brand: "Striker", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Striker Special Step Kit 6-Position ZX-10R", price: 9650000, spec: "Buatan Jepang, presisi tinggi untuk KQS quickshifter", cond: "Cek posisi master silinder rem belakang pada setelan paling mundur" },
      { sub: "Rearset Race", brand: "BabyFace", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "BabyFace Performance Step Kit Gold ZX-4RR", price: 8950000, spec: "Anodized emas khas BabyFace, 6 posisi ergonomis", cond: "Dukung pola gigi 1-N-2-3-4-5-6 maupun GP reverse" },
      { sub: "Rearset Race", brand: "Flyhammer", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Flyhammer Racing Rearset GP-Shift RSV4", price: 9750000, spec: "Dipakai tim balap Italia, ultra-rigid 7075 billet", cond: "Khusus pola GP Shift; tidak memakai switch rem mekanis" },
      { sub: "Rearset Race", brand: "Robbymoto", make: "Aprilia", model: "RS 660 Extrema", yFrom: 2023, yTo: 2025, name: "Robby Moto Track Rearset Kit RS 660", price: 8850000, spec: "Billet CNC Italia dengan bearing ganda bebas play", cond: "Wajib cek kalibrasi sensor quickshifter APRC" },
    ],
  },
  {
    category: "Body Kit & Fairing",
    binPrefix: "BK",
    safetyCritical: false,
    images: ["/images/motocraft/ducati_wing.jpg", "/images/motocraft/aprilia_rs660.jpg", "/images/motocraft/kawasaki_h2.jpg"],
    oemSpecs: [
      { sub: "Side Fairing OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Upper Side Fairing Panel (Ducati Red)", price: 11200000, spec: "ABS injection OEM dengan cat pabrik & insulasi panas" },
      { sub: "Windscreen OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Clear Touring Windscreen", price: 3650000, spec: "Polikarbonat anti-gores dengan mekanisme naik-turun satu tangan" },
      { sub: "Tail Cowl OEM", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Passenger Seat Cowl Cover", price: 4150000, spec: "Single-seater tail cover OEM cat senada bodi" },
      { sub: "Side Panel OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Shark-Gill Side Fairing Panel", price: 9850000, spec: "Panel samping OEM presisi lubang klip & grommet pabrik" },
      { sub: "Beak Fender OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Upper Front Beak Wheel Cover", price: 4650000, spec: "Plastik komposit tahan benturan kerikil off-road" },
      { sub: "Windscreen OEM", make: "BMW Motorrad", model: "K 1600 GTL", yFrom: 2018, yTo: 2025, name: "BMW Genuine Electric Touring Windshield", price: 6950000, spec: "Kaca depan tinggi optik jernih tahan UV" },
      { sub: "Nose Cowl OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Front Upper Cowl Integrated Winglet", price: 10400000, spec: "Desain ram-air & winglet terintegrasi OEM ZX-10R" },
      { sub: "Front Fender OEM", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Kawasaki Genuine Front Mudguard Lime Green", price: 2450000, spec: "ABS OEM siap baut bracket selang rem" },
      { sub: "Double Fairing OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Double-Wall Aero Side Fairing", price: 8900000, spec: "Fairing lapis ganda aerodinamis OEM RS 660" },
      { sub: "Front Fender OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Front Mudguard RSV4 1100", price: 2950000, spec: "Komposit OEM dengan klip selang rem terpasang" },
    ],
    aftermarketSpecs: [
      { sub: "Windscreen", brand: "Puig", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Puig R-Racer Double Bubble Windscreen Smoke", price: 1950000, spec: "Diuji terowongan angin, akrilik 3 mm, perlindungan angin +12%" },
      { sub: "Windscreen", brand: "MRA", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "MRA Racing Screen R Smoke Grey S 1000 RR", price: 2150000, spec: "Buatan Jerman, optik bebas distorsi, TUV certified" },
      { sub: "Windscreen", brand: "Zero Gravity", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Zero Gravity Corsa Clear Tall Windscreen V4", price: 2350000, spec: "Profil lebih tinggi untuk posisi tuck kecepatan tinggi" },
      { sub: "Carbon Fender", brand: "Ilmberger Carbon", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "Ilmberger Prepreg Carbon Rear Hugger R 1250 GS", price: 6250000, spec: "Autoclave prepreg carbon dengan lapisan anti-UV ABE" },
      { sub: "Carbon Fender", brand: "Fullsix Carbon", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Fullsix Autoclave Carbon Front Fender V4", price: 5450000, spec: "100% 3K twill carbon fiber, bobot 320 gram" },
      { sub: "Tail Tidy", brand: "Evotech Performance", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Evotech Tail Tidy Fender Eliminator RS 660", price: 2850000, spec: "CNC aircraft aluminium, soket lampu plat OEM plug-in" },
      { sub: "Tank Pad", brand: "Stompgrip", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Stompgrip Volcano Traction Tank Pads ZX-6R", price: 1150000, spec: "Meningkatkan cengkeraman lutut saat pengereman berat" },
      { sub: "Windscreen", brand: "WRS", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "WRS Race High Transparent Windscreen RSV4", price: 1850000, spec: "Digunakan tim WSBK, tebal 2 mm fleksibel kuat" },
      { sub: "Belly Pan", brand: "Puig", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Puig Engine Spoiler Lower Belly Pan Z900", price: 3650000, spec: "ABS matte black dengan braket besi anti-getar" },
      { sub: "Windscreen", brand: "Givi", make: "BMW Motorrad", model: "F 900 XR", yFrom: 2020, yTo: 2025, name: "Givi D5137ST Touring Tall Windshield", price: 2250000, spec: "Lebih tinggi 13 cm dari standar untuk perjalanan jauh" },
    ],
    modSpecs: [
      { sub: "Carbon Winglets", brand: "Ducati Performance", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Performance Matte Carbon Aero Winglet Kit", price: 18900000, spec: "Autoclave structural carbon, downforce 37 kg @ 300 km/h", cond: "Khusus fairing Panigale V4 2022–2025 (periksa titik baut)" },
      { sub: "Carbon Tail", brand: "Fullsix Carbon", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Fullsix Full Carbon Monoposto Tail & Wing Set", price: 16400000, spec: "Prepreg 200g plain weave matte senada carbon OEM", cond: "Menghilangkan jok pembonceng; pakai braket lampu asli" },
      { sub: "M Carbon Fairing", brand: "Ilmberger Carbon", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Ilmberger M Carbon Upper & Side Fairing Kit", price: 38500000, spec: "Full prepreg carbon dengan sertifikasi jalan raya ABE", cond: "Transfer klip karet & insulasi panas dari fairing OEM" },
      { sub: "Carbon Winglet", brand: "RPM Carbon", make: "BMW Motorrad", model: "M 1000 RR", yFrom: 2021, yTo: 2025, name: "RPM Carbon Aero Winglet Replacement Pair", price: 11800000, spec: "Autoclave twill gloss dengan dudukan dalam presisi", cond: "Wajib cek torsi sekrup mounting fairing agar bebas getar" },
      { sub: "Carbon Ram-Air", brand: "A-Tech Japan", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "A-Tech Dry Carbon Ram-Air Intake & Nose Cowl", price: 19500000, spec: "Dry carbon Jepang ultra-ringan, aliran udara halus", cond: "Dirancang khusus dudukan lampu & sensor udara ZX-10R" },
      { sub: "Carbon Body", brand: "RPM Carbon", make: "Kawasaki", model: "Z H2", yFrom: 2021, yTo: 2025, name: "RPM Carbon Supercharger Intake Ram-Air Duct Z H2", price: 8950000, spec: "Corong intake kiri full autoclave carbon gloss", cond: "Pastikan seal karet filter udara terpasang rapat" },
      { sub: "Carbon Aero Kit", brand: "Carbonin", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Carbonin Avio Fiber / Carbon Race Fairing Kit RSV4", price: 29500000, spec: "Termasuk belly pan penampung oli standar regulasi track", cond: "Khusus sirkuit (tanpa lubang lampu utama jalan raya)" },
      { sub: "Carbon Cowl", brand: "MaxiCarbon", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "MaxiCarbon 100% Carbon Under-Belly & Front Fender", price: 9650000, spec: "Autoclave twill carbon dengan clear-coat anti-UV", cond: "Kompatibel knalpot standar & SC-Project 2-1" },
    ],
  },
  {
    category: "Wheel & Tire",
    binPrefix: "WT",
    safetyCritical: true,
    images: ["/images/motocraft/part_tire.jpg", "/images/motocraft/part_wheel.jpg", "/images/motocraft/ducati_diavel.jpg"],
    oemSpecs: [
      { sub: "Forged Wheel OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Marchesini Forged Rear Wheel (6.00×17)", price: 28500000, spec: "Single-sided swingarm forged aluminium OEM V4 S" },
      { sub: "Wheel Bearing OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Front Wheel Bearing & Dust Seal Kit", price: 1150000, spec: "Bearing presisi rendah hambatan + seal bibir ganda" },
      { sub: "TPMS Sensor OEM", make: "Ducati", model: "Diavel V4", yFrom: 2023, yTo: 2025, name: "Ducati Genuine Tyre Pressure Monitoring Sensor", price: 2450000, spec: "Sensor tekanan ban nirkabel terhubung ke layar TFT" },
      { sub: "Wheel Bearing OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Front & Rear Wheel Bearing Set", price: 1890000, spec: "Set bearing roda OEM + spacer bushing pabrik" },
      { sub: "TPMS Sensor OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine RDC Tire Pressure Valve Sensor", price: 2650000, spec: "Sensor RDC asli BMW untuk velg jari-jari tubeless" },
      { sub: "Spoke Wheel OEM", make: "BMW Motorrad", model: "R 1300 GS", yFrom: 2024, yTo: 2025, name: "BMW Genuine Cross-Spoke Tubeless Front Wheel 19\"", price: 19800000, spec: "Velg jari-jari silang tubeless siap adventure" },
      { sub: "Wheel Damper OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Rear Wheel Cush Drive Rubber Set", price: 980000, spec: "Karet nap gir peredam hentakan torsi 998 cc" },
      { sub: "Valve Stem OEM", make: "Kawasaki", model: "Ninja H2 SX", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine 90° Aluminum Tubeless Valve Pair", price: 480000, spec: "Pentil siku 90° memudahkan pengecekan tekanan ban" },
      { sub: "Forged Wheel OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Forged Aluminum Front Wheel", price: 21500000, spec: "Velg tempa ringan bawaan RSV4 Factory" },
      { sub: "Wheel Spacer OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Front Axle Spacer & Seal Kit", price: 720000, spec: "Spacer aluminium anodized presisi + dust seal" },
    ],
    aftermarketSpecs: [
      { sub: "Hypersport Tire", brand: "Pirelli", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Pirelli Diablo Supercorsa SP V4 (200/60 ZR17)", price: 5450000, spec: "Dual-compound flash tread, ukuran resmi Panigale V4" },
      { sub: "Hypersport Tire", brand: "Pirelli", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Pirelli Diablo Supercorsa SP V4 (190/55 ZR17)", price: 4650000, spec: "Profil cepat, DOT terbaru, wajib balancing dinamis" },
      { sub: "Sport Tire", brand: "Michelin", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Michelin Power GP2 Front & Rear Set (120/70 & 190/55)", price: 7850000, spec: "2CT+ silica compound, 50% jalan raya / 50% sirkuit" },
      { sub: "Adventure Tire", brand: "Metzeler", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "Metzeler Tourance Next 2 Set (120/70 R19 & 170/60 R17)", price: 6450000, spec: "Traksi basah superior & stabilitas beban touring" },
      { sub: "Sport Touring Tire", brand: "Bridgestone", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Bridgestone Battlax S23 Rear Tire (180/55 ZR17)", price: 3450000, spec: "Pulse groove anti-aquaplaning + edge grip tinggi" },
      { sub: "Front Tire", brand: "Pirelli", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Pirelli Diablo Rosso IV Corsa Front (120/70 ZR17)", price: 2750000, spec: "Multi-compound cepat panas di jalan raya & pegunungan" },
      { sub: "Rally Tire", brand: "Pirelli", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Pirelli Scorpion Rally STR Set (90/90-21 & 150/70 R18)", price: 5250000, spec: "Blok tapak dual-purpose stabil di aspal maupun gravel" },
      { sub: "Cruiser Tire", brand: "Pirelli", make: "Ducati", model: "Diavel V4", yFrom: 2023, yTo: 2025, name: "Pirelli Diablo Rosso III Rear (240/45 ZR17)", price: 5950000, spec: "Ukuran ekstra lebar 240 mm spesifik Diavel V4" },
      { sub: "Valve Stem", brand: "Ariete", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "Ariete 83° CNC Aluminum Valve Stem Pair (11.3mm)", price: 420000, spec: "Anti bocor sentrifugal kecepatan tinggi" },
      { sub: "Captive Spacers", brand: "Fast Frank", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Fast Frank Captive Wheel Spacer Kit ZX-6R", price: 1450000, spec: "Spacer terkunci di dust seal, tidak jatuh saat lepas roda" },
    ],
    modSpecs: [
      { sub: "Forged Magnesium", brand: "Marchesini", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Marchesini M7R Genesi Forged Magnesium Wheel Set", price: 78500000, spec: "Pengurangan massa unsprung -3,2 kg, akselerasi & belok tajam", cond: "Wajib cek kompatibilitas baut rotor & carrier single-sided" },
      { sub: "Carbon Wheel", brand: "BST", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "BST Rapid TEK Carbon Fiber Wheel Set V4", price: 89000000, spec: "Monocoque prepreg carbon, JWL/DOT street-certified", cond: "Wajib pemasangan dengan tire changer khusus carbon & torsi ketat" },
      { sub: "M Carbon Wheel", brand: "BMW M Performance", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW M Carbon Wheel Set (Front & Rear)", price: 74000000, spec: "Meringankan inersia rotasi hingga -1,7 kg, siap sensor ABS", cond: "Wajib transfer rotor 5 mm khusus M Carbon Wheel" },
      { sub: "Forged Aluminum", brand: "OZ Racing", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "OZ Racing Piega Forged Aluminum Wheel Set", price: 42500000, spec: "5-spoke forged aluminium anodized gold/black", cond: "Menggunakan sprocket belakang standar OZ 5-bolt" },
      { sub: "Forged Aluminum", brand: "GaleSpeed", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "GaleSpeed Type-GP1S Forged Wheel Set ZX-10R", price: 39800000, spec: "Buatan Jepang, JWL certified, 5-spoke balap", cond: "Wajib verifikasi ketebalan rotor & sensor KIBS tone ring" },
      { sub: "Carbon Wheel", brand: "Rotobox", make: "Kawasaki", model: "Ninja H2 SX", yFrom: 2022, yTo: 2025, name: "Rotobox Bullet Carbon Fiber Wheel Set H2", price: 82000000, spec: "Teknologi 3-component carbon komposit ultra-kaku", cond: "Khusus hub single-sided swingarm seri H2" },
      { sub: "Forged Aluminum", brand: "OZ Racing", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "OZ Racing Gass RS-A Forged Wheel Set RSV4", price: 46500000, spec: "6-spoke forged aluminium ultra-ringan, langsung pas rotor OEM", cond: "Wajib kalibrasi ulang APRC setelah penggantian profil ban" },
      { sub: "Forged Aluminum", brand: "OZ Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "OZ Racing Piega Forged Aluminum Wheel Set RS 660", price: 38900000, spec: "Mengurangi bobot rotasi untuk kelincahan chicane maksimal", cond: "Wajib cek kesesuaian spacer & tone ring ABS depan/belakang" },
    ],
  },
  {
    category: "Lighting & Electrical",
    binPrefix: "LE",
    safetyCritical: false,
    images: ["/images/motocraft/part_wheel.jpg", "/images/motocraft/bmw_s1000rr.jpg", "/images/motocraft/ducati_hero.jpg"],
    oemSpecs: [
      { sub: "Headlight OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Full-LED Headlight & DRL Unit", price: 14500000, spec: "Modul LED OEM terintegrasi DRL signature V4" },
      { sub: "Battery OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Yuasa YT12B-BS AGM Battery", price: 1650000, spec: "12V 10Ah CCA 210A, spesifikasi cranking V4" },
      { sub: "Quickshifter OEM", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Ducati Genuine DQS EVO 2 Up/Down Sensor", price: 4850000, spec: "Sensor bi-directional quickshifter plug-and-play" },
      { sub: "Headlight OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Adaptive Cornering LED Headlight", price: 19200000, spec: "Sinar menikung adaptif terhubung sensor kemiringan IMU" },
      { sub: "Battery OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine M Lightweight Lithium-Ion Battery", price: 4950000, spec: "LiFePO4 OEM, -2 kg lebih ringan dari AGM standar" },
      { sub: "Aux Light OEM", make: "BMW Motorrad", model: "R 1300 GS", yFrom: 2024, yTo: 2025, name: "BMW Genuine LED Auxiliary Fog Light Kit", price: 7850000, spec: "Lampu kabut LED aluminium waterproof IP67 + saklar OEM" },
      { sub: "Regulator OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine MOSFET Regulator / Rectifier", price: 3250000, spec: "Stabilisasi pengisian 14,2 V tahan panas tinggi" },
      { sub: "Ignition Coil OEM", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Kawasaki Genuine Stick Ignition Coil (Unit)", price: 1650000, spec: "Koil busi direct-ignition OEM untuk 4 silinder" },
      { sub: "Headlight OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Triple-LED DRL Headlight Unit", price: 12800000, spec: "Dilengkapi cornering light & lampu sein terintegrasi" },
      { sub: "Stator OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Alternator Stator Assembly", price: 5950000, spec: "Spul pengisian OEM Piaggio tahan oli suhu tinggi" },
    ],
    aftermarketSpecs: [
      { sub: "Battery AGM", brand: "Yuasa", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Yuasa YTZ10S Factory-Activated AGM Battery", price: 1750000, spec: "12V 8,6Ah, CCA 190A, standar OEM pabrikan Jepang" },
      { sub: "Battery Lithium", brand: "BS Battery", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "BS Battery BSLi-04 Lithium LiFePO4", price: 2450000, spec: "CCA 280A, berat hanya 0,9 kg, indikator voltase atas" },
      { sub: "Battery Charger", brand: "CTEK", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "CTEK CS ONE / Powersport Smart Battery Maintainer", price: 2350000, spec: "Mendukung AGM & Lithium LiFePO4, anti-percikan" },
      { sub: "Aux Lighting", brand: "Denali", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "Denali D4 2.0 TriOptic LED Light Pod Kit + CANsmart", price: 8950000, spec: "8.760 lumens, integrasi langsung CAN-bus tanpa potong kabel" },
      { sub: "Turn Signal", brand: "Rizoma", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Rizoma Light Unit SMD LED Turn Signal Pair", price: 2150000, spec: "Micro LED E-homologated ultra-terang + resistor CAN" },
      { sub: "Spark Plug", brand: "NGK", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "NGK Laser Iridium SILMAR9B9 Spark Plug Set (4 Pcs)", price: 1180000, spec: "Elektroda iridium laser tahan putaran 14.000 rpm" },
      { sub: "Spark Plug", brand: "NGK", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "NGK Iridium CR9EKB / MR9DI-7 Set (4 Pcs)", price: 1240000, spec: "Pengapian stabil untuk mesin V4 kompresi tinggi" },
      { sub: "Tail Light", brand: "TST Industries", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "TST Integrated Smoked LED Tail Light ZX-6R", price: 2450000, spec: "9 mode lampu rem, soket plug-and-play OEM" },
      { sub: "Battery", brand: "Motobatt", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Motobatt MBTX9U QuadFlex AGM Battery", price: 1120000, spec: "4 terminal fleksibel, CCA tinggi, bebas perawatan" },
      { sub: "USB Power", brand: "Quad Lock", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Quad Lock Waterproof 12V-to-USB Smart Adaptor", price: 980000, spec: "Auto-cutoff saat tegangan aki di bawah 12,5 V" },
    ],
    modSpecs: [
      { sub: "ECU UpMap", brand: "UpMap T800+", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "UpMap T800+ Bluetooth ECU Calibration Device", price: 8950000, spec: "Peta resmi Termignoni/Ducati sesuai konfigurasi exhaust", cond: "Hanya gunakan map yang cocok dengan konfigurasi intake & knalpot" },
      { sub: "LED Mirror Signal", brand: "NRC", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "NRC Mirror Block-Off LED Turn Signal Kit V2", price: 2950000, spec: "Billet CNC dengan LED super-terang untuk track/show", cond: "Perhatikan regulasi kelengkapan spion untuk jalan raya" },
      { sub: "GPS Data Logger", brand: "BMW M Performance", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW M GPS Laptrigger Activation & Receiver Kit", price: 9450000, spec: "Telemetri sudut rebah, tekanan rem & waktu lap otomatis", cond: "Memerlukan aktivasi kode resmi BMW pada TFT" },
      { sub: "CAN-Bus Aux", brand: "Hex ezCAN", make: "BMW Motorrad", model: "R 1300 GS", yFrom: 2024, yTo: 2025, name: "HEX ezCAN Gen II Accessory Manager BMW", price: 4850000, spec: "Kontrol lampu tambahan & klakson via Wonder Wheel tanpa potong kabel", cond: "Verifikasi soket CAN-bus spesifik model R 1300 GS" },
      { sub: "Quickshifter Pro", brand: "Translogic", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Translogic Intellishift & Auto-Blipper Kit", price: 11800000, spec: "Downshift tanpa kopling halus dengan sensor strain-gauge", cond: "Wajib instalasi & kalibrasi oleh teknisi kelistrikan" },
      { sub: "Dash Protector", brand: "Aim Sports", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "AiM Solo 2 DL GPS Lap Timer + Kawasaki CAN Cable", price: 12900000, spec: "Merekam RPM, TPS, gear, dan sudut rebah langsung dari ECU", cond: "Pemasangan bracket pada stem komstir ZX-10R" },
      { sub: "ECU UpMap", brand: "UpMap Gabro", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "UpMap T800+ Gabro Racing Map Kit RS 660", price: 8450000, spec: "Kalibrasi throttle & AFR dikembangkan khusus mesin 659 cc", cond: "Cocokkan kode map dengan knalpot & velocity stack terpasang" },
      { sub: "Multimedia ECU", brand: "Aprilia MIA", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia MIA Telemetry & Bluetooth Platform Module", price: 4650000, spec: "Koneksi aplikasi resmi untuk navigasi TFT & telemetri", cond: "Perlu inisialisasi via alat diagnostik PADS" },
    ],
  },
  {
    category: "Air Filter & Intake",
    binPrefix: "AF",
    safetyCritical: false,
    images: ["/images/motocraft/part_oilfilter.jpg", "/images/motocraft/ducati_wing.jpg", "/images/motocraft/kawasaki_h2.jpg"],
    oemSpecs: [
      { sub: "Air Filter OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Air Filter Cartridge V4", price: 1150000, spec: "Elemen kertas lipat tinggi filtrasi debu halus OEM" },
      { sub: "Air Filter OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Air Box Filter Element Multistrada", price: 980000, spec: "Filtrasi tinggi untuk rute berdebu & touring" },
      { sub: "Intake Seal OEM", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Airbox Gasket & Intake Boot Kit", price: 790000, spec: "Seal karet tahan panas mencegah kebocoran vakum" },
      { sub: "Air Filter OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Paper Air Filter Element S 1000 RR", price: 890000, spec: "Part OEM presisi untuk airbox ShiftCam 999 cc" },
      { sub: "Air Filter OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Boxer Heavy-Duty Air Filter", price: 760000, spec: "Kapasitas tangkap debu tinggi untuk adventure" },
      { sub: "Air Filter OEM", make: "BMW Motorrad", model: "K 1600 GTL", yFrom: 2018, yTo: 2025, name: "BMW Genuine Inline-6 Air Filter Element", price: 920000, spec: "Aliran udara optimal untuk 6 silinder 1.649 cc" },
      { sub: "Air Filter OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Air Cleaner Element ZX-10R", price: 840000, spec: "Filter OEM sesuai sensor tekanan ram-air" },
      { sub: "Air Filter OEM", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine Air Filter Element Z900", price: 620000, spec: "OEM Kawasaki langsung pasang tanpa modifikasi" },
      { sub: "Air Filter OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Air Filter Cartridge RSV4", price: 940000, spec: "Elemen filter asli Piaggio Group untuk V4 1100" },
      { sub: "Air Filter OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Air Filter Element RS 660 / Tuareg", price: 680000, spec: "Filter OEM 659 cc dengan seal perimeter rapat" },
      { sub: "Air Filter OEM", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Kawasaki Genuine Air Cleaner Element (Ninja ZX-4RR)", price: 590000, spec: "Elemen filter udara OEM Kawasaki 399 cc ram-air spec" },
    ],
    aftermarketSpecs: [
      { sub: "Polyester Dry Filter", brand: "Sprint Filter", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Sprint Filter P08 Waterproof Polyester Air Filter V4", price: 1850000, spec: "Kering tanpa oli, mudah dibersihkan udara bertekanan, 80 mikron" },
      { sub: "Polyester Dry Filter", brand: "Sprint Filter", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Sprint Filter P08 High-Flow Air Filter S 1000 RR", price: 1650000, spec: "Aliran udara konsisten, bebas risiko kontaminasi sensor MAF" },
      { sub: "Cotton Gauze Filter", brand: "BMC", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "BMC FM01046 Street Performance Air Filter ZX-10R", price: 1490000, spec: "Kapas berminyak 4-lapis, dapat dicuci ulang berkali-kali" },
      { sub: "Cotton Gauze Filter", brand: "K&N", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "K&N BM-1213 Washable High-Flow Air Filter", price: 1380000, spec: "Tahan lama untuk rute touring panjang" },
      { sub: "Polyester Dry Filter", brand: "Sprint Filter", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Sprint Filter P08 Air Filter RSV4 / Tuono V4", price: 1790000, spec: "Dipakai tim WSBK, perawatan cepat tanpa cairan re-oil" },
      { sub: "Cotton Filter", brand: "BMC", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "BMC Street Performance Air Filter Monster 937", price: 1450000, spec: "Rangka karet cetak tunggal bebas retak" },
      { sub: "Cotton Filter", brand: "K&N", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "K&N KA-9017 High-Flow Air Filter Z900", price: 1290000, spec: "Drop-in replacement sesuai box filter standar" },
      { sub: "High-Flow Filter", brand: "DNA", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "DNA High-Performance Air Filter RS 660", price: 1580000, spec: "Efisiensi filtrasi 98–99% dengan kenaikan flow +24%" },
      { sub: "Filter Care Kit", brand: "BMC", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "BMC Washing & Re-Oiling Filter Maintenance Kit", price: 420000, spec: "Detergen pembersih + oli semprot khusus filter katun" },
      { sub: "Pre-Filter", brand: "Unifilter", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Unifilter Foam Pre-Cleaner Snorkel Kit Tuareg 660", price: 780000, spec: "Menahan debu kasar off-road sebelum mencapai filter utama" },
      { sub: "Polyester Dry Filter", brand: "Sprint Filter", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Sprint Filter P08 Polyester High-Flow Air Filter (Ninja ZX-4RR)", price: 1590000, spec: "Membran poliester kering P08 mudah dibersihkan, ideal untuk putaran 15.000 RPM ZX-4RR" },
    ],
    modSpecs: [
      { sub: "Race Air Filter", brand: "Sprint Filter", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Sprint Filter P08 F1-85 Carbon Frame Race Filter", price: 4650000, spec: "Aliran udara 15.000 L/m²/detik untuk konfigurasi full exhaust", cond: "Wajib remap AFR; tidak disarankan untuk area sangat berdebu" },
      { sub: "Velocity Stacks", brand: "Jetprime", make: "Ducati", model: "Panigale V2", yFrom: 2020, yTo: 2025, name: "Jetprime Billet Aluminum Velocity Stack Set V2", price: 5950000, spec: "Geometri corong CNC menajamkan respon bukaan gas tengah-atas", cond: "Wajib sinkronisasi throttle body & penyesuaian fuel map" },
      { sub: "Race Air Filter", brand: "Sprint Filter", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Sprint Filter P08 F1-85 MotoGP Spec S 1000 RR", price: 4450000, spec: "Membran poliester ultra-flow tahan air", cond: "Direkomendasikan bersama kalibrasi ECU full system" },
      { sub: "Intake Funnel", brand: "Alpha Racing", make: "BMW Motorrad", model: "M 1000 RR", yFrom: 2021, yTo: 2025, name: "Alpha Racing Carbon Ram-Air Intake Channel", price: 7850000, spec: "Saluran udara mulus tanpa resonator pembatas", cond: "Khusus fairing balap tanpa lampu utama" },
      { sub: "Velocity Stacks", brand: "Woolich / Factory Pro", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Billet Racing Velocity Stack Kit ZX-10R", price: 5450000, spec: "Optimasi resonansi intake di atas 11.000 rpm", cond: "Wajib dyno tuning & verifikasi sensor MAP" },
      { sub: "Supercharger Filter", brand: "Sprint Filter", make: "Kawasaki", model: "Ninja H2 SX", yFrom: 2022, yTo: 2025, name: "Sprint Filter P08 F1-85 Supercharger Spec H2", price: 4950000, spec: "Tahan hisapan tekanan negatif impeller supercharger", cond: "Periksa kebersihan secara rutin tiap 3.000 km" },
      { sub: "Velocity Stacks", brand: "Gabro Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Gabro Racing CNC Velocity Stack Kit RS 660", price: 4950000, spec: "Menambah torsi midrange +3,5 hp pada 6.500–9.000 rpm", cond: "Wajib dikombinasikan dengan UpMap Gabro spesifik" },
      { sub: "Airbox Kit", brand: "Gabro Racing", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Gabro Airbox Over-Size Lid & Seal Kit RSV4", price: 5650000, spec: "Memperbesar volume plenum airbox V4 1100", cond: "Wajib kalibrasi ECU Race/Gabro Map" },
    ],
  },
  {
    category: "Engine, Oil & Filters",
    binPrefix: "EN",
    safetyCritical: false,
    images: ["/images/motocraft/part_oil.jpg", "/images/motocraft/part_oilfilter.jpg", "/images/motocraft/workshop_garage.jpg"],
    oemSpecs: [
      { sub: "Oil Filter OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Cartridge Oil Filter & O-Ring Kit", price: 360000, spec: "Part 44440312B lengkap dengan O-ring penutup" },
      { sub: "Engine Oil OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Shell Advance Ducati 15W-50 Full Synthetic (4L)", price: 1480000, spec: "Formulasi kolaborasi resmi Ducati Corse & Shell" },
      { sub: "Timing Belt OEM", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Desmo Timing Belt Pair (937 cc)", price: 3450000, spec: "Sabuk timing OEM wajib ganti sesuai interval tahun/KM" },
      { sub: "Oil Filter OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Spin-On Oil Filter (11427721779)", price: 315000, spec: "Katup bypass terkalibrasi untuk mesin ShiftCam" },
      { sub: "Engine Oil OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Motorrad Advantec Ultimate 5W-40 (4L)", price: 1520000, spec: "Oli asli pabrikan BMW + spesifikasi API SN / JASO MA2" },
      { sub: "Final Drive Oil OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Hypoid Axle Oil G3 70W-80 (500ml)", price: 465000, spec: "Pelumas khusus gardan final drive shaft BMW Boxer" },
      { sub: "Oil Filter OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Spin-On Oil Filter (16097-0008)", price: 245000, spec: "Filter oli OEM Kawasaki dengan gasket terintegrasi" },
      { sub: "Coolant OEM", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Kawasaki Genuine Aluma-Cool Pre-Mixed Coolant (2L)", price: 340000, spec: "Formula anti-korosi aman untuk blok & radiator aluminium" },
      { sub: "Oil Filter OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Oil Filter (857187) + Drain Washer", price: 325000, spec: "OEM Piaggio Group dengan crush washer aluminium" },
      { sub: "Engine Oil OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Castrol Power1 Racing 10W-50 Aprilia Spec (3L)", price: 1090000, spec: "Viskositas rekomendasi resmi Aprilia 659 cc" },
      { sub: "Oil Filter OEM", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Kawasaki Genuine Spin-On Oil Filter & Washer (Ninja ZX-4RR)", price: 245000, spec: "Filter oli spin-on OEM Kawasaki 399 cc lengkap crush washer" },
    ],
    aftermarketSpecs: [
      { sub: "Engine Oil", brand: "Motul", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Motul 300V Factory Line 10W-40 Ester Core (4L)", price: 1490000, spec: "Full synthetic ester core, JASO MA2 wet-clutch safe" },
      { sub: "Engine Oil", brand: "Motul", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Motul 300V Factory Line 15W-50 (4L)", price: 1540000, spec: "Stabilitas film oli tinggi pada suhu ruang bakar V4" },
      { sub: "Engine Oil", brand: "Liqui Moly", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Liqui Moly Motorbike 4T Synth 5W-40 Street Race (4L)", price: 1380000, spec: "Buatan Jerman, perlindungan geser tinggi API SN Plus" },
      { sub: "Oil Filter", brand: "HifloFiltro", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "HifloFiltro HF303RC Racing Oil Filter (17mm Nut)", price: 235000, spec: "Hex nut 17 mm dengan lubang safety wire" },
      { sub: "Coolant", brand: "Engine Ice", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Engine Ice Hi-Performance Propylene Glycol Coolant (1.89L)", price: 465000, spec: "Bebas fosfat, membantu stabilisasi suhu di kemacetan" },
      { sub: "Coolant", brand: "Motul", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Motul Motocool Factory Line Organic+ (2L)", price: 420000, spec: "Titik didih tinggi 136 °C, proteksi pompa air aluminium" },
      { sub: "Clutch Plate Kit", brand: "EBC", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "EBC SRK Aramid Fiber Complete Clutch Kit", price: 3250000, spec: "Kampas kopling + plat baja + pegas heavy duty" },
      { sub: "Radiator Hose", brand: "Samco Sport", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Samco Sport Silicone Radiator Hose Kit V4", price: 5450000, spec: "Silikon 4-ply tahan panas 180 °C + klem stainless" },
      { sub: "Oil Filter", brand: "K&N", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "K&N KN-160 High-Flow Wrench-Off Oil Filter", price: 295000, spec: "Media sintetis aliran tinggi dengan nut 17 mm" },
      { sub: "Engine Oil", brand: "Ipone", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Ipone Katana 10W-50 100% Synthetic Ester (4L)", price: 1320000, spec: "Perpindahan gigi halus + aditif Speed & Easy Shift" },
      { sub: "Engine Oil", brand: "Motul", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Motul 7100 4T 10W-40 Full Synthetic Ester (3L Pack ZX-4RR)", price: 785000, spec: "Paket 3 liter sesuai kapasitas ganti oli & filter Ninja ZX-4RR (JASO MA2)" },
    ],
    modSpecs: [
      { sub: "Clear Clutch Cover", brand: "Ducabike", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducabike Clear Wet Clutch Cover & Pressure Plate Kit", price: 13800000, spec: "Billet CNC + jendela Lexan anti-bentur & anti-kuning", cond: "Wajib penggantian gasket penutup & torsi baut menyilang" },
      { sub: "Dry Clutch Conversion", brand: "STM Italy", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "STM Evo-SBK Dry Clutch Conversion Kit V4", price: 54000000, spec: "Kopling kering slipper presisi balap tanpa hambatan oli", cond: "Pemasangan wajib oleh teknisi Ducati Desmo tersertifikasi" },
      { sub: "Billet Oil Cap", brand: "BMW M Performance", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW M Oil Filler Neck & Safety-Wire Cap", price: 1450000, spec: "CNC anodized hitam siap kawat pengaman sirkuit", cond: "Periksa O-ring seal agar bebas rembesan" },
      { sub: "Radiator Upgrade", brand: "Febur", make: "BMW Motorrad", model: "M 1000 RR", yFrom: 2021, yTo: 2025, name: "Febur Oversize Racing Radiator + Oil Cooler Kit", price: 32500000, spec: "Menurunkan suhu operasional mesin hingga 10–12 °C di track", cond: "Memerlukan bleeding coolant vakum & penyesuaian bracket fairing" },
      { sub: "Slipper Clutch", brand: "Suter", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Suter BTL Racing Slipper Clutch Kit ZX-10R", price: 18900000, spec: "Pegas diafragma anti-chatter dapat disetel saat downshift", cond: "Wajib verifikasi ketebalan stack kampas kopling" },
      { sub: "Samco Hose + Cap", brand: "Samco Sport", make: "Kawasaki", model: "Ninja H2 SX", yFrom: 2022, yTo: 2025, name: "Samco High-Pressure Silicone Cooling Kit + 1.6 Bar Cap", price: 5950000, spec: "Menaikkan batas titik didih sistem pendingin supercharged", cond: "Wajib pressure test 1,6 bar setelah instalasi" },
      { sub: "Silicone Cooling", brand: "Samco Sport", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Samco Sport Race Thermostat-Bypass Hose Kit RSV4", price: 6250000, spec: "Memperlancar sirkulasi pendinginan V4 pada beban tinggi", cond: "Waktu pemanasan mesin lebih lama saat pagi hari" },
      { sub: "Oil Cooler Kit", brand: "Spider Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Spider External Racing Oil Cooler Adapter Kit RS 660", price: 11200000, spec: "Menjaga viskositas oli 659 cc tetap stabil saat track day", cond: "Wajib cek kapasitas penambahan volume oli +250 ml" },
    ],
  },
  {
    category: "Chain & Sprocket",
    binPrefix: "CS",
    safetyCritical: true,
    images: ["/images/motocraft/part_chain.jpg", "/images/motocraft/kawasaki_zx10r.jpg", "/images/motocraft/aprilia_rsv4.jpg"],
    oemSpecs: [
      { sub: "Drive Chain OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine 525 X-Ring Drive Chain & Sprocket Kit", price: 5850000, spec: "Rasio standar 16T/41T lengkap rantai & rivet link" },
      { sub: "Chain Slider OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Swingarm Chain Rubbing Slider", price: 1250000, spec: "Pelindung lengan ayun dari gesekan rantai" },
      { sub: "Sprocket OEM", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "Ducati Genuine 43T Rear Steel Sprocket", price: 1850000, spec: "Baja karbon tahan aus rasio standar Monster 937" },
      { sub: "M Endurance Chain", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine M Endurance DLC 525 Drive Chain", price: 5450000, spec: "Roller berlapis Diamond-Like Carbon rendah perawatan" },
      { sub: "Sprocket Kit OEM", make: "BMW Motorrad", model: "S 1000 R", yFrom: 2021, yTo: 2025, name: "BMW Genuine Front 17T & Rear 45T Sprocket Set", price: 3250000, spec: "Baja presisi OEM kompatibel hub roda standar" },
      { sub: "Drive Chain OEM", make: "BMW Motorrad", model: "F 900 XR", yFrom: 2020, yTo: 2025, name: "BMW Genuine 525 Sealed Drive Chain Kit F 900", price: 4150000, spec: "Termasuk gir depan-belakang & mur pengunci baru" },
      { sub: "Drive Chain OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine 525 ZVM-X Chain & 17/41T Kit", price: 4850000, spec: "Paket rantai-gir OEM untuk torsi 998 cc" },
      { sub: "Sprocket OEM", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine Dampened Front 15T Sprocket", price: 780000, spec: "Gir depan berkaret peredam kebisingan rantai" },
      { sub: "Drive Chain OEM", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine 525 Sealed Chain & Sprocket Kit", price: 5150000, spec: "Rasio 16T/41T OEM dengan rivet link" },
      { sub: "Chain Guide OEM", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Aprilia Genuine Off-Road Lower Chain Guide", price: 1180000, spec: "Mencegah rantai lepas saat suspensi travel penuh" },
      { sub: "Drive Chain OEM", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "Kawasaki Genuine 520 Sealed Drive Chain & 14T/48T Sprocket Kit (ZX-4RR)", price: 3150000, spec: "Rasio standar pabrik 14T/48T pitch 520 khusus Ninja ZX-4RR" },
    ],
    aftermarketSpecs: [
      { sub: "X-Ring Chain", brand: "D.I.D", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "D.I.D 525 ZVM-X2 Gold X-Ring Superbike Chain (120L)", price: 2950000, spec: "Rating kekuatan tarik hingga 1.300 cc, rivet link" },
      { sub: "Racing Chain", brand: "D.I.D", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "D.I.D 525 ERV7 Gold X-Ring Racing Chain (120L)", price: 2850000, spec: "Friksi sangat rendah, wajib pasang dengan rivet tool" },
      { sub: "XW-Ring Chain", brand: "RK Takasago", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "RK 525 ZXW Black & Gold XW-Ring Chain (120L)", price: 2790000, spec: "3 bibir pelumasan menjaga umur rantai 20.000+ km" },
      { sub: "Sprocket", brand: "Supersprox", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Supersprox Stealth Bi-Metal Rear Sprocket 44T", price: 1650000, spec: "Inti aluminium ringan + gigi luar baja tahan aus" },
      { sub: "Sprocket", brand: "JT Sprockets", make: "Kawasaki", model: "Ninja 650", yFrom: 2020, yTo: 2025, name: "JT Rubber-Cushioned Front & C49 Rear Sprocket Set", price: 1180000, spec: "Baja C49 high-carbon senyap & presisi" },
      { sub: "Sprocket", brand: "Renthal", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Renthal Ultralight 7075-T6 Hard Anodized Rear 43T", price: 1450000, spec: "Mengurangi bobot rotasi belakang 66% dibanding baja" },
      { sub: "Chain Care", brand: "Motul", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Motul C1 Chain Clean + C4 Factory Line Lube Bundle", price: 485000, spec: "Aman untuk seal O-Ring / X-Ring / Z-Ring" },
      { sub: "Chain Adjuster", brand: "Lightech", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "Lightech CNC Precision Chain Adjuster Kit", price: 4650000, spec: "Penyetelan klik 0,25 mm akurat kiri-kanan" },
      { sub: "Sprocket", brand: "Sitta", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Sitta CNC Ergal Hard-Anodized Rear Sprocket 41T", price: 1580000, spec: "Buatan Italia, toleransi run-out sangat rendah" },
      { sub: "Chain Kit", brand: "EK Chain", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "EK 520 ZVX3 ThreeD Gold Chain (120L)", price: 3250000, spec: "Plat 3D melengkung ultra-ringan & kuat" },
      { sub: "X-Ring Chain", brand: "D.I.D", make: "Kawasaki", model: "Ninja ZX-4RR", yFrom: 2023, yTo: 2025, name: "D.I.D 520 VX3 Gold X-Ring Chain (114L Ninja ZX-4RR)", price: 1950000, spec: "Pitch 520 gold X-Ring dengan rivet link ZJ, gesekan rendah untuk 399 cc" },
    ],
    modSpecs: [
      { sub: "520 Conversion", brand: "AEM Factory + D.I.D", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "AEM Quick-Change Billet Sprocket Carrier + 520 ERV7 Kit", price: 11800000, spec: "Konversi 520 ringan dengan carrier quick-change Ergal", cond: "Usia pakai 520 lebih pendek dari 525; wajib cek slack rutin" },
      { sub: "Titanium Nuts", brand: "CNC Racing", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "CNC Racing Titanium Rear Flange & Axle Nut Kit", price: 4650000, spec: "Grade-5 Titanium anti-karat torsi 230 Nm", cond: "Wajib pemasangan dengan kunci torsi besar 230 Nm + klip pengaman" },
      { sub: "520 Conversion", brand: "Gilles + RK", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "520 Race Chain & Hard-Anodized Sprocket Conversion Kit", price: 6950000, spec: "Mengurangi hambatan drivetrain & bobot rotasi -900g", cond: "Perlu kalibrasi rasio di menu Race Pro bila jumlah gigi diubah" },
      { sub: "Chain Adjuster", brand: "Gilles Tooling", make: "BMW Motorrad", model: "M 1000 R", yFrom: 2023, yTo: 2025, name: "Gilles TCA Billet Chain Adjuster + Lifter Kit", price: 5450000, spec: "Memudahkan angkat paddock stand & alignment akurat", cond: "Cek torsi as roda belakang 100–125 Nm sesuai manual" },
      { sub: "520 Conversion", brand: "Driven + D.I.D", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Driven Racing 520 Conversion Kit + D.I.D ERV7", price: 6450000, spec: "Gir depan chromoly + gir belakang 7075 + ERV7", cond: "Cek kompatibilitas KTRC bila mengganti ukuran gir belakang >±2T" },
      { sub: "Chain Adjuster", brand: "Lightech", make: "Kawasaki", model: "Ninja ZX-10RR", yFrom: 2021, yTo: 2025, name: "Lightech Billet Chain Adjuster + GP Lifter ZX-10R", price: 4850000, spec: "Terintegrasi dudukan paddock stand anti-lepas", cond: "Khusus swingarm ZX-10R/RR 2021–2025" },
      { sub: "520 Conversion", brand: "Sitta + D.I.D", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Sitta 520 Lightweight Sprocket & D.I.D ERV7 Kit RSV4", price: 6850000, spec: "Rasio 16/42T untuk akselerasi keluar tikungan lebih sigap", cond: "Wajib lakukan prosedur APRC Calibration setelah ubah rasio" },
      { sub: "Chain Adjuster", brand: "Spider Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Spider CNC Captive Chain Adjuster Kit RS 660", price: 4150000, spec: "Skala laser akurat & spacer roda tetap di tempat saat ganti ban", cond: "Kompatibel swingarm RS 660 & Tuono 660" },
    ],
  },
  {
    category: "Protection Accessories",
    binPrefix: "PR",
    safetyCritical: false,
    images: ["/images/motocraft/ducati_v4.jpg", "/images/motocraft/bmw_r1250gs.jpg", "/images/motocraft/aprilia_tuareg660.jpg"],
    oemSpecs: [
      { sub: "Radiator Guard OEM", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Ducati Genuine Water & Oil Cooler Mesh Guard", price: 3250000, spec: "Kisi aluminium hex menjaga aliran udara tetap optimal" },
      { sub: "Engine Guard OEM", make: "Ducati", model: "Multistrada V4", yFrom: 2021, yTo: 2025, name: "Ducati Genuine Steel Tubular Engine Crash Bar", price: 6850000, spec: "Pipa baja powder-coated proteksi bodi samping & radiator" },
      { sub: "Skid Plate OEM", make: "Ducati", model: "DesertX", yFrom: 2022, yTo: 2025, name: "Ducati Genuine Aluminum Rally Sump Guard", price: 5450000, spec: "Plat aluminium 4 mm pelindung karter mesin bawah" },
      { sub: "Engine Bar OEM", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "BMW Genuine Stainless Cylinder Head Protection Bar", price: 8950000, spec: "Melindungi kepala silinder Boxer saat jatuh statis/off-road" },
      { sub: "Radiator Guard OEM", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW Genuine Radiator & Oil Cooler Grille Set", price: 2450000, spec: "Jaring ringan OEM melindungi sirip dari kerikil" },
      { sub: "Cylinder Cover OEM", make: "BMW Motorrad", model: "R nineT", yFrom: 2017, yTo: 2024, name: "BMW Genuine Machined Valve Cover Guard Pair", price: 4650000, spec: "Aluminium anodized pas kontur kepala Boxer" },
      { sub: "Frame Slider OEM", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Kawasaki Genuine Engine & Frame Slider Set", price: 3150000, spec: "Tanpa potong fairing, bracket baja terkalibrasi" },
      { sub: "Radiator Screen OEM", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Kawasaki Genuine Stainless Radiator Screen Z900", price: 1950000, spec: "Logo Z laser-cut, pasang langsung pada dudukan pabrik" },
      { sub: "Engine Bar OEM", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Aprilia Genuine Tubular Engine & Fairing Guard", price: 5250000, spec: "Baja berlapis anti-karat siap medan adventure" },
      { sub: "Axle Slider OEM", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Aprilia Genuine Front & Rear Axle Protection Kit", price: 2150000, spec: "Pelindung as roda depan & swingarm" },
    ],
    aftermarketSpecs: [
      { sub: "Engine Cover", brand: "GB Racing", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "GB Racing FIM-Approved Secondary Engine Cover Set V4", price: 5450000, spec: "60% Long Glass Fibered Nylon tahan abrasi aspal" },
      { sub: "Engine Cover", brand: "GB Racing", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "GB Racing 3-Piece Engine Case Protection Set S 1000 RR", price: 4950000, spec: "Melindungi alternator, kopling & pulse cover" },
      { sub: "Engine Cover", brand: "GB Racing", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "GB Racing Secondary Engine Cover Pack ZX-10R", price: 4650000, spec: "Bolt-on langsung tanpa perlu bongkar oli mesin" },
      { sub: "Radiator Guard", brand: "Evotech Performance", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Evotech Aluminum Radiator & Oil Cooler Guard RSV4", price: 2950000, spec: "CNC aircraft aluminium, rasio aliran udara tinggi" },
      { sub: "Frame Slider", brand: "Evotech Performance", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "Evotech No-Cut Crash Bobbins Frame Slider Z900", price: 2350000, spec: "Nylon high-impact + inti aluminium penyerap energi" },
      { sub: "Crash Bar", brand: "SW-Motech", make: "BMW Motorrad", model: "R 1250 GS Adventure", yFrom: 2019, yTo: 2024, name: "SW-Motech Upper & Lower Crash Bar Set R 1250 GS", price: 7450000, spec: "Pipa baja 27 mm powder coated hitam" },
      { sub: "Frame Slider", brand: "R&G Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "R&G Aero Crash Protectors RS 660", price: 2850000, spec: "Desain teardrop aerodinamis + baut de-embrittled" },
      { sub: "Fork & Swingarm", brand: "R&G Racing", make: "Ducati", model: "Monster", yFrom: 2021, yTo: 2025, name: "R&G Front Fork & Rear Spindle Slider Kit", price: 1950000, spec: "Melindungi ujung fork bawah dan kaliper saat low-side" },
      { sub: "Engine Cover", brand: "Woodcraft", make: "Kawasaki", model: "Ninja ZX-6R", yFrom: 2019, yTo: 2025, name: "Woodcraft Billet Stator Cover + Stainless Skid Pad", price: 3850000, spec: "Skid pad dapat diganti jika tergores" },
      { sub: "Skid Plate", brand: "Touratech", make: "Aprilia", model: "Tuareg 660", yFrom: 2022, yTo: 2025, name: "Touratech Expedition Aluminum Bash Plate Tuareg", price: 5850000, spec: "Aluminium 4 mm tertekuk presisi proteksi pipa header" },
    ],
    modSpecs: [
      { sub: "Carbon Frame Cover", brand: "Fullsix Carbon", make: "Ducati", model: "Panigale V4", yFrom: 2020, yTo: 2025, name: "Fullsix Autoclave Carbon Swingarm & Frame Protector", price: 8950000, spec: "Pelindung lengan ayun & rangka utama dari batu & gesekan boot", cond: "Pemasangan memakai lem silikon tahan panas khusus carbon" },
      { sub: "Engine Armor", brand: "Rizoma", make: "Ducati", model: "Streetfighter V4", yFrom: 2020, yTo: 2025, name: "Rizoma B-Pro Billet Frame & Engine Slider Kit V4", price: 5950000, spec: "Billet aluminium dengan slider Delrin dapat diganti", cond: "Torsi baut engine mount wajib mengikuti spesifikasi pabrik" },
      { sub: "M Protector Pack", brand: "BMW M Performance", make: "BMW Motorrad", model: "S 1000 RR", yFrom: 2020, yTo: 2025, name: "BMW M Axle Protectors + Engine Guard Billet Pack", price: 7850000, spec: "Paket proteksi balap resmi BMW M Division", cond: "Kompatibel fork standar & Marzocchi DDC" },
      { sub: "Cylinder Armor", brand: "Wunderlich", make: "BMW Motorrad", model: "R 1300 GS", yFrom: 2024, yTo: 2025, name: "Wunderlich Extreme Cylinder Head Protector R 1300 GS", price: 6450000, spec: "Pelindung 3-titik tahan benturan batu ekstrem", cond: "Khusus bentuk kepala silinder R 1300 GS (bukan R 1250)" },
      { sub: "Carbon Frame Guard", brand: "Carbonin", make: "Kawasaki", model: "Ninja ZX-10R", yFrom: 2021, yTo: 2025, name: "Carbonin Kevlar-Reinforced Frame & Swingarm Cover", price: 7450000, spec: "Lapisan dalam Kevlar anti-tembus saat slide sirkuit", cond: "Verifikasi clearance baut rearset & hose rem belakang" },
      { sub: "Crash Cage", brand: "T-Rex Racing", make: "Kawasaki", model: "Z900", yFrom: 2022, yTo: 2025, name: "T-Rex UHMW-PE No-Cut Engine Guard & Slider Kit", price: 4850000, spec: "Puck UHMW-PE penyerap benturan + baut grade 12.9", cond: "Cek kesesuaian titik baut engine hanger Z900 2022+" },
      { sub: "Billet Case Cover", brand: "Spider Racing", make: "Aprilia", model: "RSV4", yFrom: 2021, yTo: 2025, name: "Spider Billet CNC Clutch & Alternator Protector RSV4", price: 6850000, spec: "Billet Ergal 7075 CNC dengan slider tahan aus", cond: "Gunakan baut perpanjangan yang disertakan dalam kit" },
      { sub: "Track Protection", brand: "Bonamici Racing", make: "Aprilia", model: "RS 660", yFrom: 2021, yTo: 2025, name: "Bonamici Complete CNC Engine Case Saver Kit RS 660", price: 6250000, spec: "Proteksi 3-sisi mesin 659 cc berstandar kejuaraan", cond: "Kencangkan baut penutup dengan torsi 10 Nm berurutan" },
    ],
  },
];

/**
 * Strict 1-to-1 Verified Unique Product Photo Registry (Requirement 5: Zero Duplicate Photo Files!)
 * Every real verified HD component photo in public/images/motocraft/ is mapped to AT MOST ONE
 * exact matching SKU. Products without a dedicated distributor photo yet are honestly marked
 * with imageUrl: "" and needsProductPhoto: true (rendering an informative technical placeholder
 * and flagged for Admin upload in /admin).
 */
export const UNIQUE_SKU_PHOTO_MAP: Record<string, string> = {
  // EXHAUST SYSTEM — 100% authentic brand-matched unique exhaust photos (zero wrong-brand logos!)
  "EX-OEM-01-DUC": "/images/motocraft/part_ex_ducati_oem.jpg", // Ducati Genuine OEM Silencer
  "EX-OEM-04-BMW": "/images/motocraft/part_ex_bmw_s1000rr_oem.jpg", // BMW Motorrad Genuine Titanium Rear Silencer
  "EX-OEM-11-KAW": "/images/motocraft/part_ex_oem_stainless.jpg", // Kawasaki Genuine Ninja ZX-4RR OEM Silencer
  "EX-AFT-11-AKR": "/images/motocraft/part_ex_akrapovic_carbon.jpg", // Akrapovic Carbon Slip-On ZX-4RR (authentic Akrapovic)
  "EX-AFT-12-YOS": "/images/motocraft/part_ex_yoshimura_carbon.jpg", // Yoshimura AT2 Carbon Slip-On ZX-4RR (authentic Yoshimura)
  "EX-AFT-14-ARR": "/images/motocraft/part_ex_arrow_authentic.jpg", // Arrow Pro-Race Nichrom ZX-4RR (authentic Arrow)
  "EX-AFT-15-LEO": "/images/motocraft/part_ex_leovince_authentic.jpg", // LeoVince LV-10 Titanium ZX-4RR (authentic LeoVince)
  "EX-AFT-06-YOS": "/images/motocraft/part_ex_race_cone.jpg", // Yoshimura AT2 Stainless Slip-On ZX-6R (authentic Yoshimura)
  "EX-MOD-01-DUC": "/images/motocraft/part_exhaust_dual.jpg", // Akrapovic Full Titanium Under-Seat Dual V4
  "EX-AFT-01-AKR": "/images/motocraft/part_exhaust.jpg", // Akrapovic Slip-On Titanium ZX-10R (authentic Akrapovic on green ZX-10R!)
  "EX-AFT-03-TER": "/images/motocraft/part_ex_termignoni_carbon.jpg", // Termignoni Titanium Monster 937
  "EX-AFT-04-AKR": "/images/motocraft/part_ex_akrapovic_silver.jpg", // Akrapovic Slip-On Titanium S 1000 RR
  "EX-MOD-02-DUC": "/images/motocraft/part_ex_termignoni_ducati.jpg", // Termignoni 4Uscite Full Titanium Exhaust System (authentic Termignoni)
  "EX-MOD-03-BMW": "/images/motocraft/part_ex_akrapovic_ti_shield.jpg", // Akrapovic Evolution Full Titanium S 1000 RR

  // BRAKE SYSTEM — 100% distinct verified caliper, rotor, pad, master cylinder & fluid photos
  "BR-AFT-01-BRE": "/images/motocraft/part_brake_pads.jpg", // Brembo Z04 Sintered Pads Panigale V4
  "BR-AFT-02-BRE": "/images/motocraft/part_brembo.jpg", // Brembo GP4-RX Radial Caliper ZX-10R
  "BR-AFT-03-BRE": "/images/motocraft/part_master_cylinder.jpg", // Brembo 19 RCS Corsa Corta S 1000 RR
  "BR-AFT-07-BRE": "/images/motocraft/part_brk_gold_rotor.jpg", // Brembo Serie Oro 330mm Floating Rotor RSV4
  "BR-AFT-08-MOT": "/images/motocraft/part_brake_fluid.jpg", // Motul RBF 660 Brake Fluid
  "BR-OEM-01-DUC": "/images/motocraft/part_brk_brembo_p4.jpg", // Ducati Genuine Brembo Stylema Pad Set
  "BR-OEM-02-DUC": "/images/motocraft/part_disc_rotor.jpg", // Ducati Genuine 330mm Semi-Floating Rotor
  "BR-OEM-04-BMW": "/images/motocraft/part_bmw_s1000rr_detail1.jpg", // BMW Genuine Front Sintered Brake Pads (S 1000 RR)
  "BR-OEM-05-BMW": "/images/motocraft/part_brk_front_rotor_cu.jpg", // BMW Genuine 305 mm Front Brake Rotor + ABS Ring
  "BR-OEM-09-APR": "/images/motocraft/part_brk_aprilia_disc.jpg", // Aprilia Genuine Stylema Pad Set
  "BR-OEM-10-APR": "/images/motocraft/part_brk_rear_assembly.jpg", // Aprilia Genuine 220mm Rear Brake Disc
  "BR-MOD-01-DUC": "/images/motocraft/part_monobloc.jpg", // Brembo GP4-MS Billet Monobloc Kit
  "BR-MOD-03-BMW": "/images/motocraft/part_brk_bmw_brembo.jpg", // Brembo Radial Brake Kit BMW S 1000 RR
  "BR-MOD-05-KAW": "/images/motocraft/part_brk_brembo_disc.jpg", // Brembo SuperSport 330mm Rotor ZX-10R
  "BR-AFT-11-BRE": "/images/motocraft/part_brk_brembo_black.jpg", // Brembo SA Sintered Front Brake Pads ZX-4RR

  // SUSPENSION — distinct Ohlins shock, fork, race shock, Paralever & steering damper photos
  "SU-OEM-01-DUC": "/images/motocraft/part_sus_ducati_tricolore_shock.jpg", // Ducati / Ohlins Suspension Assembly
  "SU-OEM-02-DUC": "/images/motocraft/part_sus_elec_damper.jpg", // Ducati Genuine Ohlins Electronic Steering Damper
  "SU-OEM-06-BMW": "/images/motocraft/part_sus_bmw_paralever.jpg", // BMW Genuine Swingarm Linkage Needle Bearing Kit (Paralever)
  "SU-OEM-09-APR": "/images/motocraft/part_sus_ohlins_piggyback.jpg", // Aprilia Genuine Ohlins Suspension Kit
  "SU-AFT-01-OHL": "/images/motocraft/part_sus_ohlins_yellow.jpg", // Ohlins TTX GP Rear Shock ZX-10R
  "SU-AFT-03-K-T": "/images/motocraft/part_sus_race_shock.jpg", // K-Tech DDS Pro Rear Shock ZX-6R
  "SU-AFT-05-OHL": "/images/motocraft/part_damper.jpg", // Ohlins SD 008 Steering Damper
  "SU-MOD-01-DUC": "/images/motocraft/part_fork.jpg", // Ohlins FGRT 214 Front Fork V4
  "SU-MOD-02-DUC": "/images/motocraft/part_sus_ducati_rear.jpg", // Ohlins TTX GP DU 468 Rear Shock Panigale V2
  "SU-MOD-08-APR": "/images/motocraft/part_sus_side_damper.jpg", // Matris SDR Titanium-Cylinder Steering Damper
  "SU-OEM-08-KAW": "/images/motocraft/part_shock.jpg", // Kawasaki Genuine Ohlins Rear Shock Z900 SE

  // HANDLEBAR, REARSET & BODYWORK — distinct real photos
  "HS-OEM-03-DUC": "/images/motocraft/part_handlebar.jpg", // Ducati Genuine Tapered Handlebar
  "HS-AFT-03-LSL": "/images/motocraft/part_hs_fatbar.jpg", // LSL X01 Fatbar Tapered Handlebar 28.6mm
  "HS-AFT-10-REN": "/images/motocraft/part_hs_renthal_fatbar.jpg", // Renthal Fatbar 827 Adventure Handlebar (authentic Renthal)
  "HS-MOD-01-DUC": "/images/motocraft/part_hs_ducati_tripleclamp.jpg", // Ducabike CNC Billet Top Triple Clamp V4
  "FR-OEM-01-DUC": "/images/motocraft/part_fr_cnc_footpeg.jpg", // Ducati Genuine Rider Footpeg & Heel Guard Set
  "FR-MOD-06-KAW": "/images/motocraft/part_rearset.jpg", // BabyFace Performance Step Kit Gold ZX-4RR
  "BK-MOD-01-DUC": "/images/motocraft/ducati_wing.jpg", // Ducati Performance Matte Carbon Winglet Kit
  "BK-AFT-05-FUL": "/images/motocraft/part_carbon.jpg", // Fullsix Autoclave Carbon Front Fender
  "BK-OEM-01-DUC": "/images/motocraft/part_fairing.jpg", // Ducati Genuine Upper Side Fairing Panel

  // WHEEL, TIRE, LIGHTING, AIR FILTER, ENGINE, CHAIN & PROTECTION — 100% distinct real photos
  "WT-OEM-02-DUC": "/images/motocraft/part_whl_abs_sensor.jpg", // Ducati Genuine Front Wheel Bearing & ABS Sensor Assembly
  "WT-OEM-10-APR": "/images/motocraft/part_wt_abs_spacer.jpg", // Aprilia Genuine Front Axle Spacer & Seal Kit
  "WT-AFT-01-PIR": "/images/motocraft/part_tire.jpg", // Pirelli Diablo Supercorsa
  "WT-AFT-06-PIR": "/images/motocraft/part_wt_front_sport_tire.jpg", // Pirelli Diablo Rosso IV Corsa Front (120/70 ZR17)
  "WT-MOD-01-DUC": "/images/motocraft/part_wheel.jpg", // Forged Wheel Upgrade
  "WT-MOD-07-APR": "/images/motocraft/part_whl_aprilia_forged.jpg", // OZ Racing Gass RS-A Forged Wheel Set RSV4
  "WT-OEM-04-BMW": "/images/motocraft/part_whl_abs_hub.jpg", // BMW Genuine Front Wheel Hub & ABS Ring
  "LE-OEM-01-DUC": "/images/motocraft/part_headlight.jpg", // Ducati Genuine LED Headlight
  "LE-OEM-09-APR": "/images/motocraft/part_le_led_headlight.jpg", // Aprilia Genuine Triple-LED DRL Headlight Unit
  "LE-AFT-01-YUA": "/images/motocraft/part_battery.jpg", // Yuasa AGM Battery
  "LE-AFT-06-NGK": "/images/motocraft/part_sparkplug.jpg", // NGK Laser Iridium SILMAR9B9 Spark Plug Set (ZX-10R)
  "LE-AFT-07-NGK": "/images/motocraft/part_eng_sparkplug_4set.jpg", // NGK Iridium CR9EKB / MR9DI-7 Set (RSV4)
  "AF-AFT-01-SPR": "/images/motocraft/part_af_sprint_mesh.jpg", // Sprint Filter P08 Waterproof Polyester Air Filter V4
  "AF-AFT-03-BMC": "/images/motocraft/part_air_filter.jpg", // BMC Street Performance Air Filter ZX-10R
  "EN-AFT-01-MOT": "/images/motocraft/part_oil.jpg", // Motul 300V Factory Line Oil
  "EN-OEM-01-DUC": "/images/motocraft/part_eng_cartridge_filter.jpg", // Ducati Genuine Cartridge Oil Filter & O-Ring Kit
  "EN-OEM-03-DUC": "/images/motocraft/part_en_ducati_timing_belt.jpg", // Ducati Genuine Desmo Timing Belt Pair (937 cc)
  "EN-OEM-07-KAW": "/images/motocraft/part_oilfilter.jpg", // Kawasaki Genuine Spin-On Oil Filter (ZX-10R)
  "EN-OEM-02-DUC": "/images/motocraft/part_engine_block.jpg", // Ducati Engine Component
  "EN-MOD-02-DUC": "/images/motocraft/part_en_ducati_dry_clutch.jpg", // STM Evo-SBK Dry Clutch Conversion Kit V4
  "CS-OEM-01-DUC": "/images/motocraft/part_cs_drive_chain_macro.jpg", // Ducati Genuine 525 X-Ring Drive Chain & Sprocket Kit
  "CS-AFT-01-D.I": "/images/motocraft/part_chain.jpg", // D.I.D 525 ZVM-X2 Gold X-Ring Chain
  "CS-AFT-06-REN": "/images/motocraft/part_chn_alu_sprocket.jpg", // Renthal Ultralight 7075-T6 Hard Anodized Rear 43T
  "CS-OEM-07-KAW": "/images/motocraft/part_chn_macro_gold.jpg", // Kawasaki Genuine Drive Chain
  "CS-MOD-05-KAW": "/images/motocraft/part_chn_rear_sprocket.jpg", // Rear Sprocket Kit
  "PR-OEM-01-DUC": "/images/motocraft/part_radiator.jpg", // Ducati Genuine Water & Oil Cooler Mesh Guard
  "PR-OEM-04-BMW": "/images/motocraft/part_pr_bmw_crashbar.jpg", // BMW Genuine Stainless Cylinder Head Protection Bar
  "PR-AFT-01-GB ": "/images/motocraft/part_clutch_guard.jpg", // GB Racing Engine Cover Set V4
  "PR-AFT-03-GB ": "/images/motocraft/part_pr_engine_case.jpg", // GB Racing Secondary Engine Cover Pack ZX-10R
};

function resolveUniqueProductImage(sku: string): { imageUrl: string; needsProductPhoto: boolean } {
  const exact = UNIQUE_SKU_PHOTO_MAP[sku];
  if (exact) {
    return { imageUrl: exact, needsProductPhoto: false };
  }
  return { imageUrl: "", needsProductPhoto: true };
}

export function auditCatalogPhotoUniqueness(items: ProductItem[]) {
  const seen = new Map<string, string[]>();
  let verifiedPhotoCount = 0;
  let needsPhotoCount = 0;
  for (const p of items) {
    if (p.imageUrl && p.imageUrl.trim()) {
      verifiedPhotoCount++;
      const list = seen.get(p.imageUrl) || [];
      list.push(p.sku);
      seen.set(p.imageUrl, list);
    } else {
      needsPhotoCount++;
    }
  }
  const duplicates = Array.from(seen.entries())
    .filter(([, skus]) => skus.length > 1)
    .map(([imageUrl, skus]) => ({ imageUrl, skus }));
  return {
    totalProducts: items.length,
    verifiedPhotoCount,
    needsPhotoCount,
    duplicateCount: duplicates.length,
    duplicates,
  };
}

function buildAllCatalogProducts(): ProductItem[] {
  const result: ProductItem[] = [];
  let seq = 1;

  for (const bp of BLUEPRINTS) {
    // 10 Genuine OEM per category
    bp.oemSpecs.forEach((item, idx) => {
      const sku = `${bp.binPrefix}-OEM-${String(idx + 1).padStart(2, "0")}-${item.make.slice(0, 3).toUpperCase()}`;
      const phys = 6 + ((seq * 5) % 24);
      const res = seq % 4 === 0 ? 2 : seq % 3 === 0 ? 1 : 0;
      const fit: FitmentRecord = {
        make: item.make,
        model: item.model,
        yearFrom: item.yFrom,
        yearTo: item.yTo,
        state: "Exact Fit",
        note: item.note || `Suku cadang resmi pabrik ${item.make} untuk ${item.model} (${item.yFrom}–${item.yTo}).`,
        reviewer: item.make === "Ducati" || item.make === "Aprilia" ? "Hendra Wijaya" : item.make === "BMW Motorrad" ? "Rizky Al-Habsyi" : "Dimas Saputra",
        verifiedAt: "2026-12-18",
      };
      const photoMeta = resolveUniqueProductImage(sku);
      result.push({
        id: `prd-${seq}`,
        sku,
        name: item.name,
        brand: `${item.make} Genuine`,
        featuredForMake: item.make,
        category: bp.category,
        subcategory: item.sub,
        type: "Genuine OEM",
        price: item.price,
        imageUrl: photoMeta.imageUrl,
        needsProductPhoto: photoMeta.needsProductPhoto,
        description: `${item.name} asli pabrikan ${item.make} dirancang mengikuti toleransi presisi dan standar keselamatan ${item.model}.`,
        specs: [item.spec, `Klasifikasi: Genuine OEM ${item.make}`, `Kompatibel: ${item.make} ${item.model} (${item.yFrom}–${item.yTo})`],
        warrantyLabel: "Keaslian Genuine OEM Terjamin • Garansi Pasang 3×24 Jam",
        warehouseBin: `RAK-${bp.binPrefix}0${(idx % 4) + 1}`,
        physicalStock: phys,
        reservedStock: res,
        allocatedStock: 0,
        reorderLevel: 3,
        safetyCritical: bp.safetyCritical,
        fitments: [fit],
      });
      seq++;
    });

    // 10 Aftermarket per category
    bp.aftermarketSpecs.forEach((item, idx) => {
      const sku = `${bp.binPrefix}-AFT-${String(idx + 1).padStart(2, "0")}-${item.brand.slice(0, 3).toUpperCase()}`;
      const phys = 4 + ((seq * 3) % 18);
      const res = seq % 5 === 0 ? 2 : seq % 2 === 0 ? 1 : 0;
      const fit: FitmentRecord = {
        make: item.make,
        model: item.model,
        yearFrom: item.yFrom,
        yearTo: item.yTo,
        state: item.cond ? "Compatible with Conditions" : "Exact Fit",
        note: item.cond || `Terverifikasi kompatibel untuk ${item.make} ${item.model} (${item.yFrom}–${item.yTo}).`,
        reviewer: item.make === "BMW Motorrad" ? "Rizky Al-Habsyi" : item.make === "Kawasaki" ? "Dimas Saputra" : "Hendra Wijaya",
        verifiedAt: "2026-12-20",
      };
      const photoMeta = resolveUniqueProductImage(sku);
      result.push({
        id: `prd-${seq}`,
        sku,
        name: item.name,
        brand: item.brand,
        featuredForMake: item.make,
        category: bp.category,
        subcategory: item.sub,
        type: "Aftermarket",
        price: item.price,
        imageUrl: photoMeta.imageUrl,
        needsProductPhoto: photoMeta.needsProductPhoto,
        description: `Produk aftermarket resmi ${item.brand} kategori ${bp.category} (${item.sub}) dengan spesifikasi terverifikasi untuk ${item.make} ${item.model}.`,
        specs: [item.spec, `Produsen: ${item.brand} (Distributor Resmi)`, `Subkategori: ${item.sub}`],
        warrantyLabel: "Garansi Resmi Distributor • Pemasangan Terkalibrasi",
        warehouseBin: `RAK-${bp.binPrefix}1${(idx % 4) + 1}`,
        physicalStock: phys,
        reservedStock: res,
        allocatedStock: 0,
        reorderLevel: 2,
        safetyCritical: bp.safetyCritical,
        fitments: [fit],
      });
      seq++;
    });

    // 8 Manufacturer-Specific Modification products per category (2 per make)
    bp.modSpecs.forEach((item, idx) => {
      const sku = `${bp.binPrefix}-MOD-${String(idx + 1).padStart(2, "0")}-${item.make.slice(0, 3).toUpperCase()}`;
      const phys = 2 + (seq % 6);
      const res = seq % 3 === 0 ? 1 : 0;
      const fit: FitmentRecord = {
        make: item.make,
        model: item.model,
        yearFrom: item.yFrom,
        yearTo: item.yTo,
        state: "Compatible with Conditions",
        note: item.cond,
        reviewer: "Hendra Wijaya",
        verifiedAt: "2026-12-22",
      };
      const photoMeta = resolveUniqueProductImage(sku);
      result.push({
        id: `prd-${seq}`,
        sku,
        name: item.name,
        brand: item.brand,
        featuredForMake: item.make,
        category: bp.category,
        subcategory: item.sub,
        type: "Modifikasi",
        price: item.price,
        imageUrl: photoMeta.imageUrl,
        needsProductPhoto: photoMeta.needsProductPhoto,
        description: `Komponen modifikasi performa ${item.brand} khusus karakteristik ${item.make} ${item.model} (${item.yFrom}–${item.yTo}). Bukan komponen universal.`,
        specs: [item.spec, `Catatan Instalasi: ${item.cond}`, `Khusus: ${item.make} ${item.model}`],
        warrantyLabel: "Garansi Pemasangan Bengkel 3×24 Jam • QA Kepala Mekanik",
        warehouseBin: `RAK-${bp.binPrefix}2${(idx % 3) + 1}`,
        physicalStock: phys,
        reservedStock: res,
        allocatedStock: 0,
        reorderLevel: 1,
        safetyCritical: bp.safetyCritical,
        fitments: [fit],
      });
      seq++;
    });
  }

  return result;
}

export const FULL_CATALOG_PRODUCTS: ProductItem[] = buildAllCatalogProducts();
