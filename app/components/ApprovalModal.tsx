"use client";

import React, { useState } from "react";
import {
  X,
  Copy,
  Check,
  Download,
  Printer,
  FileSpreadsheet,
  Gift,
} from "lucide-react";
import { formatBaht } from "../data/products";
import { CartItemDetail, CategorySummary } from "./CartDrawer";

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItemDetail[];
  categorySummaries: CategorySummary[];
  totalQty: number;
  totalAmount: number;
  targetBudget: number;
  onNotify: (message: string) => void;
}

export function ApprovalModal({
  isOpen,
  onClose,
  items,
  categorySummaries,
  totalQty,
  totalAmount,
  targetBudget,
  onNotify,
}: ApprovalModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const remaining = targetBudget - totalAmount;
  const isOverBudget = targetBudget > 0 && totalAmount > targetBudget;
  const dateStr = new Date().toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const buildLineSummary = () => {
    const lines: string[] = [
      "🎁 สรุปรายการของรางวัลจับฉลากปีใหม่",
      `📅 วันที่จัดทำ: ${dateStr} น.`,
      "━━━━━━━━━━━━━━━━━━━━",
    ];

    items.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. ${item.product.name}\n   จำนวน ${formatBaht(
          item.quantity
        )} ชิ้น x ${formatBaht(item.product.price)} = ${formatBaht(
          item.subtotal
        )} บาท`
      );
    });

    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("📊 สรุปแยกตามหมวดหมู่:");
    categorySummaries.forEach((cat) => {
      lines.push(
        `• ${cat.category}: ${formatBaht(cat.totalQty)} ชิ้น (${formatBaht(
          cat.subtotal
        )} บาท)`
      );
    });

    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push(`📦 จำนวนของรางวัลรวมทั้งหมด: ${formatBaht(totalQty)} ชิ้น (${items.length} รายการ)`);
    lines.push(`💰 ยอดรวมสุทธิทั้งสิ้น: ${formatBaht(totalAmount)} บาท`);
    lines.push(`🎯 งบประมาณเป้าหมาย: ${formatBaht(targetBudget)} บาท`);
    if (isOverBudget) {
      lines.push(`⚠️ เกินงบประมาณ: ${formatBaht(Math.abs(remaining))} บาท`);
    } else {
      lines.push(`✅ งบประมาณคงเหลือ: ${formatBaht(remaining)} บาท`);
    }

    return lines.join("\n");
  };

  const handleCopyForLine = async () => {
    const text = buildLineSummary();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify("คัดลอกข้อความสรุปสำหรับ LINE เรียบร้อยแล้ว");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback textarea copy
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      onNotify("คัดลอกข้อความสรุปสำหรับ LINE เรียบร้อยแล้ว");
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadCsv = () => {
    const escapeCsv = (val: string | number) => {
      const s = String(val);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const rows: (string | number)[][] = [
      ["ใบสรุปรายการอนุมัติของรางวัลจับฉลากปีใหม่"],
      [`วันที่จัดทำ: ${dateStr} น.`],
      [],
      ["ลำดับ", "รหัสสินค้า", "ชื่อรายการ", "หมวดหมู่", "ราคาต่อหน่วย (บาท)", "จำนวนที่สั่ง (ชิ้น)", "ราคารวม (บาท)"],
    ];

    items.forEach((item, idx) => {
      rows.push([
        idx + 1,
        `#${item.product.id}`,
        item.product.name,
        item.product.category,
        item.product.price,
        item.quantity,
        item.subtotal,
      ]);
    });

    rows.push([]);
    rows.push(["", "", "รวมทั้งสิ้น", "", "", totalQty, totalAmount]);
    rows.push(["", "", "งบประมาณเป้าหมาย", "", "", "", targetBudget]);
    rows.push([
      "",
      "",
      isOverBudget ? "เกินงบประมาณ" : "งบประมาณคงเหลือ",
      "",
      "",
      "",
      isOverBudget ? -Math.abs(remaining) : remaining,
    ]);

    rows.push([]);
    rows.push(["สรุปงบประมาณแยกตามหมวดหมู่", "จำนวนชิ้น", "ยอดรวม (บาท)"]);
    categorySummaries.forEach((cat) => {
      rows.push([cat.category, cat.totalQty, cat.subtotal]);
    });

    const csvContent =
      "\uFEFF" + rows.map((r) => r.map(escapeCsv).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const fileDate = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `new-year-lucky-draw-approval-${fileDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify("ดาวน์โหลดไฟล์ CSV / Excel เรียบร้อยแล้ว");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (Hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-gradient-to-r from-[#EE4D2D] to-[#FF6533] text-white shrink-0">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            <h2 className="font-bold text-base">
              ใบสรุปรายการอนุมัติของรางวัลจับฉลากปีใหม่
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Document Content */}
        <div
          id="approval-print-area"
          className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 bg-white"
        >
          {/* Formal Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#EE4D2D] pb-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-[#EE4D2D] shrink-0">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                  ใบสรุปรายการขออนุมัติจัดซื้อของรางวัลจับฉลากปีใหม่
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  New Year Lucky Draw Prize Selection Summary
                </p>
              </div>
            </div>
            <div className="text-xs text-slate-600 sm:text-right">
              <p className="font-medium text-slate-800">วันที่จัดทำเอกสาร</p>
              <p>{dateStr} น.</p>
            </div>
          </div>

          {/* KPI Summary Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
              <p className="text-[11px] text-slate-500">งบประมาณเป้าหมาย</p>
              <p className="text-base font-bold text-slate-800 mt-0.5">
                {formatBaht(targetBudget)} <span className="text-xs font-normal">บาท</span>
              </p>
            </div>
            <div className="rounded-xl border border-orange-200 p-3 bg-orange-50/70">
              <p className="text-[11px] text-[#EE4D2D]">ยอดรวมสุทธิทั้งสิ้น</p>
              <p className="text-base font-bold text-[#EE4D2D] mt-0.5">
                {formatBaht(totalAmount)} <span className="text-xs font-normal">บาท</span>
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isOverBudget
                  ? "border-red-200 bg-red-50/70"
                  : "border-emerald-200 bg-emerald-50/70"
              }`}
            >
              <p
                className={`text-[11px] ${
                  isOverBudget ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {isOverBudget ? "เกินงบประมาณ" : "งบประมาณคงเหลือ"}
              </p>
              <p
                className={`text-base font-bold mt-0.5 ${
                  isOverBudget ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {isOverBudget ? "-" : ""}
                {formatBaht(Math.abs(remaining))}{" "}
                <span className="text-xs font-normal">บาท</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70">
              <p className="text-[11px] text-slate-500">จำนวนของรางวัลรวม</p>
              <p className="text-base font-bold text-slate-800 mt-0.5">
                {formatBaht(totalQty)}{" "}
                <span className="text-xs font-normal">
                  ชิ้น ({items.length} รายการ)
                </span>
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 text-xs border-b border-slate-200">
                  <th className="py-2.5 px-3 text-center w-12 font-semibold">
                    ลำดับ
                  </th>
                  <th className="py-2.5 px-3 text-left font-semibold">
                    ชื่อรายการสินค้า
                  </th>
                  <th className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                    ราคาต่อหน่วย
                  </th>
                  <th className="py-2.5 px-3 text-center font-semibold whitespace-nowrap">
                    จำนวนที่สั่ง
                  </th>
                  <th className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                    ราคารวม (บาท)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => (
                  <tr key={item.product.id} className="hover:bg-orange-50/30">
                    <td className="py-2.5 px-3 text-center text-xs text-slate-500 font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-slate-800 text-xs sm:text-sm leading-snug">
                        {item.product.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        หมวด: {item.product.category} (รหัส #{item.product.id})
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-right text-xs sm:text-sm text-slate-600 whitespace-nowrap">
                      {formatBaht(item.product.price)}
                    </td>
                    <td className="py-2.5 px-3 text-center text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap">
                      {formatBaht(item.quantity)} ชิ้น
                    </td>
                    <td className="py-2.5 px-3 text-right text-xs sm:text-sm font-bold text-slate-900 whitespace-nowrap">
                      {formatBaht(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-orange-50/80 border-t-2 border-[#EE4D2D]/30 font-bold text-slate-900">
                  <td colSpan={3} className="py-3 px-3 text-right text-sm">
                    ยอดรวมสุทธิทั้งสิ้น
                  </td>
                  <td className="py-3 px-3 text-center text-sm text-[#EE4D2D] whitespace-nowrap">
                    {formatBaht(totalQty)} ชิ้น
                  </td>
                  <td className="py-3 px-3 text-right text-base text-[#EE4D2D] whitespace-nowrap">
                    {formatBaht(totalAmount)} บาท
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Category Breakdown */}
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
              สรุปงบประมาณแยกตามหมวดหมู่
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {categorySummaries.map((cat) => (
                <div
                  key={cat.category}
                  className="flex items-center justify-between text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50"
                >
                  <div>
                    <p className="font-semibold text-slate-700">{cat.category}</p>
                    <p className="text-[11px] text-slate-500">
                      {formatBaht(cat.totalQty)} ชิ้น ({cat.percent.toFixed(1)}%)
                    </p>
                  </div>
                  <p className="font-bold text-slate-900">
                    {formatBaht(cat.subtotal)} บ.
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Signature Block (Great for Print / PDF) */}
          <div className="grid grid-cols-2 gap-8 pt-8 mt-4 border-t border-dashed border-slate-200 text-center text-xs text-slate-600">
            <div className="space-y-8">
              <p className="font-medium text-slate-700">ผู้จัดทำรายการ</p>
              <div className="space-y-1">
                <p>ลงชื่อ .......................................................</p>
                <p>( ....................................................... )</p>
                <p>วันที่ ........ / ........ / ............</p>
              </div>
            </div>
            <div className="space-y-8">
              <p className="font-medium text-slate-700">ผู้อนุมัติงบประมาณ</p>
              <div className="space-y-1">
                <p>ลงชื่อ .......................................................</p>
                <p>( ....................................................... )</p>
                <p>วันที่ ........ / ........ / ............</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Export Buttons (Hidden when printing) */}
        <div className="no-print bg-slate-50 border-t border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <p className="text-xs text-slate-500 hidden sm:block">
            พร้อมส่งต่อให้ผู้บริหารอนุมัติหรือฝ่ายจัดซื้อทันที
          </p>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleCopyForLine}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05B34C] text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  คัดลอกแล้ว!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  คัดลอกส่ง LINE
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              ดาวน์โหลด CSV / Excel
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EE4D2D] hover:bg-[#D93F21] text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ / บันทึก PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
