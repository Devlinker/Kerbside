"use client";

import Link from "next/link";

interface ShopNavbarProps {
  bagCount: number;
  onFocusSearch: () => void;
  onOpenBag: () => void;
}

const SHOP_NAV_ITEMS = [
  { label: "Shop", href: "/shop", active: true },
  { label: "Collection", href: "/#drop", active: false },
  { label: "Runway", href: "/#runway", active: false },
  { label: "Campaigns", href: "/#campaign", active: false },
  { label: "Home", href: "/", active: false },
];

export function ShopNavbar({
  bagCount,
  onFocusSearch,
  onOpenBag,
}: ShopNavbarProps) {
  return (
    <header className="shop-nav">
      <Link href="/" className="logo bk">
        Kerbside
      </Link>

      <nav className="shop-nav-links" aria-label="Main">
        {SHOP_NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={item.active ? "active" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="shop-nav-actions">
        <button
          type="button"
          aria-label="Search products"
          onClick={onFocusSearch}
        >
          <svg viewBox="0 0 26 26">
            <circle cx="11" cy="11" r="8" />
            <path d="M17 17l7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="bag"
          aria-label={`Bag, ${bagCount} items`}
          onClick={onOpenBag}
        >
          <svg viewBox="0 0 26 28">
            <path d="M3 9h20l-1.5 17h-17z" />
            <path d="M8.5 9V6.5a4.5 4.5 0 0 1 9 0V9" />
          </svg>
          <span>({bagCount})</span>
        </button>
      </div>
    </header>
  );
}

