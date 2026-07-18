import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { LoadingOverlay } from "../components/LoadingOverlay";

export const Route = createFileRoute("/pulse")({
  component: PulsePage,
});

// ============================================================
// CONFIG
// ============================================================
const FRAME_COUNT = 150;
const FRAME_PATH = (i: number) => `/frames-pulse/frame_${String(i).padStart(4, "0")}.jpg`;
const EASE = 0.09;
const WARM_AHEAD = 40;
const FILL_CONCURRENCY = 8;

const HERO_SCROLL_VH = 260;
const SCENE_COUNT = 5;
const STAGE_SCROLL_VH = SCENE_COUNT * 100;
const BG_RATE = 0.6;

type TileId = "outlook" | "teams" | "excel" | "word" | "pdf" | "salesforce" | "dynamics" | "sap" | "oracle" | "servicenow" | "legacy";

type TileDef = {
  id: TileId;
  label: string;
  driftDuration: number;
  driftDelay: number;
  mobile?: boolean;
};

// 11 tiles only. Every one has a real /icon-<id>.png asset.
const TILES: TileDef[] = [
  { id: "outlook", label: "Outlook", driftDuration: 9, driftDelay: 0, mobile: true },
  { id: "teams", label: "Teams", driftDuration: 10.2, driftDelay: 0.4, mobile: true },
  { id: "servicenow", label: "ServiceNow", driftDuration: 9.1, driftDelay: 0.3, mobile: true },
  { id: "dynamics", label: "Dynamics", driftDuration: 8.9, driftDelay: 0.6, mobile: true },
  { id: "sap", label: "SAP", driftDuration: 9.8, driftDelay: 1.0, mobile: true },
  { id: "oracle", label: "Oracle", driftDuration: 10.4, driftDelay: 1.4 },
  { id: "legacy", label: "Legacy", driftDuration: 11.3, driftDelay: 0.9 },
  { id: "salesforce", label: "Salesforce", driftDuration: 10.6, driftDelay: 0.2, mobile: true },
  { id: "excel", label: "Excel", driftDuration: 8.6, driftDelay: 0.8, mobile: true },
  { id: "word", label: "Word", driftDuration: 11, driftDelay: 1.2 },
  { id: "pdf", label: "PDF", driftDuration: 9.4, driftDelay: 1.6 },
];

const TOOLTIPS: Record<TileId, string> = {
  outlook: "Approvals · threads · attachments",
  teams: "Decisions made in conversation",
  excel: "The numbers your team actually trusts",
  word: "Policies, contracts, procedures",
  pdf: "Invoices, reports, records",
  salesforce: "Every customer signal",
  dynamics: "Pipeline and service history",
  sap: "The operational backbone",
  oracle: "Where the truth is stored",
  servicenow: "Tickets, incidents, workflows",
  legacy: "The system nobody wants to replace",
};

// Hand-defined {x,y} per tile, per scene state (0-4). States 1-4 (index 1..4)
// share an orbital layout, hand-tuned per state; state 0 is a deliberate,
// uneven scatter. Right field only: x in [40, 86]; left column and observer
// zone are never entered.
type Pt = { x: number; y: number };
const STATE_POSITIONS: Record<TileId, [Pt, Pt, Pt, Pt, Pt]> = {
  outlook: [{ x: 46, y: 15 }, { x: 81, y: 50 }, { x: 83, y: 50 }, { x: 83, y: 50 }, { x: 77, y: 50 }],
  teams: [{ x: 68, y: 10 }, { x: 78.1, y: 64.7 }, { x: 79.8, y: 66.3 }, { x: 79.8, y: 66.3 }, { x: 74.7, y: 61.4 }],
  servicenow: [{ x: 82, y: 22 }, { x: 70.6, y: 74.5 }, { x: 71.5, y: 77.2 }, { x: 71.5, y: 77.2 }, { x: 68.9, y: 69.0 }],
  dynamics: [{ x: 50, y: 38 }, { x: 60.5, y: 76.7 }, { x: 60.2, y: 79.7 }, { x: 60.2, y: 79.7 }, { x: 61.05, y: 70.8 }],
  sap: [{ x: 78, y: 45 }, { x: 51.2, y: 70.4 }, { x: 49.9, y: 72.6 }, { x: 49.9, y: 72.6 }, { x: 53.8, y: 65.85 }],
  oracle: [{ x: 60, y: 60 }, { x: 45.7, y: 57.4 }, { x: 43.8, y: 58.3 }, { x: 43.8, y: 58.3 }, { x: 49.5, y: 55.8 }],
  legacy: [{ x: 44, y: 72 }, { x: 45.7, y: 42.6 }, { x: 43.8, y: 41.7 }, { x: 43.8, y: 41.7 }, { x: 49.5, y: 44.2 }],
  salesforce: [{ x: 72, y: 68 }, { x: 51.2, y: 29.6 }, { x: 49.9, y: 27.4 }, { x: 49.9, y: 27.4 }, { x: 53.8, y: 34.15 }],
  excel: [{ x: 84, y: 82 }, { x: 60.5, y: 23.3 }, { x: 60.2, y: 20.3 }, { x: 60.2, y: 20.3 }, { x: 61.05, y: 29.2 }],
  word: [{ x: 55, y: 85 }, { x: 70.6, y: 25.5 }, { x: 71.5, y: 22.8 }, { x: 71.5, y: 22.8 }, { x: 68.9, y: 31.0 }],
  pdf: [{ x: 68, y: 88 }, { x: 78.1, y: 35.3 }, { x: 79.8, y: 33.7 }, { x: 79.8, y: 33.7 }, { x: 74.7, y: 38.6 }],
};

