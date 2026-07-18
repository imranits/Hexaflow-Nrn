import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ProductPortalSection } from "../components/ProductPortalSection";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { useTheme, type Theme } from "../lib/theme";

export const Route = createFileRoute("/")({
  component: Index,
});

// ============================================================
// CONFIG — tweak here.
// Hero frames (WebP, sequential frame_0001.webp …):
//   public/frames-dark/  — 557 frames
//   public/frames-light/ — 562 frames
// ============================================================
const HERO_FRAME_COUNT: Record<"dark" | "light", number> = {
  dark: 557,
  light: 562,
};

const HERO_FRAME_PATH = (theme: Theme, index: number) =>
  `/frames-${theme}/frame_${String(index + 1).padStart(4, "0")}.webp`;

// Globe frames (principles section):
//   public/frames-globe-dark/  — 180 webp frames
//   public/frames-globe-light/ — 132 webp frames
const GLOBE_FRAME_COUNT: Record<"dark" | "light", number> = {
  dark: 180,
  light: 132,
};
const GLOBE_FRAME_PATH = (theme: Theme, index: number) =>
  `/frames-globe-${theme}/frame_${String(index + 1).padStart(4, "0")}.webp`;

const GLOBE_SPARSE_STEP = 4;
const FILL_CONCURRENCY = 8;
const WARM_AHEAD = 80;
const FRAME_EASE = 0.09;
const HERO_SCROLL_HEIGHT_VH = 460;
const HERO_FRAME_SCRUB_END = 0.9;
const HERO_CORNER_DRIFT_START = 0.9;
const HERO_CORNER_SCALE_FACTOR = 0.62;
const HERO_CORNER_TRANSLATE_X_VW = 30;
const HERO_CORNER_TRANSLATE_Y_VH = 20;
const HERO_CORNER_ORIGIN = "72% 62%";
const STORY_SCROLL_HEIGHT_VH = 360;
const PRINCIPLES_SCROLL_HEIGHT_VH = 320;

// Scroll speed limiting
const MAX_WHEEL_DELTA = 60;
const MAX_SCROLL_LEAD_VH = 0.8;
const MAX_WHEEL_DELTA_PRINCIPLES = 35;
const MAX_SCROLL_LEAD_VH_PRINCIPLES = 0.35;

const SECTIONS: {
  label: string;
  word: string | null;
  start: number;
  end: number;
}[] = [
  { label: "GENESIS", word: null, start: 0, end: 0.18 },
  { label: "CAPABILITY", word: "Signals", start: 0.18, end: 0.4 },
  { label: "CAPABILITY", word: "Security", start: 0.4, end: 0.6 },
  { label: "CAPABILITY", word: "Speed", start: 0.6, end: 0.8 },
  { label: "CAPABILITY", word: "Change", start: 0.8, end: 1 },
];

// Page 3 principles — text, order, and reveal thresholds mirror page3-principles.html
const PRINCIPLE_THRESHOLDS = [0.15, 0.38, 0.6, 0.82];
const PRINCIPLES: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: "Nothing Replaced",
    text: "Your operation already works. We reveal what's hidden, not new.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 3l7 4v6c0 4-3 6-7 8-4-2-7-4-7-8V7z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Your Data Stays Yours",
    text: "Our open, AI-powered system. Always.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 3l7 4v6c0 4-3 6-7 8-4-2-7-4-7-8V7z" />
        <rect x="9.5" y="10" width="5" height="5" rx="1" />
        <path d="M10.5 10V8.5a1.5 1.5 0 013 0V10" />
      </svg>
    ),
  },
  {
    title: "Built Around People",
    text: "Technology should reduce complexity. Not create it.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="9" cy="8" r="2.5" />
        <circle cx="16" cy="9" r="2" />
        <path d="M4 19a5 5 0 0110 0M13 19a4 4 0 017 0" />
      </svg>
    ),
  },
  {
    title: "Intelligence Never Sleeps",
    text: "Because operations don't stop at 5 PM. Neither do we.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
];

const STORY_HEADLINE_IN_END = 0.08;
const STORY_PILLAR_IN_END = 0.35;
const STORY_PILLAR_HOLD_END = 0.42;
const STORY_PILLAR_OUT_END = 0.55;
const STORY_CARD_IN_END = 0.78;
const STORY_GROUP_HOLD_END = 0.92;
const STORY_GROUP_OUT_END = 1;
const STORY_X_OFFSET = 48;

const STORY_PILLARS = [
  {
    title: "SEE",
    subtitle: "The Signal",
    body: "See what others miss.",
    image: {
      dark: "/main_pg_section2/eye-dark.png",
      light: "/main_pg_section2/eye-light.png",
    },
  },
  {
    title: "CONNECT",
    subtitle: "Patterns",
    body: "Connect everything.",
    image: {
      dark: "/main_pg_section2/circuit-dark.png",
      light: "/main_pg_section2/circuit-light.png",
    },
  },
  {
    title: "KNOW",
    subtitle: "The Why",
    body: "Know what moves markets.",
    image: {
      dark: "/main_pg_section2/pulse-dark.png",
      light: "/main_pg_section2/pulse-light.png",
    },
  },
] as const;

