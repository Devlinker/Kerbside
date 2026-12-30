"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ShopNavbar } from "@/components/shop/ShopNavbar";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { ShopProductCard } from "@/components/shop/ShopProductCard";
import { ShopPagination } from "@/components/shop/ShopPagination";
import { BagDrawer } from "@/components/shop/BagDrawer";
import {
  PRODUCTS_PER_PAGE,
  SHOP_CATEGORIES,
  SHOP_COLLECTIONS,
  SHOP_PRICE_MAX,
  SHOP_PRODUCTS,
  SHOP_SORT_OPTIONS,
} from "@/data/shop";
import type {
  BagLineItem,
  ProductCategory,
  ProductCollection,
  ProductColorName,
  ShopProduct,
  ShopSortOption,
  SizeOption,
} from "@/types/kerbside";

export function ShopExperience() {
  const catalogRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<
    ProductCategory[]
  >([]);
  const [selectedSizes, setSelectedSizes] = useState<SizeOption[]>([]);
  const [selectedColors, setSelectedColors] = useState<ProductColorName[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<
    ProductCollection | "All"
  >("All");
  const [maxPrice, setMaxPrice] = useState<number>(SHOP_PRICE_MAX);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<ShopSortOption>("featured");
  const [currentPage, setCurrentPage] = useState(1);

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Close drawers on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFilterDrawerOpen(false);
        setBagOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Category counts for left sidebar
  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory, number> = {
      Bottoms: 0,
      Tops: 0,
      Hoodies: 0,
      Outerwear: 0,
    };
    for (const product of SHOP_PRODUCTS) {
      counts[product.category] += 1;
    }
    return counts;
  }, []);

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = SHOP_PRODUCTS.filter((product) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((size) => product.sizes.includes(size))
      ) {
        return false;
      }

      if (
        selectedColors.length > 0 &&
        !selectedColors.includes(product.color)
      ) {
        return false;
      }

      if (
        selectedCollection !== "All" &&
        product.collection !== selectedCollection
      ) {
        return false;
      }

      if (product.price > maxPrice) {
        return false;
      }

      if (inStockOnly && !product.inStock) {
        return false;
      }

      if (query) {
        const haystack = [
          product.title,
          product.subtitle,
          product.category,
          product.color,
          product.collection,
          product.sku,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort((a, b) => b.releaseOrder - a.releaseOrder);
        break;
      case "featured":
      default:
        sorted.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) ||
            b.releaseOrder - a.releaseOrder
        );
        break;
    }

    return sorted;
  }, [
    searchQuery,
    selectedCategories,
    selectedSizes,
    selectedColors,
    selectedCollection,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PRODUCTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PRODUCTS_PER_PAGE;
  const pageProducts = filteredProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE
  );
  const startItem = totalItems === 0 ? 0 : startIndex + 1;
  const endItem = Math.min(startIndex + PRODUCTS_PER_PAGE, totalItems);

  const activeFilterCount =
    selectedCategories.length +
    selectedSizes.length +
    selectedColors.length +
    (selectedCollection !== "All" ? 1 : 0) +
    (maxPrice < SHOP_PRICE_MAX ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const bagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const scrollToCatalog = useCallback(() => {
    const el = catalogRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 92;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, []);

  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page);
      scrollToCatalog();
    },
    [scrollToCatalog]
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, []);

  const handleToggleCategory = useCallback((category: ProductCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
    setCurrentPage(1);
  }, []);

  const handleToggleSize = useCallback((size: SizeOption) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]
    );
    setCurrentPage(1);
  }, []);

  const handleToggleColor = useCallback((color: ProductColorName) => {
    setSelectedColors((prev) =>
      prev.includes(color)
        ? prev.filter((item) => item !== color)
        : [...prev, color]
    );
    setCurrentPage(1);
  }, []);

  const handleSelectCollection = useCallback(
    (collection: ProductCollection | "All") => {
      setSelectedCollection(collection);
      setCurrentPage(1);
    },
    []
  );

  const handleMaxPriceChange = useCallback((value: number) => {
    setMaxPrice(value);
    setCurrentPage(1);
  }, []);

  const handleToggleInStock = useCallback(() => {
    setInStockOnly((prev) => !prev);
    setCurrentPage(1);
  }, []);

  const handleSortChange = useCallback((value: ShopSortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  }, []);

  const handleClearAll = useCallback(() => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedCollection("All");
    setMaxPrice(SHOP_PRICE_MAX);
    setInStockOnly(false);
    setCurrentPage(1);
  }, []);

  const handleFocusSearch = useCallback(() => {
    if (window.innerWidth < 1024) {
      setFilterDrawerOpen(true);
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    } else {
      searchInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      searchInputRef.current?.focus();
    }
  }, []);

  const handleAddToBag = useCallback(
    (product: ShopProduct, size: SizeOption) => {
      setBagItems((prev) => {
        const idx = prev.findIndex(
          (item) => item.product.id === product.id && item.size === size
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [...prev, { product, size, quantity: 1 }];
      });

      setToastMessage(`Added ${product.title} (${size}) to bag`);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToastMessage(null), 2200);
    },
    []
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, size: SizeOption, delta: number) => {
      setBagItems((prev) =>
        prev
          .map((item) =>
            item.product.id === productId && item.size === size
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((productId: string, size: SizeOption) => {
    setBagItems((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size === size)
      )
    );
  }, []);

  return (
    <div className="shop-page">
      <ShopNavbar
        bagCount={bagCount}
        onFocusSearch={handleFocusSearch}
        onOpenBag={() => setBagOpen(true)}
      />

      {/* Editorial dark masthead */}
      <section className="shop-hero" aria-label="Shop header">
        <div className="shop-hero-inner">
          <div className="shop-hero-eyebrow">
            <svg className="star" viewBox="0 0 24 24">
              <path d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
            </svg>
            <span>Drop 01 · Archive · Campaign 02</span>
          </div>

          <div className="shop-hero-row">
            <h1 className="shop-hero-title">
              <span className="bk">Shop</span>
              <span className="it">All Pieces.</span>
            </h1>

            <div className="shop-hero-meta">
              <div className="shop-stat">
                <strong>{SHOP_PRODUCTS.length}</strong>
                <span>Total Pieces</span>
              </div>
              <div className="shop-stat">
                <strong>{SHOP_CATEGORIES.length}</strong>
                <span>Categories</span>
              </div>
              <div className="shop-stat">
                <strong>{PRODUCTS_PER_PAGE}</strong>
                <span>Per Page</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick collection tab strip */}
      <div className="shop-strip">
        <div className="shop-strip-inner">
          <div className="shop-quick-tabs" role="tablist" aria-label="Collections">
            {(["All", ...SHOP_COLLECTIONS] as const).map((col) => (
              <button
                key={col}
                type="button"
                role="tab"
                aria-selected={selectedCollection === col}
                className={`shop-quick-tab${selectedCollection === col ? " on" : ""}`}
                onClick={() => handleSelectCollection(col)}
              >
                {col === "All" ? "All Drops" : col}
              </button>
            ))}
          </div>

          <div className="shop-strip-note">
            <span className="sq" />
            <span>Free shipping over $200</span>
          </div>
        </div>
      </div>

      {/* Main split section: left filters, right product grid */}
      <main className="shop-main">
        <div className="shop-layout">
          {/* Mobile filter bar */}
          <div className="shop-mobile-bar">
            <button
              type="button"
              className="shop-filter-trigger"
              onClick={() => setFilterDrawerOpen(true)}
            >
              <svg viewBox="0 0 24 24">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="shop-filter-count-badge">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="shop-result-summary">
              <span className="sq" />
              {totalItems} {totalItems === 1 ? "piece" : "pieces"}
            </span>
          </div>

          {/* Left side filter panel */}
          <ShopFilters
            open={filterDrawerOpen}
            searchInputRef={searchInputRef}
            searchQuery={searchQuery}
            selectedCategories={selectedCategories}
            selectedSizes={selectedSizes}
            selectedColors={selectedColors}
            selectedCollection={selectedCollection}
            maxPrice={maxPrice}
            inStockOnly={inStockOnly}
            activeFilterCount={activeFilterCount}
            resultCount={totalItems}
            categoryCounts={categoryCounts}
            onSearchChange={handleSearchChange}
            onToggleCategory={handleToggleCategory}
            onToggleSize={handleToggleSize}
            onToggleColor={handleToggleColor}
            onSelectCollection={handleSelectCollection}
            onMaxPriceChange={handleMaxPriceChange}
            onToggleInStock={handleToggleInStock}
            onClearAll={handleClearAll}
            onCloseDrawer={() => setFilterDrawerOpen(false)}
          />

          {/* Right side products list */}
          <section
            className="shop-catalog"
            ref={catalogRef}
            aria-label="Products catalog"
          >
            <div className="shop-toolbar">
              <div className="shop-result-summary">
                <span className="sq" />
                <span>
                  {totalItems === 0
                    ? "0 products"
                    : `Showing ${startItem}–${endItem} of ${totalItems} products`}
                </span>
                {totalPages > 1 && (
                  <span className="muted">· Page {safePage} of {totalPages}</span>
                )}
              </div>

              <div className="shop-sort-wrap">
                <label htmlFor="shop-sort">Sort</label>
                <select
                  id="shop-sort"
                  className="shop-sort-select"
                  value={sortBy}
                  onChange={(e) =>
                    handleSortChange(e.target.value as ShopSortOption)
                  }
                >
                  {SHOP_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active filter tags */}
            {activeFilterCount > 0 && (
              <div className="shop-active-tags" aria-label="Active filters">
                {searchQuery.trim() && (
                  <button
                    type="button"
                    className="shop-active-tag"
                    onClick={() => handleSearchChange("")}
                  >
                    <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {selectedCollection !== "All" && (
                  <button
                    type="button"
                    className="shop-active-tag"
                    onClick={() => handleSelectCollection("All")}
                  >
                    <span>{selectedCollection}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {selectedCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="shop-active-tag"
                    onClick={() => handleToggleCategory(cat)}
                  >
                    <span>{cat}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                {selectedSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className="shop-active-tag"
                    onClick={() => handleToggleSize(size)}
                  >
                    <span>Size: {size}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                {selectedColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="shop-active-tag"
                    onClick={() => handleToggleColor(color)}
                  >
                    <span>{color}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                {maxPrice < SHOP_PRICE_MAX && (
                  <button
                    type="button"
                    className="shop-active-tag"
                    onClick={() => handleMaxPriceChange(SHOP_PRICE_MAX)}
                  >
                    <span>Max ${maxPrice}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    className="shop-active-tag"
                    onClick={handleToggleInStock}
                  >
                    <span>In Stock</span>
                    <span aria-hidden="true">×</span>
                  </button>
                )}
                <button
                  type="button"
                  className="shop-clear-btn"
                  onClick={handleClearAll}
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Products grid (strictly 6 per page) or empty state */}
            {pageProducts.length === 0 ? (
              <div className="shop-empty">
                <h3 className="bk">No pieces found</h3>
                <p>
                  No products match your current filter combination. Clear one
                  or more filters to view the full Kerbside catalog.
                </p>
                <button
                  type="button"
                  className="btn solid"
                  onClick={handleClearAll}
                >
                  <span className="in" />
                  <span className="t">Reset Filters</span>
                  <svg viewBox="0 0 25 20">
                    <path d="M1 10h21M14 2l8 8-8 8" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="shop-grid">
                {pageProducts.map((product) => (
                  <ShopProductCard
                    key={product.id}
                    product={product}
                    onAddToBag={handleAddToBag}
                  />
                ))}
              </div>
            )}

            {/* Pagination when more than 6 matching products */}
            <ShopPagination
              currentPage={safePage}
              totalPages={totalPages}
              startItem={startItem}
              endItem={endItem}
              totalItems={totalItems}
              onPageChange={handlePageChange}
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="shop-footer">
        <div className="shop-footer-inner">
          <Link href="/" className="logo bk">
            Kerbside
          </Link>
          <div className="shop-footer-links">
            <Link href="/">Home</Link>
            <Link href="/shop">Shop</Link>
            <Link href="/#runway">Runway</Link>
            <Link href="/#campaign">Campaign 02</Link>
          </div>
          <span className="shop-footer-copy">© 2026 Kerbside Studio</span>
        </div>
      </footer>

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />

      {toastMessage && (
        <div className="shop-toast" role="status" aria-live="polite">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

