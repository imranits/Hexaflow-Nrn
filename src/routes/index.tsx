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

const HERO_SPARSE_STEP = 8;
const GLOBE_SPARSE_STEP = 4;
const FILL_CONCURRENCY = 8;
const HERO_SCROLL_HEIGHT_VH = 460;
const HERO_FRAME_MOBILE_SCALE = 0.8;
const HERO_FRAME_SCRUB_END = 0.9;
const HERO_CORNER_DRIFT_START = 0.9;
const HERO_CORNER_SCALE_FACTOR = 0.62;
const HERO_CORNER_TRANSLATE_X_VW = 30;
const HERO_CORNER_TRANSLATE_Y_VH = 20;
const HERO_CORNER_ORIGIN = "72% 62%";
const HERO_CORNER_STICKY_OFFSET_X_PX = 20;
const HERO_CORNER_STICKY_SHRINK_PX = 50;
const HERO_CORNER_STICKY_OPACITY = 0.68;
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

function sizeHeroCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
}

function paintHeroFrame(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx || !img.complete || img.naturalWidth === 0) return;
  const cw = canvas.width;
  const ch = canvas.height;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const isMobileHero = window.matchMedia("(max-width: 767px)").matches;
  const coverScale = Math.max(cw / iw, ch / ih);
  const scale = coverScale * (isMobileHero ? HERO_FRAME_MOBILE_SCALE : 1);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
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
  const [viewportMin, setViewportMin] = useState(() =>
    typeof window !== "undefined" ? Math.min(window.innerWidth, window.innerHeight) : 800,
  );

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
  const globeCanvasDarkRef = useRef<HTMLCanvasElement | null>(null);
  const globeCanvasLightRef = useRef<HTMLCanvasElement | null>(null);

  const imagesDark = useRef<HTMLImageElement[]>([]);
  const imagesLight = useRef<HTMLImageElement[]>([]);
  const loadedDark = useRef<boolean[]>([]);
  const loadedLight = useRef<boolean[]>([]);
  const globeImagesDark = useRef<HTMLImageElement[]>([]);
  const globeImagesLight = useRef<HTMLImageElement[]>([]);
  const globeLoadedDark = useRef<boolean[]>([]);
  const globeLoadedLight = useRef<boolean[]>([]);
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
    const updateViewportMin = () => {
      setViewportMin(Math.min(window.innerWidth, window.innerHeight));
    };
    updateViewportMin();
    window.addEventListener("resize", updateViewportMin);
    return () => window.removeEventListener("resize", updateViewportMin);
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

    globeImagesDark.current = new Array(GLOBE_FRAME_COUNT.dark);
    globeImagesLight.current = new Array(GLOBE_FRAME_COUNT.light);
    globeLoadedDark.current = new Array(GLOBE_FRAME_COUNT.dark).fill(false);
    globeLoadedLight.current = new Array(GLOBE_FRAME_COUNT.light).fill(false);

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
      if (frameIndex !== globeFrameTargetRef.current) return;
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

    const loadHeroFrame = (t: Theme, i: number): Promise<void> =>
      new Promise((resolve) => {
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
            maybeRedrawHero(t, i);
            resolve();
          };
          if (typeof img.decode === "function") {
            img.decode().then(done).catch(done);
          } else {
            done();
          }
        };
        img.onerror = () => resolve();
        if (t === "dark") imagesDark.current[i] = img;
        else imagesLight.current[i] = img;
      });

    const loadGlobeFrame = (t: Theme, i: number): Promise<void> =>
      new Promise((resolve) => {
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

    const loadHeroSparse = async (t: Theme, onProgress?: (p: number) => void) => {
      const count = HERO_FRAME_COUNT[t];
      const indices = getSparseIndices(count, HERO_SPARSE_STEP);
      let loaded = 0;
      await runBatched(indices, FILL_CONCURRENCY, async (i) => {
        await loadHeroFrame(t, i);
        if (cancelled) return;
        loaded++;
        onProgress?.(loaded / indices.length);
      });
    };

    const loadHeroFill = async (t: Theme) => {
      const count = HERO_FRAME_COUNT[t];
      const indices = getFillIndices(count, HERO_SPARSE_STEP);
      await runBatched(indices, FILL_CONCURRENCY, async (i) => {
        await loadHeroFrame(t, i);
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

    (async () => {
      // Pass 0: frame 0 only — intro gate
      await loadHeroFrame(primary, 0);
      if (cancelled) return;

      const canvas =
        primary === "dark" ? canvasDarkRef.current : canvasLightRef.current;
      const img =
        primary === "dark" ? imagesDark.current[0] : imagesLight.current[0];
      if (canvas && img) {
        sizeHeroCanvas(canvas);
        paintHeroFrame(canvas, img);
        if (primary === "dark") lastDrawn.current.dark = 0;
        else lastDrawn.current.light = 0;
      }

      setHeroIntroReady(true);
      setReady(true);

      // Pass 1: remaining sparse (progress bar continues)
      await loadHeroSparse(primary, (p) => {
        if (!cancelled) setLoadProgress(p);
      });
      if (cancelled) return;

      setLoadProgress(1);

      // Pass 2: secondary sparse + primary fill + globe sparse (parallel)
      const secondarySparse = loadHeroSparse(secondary);
      const primaryFill = loadHeroFill(primary);
      const globeSparseDark = loadGlobeSparse("dark");
      const globeSparseLight = loadGlobeSparse("light");

      await secondarySparse;
      if (cancelled) return;

      // Pass 3: secondary fill + globe fill (parallel)
      void primaryFill;
      void loadHeroFill(secondary);
      await Promise.all([globeSparseDark, globeSparseLight]);
      if (cancelled) return;

      await loadGlobeFill(primary);
      if (cancelled) return;
      void loadGlobeFill(secondary);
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
        duration: 1.15,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        wheelMultiplier: 1,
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
      const onTick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const state = { frame: 0 };
      const globeState = { frame: 0 };
      const sizeCanvas = (c: HTMLCanvasElement | null) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = c.clientWidth * dpr;
        c.height = c.clientHeight * dpr;
      };
      sizeCanvas(canvasDarkRef.current);
      sizeCanvas(canvasLightRef.current);

      const drawHeroImage = (
        canvas: HTMLCanvasElement,
        arr: HTMLImageElement[],
        loaded: boolean[],
        frameCount: number,
        idx: number,
        lastKey: "dark" | "light",
        lastStore: { dark: number; light: number },
      ) => {
        if (!loaded[idx]) {
          let up = idx;
          let down = idx;
          while (up < frameCount || down >= 0) {
            if (up < frameCount && loaded[up]) {
              idx = up;
              break;
            }
            if (down >= 0 && loaded[down]) {
              idx = down;
              break;
            }
            up++;
            down--;
          }
        }
        if (lastStore[lastKey] === idx) return;
        const img = arr[idx];
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const cw = canvas.width;
        const ch = canvas.height;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const isMobileHero = window.matchMedia("(max-width: 767px)").matches;
        const coverScale = Math.max(cw / iw, ch / ih);
        const scale = coverScale * (isMobileHero ? HERO_FRAME_MOBILE_SCALE : 1);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        lastStore[lastKey] = idx;
      };

      const drawFrame = () => {
        const t = themeRef.current;
        const canvas = t === "dark" ? canvasDarkRef.current : canvasLightRef.current;
        const arr = t === "dark" ? imagesDark.current : imagesLight.current;
        const loaded = t === "dark" ? loadedDark.current : loadedLight.current;
        if (!canvas) return;

        const frameCount = HERO_FRAME_COUNT[t];
        const idx = Math.min(frameCount - 1, Math.max(0, Math.round(state.frame)));
        drawHeroImage(canvas, arr, loaded, frameCount, idx, t, lastDrawn.current);
        currentFrameRef.current = lastDrawn.current[t];
      };

      const drawGlobeFrame = () => {
        const t = themeRef.current;
        const canvas = t === "dark" ? globeCanvasDarkRef.current : globeCanvasLightRef.current;
        const arr = t === "dark" ? globeImagesDark.current : globeImagesLight.current;
        const loaded = t === "dark" ? globeLoadedDark.current : globeLoadedLight.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const frameCount = GLOBE_FRAME_COUNT[t];
        const last = t === "dark" ? lastGlobeDrawn.current.dark : lastGlobeDrawn.current.light;
        const idx = resolveGlobeFrame(globeState.frame, loaded, last, frameCount);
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
      drawFrame();
      sizeCanvas(globeCanvasDarkRef.current);
      sizeCanvas(globeCanvasLightRef.current);
      drawGlobeFrame();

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
          state.frame = vp * (frameCount - 1);
          heroFrameTargetRef.current = Math.round(state.frame);
          drawFrame();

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
          globeState.frame = self.progress * (frameCount - 1);
          globeFrameTargetRef.current = Math.round(globeState.frame);
          drawGlobeFrame();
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
        sizeCanvas(canvasDarkRef.current);
        sizeCanvas(canvasLightRef.current);
        sizeCanvas(globeCanvasDarkRef.current);
        sizeCanvas(globeCanvasLightRef.current);
        lastDrawn.current.dark = -1;
        lastDrawn.current.light = -1;
        lastGlobeDrawn.current.dark = -1;
        lastGlobeDrawn.current.light = -1;
        drawFrame();
        drawGlobeFrame();
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", onResize);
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
  const isSticky = drift >= 1;
  const baseScale = 1 - drift * HERO_CORNER_SCALE_FACTOR;
  const shrinkFactor = isSticky ? 1 - HERO_CORNER_STICKY_SHRINK_PX / viewportMin : 1;
  const finalScale = baseScale * shrinkFactor;
  const xVw = drift * HERO_CORNER_TRANSLATE_X_VW;
  const xPx = isSticky ? -HERO_CORNER_STICKY_OFFSET_X_PX : 0;
  const heroDriftTransform = `translate(calc(${xVw}vw + ${xPx}px), ${drift * HERO_CORNER_TRANSLATE_Y_VH}vh) scale(${finalScale})`;
  const heroDriftOpacity = isSticky ? HERO_CORNER_STICKY_OPACITY : 1 - drift * 0.12;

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
          <canvas
            ref={canvasDarkRef}
            className="absolute inset-0 h-full w-full transition-opacity duration-700 ease-cinematic"
            style={{
              mixBlendMode: "screen",
              opacity: theme === "dark" ? 1 : 0,
            }}
          />
          <canvas
            ref={canvasLightRef}
            className="absolute inset-0 h-full w-full transition-opacity duration-700 ease-cinematic"
            style={{
              mixBlendMode: "multiply",
              opacity: theme === "light" ? 1 : 0,
            }}
          />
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