const STORY_CARDS = [
  {
    label: "SEE",
    title: "Observe",
    subtitle: "Real-time insights",
    image: {
      dark: "/main_pg_section2/observe-dark.png",
      light: "/main_pg_section2/observe-dark.png",
    },
    chips: ["Markets", "Signals", "Security", "Systems"],
  },
  {
    label: "CONNECT",
    title: "Orchestrate",
    subtitle: "Make sense together",
    image: {
      dark: "/main_pg_section2/orc-dark.png",
      light: "/main_pg_section2/orc-light.png",
    },
    chips: ["Networks", "Data", "People", "Intelligence"],
  },
  {
    label: "KNOW",
    title: "Understand",
    subtitle: "From data to strategy",
    image: {
      dark: "/main_pg_section2/understand-dark.png",
      light: "/main_pg_section2/understand-light.png",
    },
    chips: ["Analysis", "Strategy", "Execution", "Results"],
  },
] as const;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function mapProgress(value: number, start: number, end: number) {
  if (value <= start) return 0;
  if (value >= end) return 1;
  return clamp01((value - start) / (end - start));
}

function getPillarMotion(progress: number, index: number) {
  const inStep = (STORY_PILLAR_IN_END - STORY_HEADLINE_IN_END) / STORY_PILLARS.length;
  const outStep = (STORY_PILLAR_OUT_END - STORY_PILLAR_HOLD_END) / STORY_PILLARS.length;
  const inStart = STORY_HEADLINE_IN_END + index * inStep;
  const inEnd = inStart + inStep;
  const outStart = STORY_PILLAR_HOLD_END + index * outStep;
  const outEnd = outStart + outStep;

  const inProgress = mapProgress(progress, inStart, inEnd);
  const outProgress = mapProgress(progress, outStart, outEnd);
  const opacity = clamp01(inProgress * (1 - outProgress));
  const x = -STORY_X_OFFSET * (1 - inProgress) - STORY_X_OFFSET * outProgress;

  return { opacity, x };
}

function getHeadlineMotion(progress: number) {
  const inProgress = mapProgress(progress, 0, STORY_HEADLINE_IN_END);
  const outProgress = mapProgress(progress, STORY_GROUP_HOLD_END, STORY_GROUP_OUT_END);
  const opacity = clamp01(inProgress * (1 - outProgress));
  const x = -STORY_X_OFFSET * (1 - inProgress) - STORY_X_OFFSET * outProgress;

  return { opacity, x };
}

function getIntegratedCardMotion(progress: number, index: number) {
  const inStep = (STORY_CARD_IN_END - STORY_PILLAR_OUT_END) / STORY_CARDS.length;
  const inStart = STORY_PILLAR_OUT_END + index * inStep;
  const inEnd = inStart + inStep;

  const inProgress = mapProgress(progress, inStart, inEnd);
  const outProgress = mapProgress(progress, STORY_GROUP_HOLD_END, STORY_GROUP_OUT_END);
  const opacity = clamp01(inProgress * (1 - outProgress));
  const x = -STORY_X_OFFSET * (1 - inProgress) - STORY_X_OFFSET * outProgress;

  return { opacity, x };
}

function getThemeSrc(theme: Theme, image: { dark: string; light: string }) {
  return theme === "dark" ? image.dark : image.light;
}

function getSparseIndices(count: number, step: number): number[] {
  const indices: number[] = [];
  for (let i = 0; i < count; i += step) indices.push(i);
  if (indices[indices.length - 1] !== count - 1) indices.push(count - 1);
  return [...new Set(indices)].sort((a, b) => a - b);
}

function getFillIndices(count: number, step: number): number[] {
  const sparse = new Set(getSparseIndices(count, step));
  const fill: number[] = [];
  for (let i = 0; i < count; i++) {
    if (!sparse.has(i)) fill.push(i);
  }
  return fill;
}

function resolveGlobeFrame(
  target: number,
  loaded: boolean[],
  lastDrawn: number,
  frameCount: number,
): number {
  const clamped = Math.min(frameCount - 1, Math.max(0, Math.round(target)));
  if (loaded[clamped]) return clamped;

  if (clamped >= lastDrawn) {
    let best = lastDrawn >= 0 ? lastDrawn : 0;
    for (let i = Math.max(0, lastDrawn); i <= clamped; i++) {
      if (loaded[i]) best = i;
    }
    return best;
  }

  let best = lastDrawn >= 0 ? lastDrawn : clamped;
  for (let i = Math.min(frameCount - 1, lastDrawn); i >= clamped; i--) {
    if (loaded[i]) best = i;
  }
  return best;
}

function runBatched<T>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<void>,
): Promise<void> {
  let idx = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++;
      await fn(items[i]!);
    }
  });
  return Promise.all(workers).then(() => undefined);
}

function paintHeroFrame(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
): void {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || !img.complete || img.naturalWidth === 0) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
}

