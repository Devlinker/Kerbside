"use client";

import type { MouseEvent, RefObject } from "react";

interface CampaignSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  onNavigate: (sectionIndex: number, e: MouseEvent<HTMLAnchorElement>) => void;
}

export function CampaignSection({
  sectionRef,
  onNavigate,
}: CampaignSectionProps) {
  return (
    <section
      className="sec campaign dark-sec"
      id="campaign"
      aria-label="Campaign 02"
      ref={sectionRef}
    >
      <div className="frame">
        <div className="poster">
          <div
            className="pimg"
            role="img"
            aria-label="Overhead photo of a skater crossing a zebra crossing between blurred pedestrians"
          />
          <svg className="star" viewBox="0 0 24 24">
            <path d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
          </svg>
          <span className="x" aria-hidden="true">
            <svg viewBox="0 0 10 10">
              <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
            </svg>
          </span>
          <div className="hot">
            <b>Archive Tee</b>
          </div>
          <div className="wm bk">Kerbside</div>
        </div>

        <div className="copy">
          <div className="lbl">
            <span className="sq" />
            Campaign 02
          </div>
          <h2>
            <span className="l1 bk">Kerbside on</span>
            <span className="l2 it">Concrete.</span>
          </h2>
          <a
            href="#campaign"
            className="btn solid light"
            onClick={(e) => onNavigate(4, e)}
          >
            <span className="in" />
            <span className="t">View Campaign</span>
            <svg viewBox="0 0 25 20">
              <path d="M1 10h21M14 2l8 8-8 8" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}

