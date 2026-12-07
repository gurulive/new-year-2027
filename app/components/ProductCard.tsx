"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  Camera,
  Crown,
  Check,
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

  const isGrandPrize = product.price > 10000;
  const catStyle = CATEGORY_STYLES[product.category];
  const imageSrc = !imgError ? customImage || product.defaultImageUrl : undefined;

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
      className={`group bg-white rounded-xl overflow-hidden flex flex-col transition-all duration-200 border ${
        quantity > 0
          ? "border-[#EE4D2D] ring-2 ring-[#EE4D2D]/15 shadow-md"
          : "border-slate-200/80 hover:border-[#EE4D2D]/50 hover:shadow-md shadow-xs"
      }`}
    >
      {/* Image / Icon Area */}
      <div
        className={`relative aspect-square w-full overflow-hidden bg-white border-b border-slate-100 select-none ${
          isDragging ? "ring-2 ring-inset ring-[#EE4D2D] bg-orange-50" : ""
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
            className="w-full h-full object-contain bg-white p-3 transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <ProductIcon iconKind={product.iconKind} category={product.category} />
        )}

        {/* Top-left Badges */}
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1 z-10">
          <span className="text-[11px] font-semibold bg-slate-900/75 text-white px-2 py-0.5 rounded-md backdrop-blur-xs">
            #{product.id}
          </span>
          {isGrandPrize && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-gradient-to-r from-[#D0011B] to-[#EE4D2D] text-white px-2 py-0.5 rounded-md shadow-sm">
              <Crown className="w-3 h-3 text-amber-300 fill-amber-300" />
              รางวัลใหญ่
            </span>
          )}
        </div>

        {/* Selected indicator badge */}
        {quantity > 0 && (
          <div className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 bg-[#EE4D2D] text-white text-[11px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
            <Check className="w-3 h-3 stroke-[3]" />
            เลือกแล้ว {quantity} ชิ้น
          </div>
        )}

        {/* Top-right Edit Image Button */}
        <button
          type="button"
          onClick={() => onOpenImageModal(product)}
          className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 bg-white/90 hover:bg-white text-slate-600 hover:text-[#EE4D2D] border border-slate-200/80 px-2 py-1 rounded-lg text-[11px] font-medium shadow-xs transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          title="อัปโหลดหรือวางลิงก์รูปภาพสินค้า"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>รูปภาพ</span>
        </button>

        {isDragging && (
          <div className="absolute inset-0 z-20 bg-[#EE4D2D]/15 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-white text-[#EE4D2D] text-xs font-semibold px-3 py-1.5 rounded-full shadow">
              วางรูปภาพที่นี่
            </span>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-3.5 flex flex-col flex-1">
        <div className="mb-1.5">
          <span
            className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full ${catStyle.badgeBg} ${catStyle.badgeText}`}
          >
            {product.category}
          </span>
        </div>

        <h3
          className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2 min-h-[2.5rem]"
          title={product.name}
        >
          {product.name}
        </h3>

        <p
          className="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[2rem] leading-relaxed"
          title={product.spec}
        >
          {product.spec}
        </p>

        {/* Price & Action */}
        <div className="mt-auto pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-semibold text-[#EE4D2D]">฿</span>
              <span className="text-lg font-bold text-[#EE4D2D] tracking-tight">
                {formatBaht(product.price)}
              </span>
              <span className="text-[11px] text-slate-400">บาท</span>
            </div>
            {quantity > 0 && (
              <span className="text-[11px] font-medium text-slate-500">
                รวม{" "}
                <span className="text-slate-800 font-semibold">
                  {formatBaht(product.price * quantity)}
                </span>
              </span>
            )}
          </div>

          {quantity === 0 ? (
            <button
              type="button"
              onClick={() => onSetQuantity(product.id, 1)}
              className="w-full py-2 px-3 rounded-lg bg-[#EE4D2D] hover:bg-[#D93F21] active:scale-[0.99] text-white text-sm font-medium flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              ใส่ตะกร้า
            </button>
          ) : (
            <div className="flex items-center justify-between border border-[#EE4D2D] rounded-lg overflow-hidden bg-orange-50/40">
              <button
                type="button"
                onClick={() => onSetQuantity(product.id, Math.max(0, quantity - 1))}
                className="w-10 h-9 flex items-center justify-center text-[#EE4D2D] hover:bg-[#EE4D2D] hover:text-white transition cursor-pointer"
                aria-label="ลดจำนวน"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={0}
                max={999}
                value={quantity}
                onChange={handleQtyInput}
                aria-label="จำนวนชิ้น"
                className="w-full h-9 text-center text-sm font-bold text-[#EE4D2D] bg-white focus:outline-none border-x border-[#EE4D2D]/25"
              />
              <button
                type="button"
                onClick={() => onSetQuantity(product.id, Math.min(999, quantity + 1))}
                className="w-10 h-9 flex items-center justify-center text-[#EE4D2D] hover:bg-[#EE4D2D] hover:text-white transition cursor-pointer"
                aria-label="เพิ่มจำนวน"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