function Index() {
  const { theme, themeReady } = useTheme();
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [heroIntroReady, setHeroIntroReady] = useState(false);
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const [storyFade, setStoryFade] = useState(0);
  const [principlesFade, setPrinciplesFade] = useState(0);
  const [heroCornerDrift, setHeroCornerDrift] = useState(0);

  const [revealedPrinciples, setRevealedPrinciples] = useState(0);
  const [isDesktopStory, setIsDesktopStory] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : true,
  );

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroPinRef = useRef<HTMLDivElement | null>(null);
  const storySectionRef = useRef<HTMLElement | null>(null);
  const storyPinRef = useRef<HTMLDivElement | null>(null);
  const storyHeadlineRef = useRef<HTMLDivElement | null>(null);
  const storyPillarRefs = useRef<Array<HTMLElement | null>>([]);
  const storyCardRefs = useRef<Array<HTMLElement | null>>([]);
  const principlesSectionRef = useRef<HTMLElement | null>(null);
  const principlesPinRef = useRef<HTMLDivElement | null>(null);
  const canvasDarkRef = useRef<HTMLCanvasElement | null>(null);
  const canvasLightRef = useRef<HTMLCanvasElement | null>(null);
  const heroBoxRef = useRef<HTMLDivElement | null>(null);
  const globeCanvasDarkRef = useRef<HTMLCanvasElement | null>(null);
  const globeCanvasLightRef = useRef<HTMLCanvasElement | null>(null);

  const imagesDark = useRef<HTMLImageElement[]>([]);
  const imagesLight = useRef<HTMLImageElement[]>([]);
  const loadedDark = useRef<boolean[]>([]);
  const loadedLight = useRef<boolean[]>([]);
  const loadingHeroDark = useRef<boolean[]>([]);
  const loadingHeroLight = useRef<boolean[]>([]);
  const globeImagesDark = useRef<HTMLImageElement[]>([]);
  const globeImagesLight = useRef<HTMLImageElement[]>([]);
  const globeLoadedDark = useRef<boolean[]>([]);
  const globeLoadedLight = useRef<boolean[]>([]);
  const loadingGlobeDark = useRef<boolean[]>([]);
  const loadingGlobeLight = useRef<boolean[]>([]);
  const lastDrawn = useRef<{ dark: number; light: number }>({ dark: -1, light: -1 });
  const lastGlobeDrawn = useRef<{ dark: number; light: number }>({ dark: -1, light: -1 });
  const currentFrameRef = useRef(0);
  const heroFrameTargetRef = useRef(0);
  const globeFrameTargetRef = useRef(0);
  const drawFrameRef = useRef<(() => void) | null>(null);
  const drawGlobeFrameRef = useRef<(() => void) | null>(null);
  const themeRef = useRef<Theme>("dark");
  const principlesFadeRef = useRef(0);

  // Always begin the scroll-driven sequence from frame one after a reload.
  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  // Keep story animation mode in sync with viewport.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const apply = () => setIsDesktopStory(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    themeRef.current = theme;
    lastDrawn.current.dark = -1;
    lastDrawn.current.light = -1;
    drawFrameRef.current?.();
  }, [theme]);

  // Preload hero + globe frames: frame 0 gate, then sparse/fill; globe deferred until hero sparse done.
  useEffect(() => {
    if (!themeReady) return;

    let cancelled = false;
    setHeroIntroReady(false);
    setLoaderHidden(false);
    setReady(false);
    setLoadProgress(0);

    imagesDark.current = new Array(HERO_FRAME_COUNT.dark);
    imagesLight.current = new Array(HERO_FRAME_COUNT.light);
    loadedDark.current = new Array(HERO_FRAME_COUNT.dark).fill(false);
    loadedLight.current = new Array(HERO_FRAME_COUNT.light).fill(false);
    loadingHeroDark.current = new Array(HERO_FRAME_COUNT.dark).fill(false);
    loadingHeroLight.current = new Array(HERO_FRAME_COUNT.light).fill(false);

    globeImagesDark.current = new Array(GLOBE_FRAME_COUNT.dark);
    globeImagesLight.current = new Array(GLOBE_FRAME_COUNT.light);
    globeLoadedDark.current = new Array(GLOBE_FRAME_COUNT.dark).fill(false);
    globeLoadedLight.current = new Array(GLOBE_FRAME_COUNT.light).fill(false);
    loadingGlobeDark.current = new Array(GLOBE_FRAME_COUNT.dark).fill(false);
    loadingGlobeLight.current = new Array(GLOBE_FRAME_COUNT.light).fill(false);

    const primary: Theme = themeRef.current;
    const secondary: Theme = primary === "dark" ? "light" : "dark";

    const maybeRedrawHero = (t: Theme, frameIndex: number) => {
      if (t !== themeRef.current) return;
      const target = heroFrameTargetRef.current;
      const last = t === "dark" ? lastDrawn.current.dark : lastDrawn.current.light;
      const newDist = Math.abs(frameIndex - target);
      const oldDist = last < 0 ? Infinity : Math.abs(last - target);
      if (newDist < oldDist) {
        if (t === "dark") lastDrawn.current.dark = -1;
        else lastDrawn.current.light = -1;
        drawFrameRef.current?.();
      }
    };

    const maybeRedrawGlobe = (t: Theme, frameIndex: number) => {
      if (t !== themeRef.current) return;
      const target = globeFrameTargetRef.current;
      const last = t === "dark" ? lastGlobeDrawn.current.dark : lastGlobeDrawn.current.light;
      const newDist = Math.abs(frameIndex - target);
      const oldDist = last < 0 ? Infinity : Math.abs(last - target);
      if (newDist < oldDist) {
        if (t === "dark") lastGlobeDrawn.current.dark = -1;
        else lastGlobeDrawn.current.light = -1;
        drawGlobeFrameRef.current?.();
      }
    };

    const loadHeroFrame = (t: Theme, i: number): Promise<void> => {
      const loading = t === "dark" ? loadingHeroDark.current : loadingHeroLight.current;
      if (loading[i]) return Promise.resolve();
      loading[i] = true;
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = HERO_FRAME_PATH(t, i);
        img.onload = () => {
          const done = () => {
            if (cancelled) {
              resolve();
              return;
            }
            if (t === "dark") loadedDark.current[i] = true;
            else loadedLight.current[i] = true;
            // Size the canvas once, from frame 1 only — never touched again.
            if (i === 0 && img.naturalWidth && img.naturalHeight) {
              const canvas = t === "dark" ? canvasDarkRef.current : canvasLightRef.current;
              if (canvas) {
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
              }
            }
            maybeRedrawHero(t, i);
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
        if (t === "dark") imagesDark.current[i] = img;
        else imagesLight.current[i] = img;
      });
    };

    const loadGlobeFrame = (t: Theme, i: number): Promise<void> => {
      const loading = t === "dark" ? loadingGlobeDark.current : loadingGlobeLight.current;
      if (loading[i]) return Promise.resolve();
      loading[i] = true;
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = GLOBE_FRAME_PATH(t, i);
        img.onload = () => {
          const done = () => {
            if (cancelled) {
              resolve();
              return;
            }
            if (t === "dark") globeLoadedDark.current[i] = true;
            else globeLoadedLight.current[i] = true;
            maybeRedrawGlobe(t, i);
            resolve();
          };
          if (typeof img.decode === "function") {
            img.decode().then(done).catch(done);
          } else {
            done();
          }
        };
        img.onerror = () => resolve();
        if (t === "dark") globeImagesDark.current[i] = img;
        else globeImagesLight.current[i] = img;
      });
    };

    const loadHeroAll = async (t: Theme, onProgress?: (loadedCount: number) => void) => {
      const count = HERO_FRAME_COUNT[t];
      const indices = Array.from({ length: count }, (_, i) => i);
      let loaded = 0;
      await runBatched(indices, FILL_CONCURRENCY, async (i) => {
        await loadHeroFrame(t, i);
        if (cancelled) return;
        loaded++;
        onProgress?.(loaded);
      });
    };

    const loadGlobeSparse = async (t: Theme) => {
      const count = GLOBE_FRAME_COUNT[t];
      const indices = getSparseIndices(count, GLOBE_SPARSE_STEP);
      await runBatched(indices, FILL_CONCURRENCY, async (i) => {
        await loadGlobeFrame(t, i);
      });
    };

    const loadGlobeFill = async (t: Theme) => {
      const count = GLOBE_FRAME_COUNT[t];
      const indices = getFillIndices(count, GLOBE_SPARSE_STEP);
      await runBatched(indices, FILL_CONCURRENCY, async (i) => {
        await loadGlobeFrame(t, i);
      });
    };

    // Warm-ahead: keep frames near the current scroll target decoded during idle time,
    // so scrubbing never outruns the background sparse/fill preload passes.
    const scheduleIdle = (fn: () => void) => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(fn, { timeout: 500 });
      } else {
        setTimeout(fn, 200);
      }
    };

    const warmAheadTick = () => {
      if (cancelled) return;
      const t = themeRef.current;

      const heroCount = HERO_FRAME_COUNT[t];
      const heroLoaded = t === "dark" ? loadedDark.current : loadedLight.current;
      const heroLoading = t === "dark" ? loadingHeroDark.current : loadingHeroLight.current;
      const heroTarget = Math.round(heroFrameTargetRef.current);
      for (let d = 0; d <= WARM_AHEAD; d++) {
        for (const i of [heroTarget + d, heroTarget - d]) {
          if (i < 0 || i >= heroCount) continue;
          if (!heroLoaded[i] && !heroLoading[i]) void loadHeroFrame(t, i);
        }
      }

      const globeCount = GLOBE_FRAME_COUNT[t];
      const globeLoaded = t === "dark" ? globeLoadedDark.current : globeLoadedLight.current;
      const globeLoading = t === "dark" ? loadingGlobeDark.current : loadingGlobeLight.current;
      const globeTarget = Math.round(globeFrameTargetRef.current);
      for (let d = 0; d <= WARM_AHEAD; d++) {
        for (const i of [globeTarget + d, globeTarget - d]) {
          if (i < 0 || i >= globeCount) continue;
          if (!globeLoaded[i] && !globeLoading[i]) void loadGlobeFrame(t, i);
        }
      }

      scheduleIdle(warmAheadTick);
    };
    scheduleIdle(warmAheadTick);

    (async () => {
      // Load every primary-theme frame before reveal — zero jank once scrubbing starts.
      const primaryCount = HERO_FRAME_COUNT[primary];
      await loadHeroAll(primary, (n) => {
        if (!cancelled) setLoadProgress(n / primaryCount);
      });
      if (cancelled) return;

      const canvas = primary === "dark" ? canvasDarkRef.current : canvasLightRef.current;
      const img = primary === "dark" ? imagesDark.current[0] : imagesLight.current[0];
      if (canvas && img) {
        paintHeroFrame(canvas, img);
        if (primary === "dark") lastDrawn.current.dark = 0;
        else lastDrawn.current.light = 0;
      }

      setLoadProgress(1);
      setHeroIntroReady(true);
      setReady(true);

      // Secondary theme + globe load in the background afterward.
      const secondaryHero = loadHeroAll(secondary);
      const globeSparseDark = loadGlobeSparse("dark");
      const globeSparseLight = loadGlobeSparse("light");

      await Promise.all([globeSparseDark, globeSparseLight]);
      if (cancelled) return;

      await loadGlobeFill(primary);
      if (cancelled) return;
      void loadGlobeFill(secondary);
      void secondaryHero;
    })();

    return () => {
      cancelled = true;
    };
  }, [themeReady]);

  // Setup GSAP ScrollTrigger
  useEffect(() => {
    if (!ready) return;
    let cleanup = () => {};
    let mounted = true;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const Lenis = (await import("lenis")).default;
      gsap.registerPlugin(ScrollTrigger);
      if (!mounted) return;

      const heroSection = heroSectionRef.current;
      const heroPin = heroPinRef.current;
      const storySection = storySectionRef.current;
      const storyPin = storyPinRef.current;
      const principlesSection = principlesSectionRef.current;
      const principlesPin = principlesPinRef.current;
      if (!heroSection || !heroPin || !storySection || !storyPin || !principlesSection || !principlesPin) return;

      window.scrollTo(0, 0);
      document.documentElement.classList.add("no-scrollbar");

      let inPrinciplesSection = false;

      // Buttery smooth-scroll driver (Apple feel)
      let lenis: InstanceType<typeof Lenis>;
      lenis = new Lenis({
        duration: 1.6,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 0.8,
        touchMultiplier: 1.4,
        smoothWheel: true,
        syncTouch: true,
        virtualScroll: (data) => {
          const maxDelta = inPrinciplesSection ? MAX_WHEEL_DELTA_PRINCIPLES : MAX_WHEEL_DELTA;
          const maxLeadVh = inPrinciplesSection ? MAX_SCROLL_LEAD_VH_PRINCIPLES : MAX_SCROLL_LEAD_VH;
          data.deltaY = Math.max(-maxDelta, Math.min(maxDelta, data.deltaY));
          const lead = lenis.targetScroll - lenis.animatedScroll;
          const maxLead = window.innerHeight * maxLeadVh;
          if ((data.deltaY > 0 && lead > maxLead) || (data.deltaY < 0 && lead < -maxLead)) {
            return false;
          }
          return true;
        },
      });
      lenis.scrollTo(0, { immediate: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);

      const sizeCanvas = (c: HTMLCanvasElement | null) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = c.clientWidth * dpr;
        c.height = c.clientHeight * dpr;
      };

      // Hero canvases are sized once (from frame 1's natural dimensions, at decode
      // time) and never touched again — CSS object-fit handles all responsive scaling.
      const drawFrame = (targetFrame?: number) => {
        const t = themeRef.current;
        const canvas = t === "dark" ? canvasDarkRef.current : canvasLightRef.current;
        const arr = t === "dark" ? imagesDark.current : imagesLight.current;
        if (!canvas) return;

        const frameCount = HERO_FRAME_COUNT[t];
        const raw = targetFrame ?? heroFrameTargetRef.current;
        const idx = Math.min(frameCount - 1, Math.max(0, Math.round(raw)));
        const last = lastDrawn.current[t];
        if (idx === last) return;

        let img = arr[idx];
        if (!img || !img.complete || !img.naturalWidth) {
          let best: HTMLImageElement | null = null;
          for (let d = 1; d < 20; d++) {
            const b = arr[idx - d];
            if (b && b.complete && b.naturalWidth) {
              best = b;
              break;
            }
            const f = arr[idx + d];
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
        lastDrawn.current[t] = idx;
        currentFrameRef.current = idx;
      };

      const drawGlobeFrame = (targetFrame?: number) => {
        const t = themeRef.current;
        const canvas = t === "dark" ? globeCanvasDarkRef.current : globeCanvasLightRef.current;
        const arr = t === "dark" ? globeImagesDark.current : globeImagesLight.current;
        const loaded = t === "dark" ? globeLoadedDark.current : globeLoadedLight.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const frameCount = GLOBE_FRAME_COUNT[t];
        const raw = targetFrame ?? globeFrameTargetRef.current;
        const last = t === "dark" ? lastGlobeDrawn.current.dark : lastGlobeDrawn.current.light;
        const idx = resolveGlobeFrame(raw, loaded, last, frameCount);
        if (idx === last) return;
        const img = arr[idx];
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const cw = canvas.width;
        const ch = canvas.height;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const scale = Math.min(cw / iw, ch / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        if (t === "dark") lastGlobeDrawn.current.dark = idx;
        else lastGlobeDrawn.current.light = idx;
      };

      drawFrameRef.current = drawFrame;
      drawGlobeFrameRef.current = drawGlobeFrame;

      if (themeRef.current === "dark") lastDrawn.current.dark = -1;
      else lastDrawn.current.light = -1;
      drawFrame(0);
      sizeCanvas(globeCanvasDarkRef.current);
      sizeCanvas(globeCanvasLightRef.current);
      drawGlobeFrame(0);

      // Single ticker loop: drives lenis + eases the hero/globe frame index toward
      // the scroll-derived target, redrawing only when the rounded index changes.
      let heroEased = 0;
      let globeEased = 0;
      let heroDrawnIdx = -1;
      let globeDrawnIdx = -1;

      const stepFrames = () => {
        const heroTarget = heroFrameTargetRef.current;
        heroEased += (heroTarget - heroEased) * FRAME_EASE;
        if (Math.abs(heroTarget - heroEased) < 0.01) heroEased = heroTarget;
        const heroIdx = Math.round(heroEased);
        if (heroIdx !== heroDrawnIdx) {
          heroDrawnIdx = heroIdx;
          drawFrame(heroEased);
        }

        const globeTarget = globeFrameTargetRef.current;
        globeEased += (globeTarget - globeEased) * FRAME_EASE;
        if (Math.abs(globeTarget - globeEased) < 0.01) globeEased = globeTarget;
        const globeIdx = Math.round(globeEased);
        if (globeIdx !== globeDrawnIdx) {
          globeDrawnIdx = globeIdx;
          drawGlobeFrame(globeEased);
        }
      };

      const onTick = (time: number) => {
        lenis.raf(time * 1000);
        stepFrames();
      };
      gsap.ticker.add(onTick);

      const st = ScrollTrigger.create({
        trigger: heroSection,
        pin: heroPin,
        start: "top top",
        end: `+=${HERO_SCROLL_HEIGHT_VH}%`,
        scrub: 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          const frameCount = HERO_FRAME_COUNT[themeRef.current];
          const p = self.progress;
          const vp = Math.min(1, p / HERO_FRAME_SCRUB_END);
          heroFrameTargetRef.current = vp * (frameCount - 1);

          const drift =
            p >= HERO_CORNER_DRIFT_START
              ? (p - HERO_CORNER_DRIFT_START) / (1 - HERO_CORNER_DRIFT_START)
              : 0;
          setHeroCornerDrift((prev) => (Math.abs(prev - drift) < 0.001 ? prev : drift));

          // Section
          let idx = 0;
          for (let i = 0; i < SECTIONS.length; i++) {
            if (p >= SECTIONS[i].start && p < SECTIONS[i].end) { idx = i; break; }
            if (i === SECTIONS.length - 1 && p >= SECTIONS[i].start) idx = i;
          }
          setActiveSection((prev) => (prev === idx ? prev : idx));
          setScrolled(p > 0.005);
        },
      });

      const storyMm = gsap.matchMedia();
      storyMm.add("(min-width: 768px)", () => {
        setStoryProgress(0);
        const desktopStorySt = ScrollTrigger.create({
          trigger: storySection,
          pin: storyPin,
          start: "top top",
          end: `+=${STORY_SCROLL_HEIGHT_VH}%`,
          scrub: 0.35,
          anticipatePin: 1,
          onUpdate: (self) => {
            const next = Math.round(self.progress * 200) / 200;
            setStoryProgress((prev) => (Math.abs(prev - next) < 0.001 ? prev : next));
          },
        });
        return () => {
          desktopStorySt.kill();
        };
      });
      storyMm.add("(max-width: 767px)", () => {
        const storyElements = [
          storyHeadlineRef.current,
          ...storyPillarRefs.current,
          ...storyCardRefs.current,
        ].filter((el): el is HTMLElement => Boolean(el));

        const tweens = storyElements.map((el) =>
          gsap.fromTo(
            el,
            { opacity: 0 },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                end: "top 60%",
                scrub: 0.2,
              },
            },
          ),
        );

        return () => {
          tweens.forEach((tween) => {
            tween.scrollTrigger?.kill();
            tween.kill();
          });
        };
      });
      const storyTransitionSt = ScrollTrigger.create({
        trigger: storySection,
        start: "top 25%",
        end: "top top",
        scrub: 0.2,
        onUpdate: (self) => {
          const next = Math.min(1, Math.max(0, self.progress));
          setStoryFade((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
        },
        onLeave: () => setStoryFade(1),
        onLeaveBack: () => setStoryFade(0),
      });

      const principlesSt = ScrollTrigger.create({
        trigger: principlesSection,
        pin: principlesPin,
        start: "top top",
        end: `+=${PRINCIPLES_SCROLL_HEIGHT_VH}%`,
        scrub: 0.65,
        anticipatePin: 1,
        onEnter: () => {
          inPrinciplesSection = true;
        },
        onEnterBack: () => {
          inPrinciplesSection = true;
        },
        onLeave: () => {
          inPrinciplesSection = false;
        },
        onLeaveBack: () => {
          inPrinciplesSection = false;
        },
        onUpdate: (self) => {
          const frameCount = GLOBE_FRAME_COUNT[themeRef.current];
          globeFrameTargetRef.current = self.progress * (frameCount - 1);
          // Reveal principle cards at the same scroll thresholds as the reference page
          const p = self.progress;
          let count = 0;
          for (const th of PRINCIPLE_THRESHOLDS) {
            if (p >= th) count++;
          }
          setRevealedPrinciples((prev) => (prev === count ? prev : count));
        },
      });
      const transitionSt = ScrollTrigger.create({
        trigger: principlesSection,
        start: "top 25%",
        end: "top top",
        scrub: 0.2,
        onUpdate: (self) => {
          const next = Math.min(1, Math.max(0, self.progress));
          // Only increase fade during enter; spurious progress=0 during pin scroll must not hide section.
          if (next >= principlesFadeRef.current) {
            principlesFadeRef.current = next;
            setPrinciplesFade((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
          }
        },
        onLeave: () => {
          principlesFadeRef.current = 1;
          setPrinciplesFade(1);
        },
        onLeaveBack: () => {
          principlesFadeRef.current = 0;
          setPrinciplesFade(0);
        },
      });

      const onResize = () => {
        sizeCanvas(globeCanvasDarkRef.current);
        sizeCanvas(globeCanvasLightRef.current);
        lastGlobeDrawn.current.dark = -1;
        lastGlobeDrawn.current.light = -1;
        drawGlobeFrame();
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", onResize);
      window.addEventListener("load", () => ScrollTrigger.refresh());
      ScrollTrigger.refresh();

      // Redraw when theme changes
      const themeObserver = new MutationObserver(() => {
        lastDrawn.current.dark = -1;
        lastDrawn.current.light = -1;
        lastGlobeDrawn.current.dark = -1;
        lastGlobeDrawn.current.light = -1;
        drawFrame();
        drawGlobeFrame();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      cleanup = () => {
        drawFrameRef.current = null;
        drawGlobeFrameRef.current = null;
        st.kill();
        storyMm.revert();
        storyTransitionSt.kill();
        principlesSt.kill();
        transitionSt.kill();
        gsap.ticker.remove(onTick);
        lenis.destroy();
        document.documentElement.classList.remove("no-scrollbar");
        window.removeEventListener("resize", onResize);
        themeObserver.disconnect();
      };
    })();

    return () => {
      mounted = false;
      cleanup();
      document.documentElement.classList.remove("no-scrollbar");
    };
  }, [ready]);

  const active = SECTIONS[activeSection];
  const storySectionOpacity = storyFade * (1 - principlesFade);
  const storyHeadlineMotion = getHeadlineMotion(storyProgress);
  const storyPillarMotions = STORY_PILLARS.map((_, i) => getPillarMotion(storyProgress, i));
  const storyCardMotions = STORY_CARDS.map((_, i) => getIntegratedCardMotion(storyProgress, i));

  const applyHeroDrift = heroCornerDrift > 0;
  const drift = heroCornerDrift;
  const driftScale = 1 - drift * HERO_CORNER_SCALE_FACTOR;
  const heroDriftTransform = `translate(${drift * HERO_CORNER_TRANSLATE_X_VW}vw, ${drift * HERO_CORNER_TRANSLATE_Y_VH}vh) scale(${driftScale})`;
  const heroDriftOpacity = 1 - drift * 0.12;

  return (
    <div className="ambient-bg relative min-h-screen">
      <LoadingOverlay
        introReady={heroIntroReady}
        loaderHidden={loaderHidden}
        loadProgress={loadProgress}
        onTransitionEnd={() => setLoaderHidden(true)}
      />

      {/* Hero frame canvas — fixed like index.html .canvas-wrap; drifts to corner and stays */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          zIndex: applyHeroDrift ? 25 : 1,
          opacity: heroIntroReady ? 1 : 0,
          transition: "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        aria-hidden
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            filter:
              theme === "dark"
                ? "drop-shadow(0 30px 80px rgba(45,123,255,0.25))"
                : "drop-shadow(0 30px 80px rgba(184,149,106,0.35))",
            willChange: "transform",
            ...(applyHeroDrift
              ? {
                  transformOrigin: HERO_CORNER_ORIGIN,
                  transform: heroDriftTransform,
                  opacity: heroDriftOpacity,
                }
              : {}),
          }}
        >
          <div
            ref={heroBoxRef}
            className="relative h-full w-full max-h-[65vh] max-w-[92vw] md:max-h-[88vh] md:max-w-[85vw]"
            style={{ willChange: "transform" }}
          >
            <canvas
              ref={canvasDarkRef}
              className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-cinematic"
              style={{
                mixBlendMode: "screen",
                opacity: theme === "dark" ? 1 : 0,
              }}
            />
            <canvas
              ref={canvasLightRef}
              className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-cinematic"
              style={{
                mixBlendMode: "multiply",
                opacity: theme === "light" ? 1 : 0,
              }}
            />
          </div>
        </div>
      </div>

      {/* Hero section */}
      <section
        ref={heroSectionRef}
        className="relative z-10 transition-opacity duration-700 ease-cinematic"
        style={{ opacity: heroIntroReady ? 1 : 0 }}
      >
        <div ref={heroPinRef} className="pointer-events-none relative h-svh w-full overflow-hidden">
          {/* Bottom subtext */}
          <div
            className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-4 px-6 text-center transition-opacity duration-500 ease-cinematic md:bottom-24"
            style={{ opacity: 1 - storyFade }}
          >
            <div
              className="transition-all duration-500 ease-cinematic"
              style={{ opacity: active.word ? 1 : 0, transform: active.word ? "translateY(0)" : "translateY(8px)" }}
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-body">
                — {active.label}
              </div>
              <h2 className="font-display mt-3 text-[clamp(2rem,5vw,4.25rem)] font-extralight tracking-tight text-heading">
                more than{" "}
                <SplitWord key={`${activeSection}-${active.word ?? ""}`} word={active.word ?? ""} />
              </h2>
            </div>

            {/* Scroll cue */}
            <div
              className="anim-scroll-pulse font-mono text-[10px] uppercase tracking-[0.4em] text-body transition-opacity duration-500 ease-cinematic"
              style={{ opacity: scrolled ? 0 : 0.85 }}
            >
              Scroll ↓
            </div>
          </div>
        </div>
      </section>

      {/* Story section — appears between hero and principles */}
      <section ref={storySectionRef} className="relative z-20">
        <div
          ref={storyPinRef}
          className="pointer-events-none relative w-full overflow-visible md:h-svh md:overflow-hidden"
          style={{ opacity: storySectionOpacity }}
        >
          <div className="relative z-10 flex items-start justify-center px-4 pb-10 pt-24 md:absolute md:inset-0 md:items-start md:px-8 md:pt-[10vh] md:pb-10">
            <div className="w-full max-w-6xl">
              <div
                ref={storyHeadlineRef}
                className="mx-auto max-w-3xl px-2 text-center"
                style={
                  isDesktopStory
                    ? {
                        opacity: storyHeadlineMotion.opacity,
                        transform: `translateX(${storyHeadlineMotion.x}px)`,
                      }
                    : undefined
                }
              >
                <h2 className="font-display text-[clamp(1.35rem,6.5vw,2rem)] font-normal leading-snug tracking-tight text-[var(--gold)] md:text-[clamp(1.75rem,3.4vw,3rem)] md:leading-[1.16]">
                  Most problems don&apos;t appear.
                  <br />
                  They accumulate.
                </h2>
              </div>

              <div className="relative mt-6 md:mt-8 md:min-h-[420px]">
                <div className="grid grid-cols-1 gap-3 md:absolute md:inset-x-0 md:top-0 md:grid-cols-3 md:gap-6">
                  {STORY_PILLARS.map((pillar, i) => (
                    <article
                      key={pillar.title}
                      ref={(el) => {
                        storyPillarRefs.current[i] = el;
                      }}
                      className="rounded-2xl border border-[color-mix(in_oklab,var(--border)_90%,transparent)] bg-[color-mix(in_oklab,var(--card)_74%,transparent)] px-5 py-5 text-center"
                      style={
                        isDesktopStory
                          ? {
                              opacity: storyPillarMotions[i].opacity,
                              transform: `translateX(${storyPillarMotions[i].x}px)`,
                            }
                          : undefined
                      }
                    >
                      <img
                        src={getThemeSrc(theme, pillar.image)}
                        alt={`${pillar.title.toLowerCase()} icon`}
                        className="mx-auto h-14 w-14 object-contain md:h-16 md:w-16"
                      />
                      <h3 className="mt-3 font-display text-[clamp(1.15rem,1.8vw,1.48rem)] tracking-tight text-heading">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-[0.96rem] leading-6 text-heading">{pillar.subtitle}</p>
                      <p className="mt-1 text-[0.96rem] leading-6 text-body">{pillar.body}</p>
                    </article>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:absolute md:inset-x-0 md:top-0 md:mt-0 md:grid-cols-3 md:gap-6">
                  {STORY_CARDS.map((card, i) => (
                    <article
                      key={card.title}
                      ref={(el) => {
                        storyCardRefs.current[i] = el;
                      }}
                      className="overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--border)_90%,transparent)] bg-[color-mix(in_oklab,var(--card)_72%,transparent)]"
                      style={
                        isDesktopStory
                          ? {
                              opacity: storyCardMotions[i].opacity,
                              transform: `translateX(${storyCardMotions[i].x}px)`,
                            }
                          : undefined
                      }
                    >
                      <header className="px-4 pb-2 pt-4">
                        <p className="font-display text-[0.94rem] tracking-[0.08em] text-[var(--gold)]">
                          {card.label}
                          <span className="text-heading"> • {card.title}</span>
                        </p>
                        <p className="mt-1 text-[0.93rem] text-body">{card.subtitle}</p>
                      </header>

                      <div className="px-3 pb-3">
                        <img
                          src={getThemeSrc(theme, card.image)}
                          alt={card.title}
                          className="h-[120px] w-full rounded-xl border border-[color-mix(in_oklab,var(--border)_90%,transparent)] object-cover md:h-[140px]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-x-2 gap-y-2 border-t border-[color-mix(in_oklab,var(--border)_90%,transparent)] bg-[color-mix(in_oklab,var(--background)_80%,transparent)] px-3 py-3">
                        {card.chips.map((chip) => (
                          <div key={chip} className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-body">
                            {chip}
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Page 3 — Principles */}
      <section ref={principlesSectionRef} className="relative z-20">
        <div
          ref={principlesPinRef}
          className="pointer-events-none relative h-svh w-full overflow-hidden"
          style={{ opacity: principlesFade }}
        >
          <div className="absolute inset-0 flex items-start justify-center md:items-center md:justify-start md:pl-[6vw]">
            <div className="principles-globe relative">
              <canvas
                ref={globeCanvasDarkRef}
                className="absolute inset-0 h-full w-full transition-opacity duration-700 ease-cinematic"
                style={{
                  filter: "drop-shadow(0 0 70px color-mix(in oklab, var(--blue) 55%, transparent))",
                  mixBlendMode: "screen",
                  opacity: theme === "dark" ? 1 : 0,
                }}
              />
              <canvas
                ref={globeCanvasLightRef}
                className="absolute inset-0 h-full w-full transition-opacity duration-700 ease-cinematic"
                style={{
                  filter: "drop-shadow(0 0 70px color-mix(in oklab, var(--gold) 45%, transparent))",
                  mixBlendMode: "multiply",
                  opacity: theme === "light" ? 1 : 0,
                }}
              />
            </div>
          </div>

          {/* Principles column — text, position, and reveal animation from page3-principles.html */}
          <div className="principles-col">
            {PRINCIPLES.map((principle, i) => (
              <div
                key={principle.title}
                className={`principle${i < revealedPrinciples ? " in" : ""}`}
              >
                <div className="p-ico">{principle.icon}</div>
                <div>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductPortalSection />
    </div>
  );
}

function SplitWord({ word }: { word: string }) {
  if (!word) return null;
  return (
    <span className="text-gold">
      {word.split("").map((ch, i) => (
        <span
          key={i}
          className="anim-char"
          style={{ animationDelay: `${i * 55}ms` }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}
