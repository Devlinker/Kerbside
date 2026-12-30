"use client";

import { useState } from "react";
import { SIZES } from "@/data/kerbside";
import type { ShopProduct, SizeOption } from "@/types/kerbside";

interface ShopProductCardProps {
  product: ShopProduct;
  onAddToBag: (product: ShopProduct, size: SizeOption) => void;
}

export function ShopProductCard({
  product,
  onAddToBag,
}: ShopProductCardProps) {
  const defaultSize = product.sizes.includes("L")
    ? "L"
    : (product.sizes[0] ?? "M");
  const [selectedSize, setSelectedSize] = useState<SizeOption>(defaultSize);
  const [justAdded, setJustAdded] = useState(false);

  const badgeClass =
    product.badge === "New"
      ? "shop-badge new"
      : product.badge === "Archive"
        ? "shop-badge archive"
        : product.badge === "Sold Out"
          ? "shop-badge sold-out"
          : "shop-badge";

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className={`shop-card${product.inStock ? "" : " sold-out"}`}>
      <div className="shop-card-media">
        <div
          className={`shop-card-art v-${product.imageVariant}`}
          style={{ filter: product.imageFilter }}
          role="img"
          aria-label={product.ariaLabel}
        />

        <div className="shop-card-badges">
          {product.badge ? (
            <span className={badgeClass}>{product.badge}</span>
          ) : (
            <span />
          )}
          <span className="shop-sku">{product.sku}</span>
        </div>

        <span className="shop-card-drop-tag">{product.collection}</span>
      </div>

      <div className="shop-card-body">
        <div className="shop-card-meta">
          <span className="shop-card-cat">
            <span className="sq" />
            {product.categoryIndex} / {product.category}
          </span>
          <span className="shop-card-color">
            <i style={{ backgroundColor: product.colorHex }} />
            {product.color}
          </span>
        </div>

        <h3 className="shop-card-title">{product.title}</h3>
        <p className="shop-card-sub">{product.subtitle}</p>

        <div className="shop-card-price-row">
          <span className="shop-card-price">${product.price}</span>
          {product.compareAtPrice && (
            <span className="shop-card-compare">${product.compareAtPrice}</span>
          )}
        </div>

        <div className="shop-card-sizes" role="group" aria-label="Select size">
          {SIZES.map((size) => {
            const available = product.sizes.includes(size);
            const active = selectedSize === size && available;
            return (
              <button
                key={size}
                type="button"
                className={`pill${active ? " on" : ""}`}
                disabled={!available || !product.inStock}
                aria-pressed={active}
                onClick={() => setSelectedSize(size)}
              >
                <span className="t">{size}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`btn solid shop-card-cta${justAdded ? " added" : ""}`}
          disabled={!product.inStock}
          onClick={handleAdd}
        >
          <span className="in" />
          <span className="t">
            {!product.inStock
              ? "Sold Out"
              : justAdded
                ? `Added · ${selectedSize}`
                : `Add to Bag · ${selectedSize}`}
          </span>
          <svg viewBox="0 0 25 20">
            <path d="M1 10h21M14 2l8 8-8 8" />
          </svg>
        </button>
      </div>
    </article>
  );
}

