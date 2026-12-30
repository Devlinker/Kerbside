"use client";

import Link from "next/link";
import type { MouseEvent, RefObject } from "react";
import { DROP_PRODUCTS } from "@/data/kerbside";

interface DropSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  trackWrapRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  progFillRef: RefObject<HTMLElement | null>;
  onNavigate: (sectionIndex: number, e: MouseEvent<HTMLAnchorElement>) => void;
}

export function DropSection({
  sectionRef,
  trackWrapRef,
  trackRef,
  progFillRef,
}: DropSectionProps) {
  return (
    <section
      className="sec drop dark-sec"
      id="drop"
      aria-label="Drop 01"
      ref={sectionRef}
    >
      <div className="pin">
        <div className="frame">
          <div className="hd">
            <h2 className="bk">Drop 01</h2>
            <Link href="/shop" className="shopall">
              Shop all{" "}
              <svg viewBox="0 0 16 14">
                <path d="M1 7h13M9 2l5 5-5 5" />
              </svg>
            </Link>
          </div>

          <div className="track-wrap" id="trackWrap" ref={trackWrapRef}>
            <div className="track" id="track" ref={trackRef}>
              {DROP_PRODUCTS.map((product) => (
                <article key={product.id} className={`card ${product.cardClass}`}>
                  <div
                    className="ph"
                    role="img"
                    aria-label={product.ariaLabel}
                  />
                  <div className="lbl">
                    <span className="sq" />
                    {product.categoryLabel}
                  </div>
                  <h4>{product.title}</h4>
                  <p>${product.price}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="prog">
            <i id="progFill" ref={progFillRef} />
          </div>
        </div>
      </div>
    </section>
  );
}

