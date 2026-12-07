"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  ShoppingCart,
  Gift,
  AlertTriangle,
  CheckCircle2,
  ArrowUpDown,
  X,
  FileText,
  Sparkles,
  Filter,
} from "lucide-react";
import {
  INITIAL_PRODUCTS,
  CATEGORIES,
  Category,
  Product,
  ProductCategory,
  formatBaht,
} from "./data/products";
import { ProductCard } from "./components/ProductCard";
import {
  CartDrawer,
  CartItemDetail,
  CategorySummary,
} from "./components/CartDrawer";
import { ApprovalModal } from "./components/ApprovalModal";
import { ImageModal } from "./components/ImageModal";
import { ReceiptExporter } from "./components/ReceiptExporter";

type SortOption = "default" | "price_desc" | "price_asc";

const STORAGE_KEYS = {
  CART: "ny_luckydraw_cart_v2",
  BUDGET: "ny_luckydraw_budget_v1",
  IMAGES: "ny_luckydraw_images_v2",
};

const DEFAULT_BUDGET = 300000;

export default function LuckyDrawCatalogPage() {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [targetBudget, setTargetBudget] = useState<number>(DEFAULT_BUDGET);
  const [budgetInput, setBudgetInput] = useState<string>(
    DEFAULT_BUDGET.toLocaleString("th-TH")
  );
  const [customImages, setCustomImages] = useState<Record<number, string>>({});

  // Filters & Sort (Default: ราคา: สูงไปต่ำ)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("ทั้งหมด");
  const [sortBy, setSortBy] = useState<SortOption>("price_desc");
  const [onlySelected, setOnlySelected] = useState(false);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [editingImageProduct, setEditingImageProduct] =
    useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load persisted data from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (parsed && typeof parsed === "object") {
          setCart(parsed);
        }
      }
      const savedBudget = localStorage.getItem(STORAGE_KEYS.BUDGET);
      if (savedBudget) {
        const parsedBudget = Number(savedBudget);
        if (!Number.isNaN(parsedBudget) && parsedBudget >= 0) {
          setTargetBudget(parsedBudget);
          setBudgetInput(parsedBudget.toLocaleString("th-TH"));
        }
      }
      const savedImages = localStorage.getItem(STORAGE_KEYS.IMAGES);
      if (savedImages) {
        const parsedImgs = JSON.parse(savedImages);
        if (parsedImgs && typeof parsedImgs === "object") {
          setCustomImages(parsedImgs);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart, hydrated]);

  // Save budget to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(targetBudget));
    } catch {
      // Ignore
    }
  }, [targetBudget, hydrated]);

  // Save custom images to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.IMAGES, JSON.stringify(customImages));
    } catch {
      showToast("พื้นที่จัดเก็บรูปภาพในเบราว์เซอร์เต็ม แนะนำให้ใช้ลิงก์ URL แทน");
    }
  }, [customImages, hydrated, showToast]);

  // Cart Actions
  const handleSetQuantity = useCallback((productId: number, qty: number) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) {
        delete next[productId];
      } else {
        next[productId] = qty;
      }
      return next;
    });
  }, []);

  const handleClearCart = useCallback(() => {
    if (window.confirm("ต้องการล้างรายการของรางวัลทั้งหมดในตะกร้าใช่หรือไม่?")) {
      setCart({});
      setOnlySelected(false);
      showToast("ล้างตะกร้าสินค้าเรียบร้อยแล้ว");
    }
  }, [showToast]);

  const handleSaveCustomImage = useCallback(
    (productId: number, imageUrl: string | null) => {
      setCustomImages((prev) => {
        const next = { ...prev };
        if (!imageUrl) {
          delete next[productId];
        } else {
          next[productId] = imageUrl;
        }
        return next;
      });
      showToast(
        imageUrl ? "บันทึกรูปภาพสินค้าเรียบร้อยแล้ว" : "รีเซ็ตเป็นไอคอนเริ่มต้นแล้ว"
      );
    },
    [showToast]
  );

  // Budget input handling
  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^0-9]/g, "");
    if (digits === "") {
      setTargetBudget(0);
      setBudgetInput("");
      return;
    }
    const num = Math.min(99999999, parseInt(digits, 10));
    setTargetBudget(num);
    setBudgetInput(num.toLocaleString("th-TH"));
  };

  // Derived cart details
  const cartItems: CartItemDetail[] = useMemo(() => {
    return INITIAL_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => {
      const quantity = cart[p.id];
      return {
        product: p,
        quantity,
        subtotal: p.price * quantity,
      };
    });
  }, [cart]);

  const totalQty = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [cartItems]
  );

  const categorySummaries: CategorySummary[] = useMemo(() => {
    const map = new Map<
      ProductCategory,
      { itemCount: number; totalQty: number; subtotal: number }
    >();
    cartItems.forEach((item) => {
      const cat = item.product.category;
      const existing = map.get(cat) ?? { itemCount: 0, totalQty: 0, subtotal: 0 };
      existing.itemCount += 1;
      existing.totalQty += item.quantity;
      existing.subtotal += item.subtotal;
      map.set(cat, existing);
    });

    return Array.from(map.entries())
      .map(([category, data]) => ({
        category,
        ...data,
        percent: totalAmount > 0 ? (data.subtotal / totalAmount) * 100 : 0,
      }))
      .sort((a, b) => b.subtotal - a.subtotal);
  }, [cartItems, totalAmount]);

  // Category counts for tabs
  const categoryCounts = useMemo(() => {
    const counts: Record<Category, number> = {
      ทั้งหมด: INITIAL_PRODUCTS.length,
      ทองคำ: 0,
      "ทีวี & เครื่องเสียง": 0,
      "มือถือ & แท็บเล็ต & โน้ตบุ๊ก": 0,
      สมาร์ทวอทช์: 0,
      เครื่องใช้ไฟฟ้าในบ้าน: 0,
      "ไลฟ์สไตล์ & สุขภาพ": 0,
    };
    INITIAL_PRODUCTS.forEach((p) => {
      counts[p.category] += 1;
    });
    return counts;
  }, []);

  // Filtered & sorted product list
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = INITIAL_PRODUCTS.filter((p) => {
      if (selectedCategory !== "ทั้งหมด" && p.category !== selectedCategory) {
        return false;
      }
      if (onlySelected && !(cart[p.id] > 0)) {
        return false;
      }
      if (q) {
        const haystack =
          `${p.id} ${p.name} ${p.spec} ${p.category}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    if (sortBy === "price_desc") {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "price_asc") {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    } else {
      list = [...list].sort((a, b) => Number(a.id) - Number(b.id));
    }
    return list;
  }, [searchQuery, selectedCategory, sortBy, onlySelected, cart]);

  // Budget bar calculations
  const remaining = targetBudget - totalAmount;
  const isOverBudget = targetBudget > 0 && totalAmount > targetBudget;
  const rawPercent =
    targetBudget > 0 ? (totalAmount / targetBudget) * 100 : totalAmount > 0 ? 100 : 0;
  const barPercent = Math.min(100, Math.max(0, rawPercent));

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5] pb-24">
      {/* Compact Shopee-style Top Brand Header */}
      <header className="bg-gradient-to-r from-[#EE4D2D] via-[#F65532] to-[#FF6533] text-white shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-lg font-bold tracking-tight leading-tight truncate">
                  แค็ตตาล็อกของรางวัลจับฉลากปีใหม่
                </h1>
                <span className="hidden md:inline-flex text-[10px] font-semibold bg-amber-300 text-amber-950 px-2 py-0.5 rounded-full items-center gap-1 shrink-0">
                  <Sparkles className="w-3 h-3" />
                  New Year Lucky Draw
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-white/85">
                เลือกของรางวัล ระบุจำนวนชิ้น และตรวจสอบงบประมาณแบบเรียลไทม์ ({INITIAL_PRODUCTS.length} รายการ)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white text-[#EE4D2D] hover:bg-orange-50 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">ตะกร้า</span>
              <span className="bg-[#EE4D2D] text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full min-w-[1.35rem] text-center">
                {formatBaht(totalQty)}
              </span>
            </button>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={() => setIsApprovalOpen(true)}
                className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-2.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden md:inline">ใบอนุมัติ</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Compact Sticky Budget Control Bar */}
      <section
        aria-label="แถบควบคุมงบประมาณ"
        className={`sticky top-0 z-30 border-b transition-colors duration-200 shadow-xs ${
          isOverBudget
            ? "bg-red-50/95 border-red-200 backdrop-blur-md"
            : "bg-white/95 border-slate-200/90 backdrop-blur-md"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4">
            {/* Top row on mobile: Target Budget + Used/Remaining */}
            <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="target-budget-input"
                  className="text-[11px] sm:text-xs font-semibold text-slate-600 whitespace-nowrap"
                >
                  งบเป้าหมาย:
                </label>
                <div className="relative w-[124px] sm:w-[155px]">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#EE4D2D]">
                    ฿
                  </span>
                  <input
                    id="target-budget-input"
                    type="text"
                    inputMode="numeric"
                    value={budgetInput}
                    onChange={handleBudgetChange}
                    placeholder="300,000"
                    className="w-full pl-5 pr-7 py-1 text-xs sm:text-sm font-bold text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EE4D2D] focus:ring-1 focus:ring-[#EE4D2D]/20"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                    บ.
                  </span>
                </div>
              </div>

              {/* Mobile compact remaining pill */}
              <div className="sm:hidden">
                {isOverBudget ? (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    <AlertTriangle className="w-3 h-3" />
                    เกิน {formatBaht(Math.abs(remaining))}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
                    เหลือ {formatBaht(Math.max(0, remaining))}
                  </span>
                )}
              </div>
            </div>

            {/* Progress Bar + Stats */}
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">ใช้ไป:</span>
                  <span
                    className={`font-bold text-xs sm:text-sm ${
                      isOverBudget ? "text-red-600" : "text-[#EE4D2D]"
                    }`}
                  >
                    ฿{formatBaht(totalAmount)}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-slate-400">
                    ({rawPercent.toFixed(0)}% • {formatBaht(totalQty)} ชิ้น)
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-1.5">
                  {isOverBudget ? (
                    <span className="inline-flex items-center gap-1 font-bold text-red-600 bg-red-100 px-2.5 py-0.5 rounded-full">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      เกินงบ {formatBaht(Math.abs(remaining))} บาท
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      คงเหลือ {formatBaht(Math.max(0, remaining))} บาท
                    </span>
                  )}
                </div>
              </div>

              {/* Slim Progress Track */}
              <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget
                      ? "bg-gradient-to-r from-red-500 to-rose-600"
                      : rawPercent >= 85
                      ? "bg-gradient-to-r from-amber-500 to-[#EE4D2D]"
                      : "bg-gradient-to-r from-[#FF7337] to-[#EE4D2D]"
                  }`}
                  style={{ width: `${barPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-3 sm:px-4 pt-2.5 sm:pt-4 flex-1 space-y-2.5 sm:space-y-3.5">
        {/* Compact Search, Sort & Category Controls */}
        <div className="bg-white rounded-xl p-2.5 sm:p-3 shadow-2xs border border-slate-200/80 space-y-2">
          {/* Single-row Search + Sort + Selected Filter */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาสินค้า, รุ่น, ยี่ห้อ..."
                className="w-full pl-8 sm:pl-9 pr-7 py-1.5 sm:py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#EE4D2D] focus:ring-1 focus:ring-[#EE4D2D]/20 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Select (same line on mobile) */}
            <div className="relative flex items-center shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="เรียงลำดับสินค้า"
                className="pl-7 pr-2 sm:pr-6 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#EE4D2D] cursor-pointer max-w-[120px] sm:max-w-none"
              >
                <option value="price_desc">ราคา: สูงไปต่ำ</option>
                <option value="price_asc">ราคา: ต่ำไปสูง</option>
                <option value="default">ตามลำดับ</option>
              </select>
            </div>

            {/* Selected Filter Toggle */}
            <button
              type="button"
              onClick={() => setOnlySelected((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium border transition cursor-pointer shrink-0 ${
                onlySelected
                  ? "bg-[#EE4D2D] text-white border-[#EE4D2D]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-[#EE4D2D]/50"
              }`}
              title="แสดงเฉพาะรายการที่เลือกแล้ว"
            >
              <Filter className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ที่เลือก</span>
              <span>({cartItems.length})</span>
            </button>
          </div>

          {/* Compact Horizontal Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition flex items-center gap-1 cursor-pointer border ${
                    isActive
                      ? "bg-[#EE4D2D] text-white border-[#EE4D2D] shadow-2xs"
                      : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-orange-50 hover:text-[#EE4D2D] hover:border-orange-200"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] px-1.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Results Info Bar */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
          <p>
            แสดง <strong className="text-slate-800">{filteredProducts.length}</strong>{" "}
            / {INITIAL_PRODUCTS.length} รายการ
            {selectedCategory !== "ทั้งหมด" && (
              <span> • {selectedCategory}</span>
            )}
          </p>
          <p className="hidden sm:block text-slate-400">
            กด &ldquo;สเปก&rdquo; เพื่อดูรายละเอียดเพิ่มเติม หรือคลิกไอคอนกล้องบนรูปเพื่อเปลี่ยนภาพสินค้า
          </p>
        </div>

        {/* Compact Horizontal Product List / Responsive Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center">
            <Search className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
            <h3 className="text-sm font-semibold text-slate-700">
              ไม่พบรายการของรางวัลที่ค้นหา
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-3">
              ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่ &ldquo;ทั้งหมด&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("ทั้งหมด");
                setOnlySelected(false);
              }}
              className="px-4 py-1.5 text-xs font-semibold bg-[#EE4D2D] text-white rounded-lg hover:bg-[#D93F21] transition cursor-pointer"
            >
              แสดงสินค้าทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={cart[product.id] ?? 0}
                customImage={customImages[product.id]}
                onSetQuantity={handleSetQuantity}
                onOpenImageModal={setEditingImageProduct}
                onQuickImageDrop={(id, dataUrl) =>
                  handleSaveCustomImage(id, dataUrl)
                }
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Cart Button */}
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className={`fixed bottom-5 right-5 z-40 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border transition-all duration-200 hover:scale-[1.02] active:scale-95 cursor-pointer ${
          isOverBudget
            ? "bg-red-600 hover:bg-red-700 text-white border-red-400/50"
            : "bg-[#EE4D2D] hover:bg-[#D93F21] text-white border-orange-300/40"
        }`}
        aria-label="เปิดตะกร้าสินค้า"
      >
        <div className="relative">
          <ShoppingCart className="w-6 h-6" />
          <span className="absolute -top-2 -right-2.5 bg-amber-300 text-amber-950 text-[11px] font-extrabold px-1.5 py-0.2 rounded-full min-w-[1.25rem] text-center shadow-xs">
            {formatBaht(totalQty)}
          </span>
        </div>
        <div className="text-left leading-tight pl-1 border-l border-white/25">
          <p className="text-[10px] text-white/85 font-medium">
            รวม {formatBaht(totalQty)} ชิ้น
          </p>
          <p className="text-sm sm:text-base font-bold">
            ฿{formatBaht(totalAmount)}
          </p>
        </div>
      </button>

      {/* Cart Drawer, Approval Modal & Full-Height Receipt Image Exporter */}
      <ReceiptExporter
        items={cartItems}
        categorySummaries={categorySummaries}
        customImages={customImages}
        totalQty={totalQty}
        totalAmount={totalAmount}
        targetBudget={targetBudget}
        onNotify={showToast}
      >
        {({ exportReceiptImage, isGenerating }) => (
          <>
            <CartDrawer
              isOpen={isCartOpen}
              onClose={() => setIsCartOpen(false)}
              items={cartItems}
              categorySummaries={categorySummaries}
              customImages={customImages}
              totalQty={totalQty}
              totalAmount={totalAmount}
              targetBudget={targetBudget}
              onSetQuantity={handleSetQuantity}
              onClearCart={handleClearCart}
              onOpenApproval={() => {
                setIsCartOpen(false);
                setIsApprovalOpen(true);
              }}
              onExportImage={exportReceiptImage}
              isExportingImage={isGenerating}
              onNotify={showToast}
            />

            <ApprovalModal
              isOpen={isApprovalOpen}
              onClose={() => setIsApprovalOpen(false)}
              items={cartItems}
              categorySummaries={categorySummaries}
              totalQty={totalQty}
              totalAmount={totalAmount}
              targetBudget={targetBudget}
              onNotify={showToast}
              onExportImage={exportReceiptImage}
              isExportingImage={isGenerating}
            />
          </>
        )}
      </ReceiptExporter>

      {/* Custom Product Image Modal */}
      <ImageModal
        product={editingImageProduct}
        currentImage={
          editingImageProduct
            ? customImages[editingImageProduct.id]
            : undefined
        }
        onClose={() => setEditingImageProduct(null)}
        onSave={handleSaveCustomImage}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full shadow-lg backdrop-blur-xs flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
