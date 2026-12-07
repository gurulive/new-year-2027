"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Link as LinkIcon, Upload, RotateCcw, Image as ImageIcon } from "lucide-react";
import { Product } from "../data/products";

interface ImageModalProps {
  product: Product | null;
  currentImage?: string;
  onClose: () => void;
  onSave: (productId: number, imageUrl: string | null) => void;
}

export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("ไม่สามารถโหลดไฟล์ได้"));
    reader.readAsDataURL(file);
  });
}

export function ImageModal({
  product,
  currentImage,
  onClose,
  onSave,
}: ImageModalProps) {
  const [urlInput, setUrlInput] = useState(currentImage ?? "");
  const [preview, setPreview] = useState<string | null>(currentImage ?? null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUrlInput(currentImage ?? "");
    setPreview(currentImage ?? null);
    setError(null);
  }, [product, currentImage]);

  useEffect(() => {
    if (!product) return;
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            try {
              const dataUrl = await compressImageFile(file);
              setPreview(dataUrl);
              setUrlInput("");
              setError(null);
            } catch {
              setError("ไม่สามารถวางรูปภาพได้");
            }
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [product]);

  if (!product) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setPreview(dataUrl);
      setUrlInput("");
      setError(null);
    } catch {
      setError("ไฟล์รูปภาพไม่ถูกต้อง กรุณาลองใหม่");
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setPreview(trimmed);
    setError(null);
  };

  const handleSave = () => {
    const finalImg = preview || urlInput.trim() || null;
    onSave(product.id, finalImg);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-[#EE4D2D] to-[#FF6533] text-white">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            <h3 className="font-semibold text-base">ตั้งค่ารูปภาพสินค้า</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600 line-clamp-2 font-medium bg-orange-50/70 border border-orange-100 px-3 py-2 rounded-lg">
            #{product.id} {product.name}
          </p>

          {/* Preview Area */}
          <div className="w-full h-44 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden relative">
            {preview ? (
              <img
                src={preview}
                alt={product.name}
                className="w-full h-full object-contain bg-white"
                onError={() =>
                  setError("ไม่สามารถโหลดรูปจากลิงก์นี้ได้ กรุณาตรวจสอบ URL")
                }
              />
            ) : (
              <div className="text-center text-slate-400 px-4">
                <ImageIcon className="w-10 h-10 mx-auto mb-1.5 opacity-60" />
                <p className="text-xs">
                  อัปโหลดไฟล์, วางลิงก์ URL หรือกด Ctrl+V เพื่อวางรูปภาพ
                </p>
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-1.5 rounded-lg">
              {error}
            </p>
          )}

          {/* URL input */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              วางลิงก์รูปภาพ (Image URL)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyUrl()}
                  placeholder="https://example.com/product.jpg"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#EE4D2D] focus:ring-2 focus:ring-[#EE4D2D]/15"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyUrl}
                className="px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition cursor-pointer shrink-0"
              >
                ดูตัวอย่าง
              </button>
            </div>
          </div>

          {/* Upload File button */}
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 border border-orange-200 bg-orange-50 hover:bg-orange-100/80 text-[#EE4D2D] rounded-lg text-sm font-medium transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              อัปโหลดรูปจากเครื่อง
            </button>
            {currentImage && (
              <button
                type="button"
                onClick={() => {
                  onSave(product.id, null);
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-lg text-sm font-medium transition cursor-pointer"
                title="กลับไปใช้ไอคอนเริ่มต้น"
              >
                <RotateCcw className="w-4 h-4" />
                รีเซ็ต
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200/70 rounded-lg transition cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-sm font-semibold bg-[#EE4D2D] hover:bg-[#D93F21] text-white rounded-lg shadow-sm transition cursor-pointer"
          >
            บันทึกรูปภาพ
          </button>
        </div>
      </div>
    </div>
  );
}
