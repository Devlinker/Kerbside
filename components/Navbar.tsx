"use client";

import Link from "next/link";
import type { MouseEvent, RefObject } from "react";
import { NAV_LINKS } from "@/data/kerbside";

interface NavbarProps {
  navRef: RefObject<HTMLElement | null>;
  bagCount: number;
  onNavigate: (sectionIndex: number, e: MouseEvent<HTMLAnchorElement>) => void;
}

export function Navbar({ navRef, bagCount, onNavigate }: NavbarProps) {
  return (
    <header className="nav" id="nav" ref={navRef}>
      <a
        href="#hero"
        className="logo bk"
        data-go="0"
        onClick={(e) => onNavigate(0, e)}
      >
        Kerbside
      </a>

      <nav className="links" aria-label="Main">
        {NAV_LINKS.map((item) =>
          item.href.startsWith("/") ? (
            <Link key={item.label} href={item.href}>
              {item.label}
            </Link>
          ) : (
            <a
              key={item.label}
              href={item.href}
              data-go={item.sectionIndex}
              onClick={(e) => onNavigate(item.sectionIndex, e)}
            >
              {item.label}
            </a>
          )
        )}
      </nav>

      <div className="navr">
        {/* <button type="button" aria-label="Search">
          <svg viewBox="0 0 26 26">
            <circle cx="11" cy="11" r="8" />
            <path d="M17 17l7 7" />
          </svg>
        </button> */}
        <button
          type="button"
          className="bag"
          aria-label={`Bag, ${bagCount} items`}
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

