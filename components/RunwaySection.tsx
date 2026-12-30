"use client";

import type { MouseEvent, PointerEvent, RefObject } from "react";
import { RUNWAY_LOOKS, RUNWAY_MODELS, SIZES } from "@/data/kerbside";
import type { SizeOption } from "@/types/kerbside";

interface RunwaySectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  ringRef: RefObject<HTMLDivElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  displayLookIndex: number;
  activePageIndex: number;
  playing: boolean;
  primarySize: SizeOption | null;
  secondarySize: SizeOption | null;
  onPrev: () => void;
  onNext: () => void;
  onSelectPage: (index: number) => void;
  onTogglePlay: () => void;
  onSelectPrimarySize: (size: SizeOption) => void;
  onSelectSecondarySize: (size: SizeOption) => void;
  onAddLook: (e: MouseEvent<HTMLAnchorElement>) => void;
  onRingPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onRingPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  onRingPointerEnd: () => void;
}

export function RunwaySection({
  sectionRef,
  ringRef,
  panelRef,
  displayLookIndex,
  activePageIndex,
  playing,
  primarySize,
  secondarySize,
  onPrev,
  onNext,
  onSelectPage,
  onTogglePlay,
  onSelectPrimarySize,
  onSelectSecondarySize,
  onAddLook,
  onRingPointerDown,
  onRingPointerMove,
  onRingPointerEnd,
}: RunwaySectionProps) {
  const currentLook = RUNWAY_LOOKS[displayLookIndex] ?? RUNWAY_LOOKS[0];

  return (
    <section
      className="sec runway"
      id="runway"
      aria-label="Runway"
      ref={sectionRef}
    >
      <div className="frame">
        <h2 className="bk">Runway</h2>

        <div
          className="ring"
          id="ring"
          ref={ringRef}
          onPointerDown={onRingPointerDown}
          onPointerMove={onRingPointerMove}
          onPointerUp={onRingPointerEnd}
          onPointerCancel={onRingPointerEnd}
        >
          {RUNWAY_MODELS.map((model) => (
            <div
              key={model.index}
              className={model.className}
              data-i={model.index}
              role="img"
              aria-label={model.ariaLabel}
            />
          ))}

          <div className="tag t1">
            <i />
            <b id="tag1">{currentLook.tag1}</b>
          </div>
          <div className="tag t2 l">
            <i />
            <b id="tag2">{currentLook.tag2}</b>
          </div>
        </div>

        <div className="ctl">
          <button
            type="button"
            className="circ"
            id="prev"
            aria-label="Previous look"
            onClick={onPrev}
          >
            <svg viewBox="0 0 22 22">
              <path d="M19 11H4M10 4l-7 7 7 7" />
            </svg>
          </button>

          <div className="pgs">
            {RUNWAY_LOOKS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`pg${activePageIndex === index ? " on" : ""}`}
                data-look={index}
                onClick={() => onSelectPage(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="circ"
            id="next"
            aria-label="Next look"
            onClick={onNext}
          >
            <svg viewBox="0 0 22 22">
              <path d="M3 11h15M12 4l7 7-7 7" />
            </svg>
          </button>

          <button
            type="button"
            className="play"
            id="play"
            aria-pressed={playing}
            onClick={onTogglePlay}
          >
            <svg viewBox="0 0 16 18">
              <path d="M0 0l16 9-16 9z" />
            </svg>
            Play
          </button>
        </div>

        <div className="panel" id="panel" ref={panelRef}>
          <div className="lbl swap">
            <span className="sq" />
            <span id="pLook">{currentLook.lookLabel}</span>
          </div>
          <h3 className="swap" id="pName">
            {currentLook.name}
          </h3>
          <p className="meta swap" id="pMeta">
            {currentLook.modelMetaLine1}
            <br />
            {currentLook.modelMetaLine2}
          </p>

          <div className="prod swap">
            <span
              className={`th ${currentLook.primaryGarment.thumbClass}`}
              id="th1"
            />
            <div>
              <b id="n1">{currentLook.primaryGarment.name}</b>
              <small id="s1">{currentLook.primaryGarment.meta}</small>
            </div>
          </div>
          <div className="ss">Select size</div>
          <div className="sizes">
            {SIZES.map((size) => (
              <button
                key={`p1-${size}`}
                type="button"
                className={`pill${primarySize === size ? " on" : ""}`}
                onClick={() => onSelectPrimarySize(size)}
              >
                <span className="t">{size}</span>
              </button>
            ))}
          </div>

          <div className="prod swap">
            <span
              className={`th ${currentLook.secondaryGarment.thumbClass}`}
              id="th2"
            />
            <div>
              <b id="n2">{currentLook.secondaryGarment.name}</b>
              <small id="s2">{currentLook.secondaryGarment.meta}</small>
            </div>
          </div>
          <div className="ss">Select size</div>
          <div className="sizes">
            {SIZES.map((size) => (
              <button
                key={`p2-${size}`}
                type="button"
                className={`pill${secondarySize === size ? " on" : ""}`}
                onClick={() => onSelectSecondarySize(size)}
              >
                <span className="t">{size}</span>
              </button>
            ))}
          </div>

          <a
            href="#drop"
            className="btn solid cta"
            data-go="2"
            onClick={onAddLook}
          >
            <span className="in" />
            <span className="t" id="pCta">
              Add Look – ${currentLook.totalPrice}
            </span>
            <svg viewBox="0 0 25 20">
              <path d="M1 10h21M14 2l8 8-8 8" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}

