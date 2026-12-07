"use client";

import React, { useRef, useState, useCallback } from "react";
import { toBlob } from "html-to-image";
import {
  X,
  Copy,
  Check,
  Download,
  Share2,
  Image as ImageIcon,
  Gift,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { CATEGORY_STYLES, formatBaht } from "../data/products";
import { CartItemDetail, CategorySummary } from "./CartDrawer";

export interface ReceiptExportState {
  isGenerating: boolean;
  previewUrl: string | null;
  previewBlob: Blob | null;
}

interface ReceiptExporterProps {
  items: CartItemDetail[];
  categorySummaries: CategorySummary[];
  customImages: Record<number, string>;
  totalQty: number;
  totalAmount: number;
  targetBudget: number;
  onNotify: (msg: string) => void;
  children: (controls: {
    exportReceiptImage: () => Promise<void>;
    isGenerating: boolean;
  }) => React.ReactNode;
}

async function waitForAllImages(container: HTMLElement): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            if (typeof img.decode === "function") {
              img.decode().then(() => resolve()).catch(() => resolve());
            } else {
              resolve();
            }
            return;
          }
          const done = () => {
            img.removeEventListener("load", done);
            img.removeEventListener("error", done);
            if (typeof img.decode === "function") {
              img.decode().then(() => resolve()).catch(() => resolve());
            } else {
              resolve();
            }
          };
          img.addEventListener("load", done);
          img.addEventListener("error", done);
          // Safety timeout so a single broken external URL never hangs forever
          setTimeout(resolve, 4000);
        })
    )
  );
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function ReceiptExporter({
  items,
  categorySummaries,
  customImages,
  totalQty,
  totalAmount,
  targetBudget,
  onNotify,
  children,
}: ReceiptExporterProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [shouldRenderTemplate, setShouldRenderTemplate] = useState(false);
  const [capturedDate, setCapturedDate] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [copiedImage, setCopiedImage] = useState(false);

  const closePreview = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setPreviewBlob(null);
    setCopiedImage(false);
  }, [previewUrl]);

  const exportReceiptImage = useCallback(async () => {
    if (items.length === 0 || isGenerating) return;

    setIsGenerating(true);
    setCapturedDate(
      new Date().toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
    setShouldRenderTemplate(true);

    try {
      // Wait for React to commit the hidden full-height receipt DOM
      await new Promise((r) => setTimeout(r, 120));

      const node = receiptRef.current;
      if (!node) {
        throw new Error("ไม่พบต้นแบบใบสรุปสำหรับสร้างรูปภาพ");
      }

      // Ensure every product image and Thai font is completely loaded & decoded
      await waitForAllImages(node);
      await new Promise((r) => requestAnimationFrame(() => r(undefined)));

      const width = node.scrollWidth || 720;
      const height = node.scrollHeight;

      const blob = await toBlob(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#ffffff",
        width,
        height,
        style: {
          transform: "none",
          margin: "0",
        },
      });

      if (!blob) {
        throw new Error("ไม่สามารถสร้างไฟล์รูปภาพได้");
      }

      const filename = "สรุปของรางวัลปีใหม่.png";
      const file = new File([blob], filename, { type: "image/png" });

      // Check Web Share API with file support (Mobile / Tablet -> LINE directly)
      const isMobileOrTablet =
        typeof navigator !== "undefined" &&
        /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent);

      const canNativeShareFile =
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });

      if (isMobileOrTablet && canNativeShareFile) {
        try {
          await navigator.share({
            files: [file],
            title: "ใบสรุปรายการของรางวัลจับฉลากปีใหม่",
            text: `สรุปของรางวัลจับฉลากปีใหม่ รวม ${formatBaht(
              totalQty
            )} ชิ้น ยอดรวมสุทธิ ${formatBaht(totalAmount)} บาท`,
          });
          onNotify("เปิดหน้าต่างแชร์รูปภาพเรียบร้อยแล้ว");
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          // Fall through to download + preview on share failure
        }
      }

      // Desktop (or fallback): Auto-download + open Preview modal with Copy Image
      const objectUrl = URL.createObjectURL(blob);
      triggerDownload(objectUrl, filename);
      setPreviewBlob(blob);
      setPreviewUrl(objectUrl);
      onNotify("ดาวน์โหลดรูปภาพสรุปรายการเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Receipt image export error:", err);
      onNotify("เกิดข้อผิดพลาดในการสร้างรูปภาพ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsGenerating(false);
      setShouldRenderTemplate(false);
    }
  }, [items.length, isGenerating, totalQty, totalAmount, onNotify]);

  const handleCopyImage = async () => {
    if (!previewBlob) return;
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof ClipboardItem !== "undefined"
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": previewBlob }),
        ]);
        setCopiedImage(true);
        onNotify("คัดลอกรูปภาพแล้ว สามารถกด Ctrl+V วางใน LINE PC ได้ทันที");
        setTimeout(() => setCopiedImage(false), 2500);
      } else {
        onNotify("เบราว์เซอร์นี้ไม่รองรับการคัดลอกรูปภาพโดยตรง กรุณาใช้ไฟล์ที่ดาวน์โหลด");
      }
    } catch {
      onNotify("ไม่สามารถคัดลอกรูปภาพได้ กรุณากดดาวน์โหลดแล้วลากส่งใน LINE");
    }
  };

  const handleManualShare = async () => {
    if (!previewBlob) return;
    const file = new File([previewBlob], "สรุปของรางวัลปีใหม่.png", {
      type: "image/png",
    });
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: "ใบสรุปรายการของรางวัลจับฉลากปีใหม่",
        });
      } catch {
        // user cancelled
      }
    }
  };

  const remaining = targetBudget - totalAmount;
  const isOverBudget = targetBudget > 0 && totalAmount > targetBudget;
  const canSharePreview =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function";

  return (
    <>
      {children({ exportReceiptImage, isGenerating })}

      {/* Off-screen Full-Height Receipt Template (No overflow:hidden, No scrollbars) */}
      {shouldRenderTemplate && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-10000px",
            top: 0,
            zIndex: -1,
            pointerEvents: "none",
          }}
        >
          <div
            ref={receiptRef}
            style={{
              width: "720px",
              height: "auto",
              backgroundColor: "#ffffff",
              fontFamily: 'var(--font-prompt), "Prompt", sans-serif',
            }}
            className="text-slate-800"
          >
            {/* Header Banner */}
            <div
              style={{
                background:
                  "linear-gradient(135deg, #EE4D2D 0%, #F65532 55%, #FF6B3D 100%)",
              }}
              className="px-7 py-6 text-white"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                    <Gift className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-[22px] font-bold leading-tight tracking-tight">
                      ใบสรุปรายการของรางวัลจับฉลากปีใหม่
                    </h1>
                    <p className="text-xs text-white/90 mt-0.5">
                      New Year Lucky Draw Selection • รายการที่เลือกทั้งหมด ({items.length} รายการ)
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs bg-white/15 border border-white/25 rounded-xl px-3.5 py-2 shrink-0">
                  <p className="text-white/80 text-[10px]">วันที่และเวลาสรุป</p>
                  <p className="font-semibold text-white mt-0.5">
                    {capturedDate} น.
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-7 space-y-6 bg-white">
              {/* Items Table */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="text-sm font-bold text-slate-800">
                    รายการของรางวัลที่เลือกทั้งหมด ({items.length} รายการ /{" "}
                    {formatBaht(totalQty)} ชิ้น)
                  </h2>
                  <span className="text-[11px] text-slate-400">
                    เรียงตามราคาสูงไปต่ำ
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <th className="py-2.5 px-2.5 text-center font-semibold w-10">
                          #
                        </th>
                        <th className="py-2.5 px-2 text-center font-semibold w-16">
                          รูปภาพ
                        </th>
                        <th className="py-2.5 px-2.5 text-left font-semibold">
                          ชื่อสินค้า
                        </th>
                        <th className="py-2.5 px-2.5 text-right font-semibold w-24">
                          ราคา/ชิ้น
                        </th>
                        <th className="py-2.5 px-2 text-center font-semibold w-16">
                          จำนวน
                        </th>
                        <th className="py-2.5 px-3 text-right font-semibold w-28">
                          ราคารวม
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => {
                        const imgSrc =
                          customImages[item.product.id] ||
                          item.product.defaultImageUrl;
                        const catStyle = CATEGORY_STYLES[item.product.category];
                        return (
                          <tr
                            key={item.product.id}
                            className={
                              index % 2 === 0
                                ? "bg-white border-b border-slate-100"
                                : "bg-slate-50/50 border-b border-slate-100"
                            }
                          >
                            <td className="py-2.5 px-2.5 text-center font-semibold text-slate-500">
                              {index + 1}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <div className="w-12 h-12 mx-auto rounded-lg border border-slate-200 bg-white flex items-center justify-center p-1">
                                {imgSrc ? (
                                  <img
                                    src={imgSrc}
                                    alt={item.product.name}
                                    loading="eager"
                                    decoding="sync"
                                    crossOrigin="anonymous"
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <span
                                    className="text-[10px] font-bold"
                                    style={{ color: catStyle.accent }}
                                  >
                                    #{item.product.id}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5 align-middle">
                              <p className="font-semibold text-slate-800 leading-snug text-[12px]">
                                {item.product.name}
                              </p>
                              <span
                                className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: `${catStyle.accent}18`,
                                  color: catStyle.accent,
                                }}
                              >
                                {item.product.category}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600 whitespace-nowrap">
                              {formatBaht(item.product.price)} บ.
                            </td>
                            <td className="py-2.5 px-2 text-center font-bold text-slate-800 whitespace-nowrap">
                              {formatBaht(item.quantity)} ชิ้น
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-[#EE4D2D] whitespace-nowrap text-[13px]">
                              {formatBaht(item.subtotal)} บ.
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Category Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <h3 className="text-xs font-bold text-slate-700 mb-3">
                  สรุปงบประมาณแยกตามหมวดหมู่
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {categorySummaries.map((cat) => {
                    const style = CATEGORY_STYLES[cat.category];
                    return (
                      <div
                        key={cat.category}
                        className="bg-white border border-slate-200/80 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: style.accent }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {cat.category}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {formatBaht(cat.totalQty)} ชิ้น (
                              {cat.percent.toFixed(1)}%)
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
                          {formatBaht(cat.subtotal)} บาท
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Grand Total Box */}
              <div
                className="rounded-2xl p-5 border-2"
                style={{
                  borderColor: isOverBudget ? "#DC2626" : "#EE4D2D",
                  backgroundColor: isOverBudget ? "#FEF2F2" : "#FFF7F5",
                }}
              >
                <div className="grid grid-cols-2 gap-4 items-center">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-600">
                      จำนวนของรางวัลรวมทั้งหมด
                    </p>
                    <p className="text-2xl font-extrabold text-slate-900">
                      {formatBaht(totalQty)}{" "}
                      <span className="text-sm font-semibold text-slate-600">
                        ชิ้น ({items.length} รายการ)
                      </span>
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-xs font-semibold text-[#EE4D2D]">
                      งบประมาณรวมสุทธิทั้งสิ้น
                    </p>
                    <p className="text-3xl font-extrabold text-[#EE4D2D] tracking-tight">
                      {formatBaht(totalAmount)}{" "}
                      <span className="text-base font-bold">บาท</span>
                    </p>
                  </div>
                </div>

                {targetBudget > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-slate-200/90 flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      งบประมาณเป้าหมายที่ตั้งไว้:{" "}
                      <strong className="text-slate-900">
                        {formatBaht(targetBudget)} บาท
                      </strong>
                    </span>
                    {isOverBudget ? (
                      <span className="inline-flex items-center gap-1 font-bold text-red-600 bg-red-100 px-3 py-1 rounded-full">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        เกินงบประมาณ {formatBaht(Math.abs(remaining))} บาท
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        งบประมาณคงเหลือ {formatBaht(remaining)} บาท
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Footer watermark */}
              <div className="text-center text-[10px] text-slate-400 pt-1">
                สร้างโดยระบบแค็ตตาล็อกเลือกของรางวัลจับฉลากปีใหม่ (New Year Lucky Draw Selection)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Preview Modal with Copy Image & Download */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-3 sm:p-5"
          onClick={closePreview}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#06C755] to-[#05B34C] text-white shrink-0">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base leading-tight">
                    รูปภาพสรุปรายการตะกร้าทั้งหมด
                  </h3>
                  <p className="text-[11px] text-white/90">
                    ดาวน์โหลดไฟล์ &ldquo;สรุปของรางวัลปีใหม่.png&rdquo; เรียบร้อยแล้ว
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePreview}
                className="p-1.5 rounded-full hover:bg-white/20 transition cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Full-Length Image Preview */}
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 flex justify-center">
              <img
                src={previewUrl}
                alt="ใบสรุปรายการของรางวัลจับฉลากปีใหม่"
                className="w-full max-w-[600px] h-auto rounded-xl shadow-md border border-slate-200 bg-white self-start"
              />
            </div>

            {/* Action Buttons */}
            <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <p className="text-xs text-slate-500">
                เคล็ดลับ: กด <strong>คัดลอกรูปภาพ</strong> แล้วกด{" "}
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded text-[11px]">
                  Ctrl+V
                </kbd>{" "}
                วางใน LINE PC ได้ทันที
              </p>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleCopyImage}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05B34C] text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
                >
                  {copiedImage ? (
                    <>
                      <Check className="w-4 h-4" />
                      คัดลอกรูปแล้ว!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      คัดลอกรูปภาพ (Copy Image)
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(previewUrl, "สรุปของรางวัลปีใหม่.png")
                  }
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EE4D2D] hover:bg-[#D93F21] text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  ดาวน์โหลดรูป (.PNG)
                </button>

                {canSharePreview && (
                  <button
                    type="button"
                    onClick={handleManualShare}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    แชร์
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
