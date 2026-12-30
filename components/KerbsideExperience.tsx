"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { IntroOverlay } from "@/components/IntroOverlay";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { RunwaySection } from "@/components/RunwaySection";
import { DropSection } from "@/components/DropSection";
import { CampaignSection } from "@/components/CampaignSection";
import type { SizeOption } from "@/types/kerbside";

const FRAME_QUERY =
  "(min-width:900px) and (min-height:560px) and (min-aspect-ratio:11/10)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

const LM = [1, 2, 0] as const;

const PATHS = {
  C2L: [
    [0, 0.5, 350, 149],
    [0.5, 0.82, 149, 186],
  ],
  R2C: [
    [0, 0.3, 520, 557],
    [0.3, 0.82, 557, 354],
  ],
  L2R: [[0, 0.8, 187, 521]],
} as const;

const KT = Array.from({ length: 53 }, (_, i) => (i === 52 ? 0.867 : i / 60));

const sineIO = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const mapX = (v: number) =>
  v <= 352
    ? 505 + ((v - 352) * (505 - 245)) / (352 - 187)
    : 505 + ((v - 352) * (770 - 505)) / (520 - 352);

const pathX = (ph: readonly (readonly [number, number, number, number])[], t: number) => {
  for (const [a, b, x0, x1] of ph) {
    if (t <= b) return t <= a ? x0 : x0 + (x1 - x0) * sineIO((t - a) / (b - a));
  }
  return ph[ph.length - 1][3];
};

const front = (x: number) => {
  const k = Math.min(1.25, Math.abs(x - 505) / 262);
  return { s: 1 - 0.2 * k, o: 1 - 0.4 * k };
};

const fmt = (x: number, s: number, o: number, S: number) => ({
  transform: `translate3d(${(x - 505) * S}px,0,0) scale(${s})`,
  opacity: String(o),
});

function roleOf(i: number, lk: number) {
  const c = LM[lk];
  return i === c ? 0 : i === (c + 1) % 3 ? 1 : -1;
}

