"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  Camera,
  Crown,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Product, CATEGORY_STYLES, formatBaht } from "../data/products";
import { ProductIcon } from "./ProductIcon";
import { compressImageFile } from "./ImageModal";

interface ProductCardProps {
  product: Product;
  quantity: number;
  customImage?: string;
  onSetQuantity: (productId: number, qty: number) => void;
  onOpenImageModal: (product: Product) => void;
  onQuickImageDrop: (productId: number, dataUrl: string) => void;
}

export function ProductCard({
  product,
  quantity,
  customImage,
  onSetQuantity,
  onOpenImageModal,
  onQuickImageDrop,
}: ProductCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showSpec, setShowSpec] = useState(false);

  const isGrandPrize = product.price > 10000;
  const catStyle = CATEGORY_STYLES[product.category];
  const imageSrc = !imgError
    ? customImage || product.defaultImageUrl
    : undefined;

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      try {
        const dataUrl = await compressImageFile(file);
        setImgError(false);
        onQuickImageDrop(product.id, dataUrl);
      } catch {
        // ignore invalid drop
      }
    }
  };

  const handleQtyInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    if (raw === "") {
      onSetQuantity(product.id, 0);
      return;
    }
    const parsed = Math.min(999, Math.max(0, parseInt(raw, 10)));
    onSetQuantity(product.id, parsed);
  };

  return (
    <div
      className={`group bg-white rounded-xl transition-all duration-150 border ${
        quantity > 0
          ? "border-[#EE4D2D] ring-1 ring-[#EE4D2D]/25 bg-orange-50/15 shadow-xs"
          : "border-slate-200/85 hover:border-[#EE4D2D]/50 hover:shadow-xs"
      }`}
    >
      {/* Main Compact 3-Column Horizontal Row */}
      <div className="flex flex-row items-center justify-between gap-2.5 p-2.5">
        {/* Left: Compact Square Thumbnail (64x64 mobile, 72x72 tablet/desktop) */}
        <div
          className={`relative w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0 rounded-lg overflow-hidden bg-white border border-slate-100 select-none ${
            isDragging ? "ring-2 ring-[#EE4D2D] bg-orange-50" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-contain bg-white p-1"
              onError={() => setImgError(true)}
            />
          ) : (
            <ProductIcon
              iconKind={product.iconKind}
              category={product.category}
              size="sm"
            />
          )}

          {/* Subtle camera icon on hover/tap to change image */}
          <button
            type="button"
            onClick={() => onOpenImageModal(product)}
            className="absolute bottom-0.5 right-0.5 p-1 rounded-md bg-white/90 hover:bg-white text-slate-500 hover:text-[#EE4D2D] border border-slate-200/80 shadow-2xs opacity-0 group-hover:opacity-100 focus:opacity-100 transition cursor-pointer"
            title="เปลี่ยนรูปภาพสินค้า"
            aria-label="เปลี่ยนรูปภาพสินค้า"
          >
            <Camera className="w-3 h-3" />
          </button>
        </div>

        {/* Center: Compact Product Info */}
        <div className="flex-1 min-w-0">
          {/* Top Inline Metadata Row */}
          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
              #{product.id}
            </span>
            {isGrandPrize && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-gradient-to-r from-[#D0011B] to-[#EE4D2D] text-white px-1.5 py-0.2 rounded">
                <Crown className="w-2.5 h-2.5 text-amber-300 fill-amber-300" />
                รางวัลใหญ่
              </span>
            )}
            <span
              className={`text-[10px] font-medium px-1.5 py-0.2 rounded truncate max-w-[120px] ${catStyle.badgeBg} ${catStyle.badgeText}`}
            >
              {product.category}
            </span>
          </div>

          {/* Product Name (Strict 2-line clamp) */}
          <h3
            className="text-[13px] sm:text-sm font-semibold text-slate-800 leading-snug line-clamp-2"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Price & Optional Subtotal / Spec Toggle */}
          <div className="flex items-center justify-between gap-2 mt-1">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-sm font-bold text-[#EE4D2D] tracking-tight">
                ฿{formatBaht(product.price)}
              </span>
              {quantity > 0 && (
                <span className="text-[11px] font-semibold text-slate-600 bg-orange-100/70 px-1.5 py-0.2 rounded">
                  รวม ฿{formatBaht(product.price * quantity)}
                </span>
              )}
            </div>

            {product.spec && (
              <button
                type="button"
                onClick={() => setShowSpec((prev) => !prev)}
                className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 hover:text-[#EE4D2D] transition cursor-pointer shrink-0"
                title="ดูรายละเอียดเพิ่มเติม"
              >
                <span>สเปก</span>
                {showSpec ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Right: Action Button / Compact Stepper (Thumb-friendly, vertically centered) */}
        <div className="shrink-0 flex items-center">
          {quantity === 0 ? (
            <button
              type="button"
              onClick={() => onSetQuantity(product.id, 1)}
              className="px-2.5 sm:px-3 py-2 rounded-lg bg-[#EE4D2D] hover:bg-[#D93F21] active:scale-95 text-white text-xs font-semibold inline-flex items-center gap-1 shadow-2xs transition cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
              <span>+ ใส่ตะกร้า</span>
            </button>
          ) : (
            <div className="inline-flex items-center h-8 border border-[#EE4D2D] rounded-lg overflow-hidden bg-white shadow-2xs">
              <button
                type="button"
                onClick={() =>
                  onSetQuantity(product.id, Math.max(0, quantity - 1))
                }
                className="w-7 h-8 flex items-center justify-center text-[#EE4D2D] hover:bg-[#EE4D2D] hover:text-white transition cursor-pointer"
                aria-label="ลดจำนวน"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                min={0}
                max={999}
                value={quantity}
                onChange={handleQtyInput}
                aria-label="จำนวนชิ้น"
                className="w-9 h-8 text-center text-xs font-bold text-[#EE4D2D] bg-orange-50/40 focus:bg-white focus:outline-none border-x border-[#EE4D2D]/25"
              />
              <button
                type="button"
                onClick={() =>
                  onSetQuantity(product.id, Math.min(999, quantity + 1))
                }
                className="w-7 h-8 flex items-center justify-center text-[#EE4D2D] hover:bg-[#EE4D2D] hover:text-white transition cursor-pointer"
                aria-label="เพิ่มจำนวน"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Spec Drawer (Hidden by default so rows stay compact) */}
      {showSpec && product.spec && (
        <div className="px-3 pb-2.5 pt-1.5 border-t border-slate-100 text-[11px] text-slate-600 bg-slate-50/60 rounded-b-xl flex items-center justify-between gap-2">
          <p className="leading-relaxed">{product.spec}</p>
          <button
            type="button"
            onClick={() => onOpenImageModal(product)}
            className="text-[11px] text-[#EE4D2D] hover:underline font-medium shrink-0 cursor-pointer"
          >
            เปลี่ยนรูป
          </button>
        </div>
      )}
    </div>
  );
}
