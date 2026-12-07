import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
  display: "swap",
});

export const metadata: Metadata = {
  title: "แค็ตตาล็อกเลือกของรางวัลจับฉลากปีใหม่ | New Year Lucky Draw Selection",
  description:
    "ระบบเลือกของรางวัลจับฉลากปีใหม่สไตล์ร้านค้าออนไลน์ พร้อมคำนวณงบประมาณเรียลไทม์ สรุปรายการแยกตามหมวดหมู่ และออกใบอนุมัติ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={prompt.variable}>
      <body className="font-sans antialiased bg-[#F5F5F5] text-slate-800 min-h-screen selection:bg-[#EE4D2D]/15 selection:text-[#EE4D2D]">
        {children}
      </body>
    </html>
  );
}
