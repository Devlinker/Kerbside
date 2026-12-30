"use client";

import type { RefObject } from "react";
import { SIZES } from "@/data/kerbside";
import {
  SHOP_CATEGORIES,
  SHOP_COLLECTIONS,
  SHOP_COLORS,
  SHOP_PRICE_MAX,
  SHOP_PRICE_MIN,
} from "@/data/shop";
import type {
  ProductCategory,
  ProductCollection,
  ProductColorName,
  SizeOption,
} from "@/types/kerbside";

interface ShopFiltersProps {
  open: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  searchQuery: string;
  selectedCategories: ProductCategory[];
  selectedSizes: SizeOption[];
  selectedColors: ProductColorName[];
  selectedCollection: ProductCollection | "All";
  maxPrice: number;
  inStockOnly: boolean;
  activeFilterCount: number;
  resultCount: number;
  categoryCounts: Record<ProductCategory, number>;
  onSearchChange: (value: string) => void;
  onToggleCategory: (category: ProductCategory) => void;
  onToggleSize: (size: SizeOption) => void;
  onToggleColor: (color: ProductColorName) => void;
  onSelectCollection: (collection: ProductCollection | "All") => void;
  onMaxPriceChange: (value: number) => void;
  onToggleInStock: () => void;
  onClearAll: () => void;
  onCloseDrawer: () => void;
}

const PRICE_PRESETS = [
  { label: "Under $120", value: 120 },
  { label: "Under $180", value: 180 },
  { label: "All", value: SHOP_PRICE_MAX },
];

export function ShopFilters({
  open,
  searchInputRef,
  searchQuery,
  selectedCategories,
  selectedSizes,
  selectedColors,
  selectedCollection,
  maxPrice,
  inStockOnly,
  activeFilterCount,
  resultCount,
  categoryCounts,
  onSearchChange,
  onToggleCategory,
  onToggleSize,
  onToggleColor,
  onSelectCollection,
  onMaxPriceChange,
  onToggleInStock,
  onClearAll,
  onCloseDrawer,
}: ShopFiltersProps) {
  return (
    <div
      className={`shop-sidebar-wrap${open ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseDrawer();
      }}
    >
      <aside className="shop-sidebar" aria-label="Product filters">
        <div className="shop-sidebar-head">
          <div className="shop-sidebar-title">
            <span className="sq" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="shop-filter-count-badge">
                {activeFilterCount}
              </span>
            )}
          </div>
          <div className="shop-sidebar-actions">
            <button
              type="button"
              className="shop-clear-btn"
              onClick={onClearAll}
              disabled={activeFilterCount === 0}
            >
              Clear all
            </button>
            <button
              type="button"
              className="shop-close-drawer"
              aria-label="Close filters"
              onClick={onCloseDrawer}
            >
              <svg viewBox="0 0 12 12">
                <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="filter-group">
          <div className="filter-label">
            <label htmlFor="shop-search-input">Search</label>
          </div>
          <div className="filter-search">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M16.5 16.5L21 21" />
            </svg>
            <input
              ref={searchInputRef}
              id="shop-search-input"
              type="text"
              value={searchQuery}
              placeholder="Jeans, hoodie, cobalt..."
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="filter-search-clear"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Category */}
        <div className="filter-group">
          <div className="filter-label">
            <span>Category</span>
            {selectedCategories.length > 0 && (
              <span className="muted">{selectedCategories.length} selected</span>
            )}
          </div>
          <div className="filter-check-list">
            {SHOP_CATEGORIES.map((category) => {
              const checked = selectedCategories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  className="filter-check"
                  aria-pressed={checked}
                  onClick={() => onToggleCategory(category)}
                >
                  <span className="filter-check-left">
                    <span
                      className={`filter-checkbox${checked ? " checked" : ""}`}
                    >
                      {checked && (
                        <svg viewBox="0 0 12 12">
                          <path d="M2 6.5l2.5 2.5L10 3" />
                        </svg>
                      )}
                    </span>
                    <span>{category}</span>
                  </span>
                  <span className="filter-count">{categoryCounts[category]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size */}
        <div className="filter-group">
          <div className="filter-label">
            <span>Size</span>
            {selectedSizes.length > 0 && (
              <span className="muted">{selectedSizes.join(", ")}</span>
            )}
          </div>
          <div className="filter-size-grid">
            {SIZES.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  className={`pill${active ? " on" : ""}`}
                  aria-pressed={active}
                  onClick={() => onToggleSize(size)}
                >
                  <span className="t">{size}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Colorway */}
        <div className="filter-group">
          <div className="filter-label">
            <span>Colorway</span>
          </div>
          <div className="filter-color-grid">
            {SHOP_COLORS.map((color) => {
              const active = selectedColors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  className={`filter-color-btn${active ? " on" : ""}`}
                  aria-pressed={active}
                  onClick={() => onToggleColor(color.name)}
                >
                  <span
                    className="filter-swatch"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Collection */}
        <div className="filter-group">
          <div className="filter-label">
            <span>Collection</span>
          </div>
          <div className="filter-collection-list">
            {(["All", ...SHOP_COLLECTIONS] as const).map((col) => {
              const active = selectedCollection === col;
              return (
                <button
                  key={col}
                  type="button"
                  className={`filter-chip-btn${active ? " on" : ""}`}
                  aria-pressed={active}
                  onClick={() => onSelectCollection(col)}
                >
                  {col}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price range */}
        <div className="filter-group">
          <div className="filter-label">
            <label htmlFor="shop-price-range">Max Price</label>
            <span className="muted">Up to ${maxPrice}</span>
          </div>
          <input
            id="shop-price-range"
            type="range"
            className="filter-range"
            min={SHOP_PRICE_MIN}
            max={SHOP_PRICE_MAX}
            step={5}
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          />
          <div className="filter-price-scale">
            <span>${SHOP_PRICE_MIN}</span>
            <span>${SHOP_PRICE_MAX}</span>
          </div>
          <div className="filter-price-presets">
            {PRICE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`filter-preset${maxPrice === preset.value ? " on" : ""}`}
                onClick={() => onMaxPriceChange(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Availability */}
        <div className="filter-group">
          <button
            type="button"
            className="filter-toggle"
            role="switch"
            aria-checked={inStockOnly}
            onClick={onToggleInStock}
          >
            <span>In stock only</span>
            <span className={`filter-toggle-track${inStockOnly ? " on" : ""}`}>
              <span className="filter-toggle-thumb" />
            </span>
          </button>
        </div>

        <button
          type="button"
          className="btn solid shop-drawer-apply"
          onClick={onCloseDrawer}
        >
          <span className="in" />
          <span className="t">View {resultCount} Results</span>
          <svg viewBox="0 0 25 20">
            <path d="M1 10h21M14 2l8 8-8 8" />
          </svg>
        </button>
      </aside>
    </div>
  );
}

