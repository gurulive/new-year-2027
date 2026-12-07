export type Category =
  | "ทั้งหมด"
  | "ทองคำ"
  | "ทีวี & เครื่องเสียง"
  | "มือถือ & แท็บเล็ต & โน้ตบุ๊ก"
  | "สมาร์ทวอทช์"
  | "เครื่องใช้ไฟฟ้าในบ้าน"
  | "ไลฟ์สไตล์ & สุขภาพ";

export type ProductCategory = Exclude<Category, "ทั้งหมด">;

export type IconKind =
  | "gold"
  | "laptop"
  | "tv"
  | "phone"
  | "tablet"
  | "watch"
  | "air"
  | "speaker"
  | "juicer"
  | "vacuum"
  | "fan"
  | "dehumidifier"
  | "airfryer"
  | "pot"
  | "washer"
  | "dryer"
  | "coffee"
  | "bike"
  | "scooter"
  | "shaver"
  | "headphones"
  | "soundbar"
  | "massager";

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  price: number;
  spec: string;
  iconKind: IconKind;
  defaultImageUrl?: string;
}

export const CATEGORIES: Category[] = [
  "ทั้งหมด",
  "ทองคำ",
  "ทีวี & เครื่องเสียง",
  "มือถือ & แท็บเล็ต & โน้ตบุ๊ก",
  "สมาร์ทวอทช์",
  "เครื่องใช้ไฟฟ้าในบ้าน",
  "ไลฟ์สไตล์ & สุขภาพ",
];

export const CATEGORY_STYLES: Record<
  ProductCategory,
  {
    bg: string;
    iconColor: string;
    badgeBg: string;
    badgeText: string;
    accent: string;
  }
> = {
  ทองคำ: {
    bg: "from-amber-50 via-yellow-50 to-orange-100",
    iconColor: "text-amber-600",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
    accent: "#D97706",
  },
  "ทีวี & เครื่องเสียง": {
    bg: "from-slate-50 via-indigo-50 to-blue-100",
    iconColor: "text-indigo-600",
    badgeBg: "bg-indigo-100",
    badgeText: "text-indigo-800",
    accent: "#4F46E5",
  },
  "มือถือ & แท็บเล็ต & โน้ตบุ๊ก": {
    bg: "from-sky-50 via-cyan-50 to-blue-100",
    iconColor: "text-sky-600",
    badgeBg: "bg-sky-100",
    badgeText: "text-sky-800",
    accent: "#0284C7",
  },
  สมาร์ทวอทช์: {
    bg: "from-rose-50 via-pink-50 to-fuchsia-100",
    iconColor: "text-rose-600",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-800",
    accent: "#E11D48",
  },
  เครื่องใช้ไฟฟ้าในบ้าน: {
    bg: "from-orange-50 via-amber-50 to-red-50",
    iconColor: "text-orange-600",
    badgeBg: "bg-orange-100",
    badgeText: "text-orange-800",
    accent: "#EA580C",
  },
  "ไลฟ์สไตล์ & สุขภาพ": {
    bg: "from-emerald-50 via-teal-50 to-green-100",
    iconColor: "text-emerald-600",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-800",
    accent: "#059669",
  },
};