export function KerbsideExperience() {
  const navRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const runwayRef = useRef<HTMLElement | null>(null);
  const dropRef = useRef<HTMLElement | null>(null);
  const campaignRef = useRef<HTMLElement | null>(null);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const trackWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progFillRef = useRef<HTMLElement | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const [displayLookIndex, setDisplayLookIndex] = useState(0);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [userPlaying, setUserPlaying] = useState(true);
  const playing = userPlaying && !prefersReducedMotion;
  const [bagCount, setBagCount] = useState(0);
  const [primarySizes, setPrimarySizes] = useState<
    Record<number, SizeOption | null>
  >({});
  const [secondarySizes, setSecondarySizes] = useState<
    Record<number, SizeOption | null>
  >({});

  // Mutable animation & scroll state refs
  const lookRef = useRef(0);
  const ringBusyRef = useRef(false);
  const ringQueueRef = useRef<number | null>(null);
  const playingRef = useRef(true);
  const inRunwayRef = useRef(false);
  const autoTRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragX0Ref = useRef<number | null>(null);
  const goToRef = useRef<(sectionIndex: number) => void>(() => {});
  const ringStepRef = useRef<(dir: number) => void>(() => {});
  const scheduleRef = useRef<(first: boolean) => void>(() => {});

  useLayoutEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("done")) {
      html.classList.add("intro");
    }
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const RM = window.matchMedia("(prefers-reduced-motion: reduce)");
    const FM = window.matchMedia(FRAME_QUERY);
    const isFrame = () => FM.matches;

    const nav = navRef.current;
    const hero = heroRef.current;
    const runway = runwayRef.current;
    const dropEl = dropRef.current;
    const campEl = campaignRef.current;
    const ring = ringRef.current;
    const panel = panelRef.current;
    const trackWrap = trackWrapRef.current;
    const track = trackRef.current;
    const fill = progFillRef.current;

    if (
      !nav ||
      !hero ||
      !runway ||
      !dropEl ||
      !campEl ||
      !ring ||
      !panel ||
      !trackWrap ||
      !track ||
      !fill
    ) {
      return;
    }

    let disposed = false;
    let locked = true;
    let trackP = 0;
    let cur = window.scrollY;
    let target = window.scrollY;
    let raf = 0;
    let last = 0;
    let tw: { from: number; to: number; t0: number; dur: number } | null = null;
    const activeAnims: Animation[] = [];

    const models = Array.from(
      ring.querySelectorAll<HTMLElement>(".model")
    );
    const hH1 = hero.querySelector<HTMLElement>("h1");
    const hL1 = hero.querySelector<HTMLElement>("h1 .l1");
    const hL2 = hero.querySelector<HTMLElement>("h1 .l2");
    const cL1 = campEl.querySelector<HTMLElement>("h2 .l1");
    const cL2 = campEl.querySelector<HTMLElement>("h2 .l2");

    const u = () => Math.min(html.clientWidth / 1440, window.innerHeight / 900);
    const maxY = () =>
      document.documentElement.scrollHeight - window.innerHeight;
    const dropFrame = dropEl.querySelector<HTMLElement>(".frame");
    const trackMax = () => {
      if (!track) return 0;
      return Math.max(
        0,
        track.scrollWidth -
          ((dropFrame?.clientWidth ?? html.clientWidth) - 88 * u())
      );
    };

    function applyTrack() {
      if (!track || !fill) return;
      if (isFrame()) {
        track.style.transform = `translate3d(${-trackP * trackMax()}px,0,0)`;
      }
      fill.style.transform = `scaleX(${0.375 + 0.625 * trackP})`;
    }

    function headings() {
      if (
        RM.matches ||
        locked ||
        !hH1 ||
        !hL1 ||
        !hL2 ||
        !cL1 ||
        !cL2 ||
        !campEl
      ) {
        return;
      }
      const vh = window.innerHeight;
      const p = clamp(window.scrollY / vh, 0, 1);
      const w = html.clientWidth;
      hH1.style.transform = `translate3d(0,${-0.4 * p * vh}px,0)`;
      hL1.style.transform = `translate3d(${-p * 0.14 * w}px,0,0)`;
      hL2.style.transform = `translate3d(${p * 0.14 * w}px,0,0)`;
      const q = easeOut(
        clamp((vh - campEl.getBoundingClientRect().top) / (vh * 0.85), 0, 1)
      );
      cL1.style.transform = `translate3d(${-(1 - q) * 0.18 * w}px,0,0)`;
      cL1.style.opacity = String(0.15 + 0.85 * q);
      cL2.style.transform = `translate3d(${(1 - q) * 0.18 * w}px,0,0)`;
      cL2.style.opacity = String(0.15 + 0.85 * q);
    }

    function schedule(first: boolean) {
      if (autoTRef.current) clearTimeout(autoTRef.current);
      if (!playingRef.current || !inRunwayRef.current) return;
      autoTRef.current = setTimeout(
        () => {
          ringStepRef.current(1);
          schedule(false);
        },
        first ? 520 : 1550
      );
    }
    scheduleRef.current = schedule;

    function setRunway(on: boolean) {
      if (on === inRunwayRef.current) return;
      inRunwayRef.current = on;
      if (on) {
        schedule(true);
      } else if (autoTRef.current) {
        clearTimeout(autoTRef.current);
      }
    }

    function update() {
      if (!nav || !dropEl || !runway) return;
      nav.classList.toggle("fill", window.scrollY > 8);
      if (isFrame()) {
        const D = trackMax();
        trackP =
          D > 0 ? clamp((window.scrollY - dropEl.offsetTop) / D, 0, 1) : 0;
        applyTrack();
      }
      headings();
      if (!locked) {
        const r = runway.getBoundingClientRect();
        setRunway(
          r.top < window.innerHeight * 0.6 &&
            r.bottom > window.innerHeight * 0.4
        );
      }
    }

    /* ---------------- intro (reel 0.000 - 1.100 s) ---------------- */
    let introDone = false;
    let introFailsafeTimer: ReturnType<typeof setTimeout> | null = null;
    let introRaceTimer: ReturnType<typeof setTimeout> | null = null;

    function unlock() {
      locked = false;
      update();
    }

    function runIntro() {
      if (disposed || introDone) return;
      introDone = true;
      const lns = hero?.querySelectorAll<HTMLElement>(".ln");
      const l1 = lns?.[0];
      const l2 = lns?.[1];
      const sc1 = l1?.querySelector<HTMLElement>(".sc");
      const sc2 = l2?.querySelector<HTMLElement>(".sc");
      const dot = l2?.querySelector<HTMLElement>(".dot");
      const ovT = document.querySelector<HTMLElement>(".ov.t");
      const ovB = document.querySelector<HTMLElement>(".ov.b");

      const finish = () => {
        if (disposed) return;
        html.classList.remove("intro");
        html.classList.add("done");
        unlock();
      };

      if (RM.matches || !l1 || !l2 || !sc1 || !sc2 || !dot || !ovT || !ovB) {
        finish();
        return;
      }

      const anims: Animation[] = [];
      const fx = (
        el: HTMLElement,
        k: Keyframe[],
        o: KeyframeAnimationOptions
      ) => {
        const a = el.animate(k, Object.assign({ fill: "both" as const }, o));
        anims.push(a);
        activeAnims.push(a);
        return a;
      };

      const quartOut = "cubic-bezier(0.25, 1, 0.5, 1)";
      fx(ovT, [{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], {
        delay: 425,
        duration: 380,
        easing: quartOut,
      });
      fx(ovB, [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], {
        delay: 425,
        duration: 380,
        easing: quartOut,
      });
      const reveal = "cubic-bezier(0.22, 1, 0.36, 1)";
      fx(sc1, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
        delay: 550,
        duration: 300,
        easing: reveal,
      });
      fx(l1, [{ transform: "translateY(0.085em)" }, { transform: "translateY(0)" }], {
        delay: 550,
        duration: 550,
        easing: "ease-out",
      });
      fx(sc2, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
        delay: 633,
        duration: 300,
        easing: reveal,
      });
      fx(l2, [{ transform: "translateY(0.045em)" }, { transform: "translateY(0)" }], {
        delay: 633,
        duration: 467,
        easing: "ease-out",
      });
      fx(
        dot,
        [
          { opacity: 0, transform: "scale(.4)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { delay: 783, duration: 50, easing: "linear" }
      );
      html.classList.remove("intro");
      Promise.all(anims.map((a) => a.finished))
        .then(() => {
          if (disposed) return;
          anims.forEach((a) => {
            try {
              a.commitStyles();
            } catch {
              // ignore unrendered element commit errors
            }
            a.cancel();
          });
          [l1, l2, sc1, sc2, dot].forEach((el) => {
            el.style.transform = "";
            el.style.opacity = "";
          });
          finish();
        })
        .catch(() => {
          finish();
        });
      introFailsafeTimer = setTimeout(finish, 2600);
    }

    if (html.classList.contains("done")) {
      unlock();
    } else {
      const heroImg = new Image();
      const rawUrl = getComputedStyle(html).getPropertyValue("--img-hero").trim();
      if (rawUrl.startsWith("url(")) {
        heroImg.src = rawUrl.slice(4, -1).replace(/^["']|["']$/g, "");
      }
      Promise.race([
        Promise.all([
          document.fonts.ready,
          heroImg.decode().catch(() => {}),
        ]),
        new Promise<void>((resolve) => {
          introRaceTimer = setTimeout(resolve, 2200);
        }),
      ]).then(runIntro);
    }

    /* ---------------- smooth scroll ---------------- */
    function loop(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (tw) {
        const k = Math.min(1, (now - tw.t0) / tw.dur);
        cur = tw.from + (tw.to - tw.from) * sineIO(k);
        target = cur;
        if (k >= 1) tw = null;
      } else {
        cur += (target - cur) * (1 - Math.exp(-6.3 * dt));
        if (Math.abs(target - cur) < 0.4) cur = target;
      }
      window.scrollTo(0, cur);
      update();
      if (tw || cur !== target) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
        last = 0;
      }
    }

    const run = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (
        RM.matches ||
        e.ctrlKey ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      ) {
        return;
      }
      e.preventDefault();
      const d =
        e.deltaY *
        (e.deltaMode === 1
          ? 16
          : e.deltaMode === 2
            ? window.innerHeight
            : 1);
      if (!raf || tw) {
        cur = window.scrollY;
        target = window.scrollY;
        tw = null;
      }
      target = clamp(target + d, 0, maxY());
      run();
    };

    const onScroll = () => {
      if (!raf) {
        cur = target = window.scrollY;
        update();
      }
    };

    const SECS = [hero, runway, dropEl, dropEl, campEl];
    goToRef.current = (sectionIndex: number) => {
      const el = SECS[sectionIndex] ?? hero;
      const to = clamp(el.offsetTop, 0, maxY());
      if (RM.matches) {
        window.scrollTo(0, to);
        cur = target = to;
        update();
        return;
      }
      tw = { from: window.scrollY, to, t0: performance.now(), dur: 1150 };
      cur = window.scrollY;
      run();
    };

    const onTrackScroll = () => {
      if (isFrame() || !trackWrap) return;
      const m = trackWrap.scrollWidth - trackWrap.clientWidth;
      trackP = m > 0 ? trackWrap.scrollLeft / m : 0;
      applyTrack();
    };

    /* ---------------- runway ring ---------------- */
    const ringScale = () =>
      isFrame() ? u() : ((models[0]?.offsetHeight || 0) / 595 || 0.6) * 0.8;

    function placeRing() {
      const S = ringScale();
      models.forEach((m) => {
        const r = roleOf(Number(m.dataset.i), lookRef.current);
        const x = r === 0 ? 505 : r === 1 ? 770 : 245;
        const f = front(x);
        Object.assign(m.style, fmt(x, f.s, f.o, S));
        m.style.zIndex = r === 0 ? "3" : "2";
      });
    }

    function ringStep(dir: number) {
      if (disposed || !ring || !panel) return;
      if (ringBusyRef.current) {
        ringQueueRef.current = dir;
        return;
      }
      ringBusyRef.current = true;
      const S = ringScale();
      const prevLook = lookRef.current;
      const nextLook = (prevLook + dir + 3) % 3;
      lookRef.current = nextLook;

      ring.classList.add("tags-off");
      panel.classList.add("panel-off");
      setActivePageIndex(nextLook);

      const done = () => {
        if (disposed) return;
        setDisplayLookIndex(nextLook);
        ring.classList.remove("tags-off");
        panel.classList.remove("panel-off");
        ringBusyRef.current = false;
        if (ringQueueRef.current !== null) {
          const q = ringQueueRef.current;
          ringQueueRef.current = null;
          ringStep(q);
        }
      };

      if (RM.matches) {
        placeRing();
        done();
        return;
      }

      const anims = models.map((m) => {
        const i = Number(m.dataset.i);
        const r0 = roleOf(i, prevLook);
        let tab: readonly (readonly [number, number, number, number])[];
        let back = false;
        if (dir > 0) {
          tab = r0 === 0 ? PATHS.C2L : r0 === 1 ? PATHS.R2C : PATHS.L2R;
          back = r0 === -1;
        } else {
          tab = r0 === 0 ? PATHS.R2C : r0 === -1 ? PATHS.C2L : PATHS.L2R;
          back = r0 === 1;
        }

        const frames = KT.map((t) => {
          const tt = dir > 0 ? t : 0.867 - t;
          const x = mapX(pathX(tab, tt));
          let s: number;
          let o: number;
          if (back) {
            const k = Math.sin((Math.PI * t) / 0.867);
            s = 0.8 - 0.1 * k;
            o = 0.6 - 0.42 * k;
          } else {
            const f = front(x);
            s = f.s;
            o = f.o;
          }
          return Object.assign(fmt(x, s, o, S), { offset: t / 0.867 });
        });

        m.style.zIndex = back ? "1" : roleOf(i, nextLook) === 0 ? "3" : "2";
        const a = m.animate(frames, {
          duration: 850,
          easing: "linear",
          fill: "forwards",
        });
        activeAnims.push(a);
        return a.finished
          .then(() => {
            try {
              a.commitStyles();
            } catch {
              // ignore unmounted element
            }
            a.cancel();
          })
          .catch(() => {});
      });

      Promise.all(anims).then(done);
    }
    ringStepRef.current = ringStep;

    function layout() {
      if (!dropEl || !track) return;
      html.style.setProperty("--cw", html.clientWidth + "px");
      if (isFrame()) {
        dropEl.style.height = window.innerHeight + trackMax() + "px";
      } else {
        dropEl.style.height = "";
        track.style.transform = "";
      }
      cur = target = window.scrollY;
      placeRing();
      update();
    }

    if (RM.matches) {
      playingRef.current = false;
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", layout);
    FM.addEventListener("change", layout);
    trackWrap.addEventListener("scroll", onTrackScroll, { passive: true });

    layout();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      if (autoTRef.current) clearTimeout(autoTRef.current);
      if (introFailsafeTimer) clearTimeout(introFailsafeTimer);
      if (introRaceTimer) clearTimeout(introRaceTimer);
      activeAnims.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // ignore
        }
      });
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", layout);
      FM.removeEventListener("change", layout);
      trackWrap.removeEventListener("scroll", onTrackScroll);
    };
  }, []);

  const pauseAuto = useCallback(() => {
    playingRef.current = false;
    setUserPlaying(false);
    if (autoTRef.current) clearTimeout(autoTRef.current);
  }, []);

  const handleNavigate = useCallback(
    (sectionIndex: number, e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      goToRef.current(sectionIndex);
    },
    []
  );

  const handlePrev = useCallback(() => {
    pauseAuto();
    ringStepRef.current(-1);
  }, [pauseAuto]);

  const handleNext = useCallback(() => {
    pauseAuto();
    ringStepRef.current(1);
  }, [pauseAuto]);

  const handleSelectPage = useCallback(
    (index: number) => {
      pauseAuto();
      if (index === lookRef.current) return;
      ringStepRef.current(index === (lookRef.current + 1) % 3 ? 1 : -1);
    },
    [pauseAuto]
  );

  const handleTogglePlay = useCallback(() => {
    const next = !playingRef.current;
    playingRef.current = next;
    setUserPlaying(next);
    if (next) {
      scheduleRef.current(true);
    } else if (autoTRef.current) {
      clearTimeout(autoTRef.current);
    }
  }, []);

  const handleSelectPrimarySize = useCallback(
    (size: SizeOption) => {
      setPrimarySizes((prev) => ({
        ...prev,
        [displayLookIndex]: prev[displayLookIndex] === size ? null : size,
      }));
    },
    [displayLookIndex]
  );

  const handleSelectSecondarySize = useCallback(
    (size: SizeOption) => {
      setSecondarySizes((prev) => ({
        ...prev,
        [displayLookIndex]: prev[displayLookIndex] === size ? null : size,
      }));
    },
    [displayLookIndex]
  );

  const handleAddLook = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setBagCount((c) => c + 1);
    goToRef.current(2);
  }, []);

  const handleRingPointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      dragX0Ref.current = e.clientX;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture issues
      }
    },
    []
  );

  const handleRingPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (dragX0Ref.current === null) return;
      const dx = e.clientX - dragX0Ref.current;
      if (Math.abs(dx) > 40) {
        pauseAuto();
        ringStepRef.current(dx < 0 ? 1 : -1);
        dragX0Ref.current = null;
      }
    },
    [pauseAuto]
  );

  const handleRingPointerEnd = useCallback(() => {
    dragX0Ref.current = null;
  }, []);

  return (
    <>
      <IntroOverlay />
      <Navbar
        navRef={navRef}
        bagCount={bagCount}
        onNavigate={handleNavigate}
      />
      <main>
        <HeroSection sectionRef={heroRef} onNavigate={handleNavigate} />
        <RunwaySection
          sectionRef={runwayRef}
          ringRef={ringRef}
          panelRef={panelRef}
          displayLookIndex={displayLookIndex}
          activePageIndex={activePageIndex}
          playing={playing}
          primarySize={primarySizes[displayLookIndex] ?? null}
          secondarySize={secondarySizes[displayLookIndex] ?? null}
          onPrev={handlePrev}
          onNext={handleNext}
          onSelectPage={handleSelectPage}
          onTogglePlay={handleTogglePlay}
          onSelectPrimarySize={handleSelectPrimarySize}
          onSelectSecondarySize={handleSelectSecondarySize}
          onAddLook={handleAddLook}
          onRingPointerDown={handleRingPointerDown}
          onRingPointerMove={handleRingPointerMove}
          onRingPointerEnd={handleRingPointerEnd}
        />
        <DropSection
          sectionRef={dropRef}
          trackWrapRef={trackWrapRef}
          trackRef={trackRef}
          progFillRef={progFillRef}
          onNavigate={handleNavigate}
        />
        <CampaignSection
          sectionRef={campaignRef}
          onNavigate={handleNavigate}
        />
      </main>
    </>
  );
}
