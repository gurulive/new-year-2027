"use client";

import React, { useState } from "react";
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  FileText,
  AlertTriangle,
  PieChart,
  Package,
  Image as ImageIcon,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import {
  Product,
  ProductCategory,
  CATEGORY_STYLES,
  formatBaht,
} from "../data/products";
import { ProductIcon } from "./ProductIcon";

export interface CartItemDetail {
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface CategorySummary {
  category: ProductCategory;
  itemCount: number;
  totalQty: number;
  subtotal: number;
  percent: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItemDetail[];
  categorySummaries: CategorySummary[];
  customImages: Record<number, string>;
  totalQty: number;
  totalAmount: number;
  targetBudget: number;
  onSetQuantity: (productId: number, qty: number) => void;
  onClearCart: () => void;
  onOpenApproval: () => void;
  onExportImage: () => void;
  isExportingImage: boolean;
  onNotify: (msg: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  categorySummaries,
  customImages,
  totalQty,
  totalAmount,
  targetBudget,
  onSetQuantity,
  onClearCart,
  onOpenApproval,
  onExportImage,
  isExportingImage,
  onNotify,
}: CartDrawerProps) {
  const [copiedText, setCopiedText] = useState(false);

  if (!isOpen) return null;

  const remaining = targetBudget - totalAmount;
  const isOverBudget = targetBudget > 0 && totalAmount > targetBudget;

  const handleCopySummary = async () => {
    if (items.length === 0) return;
    const dateStr = new Date().toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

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
    lines.push(
      `📦 จำนวนของรางวัลรวมทั้งหมด: ${formatBaht(totalQty)} ชิ้น (${items.length} รายการ)`
    );
    lines.push(`💰 ยอดรวมสุทธิทั้งสิ้น: ${formatBaht(totalAmount)} บาท`);
    lines.push(`🎯 งบประมาณเป้าหมาย: ${formatBaht(targetBudget)} บาท`);
    if (isOverBudget) {
      lines.push(`⚠️ เกินงบประมาณ: ${formatBaht(Math.abs(remaining))} บาท`);
    } else {
      lines.push(`✅ งบประมาณคงเหลือ: ${formatBaht(remaining)} บาท`);
    }

    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedText(true);
    onNotify("คัดลอกข้อความสรุปสำหรับ LINE เรียบร้อยแล้ว");
    setTimeout(() => setCopiedText(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#F7F7F7] h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#EE4D2D] to-[#FF6533] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5" />
            <div>
              <h2 className="font-bold text-base leading-tight">
                ตะกร้าของรางวัลที่เลือก
              </h2>
              <p className="text-xs text-white/85">
                {items.length} รายการ • รวม {formatBaht(totalQty)} ชิ้น
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs bg-white/15 hover:bg-white/25 text-white px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                ล้างตะกร้า
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 transition cursor-pointer"
              aria-label="ปิดตะกร้า"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200/70">
              <div className="w-16 h-16 rounded-full bg-orange-50 text-[#EE4D2D] flex items-center justify-center mx-auto mb-3">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="font-semibold text-slate-700 mb-1">
                ยังไม่มีของรางวัลในตะกร้า
              </h3>
              <p className="text-xs text-slate-500">
                เลือกของรางวัลจากหน้ารายการสินค้าเพื่อคำนวณงบประมาณแบบเรียลไทม์
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-2.5">
                {items.map(({ product, quantity, subtotal }) => {
                  const img = customImages[product.id] || product.defaultImageUrl;
                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-xl p-3 border border-slate-200/80 shadow-2xs flex gap-3"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                        {img ? (
                          <img
                            src={img}
                            alt={product.name}
                            className="w-full h-full object-contain bg-white p-1"
                          />
                        ) : (
                          <ProductIcon
                            iconKind={product.iconKind}
                            category={product.category}
                            size="sm"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                            <span className="text-slate-400 mr-1">#{product.id}</span>
                            {product.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onSetQuantity(product.id, 0)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded transition cursor-pointer shrink-0"
                            aria-label="ลบรายการนี้"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-500 mt-0.5">
                          ราคาต่อหน่วย: {formatBaht(product.price)} บาท
                        </p>

                        <div className="flex items-center justify-between gap-2 mt-2">
                          <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                onSetQuantity(product.id, Math.max(0, quantity - 1))
                              }
                              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-orange-50 hover:text-[#EE4D2D] transition cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              max={999}
                              value={quantity}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/[^0-9]/g, "");
                                const val =
                                  raw === ""
                                    ? 0
                                    : Math.min(999, Math.max(0, parseInt(raw, 10)));
                                onSetQuantity(product.id, val);
                              }}
                              className="w-10 h-7 text-center text-xs font-bold text-slate-800 focus:outline-none border-x border-slate-200"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onSetQuantity(product.id, Math.min(999, quantity + 1))
                              }
                              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-orange-50 hover:text-[#EE4D2D] transition cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-bold text-[#EE4D2D]">
                              ฿{formatBaht(subtotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Category Summary Card */}
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
                <div className="flex items-center gap-2 mb-3">
                  <PieChart className="w-4 h-4 text-[#EE4D2D]" />
                  <h3 className="text-sm font-bold text-slate-800">
                    สรุปงบประมาณแยกตามหมวดหมู่
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {categorySummaries.map((cat) => {
                    const style = CATEGORY_STYLES[cat.category];
                    return (
                      <div key={cat.category} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: style.accent }}
                            />
                            <span className="font-medium text-slate-700 truncate">
                              {cat.category}
                            </span>
                            <span className="text-slate-400 shrink-0">
                              ({formatBaht(cat.totalQty)} ชิ้น)
                            </span>
                          </div>
                          <span className="font-semibold text-slate-800 shrink-0 ml-2">
                            {formatBaht(cat.subtotal)} บาท
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.max(2, cat.percent)}%`,
                              backgroundColor: style.accent,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="bg-white border-t border-slate-200 p-4 space-y-3 shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
          {isOverBudget && (
            <div className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>
                เกินงบประมาณเป้าหมายอยู่{" "}
                <strong>{formatBaht(Math.abs(remaining))} บาท</strong>
              </span>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>งบประมาณเป้าหมาย</span>
              <span>{formatBaht(targetBudget)} บาท</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {isOverBudget ? "เกินงบประมาณ" : "งบประมาณคงเหลือ"}
              </span>
              <span
                className={`font-semibold ${
                  isOverBudget ? "text-red-600" : "text-emerald-600"
                }`}
              >
                {isOverBudget ? "-" : ""}
                {formatBaht(Math.abs(remaining))} บาท
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
              <div>
                <span className="text-sm font-semibold text-slate-700">
                  ยอดรวมสุทธิ
                </span>
                <span className="text-xs text-slate-400 ml-1.5">
                  ({formatBaht(totalQty)} ชิ้น)
                </span>
              </div>
              <span className="text-xl font-bold text-[#EE4D2D]">
                ฿{formatBaht(totalAmount)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={items.length === 0 || isExportingImage}
                onClick={onExportImage}
                className="w-full py-3 px-3 rounded-xl bg-[#06C755] hover:bg-[#05B34C] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                {isExportingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    กำลังสร้างรูป...
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    ส่งรูปภาพตะกร้าทั้งหมด
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={items.length === 0}
                onClick={handleCopySummary}
                className="w-full py-3 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    คัดลอกข้อความแล้ว!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" />
                    คัดลอกข้อความสรุป
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              disabled={items.length === 0}
              onClick={onOpenApproval}
              className="w-full py-2.5 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#D93F21] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              สรุปใบรายการอนุมัติ (Export / Print)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