// เรียงลำดับจากราคาแพงที่สุดไปหาราคาถูกที่สุด (High to Low)
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "ทองคำ 2 บาท (ราคา ณ วันที่ 4 ธ.ค. 69)",
    category: "ทองคำ",
    price: 117750,
    spec: "ทองคำแท่ง/รูปพรรณ น้ำหนัก 2 บาท อ้างอิงราคา ณ วันที่ 4 ธ.ค. 69",
    iconKind: "gold",
    defaultImageUrl: "/products/item-1.png",
  },
  {
    id: 2,
    name: "ทองคำ 1 บาท (ราคา ณ วันที่ 4 ธ.ค. 69)",
    category: "ทองคำ",
    price: 58850,
    spec: "ทองคำแท่ง/รูปพรรณ น้ำหนัก 1 บาท อ้างอิงราคา ณ วันที่ 4 ธ.ค. 69",
    iconKind: "gold",
    defaultImageUrl: "/products/item-2.png",
  },
  {
    id: 3,
    name: "ทองคำ 50 สตางค์ (ราคา ณ วันที่ 4 ธ.ค. 69)",
    category: "ทองคำ",
    price: 29425,
    spec: "ทองคำแท่ง/รูปพรรณ น้ำหนัก 50 สตางค์ อ้างอิงราคา ณ วันที่ 4 ธ.ค. 69",
    iconKind: "gold",
    defaultImageUrl: "/products/item-3.png",
  },
  {
    id: 4,
    name: "LENOVO Notebook Lenovo 500e Chromebook Gen 4s 83L5S07100 (Grey)",
    category: "มือถือ & แท็บเล็ต & โน้ตบุ๊ก",
    price: 12990,
    spec: 'จอ 11.6" HD IPS, Intel N100, RAM 8GB, eMMC 128GB, Chrome OS, พับ 360 องศา',
    iconKind: "laptop",
    defaultImageUrl: "/products/item-4.jpg",
  },
  {
    id: 5,
    name: "ทีวี V6C Google TV 55 นิ้ว 4K LED รุ่น 55V6C ปี 2025",
    category: "ทีวี & เครื่องเสียง",
    price: 10990,
    spec: "หน้าจอ 55 นิ้ว ความละเอียด 4K LED ระบบ Google TV รุ่นปี 2025",
    iconKind: "tv",
    defaultImageUrl: "/products/item-5.jpg",
  },
  {
    id: 6,
    name: "ทีวี TCL QLED 50 นิ้ว Full HD 2K Google TV รุ่น 50S5K",
    category: "ทีวี & เครื่องเสียง",
    price: 8690,
    spec: "หน้าจอ QLED 50 นิ้ว Full HD 2K ระบบ Google TV สีสันคมชัด",
    iconKind: "tv",
    defaultImageUrl: "/products/item-6.jpg",
  },
  {
    id: 7,
    name: "TCL QLED Google TV 43 นิ้ว Full HD รุ่น 43S5K สมาร์ททีวี 43 นิ้ว",
    category: "ทีวี & เครื่องเสียง",
    price: 6990,
    spec: "หน้าจอ QLED 43 นิ้ว Full HD ระบบ Google TV สมาร์ททีวี",
    iconKind: "tv",
    defaultImageUrl: "/products/item-7.jpg",
  },
  {
    id: 8,
    name: "โทรศัพท์ OPPO A6",
    category: "มือถือ & แท็บเล็ต & โน้ตบุ๊ก",
    price: 6499,
    spec: "สมาร์ทโฟน OPPO A6 ดีไซน์ทันสมัย ใช้งานลื่นไหลครบทุกฟังก์ชัน",
    iconKind: "phone",
    defaultImageUrl: "/products/item-8.png",
  },
  {
    id: 9,
    name: "Tablet TCL TAB A1 Plus",
    category: "มือถือ & แท็บเล็ต & โน้ตบุ๊ก",
    price: 6490,
    spec: "แท็บเล็ตจอใหญ่ TCL TAB A1 Plus เหมาะทั้งทำงานและดูความบันเทิง",
    iconKind: "tablet",
    defaultImageUrl: "/products/item-9.jpg",
  },
  {
    id: 10,
    name: "TCL เครื่องอบผ้าฝาหน้า (4 kg) รุ่น WT04KFDYW",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 5990,
    spec: "เครื่องอบผ้าฝาหน้าความจุ 4 กก. กะทัดรัด ผ้าแห้งไว รุ่น WT04KFDYW",
    iconKind: "dryer",
    defaultImageUrl: "/products/item-26.jpg",
  },
  {
    id: 11,
    name: "Haier เครื่องซักผ้าฝาบน 8 kg รุ่น HWM80-316S6",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 5490,
    spec: "ความจุถังซัก 8 กก. ฝาบน ใช้งานทนทาน ประหยัดน้ำ รุ่น HWM80-316S6",
    iconKind: "washer",
    defaultImageUrl: "/products/item-25.jpg",
  },
  {
    id: 12,
    name: "โทรศัพท์มือถือ VIVO Y18",
    category: "มือถือ & แท็บเล็ต & โน้ตบุ๊ก",
    price: 4499,
    spec: "สมาร์ทโฟน VIVO Y18 แบตอึด ใช้งานทั่วไปและโซเชียลได้ครบครัน",
    iconKind: "phone",
    defaultImageUrl: "/products/item-13.jpg",
  },
  {
    id: 13,
    name: "เครื่องกรองอากาศ PHILIPS PureProtect Mini 900 Series (65 ตร.ม., สีขาว) รุ่น AC0920/10",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 3990,
    spec: "รองรับพื้นที่สูงสุด 65 ตร.ม. สีขาว กรองฝุ่น PM2.5 รุ่น AC0920/10",
    iconKind: "air",
    defaultImageUrl: "/products/item-14.jpg",
  },
  {
    id: 14,
    name: "Sony Float Run หูฟังไร้สายสำหรับออกกำลังกาย",
    category: "ทีวี & เครื่องเสียง",
    price: 3690,
    spec: "หูฟังไร้สายแบบ Off-Ear สวมใส่สบาย ไม่อุดหู เหมาะสำหรับสายวิ่ง",
    iconKind: "headphones",
    defaultImageUrl: "/products/item-31.png",
  },
  {
    id: 15,
    name: "AIWA ลำโพงพกพาบลูทูธ (80 วัตต์, สีดำ) รุ่น MI-X155 RETRO PLUS PRO",
    category: "ทีวี & เครื่องเสียง",
    price: 3290,
    spec: "กำลังขับ 80 วัตต์ ดีไซน์ Retro สีดำ เชื่อมต่อบลูทูธพกพาสะดวก",
    iconKind: "speaker",
    defaultImageUrl: "/products/item-15.jpg",
  },
  {
    id: 16,
    name: "LG ซาวด์บาร์ (2.0 CH, 50 วัตต์) รุ่น S20A.CTHALLK",
    category: "ทีวี & เครื่องเสียง",
    price: 2990,
    spec: "ระบบเสียง 2.0 CH กำลังขับ 50 วัตต์ ยกระดับเสียงทีวี รุ่น S20A",
    iconKind: "soundbar",
    defaultImageUrl: "/products/item-32.jpg",
  },
  {
    id: 17,
    name: "เครื่องดูดฝุ่นพลังไซโคลน รุ่น SVC-1016 ดูดไรฝุ่น, ดูดฝุ่นผงขนาดเล็ก",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 2900,
    spec: "ระบบดูดพลังไซโคลน รุ่น SVC-1016 ดูดไรฝุ่นและฝุ่นผงขนาดเล็ก",
    iconKind: "vacuum",
    defaultImageUrl: "/products/item-17.jpg",
  },
  {
    id: 18,
    name: "พัดลมทาวเวอร์ Haier-HSF-ED1102-White",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 2735,
    spec: "พัดลมทาวเวอร์ประหยัดพื้นที่ ดีไซน์มินิมอล สีขาว รุ่น HSF-ED1102",
    iconKind: "fan",
    defaultImageUrl: "/products/item-18.jpg",
  },
  {
    id: 19,
    name: "SKG เครื่องนวดคอและไหล่ (สีเทา) รุ่น H5 Mini",
    category: "ไลฟ์สไตล์ & สุขภาพ",
    price: 2699,
    spec: "เครื่องนวดผ่อนคลายคอ บ่า ไหล่ สีเทา ขนาดกะทัดรัด รุ่น H5 Mini",
    iconKind: "massager",
    defaultImageUrl: "/products/item-33.jpg",
  },
  {
    id: 20,
    name: "พัดลมเคลื่อนย้าย OSUKA พัดลมไร้สาย 9 นิ้ว รุ่น OCF762",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 2690,
    spec: "พัดลมไร้สายขนาด 9 นิ้ว พกพาเคลื่อนย้ายสะดวก รุ่น OCF762",
    iconKind: "fan",
    defaultImageUrl: "/products/item-19.jpg",
  },
  {
    id: 21,
    name: "จักรยานพับ HERO รุ่น ODESSY สีเขียวทหาร 7 เกียร์ SHIMANO",
    category: "ไลฟ์สไตล์ & สุขภาพ",
    price: 2570,
    spec: "จักรยานพับได้ สีเขียวทหาร ชุดเกียร์ SHIMANO 7 สปีด พกพาง่าย",
    iconKind: "bike",
    defaultImageUrl: "/products/item-28.png",
  },
  {
    id: 22,
    name: "Tefal เครื่องดูดฝุ่นแบบกล่อง Swift Power Cyclonic 2100 วัตต์ 1.2 ลิตร (สีขาว) รุ่น TW2947",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 2490,
    spec: "กำลังไฟ 2100 วัตต์ กล่องเก็บฝุ่น 1.2 ลิตร สีขาว รุ่น TW2947",
    iconKind: "vacuum",
    defaultImageUrl: "/products/item-23.jpg",
  },
  {
    id: 23,
    name: "สกู๊ตเตอร์ไฟฟ้า Electric Scooter 24V ไฟหน้า LED มอเตอร์ 250W รองรับน้ำหนัก 150 กก.",
    category: "ไลฟ์สไตล์ & สุขภาพ",
    price: 2199,
    spec: "แบตเตอรี่ 24V มอเตอร์ 250W ไฟหน้า LED รองรับน้ำหนักสูงสุด 150 กก.",
    iconKind: "scooter",
    defaultImageUrl: "/products/item-29.jpg",
  },
  {
    id: 24,
    name: "เครื่องลดความชื้น Simplus ขนาด 550ml/D ความจุ 2.5L รุ่น LiteDry C7 CUSH007",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 2109,
    spec: "ลดความชื้น 550 มล./วัน ถังเก็บน้ำจุ 2.5 ลิตร รุ่น LiteDry C7",
    iconKind: "dehumidifier",
    defaultImageUrl: "/products/item-20.jpg",
  },
  {
    id: 25,
    name: "Electrolux 600 Series เครื่องชงกาแฟแบบดริป (1000 วัตต์, 1.25 ลิตร) รุ่น E6CM1-700W",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 1990,
    spec: "กำลังไฟ 1000 วัตต์ เหยือกจุ 1.25 ลิตร ชงกาแฟหอมกรุ่น รุ่น E6CM1-700W",
    iconKind: "coffee",
    defaultImageUrl: "/products/item-27.jpg",
  },
  {
    id: 26,
    name: "PHILIPS หม้อทอดไร้น้ำมัน 1000 series (1300 วัตต์, 3.2 ลิตร, สีดำ) รุ่น NA110/00",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 1988,
    spec: "กำลังไฟ 1300 วัตต์ ความจุ 3.2 ลิตร สีดำ ทำอาหารเพื่อสุขภาพ",
    iconKind: "airfryer",
    defaultImageUrl: "/products/item-22.jpg",
  },
  {
    id: 27,
    name: "Redmi Watch 5 Lite สมาร์ทวอทช์ (40mm., ตัวเรือนสี Light Gold)",
    category: "สมาร์ทวอทช์",
    price: 1749,
    spec: "ขนาด 40 มม. ตัวเรือนสี Light Gold ติดตามสุขภาพและออกกำลังกาย",
    iconKind: "watch",
    defaultImageUrl: "/products/item-10.jpg",
  },
  {
    id: 28,
    name: "XIAOMI Band 10 สมาร์ทวอทช์ (สี Midnight Black) รุ่น BHR07PYGL",
    category: "สมาร์ทวอทช์",
    price: 1539,
    spec: "สายรัดข้อมืออัจฉริยะสี Midnight Black รุ่น BHR07PYGL",
    iconKind: "watch",
    defaultImageUrl: "/products/item-11.jpg",
  },
  {
    id: 29,
    name: "Tefal Frutelia เครื่องสกัดน้ำผลไม้ (350 วัตต์, 0.95 ลิตร) รุ่น ZE3701",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 1490,
    spec: "กำลังไฟ 350 วัตต์ โถจุ 0.95 ลิตร สกัดน้ำผลไม้สดได้รวดเร็ว",
    iconKind: "juicer",
    defaultImageUrl: "/products/item-16.jpg",
  },
  {
    id: 30,
    name: "PHILIPS เครื่องโกนหนวด รุ่น S1103/02",
    category: "ไลฟ์สไตล์ & สุขภาพ",
    price: 990,
    spec: "เครื่องโกนหนวดไฟฟ้า PHILIPS โกนเกลี้ยงเกลา ถนอมผิว รุ่น S1103/02",
    iconKind: "shaver",
    defaultImageUrl: "/products/item-30.png",
  },
  {
    id: 31,
    name: "XIAOMI Band 9 Active สมาร์ทวอทช์ (สีชมพู) รุ่น BHR9917GL",
    category: "สมาร์ทวอทช์",
    price: 899,
    spec: "สายรัดข้อมืออัจฉริยะน้ำหนักเบา สีชมพู รุ่น BHR9917GL",
    iconKind: "watch",
    defaultImageUrl: "/products/item-12.jpg",
  },
  {
    id: 32,
    name: "HANABISHI หม้อสุกี้อเนกประสงค์ (1300 วัตต์, 3 ลิตร, สีขาว) รุ่น PS-305",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 799,
    spec: "กำลังไฟ 1300 วัตต์ ความจุ 3 ลิตร สีขาว ต้ม ผัด แกง ทอดครบในใบเดียว",
    iconKind: "pot",
    defaultImageUrl: "/products/item-24.jpg",
  },
  {
    id: 33,
    name: "พัดลมมือถือ JisuLife รุ่น 10 S",
    category: "เครื่องใช้ไฟฟ้าในบ้าน",
    price: 699,
    spec: "พัดลมพกพาขนาดกะทัดรัด ลมแรง แบตเตอรี่ใช้งานได้นาน รุ่น 10 S",
    iconKind: "fan",
    defaultImageUrl: "/products/item-21.jpg",
  },
];

export function formatBaht(amount: number): string {
  return Number(amount).toLocaleString("th-TH");
}
