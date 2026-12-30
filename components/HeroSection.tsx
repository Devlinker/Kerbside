"use client";

import type { MouseEvent, RefObject } from "react";

interface HeroSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  onNavigate: (sectionIndex: number, e: MouseEvent<HTMLAnchorElement>) => void;
}

export function HeroSection({ sectionRef, onNavigate }: HeroSectionProps) {
  return (
    <section
      className="sec hero"
      id="hero"
      aria-label="Skate the city"
      ref={sectionRef}
    >
      <div className="frame">
        <div className="ui">
          <div className="lbl">
            <svg className="star" viewBox="0 0 24 24">
              <path d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
            </svg>
            Drop 01
          </div>
          <a
            href="#drop"
            className="btn solid"
            data-go="2"
            onClick={(e) => onNavigate(2, e)}
          >
            <span className="in" />
            <span className="t">Shop Collection</span>
            <svg viewBox="0 0 25 20">
              <path d="M1 10h21M14 2l8 8-8 8" />
            </svg>
          </a>
          <a
            href="#runway"
            className="btn outl"
            data-go="1"
            onClick={(e) => onNavigate(1, e)}
          >
            <span className="in" />
            <span className="t">Runway</span>
            <svg viewBox="0 0 25 20">
              <path d="M1 10h21M14 2l8 8-8 8" />
            </svg>
          </a>
        </div>

        <h1 className="hl">
          <span className="l1 bk ln">
            <span className="sc">Skate the</span>
          </span>
          <span className="l2 it ln">
            <span className="sc">City</span>
            <span className="dot">.</span>
          </span>
        </h1>

        <div
          className="skater"
          role="img"
          aria-label="Skater in a grey tee and baggy jeans carrying a skateboard"
        />
      </div>
    </section>
  );
}