// Real, logical pairs only.
const CONNECTIONS: { from: TileId; to: TileId }[] = [
  { from: "outlook", to: "teams" },
  { from: "outlook", to: "servicenow" },
  { from: "excel", to: "sap" },
  { from: "salesforce", to: "dynamics" },
  { from: "salesforce", to: "sap" },
  { from: "sap", to: "oracle" },
  { from: "legacy", to: "sap" },
  { from: "word", to: "pdf" },
  { from: "servicenow", to: "dynamics" },
  { from: "excel", to: "oracle" },
];
const TILE_NEIGHBORS: Record<TileId, TileId[]> = TILES.reduce((acc, t) => {
  acc[t.id] = CONNECTIONS.filter((c) => c.from === t.id || c.to === t.id).map((c) => (c.from === t.id ? c.to : c.from));
  return acc;
}, {} as Record<TileId, TileId[]>);

// Exactly two panels, grown from the midpoint of a connection line.
const DASHBOARDS: { id: string; from: TileId; to: TileId; kind: "bars" | "sparkline" }[] = [
  { id: "d1", from: "salesforce", to: "dynamics", kind: "sparkline" },
  { id: "d2", from: "legacy", to: "sap", kind: "bars" },
];

const FOCUS_TILE: TileId = "sap";
const REVIEWER_SPAWNS = [
  { id: "r1", x: 44, y: 58 },
  { id: "r2", x: 58, y: 68 },
  { id: "r3", x: 50, y: 85 },
];
const SIGNAL_TARGET = { x: 90, y: 50 };

const SCENE_TEXT = [
  { eyebrow: "— 01", heading: "Every operation generates signals.", body: "Your operation already produces everything it needs to understand itself." },
  { eyebrow: "— 02", heading: "Every signal has meaning.", body: "Emails become approvals. CRM speaks to ERP. Legacy systems join the conversation." },
  { eyebrow: "— 03", heading: "Understanding replaces complexity.", body: "Dashboards, reports and decisions emerge from what's already connected." },
  { eyebrow: "— 04", heading: "Technology supports judgment.", body: "Three reviewers analyse the same event. When they disagree, it returns to you." },
  { eyebrow: "— 05", heading: "PULSE™", body: "One living flow across your operation." },
] as const;

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function DashboardShape({ kind }: { kind: "bars" | "sparkline" }) {
  if (kind === "bars") {
    return (
      <div className="flex h-full items-end gap-1.5 p-3">
        {[40, 65, 30, 80, 50].map((h, i) => (
          <span key={i} className="flex-1 rounded-sm bg-[var(--gold)]" style={{ height: `${h}%`, opacity: 0.35 + i * 0.06 }} />
        ))}
      </div>
    );
  }
  return (
    <svg viewBox="0 0 100 40" className="h-full w-full p-3" preserveAspectRatio="none">
      <polyline points="0,30 20,20 40,26 60,10 80,16 100,4" fill="none" stroke="var(--gold)" strokeWidth="2" opacity="0.7" />
    </svg>
  );
}

