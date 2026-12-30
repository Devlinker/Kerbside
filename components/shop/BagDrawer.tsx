"use client";

import type { BagLineItem, SizeOption } from "@/types/kerbside";

interface BagDrawerProps {
  open: boolean;
  items: BagLineItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: SizeOption, delta: number) => void;
  onRemoveItem: (productId: string, size: SizeOption) => void;
}

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
}: BagDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="bag-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bag-drawer">
        <div className="bag-drawer-head">
          <h2 className="bk">
            <span className="sq" />
            Bag ({totalCount})
          </h2>
          <button
            type="button"
            className="shop-close-drawer"
            aria-label="Close bag"
            onClick={onClose}
          >
            <svg viewBox="0 0 12 12">
              <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
            </svg>
          </button>
        </div>

        <div className="bag-drawer-body">
          {items.length === 0 ? (
            <p className="bag-empty">
              Your bag is empty. Add pieces from Drop 01 or Archive to get
              started.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="bag-item"
              >
                <div
                  className={`bag-item-thumb v-${item.product.imageVariant}`}
                  style={{ filter: item.product.imageFilter }}
                  role="img"
                  aria-label={item.product.ariaLabel}
                />
                <div className="bag-item-info">
                  <h4>{item.product.title}</h4>
                  <p>
                    {item.product.color} · Size {item.size}
                  </p>
                  <div className="bag-item-row">
                    <div className="bag-qty">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.product.title}`}
                        onClick={() =>
                          onUpdateQuantity(item.product.id, item.size, -1)
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.product.title}`}
                        onClick={() =>
                          onUpdateQuantity(item.product.id, item.size, 1)
                        }
                      >
                        +
                      </button>
                    </div>
                    <span className="bag-item-price">
                      ${item.product.price * item.quantity}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="bag-remove"
                    onClick={() => onRemoveItem(item.product.id, item.size)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bag-drawer-foot">
          <div className="bag-subtotal">
            <span>Subtotal</span>
            <strong>${subtotal}</strong>
          </div>
          <button
            type="button"
            className="btn solid bag-checkout"
            disabled={items.length === 0}
            onClick={onClose}
          >
            <span className="in" />
            <span className="t">
              {items.length === 0 ? "Bag Empty" : "Continue to Checkout"}
            </span>
            <svg viewBox="0 0 25 20">
              <path d="M1 10h21M14 2l8 8-8 8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