function PulsePage() {
  const navigate = useNavigate();
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [hoveredTile, setHoveredTile] = useState<TileId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  // Always matches the server's default on first paint — corrected client-side
  // in the effect below, once mounted, to avoid a hydration mismatch.
  const [isDesktopTiles, setIsDesktopTiles] = useState(true);

  const heroScrollRef = useRef<HTMLDivElement | null>(null);
  const stageScrollRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const closingRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroCanvasWrapRef = useRef<HTMLDivElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const dipOverlayRef = useRef<HTMLDivElement | null>(null);
  const pageTransitionRef = useRef<HTMLDivElement | null>(null);
  const seeHowRef = useRef<HTMLButtonElement | null>(null);
  const heroSignalRef = useRef<HTMLButtonElement | null>(null);

  const tileAnchorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tileRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lineRefs = useRef<Record<string, SVGPathElement | null>>({});
  const pulseCircleRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const dashboardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const reviewerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const reviewerLineRefs = useRef<Record<string, SVGPathElement | null>>({});
  const signalPulseRef = useRef<HTMLDivElement | null>(null);
  const fieldGlowRef = useRef<HTMLDivElement | null>(null);
  const textPanelRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const imagesRef = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const loadingRef = useRef<boolean[]>([]);

  const heroTargetRef = useRef(0);
  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const mouseEasedRef = useRef({ x: 0, y: 0 });
  const canInteractRef = useRef(false);
  const hoveredTileRef = useRef<TileId | null>(null);
  const hoverScaleRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const apply = () => setIsDesktopTiles(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.classList.add("dark");
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  // Preload the opening frame sequence — reveal only once every frame is decoded.
  useEffect(() => {
    let cancelled = false;
    imagesRef.current = new Array(FRAME_COUNT);
    loadedRef.current = new Array(FRAME_COUNT).fill(false);
    loadingRef.current = new Array(FRAME_COUNT).fill(false);
    setLoadProgress(0);
    setIntroReady(false);
    setLoaderHidden(false);
    setReady(false);

    const loadFrame = (i: number): Promise<void> => {
      if (loadingRef.current[i]) return Promise.resolve();
      loadingRef.current[i] = true;
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = FRAME_PATH(i + 1);
        img.onload = () => {
          const done = () => {
            if (cancelled) {
              resolve();
              return;
            }
            loadedRef.current[i] = true;
            if (i === 0 && img.naturalWidth && img.naturalHeight) {
              const canvas = canvasRef.current;
              if (canvas) {
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
              }
            }
            resolve();
          };
          if (typeof img.decode === "function") {
            img.decode().then(done).catch(() => {
              if (img.complete) done();
              else img.onload = done;
            });
          } else {
            done();
          }
        };
        img.onerror = () => resolve();
        imagesRef.current[i] = img;
      });
    };

    (async () => {
      const indices = Array.from({ length: FRAME_COUNT }, (_, i) => i);
      let loaded = 0;
      let idx = 0;
      const workers = Array.from({ length: Math.min(FILL_CONCURRENCY, indices.length) }, async () => {
        while (idx < indices.length) {
          const i = idx++;
          await loadFrame(i);
          if (cancelled) return;
          loaded++;
          setLoadProgress(loaded / FRAME_COUNT);
        }
      });
      await Promise.all(workers);
      if (cancelled) return;

      const canvas = canvasRef.current;
      const img = imagesRef.current[0];
      if (canvas && img && img.naturalWidth) {
        const ctx = canvas.getContext("2d", { alpha: true });
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        }
      }

      setLoadProgress(1);
      setIntroReady(true);
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Lenis + GSAP: background ping-pong, scroll-scrubbed hero frames, and the
  // pinned five-state system field.
  useEffect(() => {
    if (!ready) return;
    let mounted = true;
    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const Lenis = (await import("lenis")).default;
      gsap.registerPlugin(ScrollTrigger);
      if (!mounted) return;

      const heroScroll = heroScrollRef.current;
      const stageScroll = stageScrollRef.current;
      const stage = stageRef.current;
      const closing = closingRef.current;
      if (!heroScroll) return;

      window.scrollTo(0, 0);
      document.documentElement.classList.add("no-scrollbar");

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      canInteractRef.current = !reduceMotion && !isTouch;
      setReducedMotion(reduceMotion);

      const lenis = new Lenis({
        duration: 1.5,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 0.8,
        touchMultiplier: 1.4,
        smoothWheel: true,
        syncTouch: true,
      });
      lenis.scrollTo(0, { immediate: true });
      lenis.on("scroll", ScrollTrigger.update);

      const cleanups: (() => void)[] = [];

      // --- Background video: ping-pong, since it doesn't loop cleanly ---
      const video = bgVideoRef.current;
      let videoRafId = 0;
      if (video) {
        video.loop = false;
        video.style.opacity = "0";
        video.style.transition = "opacity 1.2s ease";

        if (reduceMotion) {
          video.pause();
          video.style.opacity = "1";
        } else {
          let dir = 1;
          const tick = () => {
            if (dir === 1) {
              if (video.currentTime >= video.duration - 0.05) {
                dir = -1;
                video.pause();
              }
            } else {
              video.currentTime = Math.max(0, video.currentTime - (1 / 60) * BG_RATE);
              if (video.currentTime <= 0.05) {
                dir = 1;
                video.play().catch(() => {});
              }
            }
            videoRafId = requestAnimationFrame(tick);
          };
          const onCanPlay = () => {
            video.playbackRate = BG_RATE;
            video.play().catch(() => {});
            video.style.opacity = "1";
            videoRafId = requestAnimationFrame(tick);
          };
          video.addEventListener("canplay", onCanPlay, { once: true });

          const onVisibility = () => {
            if (document.hidden) {
              cancelAnimationFrame(videoRafId);
            } else {
              if (dir === 1) video.play().catch(() => {});
              videoRafId = requestAnimationFrame(tick);
            }
          };
          document.addEventListener("visibilitychange", onVisibility);
          cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));

          const unlock = () => video.play().catch(() => {});
          window.addEventListener("pointerdown", unlock, { once: true });
          window.addEventListener("wheel", unlock, { once: true, passive: true });
          window.addEventListener("touchstart", unlock, { once: true, passive: true });
        }
      }

      // --- Hero frame sequence: ease toward target, draw only on index change ---
      const canvas = canvasRef.current;
      let lastDrawn = -1;
      let lastWarm = -1;
      const drawHero = (target: number) => {
        if (!canvas) return;
        const idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(target)));
        if (idx === lastDrawn) return;
        let img = imagesRef.current[idx];
        if (!img || !img.complete || !img.naturalWidth) {
          let best: HTMLImageElement | null = null;
          for (let d = 1; d < 20; d++) {
            const b = imagesRef.current[idx - d];
            if (b && b.complete && b.naturalWidth) {
              best = b;
              break;
            }
            const f = imagesRef.current[idx + d];
            if (f && f.complete && f.naturalWidth) {
              best = f;
              break;
            }
          }
          if (!best) return;
          img = best;
        }
        const ctx = canvas.getContext("2d", { alpha: true });
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        lastDrawn = idx;
      };

      const heroSt = ScrollTrigger.create({
        trigger: heroScroll,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          heroTargetRef.current = self.progress * (FRAME_COUNT - 1);
        },
      });

      // --- The five-state system field ---
      const goToScene = (idx: number) => {
        if (!isDesktopTiles) return;
        const dur = 0.7;
        const stagger = 0.06;

        // Cinematic dip: gold glow swells, stage dips ~8% darker, ~0.3s.
        if (dipOverlayRef.current) {
          gsap.timeline()
            .to(dipOverlayRef.current, { opacity: 0.08, duration: 0.14, ease: "power1.out" })
            .to(dipOverlayRef.current, { opacity: 0, duration: 0.22, ease: "power1.in" });
        }

        TILES.forEach((tile, i) => {
          const el = tileAnchorRefs.current[tile.id];
          if (!el) return;
          const pos = STATE_POSITIONS[tile.id][idx];
          const targetOpacity = idx === 0 ? 0.4 : idx === 3 && tile.id !== FOCUS_TILE ? 0.5 : 1;
          gsap.to(el, {
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            opacity: targetOpacity,
            duration: dur,
            delay: i * stagger,
            ease: "power2.inOut",
          });
        });

        const linesOn = idx >= 1;
        CONNECTIONS.forEach((conn, i) => {
          const key = `${conn.from}-${conn.to}`;
          const el = lineRefs.current[key];
          if (el) {
            el.classList.toggle("is-drawn", linesOn);
            gsap.to(el, { opacity: linesOn ? 0.22 : 0, duration: 0.65, delay: 0.15 + i * 0.05, ease: "power2.inOut" });
          }
          const pulseCircle = pulseCircleRefs.current[key];
          if (pulseCircle) {
            gsap.to(pulseCircle, { opacity: linesOn ? 1 : 0, duration: 0.5, delay: linesOn ? 0.4 + i * 0.05 : 0, ease: "power2.inOut" });
          }
        });

        const dashboardsOn = idx === 2;
        DASHBOARDS.forEach((d, i) => {
          const el = dashboardRefs.current[d.id];
          if (!el) return;
          gsap.to(el, {
            scale: dashboardsOn ? 1 : 0,
            opacity: dashboardsOn ? 1 : 0,
            duration: 0.55,
            delay: dashboardsOn ? 0.35 + i * 0.15 : 0,
            ease: "power2.inOut",
          });
        });

        const reviewersOn = idx === 3;
        const targetPos = STATE_POSITIONS[FOCUS_TILE][3];
        REVIEWER_SPAWNS.forEach((r, i) => {
          const el = reviewerRefs.current[r.id];
          if (!el) return;
          gsap.to(el, {
            left: reviewersOn ? `${targetPos.x}%` : `${r.x}%`,
            top: reviewersOn ? `${targetPos.y}%` : `${r.y}%`,
            opacity: reviewersOn ? 1 : 0,
            duration: reviewersOn ? 0.9 : 0.4,
            delay: reviewersOn ? 0.2 + i * 0.12 : 0,
            ease: "power2.inOut",
          });
        });
        [reviewerLineRefs.current.r1r2, reviewerLineRefs.current.r2r3, reviewerLineRefs.current.r3r1].forEach((el) => {
          if (el) gsap.to(el, { opacity: reviewersOn ? 0.3 : 0, duration: 0.5, ease: "power2.inOut" });
        });
        if (signalPulseRef.current) {
          if (reviewersOn) {
            gsap.fromTo(
              signalPulseRef.current,
              { left: `${targetPos.x}%`, top: `${targetPos.y}%`, opacity: 1 },
              { left: `${SIGNAL_TARGET.x}%`, top: `${SIGNAL_TARGET.y}%`, opacity: 0, duration: 1.1, delay: 0.9, ease: "power1.in" },
            );
          } else {
            gsap.to(signalPulseRef.current, { opacity: 0, duration: 0.3 });
          }
        }
      };

      let currentScene = 0;
      const coreSt = stageScroll && isDesktopTiles
        ? ScrollTrigger.create({
            trigger: stageScroll,
            pin: stage,
            start: "top top",
            end: `+=${STAGE_SCROLL_VH}%`,
            scrub: 0.4,
            anticipatePin: 1,
            onUpdate: (self) => {
              const raw = clamp01(self.progress) * SCENE_COUNT;
              const idx = Math.max(0, Math.min(SCENE_COUNT - 1, Math.floor(raw + 1e-6)));
              if (idx !== currentScene) {
                currentScene = idx;
                goToScene(idx);
                setSceneIndex(idx);
              }
            },
          })
        : null;

      // --- Cursor: lerped, read on the ticker, never per-mousemove ---
      const onPointerMove = (e: PointerEvent) => {
        mouseTargetRef.current = {
          x: (e.clientX / window.innerWidth) * 2 - 1,
          y: (e.clientY / window.innerHeight) * 2 - 1,
        };
      };
      if (canInteractRef.current) {
        window.addEventListener("pointermove", onPointerMove);
        cleanups.push(() => window.removeEventListener("pointermove", onPointerMove));
      }

      // --- Hover: brighten the tile + its connections, dim the rest ---
      const applyHover = (hovered: TileId | null) => {
        CONNECTIONS.forEach((conn) => {
          const el = lineRefs.current[`${conn.from}-${conn.to}`];
          if (!el) return;
          const touches = hovered && (conn.from === hovered || conn.to === hovered);
          if (touches) gsap.to(el, { opacity: 0.5, duration: 0.3, ease: "power2.out" });
          else if (hovered) gsap.to(el, { opacity: 0.1, duration: 0.3, ease: "power2.out" });
          else gsap.to(el, { opacity: 0.22, duration: 0.3, ease: "power2.out" });
        });
      };

      // --- Anchors: lenis.scrollTo, never a native jump ---
      const onSeeHow = (e: Event) => {
        e.preventDefault();
        const target = stageScroll ?? document.getElementById("pulse-signal");
        if (target) lenis.scrollTo(target, { duration: 1.4, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      };
      seeHowRef.current?.addEventListener("click", onSeeHow);
      cleanups.push(() => seeHowRef.current?.removeEventListener("click", onSeeHow));

      const onHeroSignal = (e: Event) => {
        e.preventDefault();
        const target = document.getElementById("pulse-signal");
        if (target) lenis.scrollTo(target, { duration: 1.6, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      };
      heroSignalRef.current?.addEventListener("click", onHeroSignal);
      cleanups.push(() => heroSignalRef.current?.removeEventListener("click", onHeroSignal));

      // --- Lines are welded to their tiles: recompute every connection's `d`
      // from the two tiles' CURRENT rendered centres (position + drift + parallax
      // all composed), every frame, on the same ticker that drives tile motion. ---
      const centerOf = (el: HTMLElement | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: ((r.left + r.width / 2) / window.innerWidth) * 100, y: ((r.top + r.height / 2) / window.innerHeight) * 100 };
      };
      const syncLines = () => {
        for (const conn of CONNECTIONS) {
          const el = lineRefs.current[`${conn.from}-${conn.to}`];
          if (!el) continue;
          const a = centerOf(tileRefs.current[conn.from]);
          const b = centerOf(tileRefs.current[conn.to]);
          if (!a || !b) continue;
          el.setAttribute("d", `M ${a.x} ${a.y} L ${b.x} ${b.y}`);
        }

        const rp1 = centerOf(reviewerRefs.current.r1);
        const rp2 = centerOf(reviewerRefs.current.r2);
        const rp3 = centerOf(reviewerRefs.current.r3);
        if (rp1 && rp2) reviewerLineRefs.current.r1r2?.setAttribute("d", `M ${rp1.x} ${rp1.y} L ${rp2.x} ${rp2.y}`);
        if (rp2 && rp3) reviewerLineRefs.current.r2r3?.setAttribute("d", `M ${rp2.x} ${rp2.y} L ${rp3.x} ${rp3.y}`);
        if (rp3 && rp1) reviewerLineRefs.current.r3r1?.setAttribute("d", `M ${rp3.x} ${rp3.y} L ${rp1.x} ${rp1.y}`);

        for (const d of DASHBOARDS) {
          const el = dashboardRefs.current[d.id];
          if (!el) continue;
          const a = centerOf(tileRefs.current[d.from]);
          const b = centerOf(tileRefs.current[d.to]);
          if (!a || !b) continue;
          el.style.left = `${(a.x + b.x) / 2}%`;
          el.style.top = `${(a.y + b.y) / 2}%`;
        }
      };

      // --- Per-frame: lenis, hero frames, tile parallax + hover scale ---
      let heroEased = 0;
      const applyTileMotion = () => {
        const mx = mouseEasedRef.current.x;
        const my = mouseEasedRef.current.y;
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (const tile of TILES) {
          const el = tileRefs.current[tile.id];
          if (!el) continue;
          const isHovered = hoveredTileRef.current === tile.id;
          const targetScale = isHovered ? 1.06 : 1;
          const cur = hoverScaleRef.current[tile.id] ?? 1;
          const next = cur + (targetScale - cur) * 0.18;
          hoverScaleRef.current[tile.id] = next;

          let tx = 0;
          let ty = 0;
          if (canInteractRef.current) {
            tx = mx * 0.55 * 14;
            ty = my * 0.55 * 14;
          }
          el.style.transform = `translate(${tx}px, ${ty}px) scale(${next})`;

          const hovered = hoveredTileRef.current;
          let dim = 1;
          if (hovered && hovered !== tile.id) {
            dim = TILE_NEIGHBORS[hovered]?.includes(tile.id) ? 0.9 : 0.55;
          }
          void w;
          void h;
          el.style.setProperty("--pulse-hover-dim", String(dim));
        }
      };

      const onTick = (time: number) => {
        lenis.raf(time * 1000);

        heroEased += (heroTargetRef.current - heroEased) * EASE;
        drawHero(heroEased);
        const heroIdx = Math.round(heroEased);
        if (heroIdx !== lastWarm) {
          lastWarm = heroIdx;
          for (let k = heroIdx + 1; k <= heroIdx + WARM_AHEAD && k < FRAME_COUNT; k++) {
            const im = imagesRef.current[k];
            if (im && !im.complete && im.decode) im.decode().catch(() => {});
          }
        }

        const heroCopyFade = 1 - clamp01(heroEased / ((FRAME_COUNT - 1) * 0.12));
        if (heroCopyRef.current) heroCopyRef.current.style.opacity = String(heroCopyFade);
        const heroCanvasFade = 1 - clamp01((heroEased - (FRAME_COUNT - 1) * 0.85) / ((FRAME_COUNT - 1) * 0.15));
        if (heroCanvasWrapRef.current) heroCanvasWrapRef.current.style.opacity = String(clamp01(heroCanvasFade));

        if (canInteractRef.current) {
          mouseEasedRef.current.x += (mouseTargetRef.current.x - mouseEasedRef.current.x) * 0.06;
          mouseEasedRef.current.y += (mouseTargetRef.current.y - mouseEasedRef.current.y) * 0.06;
        }

        if (isDesktopTiles) {
          applyTileMotion();
          syncLines();
        }
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      // Premium entrance: the field wakes up. Tiles arrive nearest-centre-first,
      // radiating outward; the text panel and ambient glow follow last.
      const fieldCenter = { x: 63, y: 50 };
      const entranceOrder = [...TILES].sort((a, b) => {
        const pa = STATE_POSITIONS[a.id][0];
        const pb = STATE_POSITIONS[b.id][0];
        const da = Math.hypot(pa.x - fieldCenter.x, pa.y - fieldCenter.y);
        const db = Math.hypot(pb.x - fieldCenter.x, pb.y - fieldCenter.y);
        return da - db;
      });
      entranceOrder.forEach((tile, i) => {
        const el = tileAnchorRefs.current[tile.id];
        if (!el) return;
        const pos = STATE_POSITIONS[tile.id][0];
        gsap.set(el, { left: `${pos.x}%`, top: `${pos.y}%`, opacity: 0, scale: 0.92, y: 16 });
        gsap.to(el, { opacity: 0.4, scale: 1, y: 0, duration: 0.9, delay: 0.1 + i * 0.09, ease: "power3.out" });
      });

      const panel0 = textPanelRefs.current[0];
      if (panel0) {
        gsap.set(panel0, { opacity: 0, y: 20 });
        gsap.to(panel0, { opacity: 1, y: 0, duration: 1, delay: 0.6, ease: "power3.out" });
      }

      if (fieldGlowRef.current) {
        gsap.set(fieldGlowRef.current, { opacity: 0 });
        gsap.to(fieldGlowRef.current, { opacity: 1, duration: 1.4, ease: "power2.out" });
      }

      ScrollTrigger.refresh();

      cleanup = () => {
        heroSt.kill();
        coreSt?.kill();
        gsap.ticker.remove(onTick);
        lenis.destroy();
        cancelAnimationFrame(videoRafId);
        cleanups.forEach((fn) => fn());
        document.documentElement.classList.remove("no-scrollbar");
      };

      // Expose hover application to the mouseenter/leave handlers below.
      (window as unknown as { __pulseApplyHover?: (t: TileId | null) => void }).__pulseApplyHover = applyHover;
    })();

    return () => {
      mounted = false;
      cleanup();
      delete (window as unknown as { __pulseApplyHover?: unknown }).__pulseApplyHover;
    };
  }, [ready, isDesktopTiles]);

  useEffect(() => {
    hoveredTileRef.current = hoveredTile;
    const apply = (window as unknown as { __pulseApplyHover?: (t: TileId | null) => void }).__pulseApplyHover;
    apply?.(hoveredTile);
  }, [hoveredTile]);

  // Fade-to-black between pages so internal navigation reads like a cut, not a jump.
  const navigateWithFade = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const overlay = pageTransitionRef.current;
    if (!overlay || canInteractRef.current === false) {
      navigate({ to });
      return;
    }
    import("gsap").then(({ gsap }) => {
      gsap.to(overlay, {
        opacity: 1,
        duration: 0.4,
        ease: "power2.inOut",
        onComplete: () => navigate({ to }),
      });
    });
  };

  const scene = SCENE_TEXT[sceneIndex];

  return (
    <div className="pulse-page relative min-h-screen">
      <LoadingOverlay
        introReady={introReady}
        loaderHidden={loaderHidden}
        loadProgress={loadProgress}
        onTransitionEnd={() => setLoaderHidden(true)}
      />

      <div ref={pageTransitionRef} className="pulse-page-transition" aria-hidden />

      <video ref={bgVideoRef} className="pulse-bg-video" muted playsInline preload="auto" src="/pulse-bg.mp4" />
      <div className="pulse-scrim" aria-hidden />
      <div className="pulse-grain" aria-hidden />
      <img src="/observer-right.png" alt="" className="pulse-observer" aria-hidden />

      {/* Hero */}
      <section className="relative z-10">
        <div
          ref={heroCanvasWrapRef}
          className="pulse-hero-canvas-wrap pointer-events-none fixed inset-0 z-[1] flex items-center justify-center transition-opacity duration-700 ease-cinematic"
          style={{ opacity: introReady ? 1 : 0 }}
          aria-hidden
        >
          <canvas ref={canvasRef} className="pulse-hero-canvas" />
        </div>

        <div
          ref={heroCopyRef}
          className="pointer-events-none fixed inset-0 z-[2] flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700 ease-cinematic"
          style={{ opacity: introReady ? 1 : 0 }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-gold">Operational intelligence</p>
          <h1 className="font-display mt-4 text-[clamp(2.4rem,7vw,5rem)] font-extralight tracking-tight text-heading">
            PULSE™
          </h1>
          <p className="mt-4 max-w-lg text-[clamp(1rem,2vw,1.35rem)] font-light text-heading">
            One living flow across your operation.
          </p>
          <p className="mt-2 max-w-md text-sm text-body">The systems you already use — finally connected.</p>
          <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-4">
            <button ref={heroSignalRef} type="button" className="pulse-cta-primary">
              Send your signal
            </button>
            <button ref={seeHowRef} type="button" className="pulse-cta-ghost">
              See how it works
            </button>
          </div>
        </div>

        <div ref={heroScrollRef} style={{ height: `${HERO_SCROLL_VH}vh` }} />
      </section>

      {/* The pinned system field */}
      <section ref={stageScrollRef} className="relative z-10" style={{ height: isDesktopTiles ? `${STAGE_SCROLL_VH}vh` : "auto" }}>
        <div
          ref={stageRef}
          className={`pulse-stage relative w-full ${isDesktopTiles ? "h-svh overflow-hidden" : "h-auto overflow-visible"}`}
        >
          <div className="pulse-stage-dip" ref={dipOverlayRef} aria-hidden />
          <div className="pulse-field-glow" ref={fieldGlowRef} aria-hidden />

          {isDesktopTiles ? (
            <>
              {/* Protected left column — text panels stack and cross-fade */}
              <div className="pulse-text-column">
                {SCENE_TEXT.map((s, i) => (
                  <div
                    key={s.eyebrow}
                    ref={(el) => {
                      textPanelRefs.current[i] = el;
                    }}
                    className="pulse-text-panel"
                    style={{ opacity: sceneIndex === i ? 1 : 0 }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-gold">{s.eyebrow}</span>
                    {i === SCENE_COUNT - 1 ? (
                      <h2 className="font-display mt-3 text-[clamp(2rem,4.4vw,3rem)] font-extralight text-heading">{s.heading}</h2>
                    ) : (
                      <h2 className="pulse-scene-heading font-display mt-3 font-extralight text-heading">{s.heading}</h2>
                    )}
                    <p className="pulse-scene-body mt-3 text-sm text-body">{s.body}</p>
                  </div>
                ))}
              </div>

              {/* Progress rail */}
              <div className="pulse-rail" aria-hidden>
                {SCENE_TEXT.map((s, i) => (
                  <span key={s.eyebrow} className={`pulse-rail-dot${sceneIndex === i ? " is-active" : ""}`} />
                ))}
              </div>

              <svg className="pulse-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <filter id="pulseGlow" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {CONNECTIONS.map((c) => {
                  const key = `${c.from}-${c.to}`;
                  return (
                    <path
                      key={key}
                      id={`line-${key}`}
                      ref={(el) => {
                        lineRefs.current[key] = el;
                      }}
                      d={`M ${STATE_POSITIONS[c.from][0].x} ${STATE_POSITIONS[c.from][0].y} L ${STATE_POSITIONS[c.to][0].x} ${STATE_POSITIONS[c.to][0].y}`}
                      pathLength={1}
                      className="pulse-line"
                    />
                  );
                })}
                {!reducedMotion &&
                  CONNECTIONS.map((c, i) => {
                    const key = `${c.from}-${c.to}`;
                    return (
                      <circle
                        key={`${key}-pulse`}
                        ref={(el) => {
                          pulseCircleRefs.current[key] = el;
                        }}
                        r="3"
                        fill="var(--gold)"
                        filter="url(#pulseGlow)"
                        opacity="0"
                      >
                        <animateMotion dur="3s" repeatCount="indefinite" rotate="auto" begin={`${i * 0.4}s`}>
                          <mpath href={`#line-${key}`} />
                        </animateMotion>
                      </circle>
                    );
                  })}
                <path ref={(el) => { reviewerLineRefs.current.r1r2 = el; }} d={`M ${REVIEWER_SPAWNS[0].x} ${REVIEWER_SPAWNS[0].y} L ${REVIEWER_SPAWNS[1].x} ${REVIEWER_SPAWNS[1].y}`} className="pulse-reviewer-line" />
                <path ref={(el) => { reviewerLineRefs.current.r2r3 = el; }} d={`M ${REVIEWER_SPAWNS[1].x} ${REVIEWER_SPAWNS[1].y} L ${REVIEWER_SPAWNS[2].x} ${REVIEWER_SPAWNS[2].y}`} className="pulse-reviewer-line" />
                <path ref={(el) => { reviewerLineRefs.current.r3r1 = el; }} d={`M ${REVIEWER_SPAWNS[2].x} ${REVIEWER_SPAWNS[2].y} L ${REVIEWER_SPAWNS[0].x} ${REVIEWER_SPAWNS[0].y}`} className="pulse-reviewer-line" />
              </svg>

              <div ref={signalPulseRef} className="pulse-signal-dot" aria-hidden />

              {TILES.map((tile) => (
                <div
                  key={tile.id}
                  ref={(el) => {
                    tileAnchorRefs.current[tile.id] = el;
                  }}
                  className="pulse-tile-anchor"
                >
                  <div
                    className="pulse-tile-drift"
                    style={{ animationDuration: `${tile.driftDuration}s`, animationDelay: `${tile.driftDelay}s` }}
                  >
                    <div
                      ref={(el) => {
                        tileRefs.current[tile.id] = el;
                      }}
                      className="pulse-tile"
                      onMouseEnter={() => canInteractRef.current && setHoveredTile(tile.id)}
                      onMouseLeave={() => setHoveredTile((cur) => (cur === tile.id ? null : cur))}
                    >
                      <div className="pulse-tile-icon">
                        <img src={`/icon-${tile.id}.png`} alt="" className="h-7 w-7 object-contain" />
                      </div>
                      <span className="pulse-tile-label">{tile.label}</span>
                      <div className="pulse-tile-tooltip" style={{ opacity: hoveredTile === tile.id ? 1 : 0 }}>
                        {TOOLTIPS[tile.id]}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {DASHBOARDS.map((d) => {
                const from = STATE_POSITIONS[d.from][2];
                const to = STATE_POSITIONS[d.to][2];
                const x = (from.x + to.x) / 2;
                const y = (from.y + to.y) / 2;
                return (
                  <div
                    key={d.id}
                    ref={(el) => {
                      dashboardRefs.current[d.id] = el;
                    }}
                    className="pulse-dashboard"
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    <DashboardShape kind={d.kind} />
                  </div>
                );
              })}

              {REVIEWER_SPAWNS.map((r) => (
                <div
                  key={r.id}
                  ref={(el) => {
                    reviewerRefs.current[r.id] = el;
                  }}
                  className="pulse-reviewer"
                  style={{ left: `${r.x}%`, top: `${r.y}%` }}
                />
              ))}
            </>
          ) : (
            <div className="relative z-10 flex flex-col items-center gap-10 overflow-y-auto px-6 pb-20 pt-16 text-center">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-gold">Operational intelligence</span>
                <p className="font-display mt-3 text-[clamp(1.3rem,6vw,1.8rem)] font-extralight text-heading">
                  The systems you already use — finally connected.
                </p>
              </div>
              <div className="grid w-full max-w-md grid-cols-2 gap-4">
                {TILES.filter((t) => t.mobile).map((tile) => (
                  <div key={tile.id} className="pulse-tile pulse-tile-mobile">
                    <div className="pulse-tile-icon">
                      <img src={`/icon-${tile.id}.png`} alt="" className="h-7 w-7 object-contain" />
                    </div>
                    <span className="pulse-tile-label">{tile.label}</span>
                  </div>
                ))}
              </div>
              <p className="font-display max-w-xs text-[clamp(1.1rem,4vw,1.4rem)] font-extralight text-gold">
                One living flow across your operation.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Closing */}
      <section ref={closingRef} className="pulse-closing relative z-20 flex flex-col items-center gap-16 px-6 py-32 text-center">
        <div className="relative flex flex-col items-center">
          <h2 className="font-display max-w-xl text-[clamp(1.6rem,3.6vw,2.4rem)] font-extralight text-heading">
            Ready to connect what you already have?
          </h2>
          <Link
            id="pulse-signal"
            to="/lets-connect"
            onClick={navigateWithFade("/lets-connect")}
            className="pulse-cta-primary pulse-cta-node mt-10 inline-flex"
          >
            Send your signal
          </Link>
        </div>

        <footer className="flex w-full max-w-4xl flex-col items-center gap-5 border-t border-[color-mix(in_oklab,var(--border)_88%,transparent)] pt-10 text-center">
          <span className="font-display text-sm tracking-[0.3em] text-gold">HEXAFLO</span>
          <nav className="flex flex-wrap justify-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em] text-body">
            <Link to="/sharpeye" onClick={navigateWithFade("/sharpeye")}>Sharp Eye</Link>
            <Link to="/pulse">Pulse</Link>
            <Link to="/lets-connect" onClick={navigateWithFade("/lets-connect")}>Begin</Link>
            <span>Privacy</span>
            <span>Legal</span>
          </nav>
          <p className="font-mono text-[10px] text-body opacity-70">© {new Date().getFullYear()} Hexaflo. All rights reserved.</p>
        </footer>
      </section>
    </div>
  );
}
