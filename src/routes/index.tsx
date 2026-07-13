import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useTheme, type Theme } from "../lib/theme";

export const Route = createFileRoute("/")({
  component: Index,
});

// ============================================================
// CONFIG — tweak here.
// Hero frames:
//   public/frames-dark/  — 557 frames (png 0001–0553, webp 0555–0558; 0554 missing)
//   public/frames-light/ — 562 frames (png 0001–0562)
// ============================================================
const HERO_FRAME_COUNT: Record<"dark" | "light", number> = {
  dark: 557,
  light: 562,
};

function getHeroFrameNumber(theme: Theme, index: number): number {
  if (theme === "light") return index + 1;
  // dark skips missing frame_0554 after frame_0553
  return index < 553 ? index + 1 : index + 2;
}

function HERO_FRAME_PATH(theme: Theme, index: number): string {
  const num = String(getHeroFrameNumber(theme, index)).padStart(4, "0");
  const ext = theme === "light" ? "png" : index >= 553 ? "webp" : "png";
  return `/frames-${theme}/frame_${num}.${ext}`;
}
// Globe frames (principles section):
//   public/frames-globe-dark/  — 180 png frames (0001–0180)
//   public/frames-globe-light/ — 132 png frames (0001–0132)
const GLOBE_FRAME_COUNT: Record<"dark" | "light", number> = {
  dark: 180,
  light: 132,
};
const GLOBE_FRAME_PATH = (theme: "dark" | "light", i: number) =>
  `/frames-globe-${theme}/frame_${String(i + 1).padStart(4, "0")}.png`;
const HERO_SCROLL_HEIGHT_VH = 460;
const HERO_FRAME_MOBILE_SCALE = 0.8;
const STORY_SCROLL_HEIGHT_VH = 360;
const PRINCIPLES_SCROLL_HEIGHT_VH = 320;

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

const STORY_BACKGROUND = {
  dark: "/main_pg_section2/section-2-dark.png",
  light: "/main_pg_section2/section-2-light.png",
} as const;

const STORY_BG_SCALE_START = 0.58;
const STORY_BG_SCALE_END = 1;
const STORY_BG_EXPAND_END = 0.22;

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

function getStoryBackgroundScale(progress: number) {
  const t = mapProgress(progress, 0, STORY_BG_EXPAND_END);
  return STORY_BG_SCALE_START + (STORY_BG_SCALE_END - STORY_BG_SCALE_START) * t;
}

function getThemeSrc(theme: Theme, image: { dark: string; light: string }) {
  return theme === "dark" ? image.dark : image.light;
}

function StorySectionBackground({
  theme,
  scale,
  opacity,
}: {
  theme: Theme;
  scale: number;
  opacity: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden
    >
      {(["dark", "light"] as const).map((t) => (
        <img
          key={t}
          src={STORY_BACKGROUND[t]}
          alt=""
          className="absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-700 ease-cinematic"
          draggable={false}
          style={{
            opacity: theme === t ? opacity : 0,
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
        />
      ))}
    </div>
  );
}

function Index() {
  const { theme, themeReady } = useTheme();
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const [storyFade, setStoryFade] = useState(0);
  const [principlesFade, setPrinciplesFade] = useState(0);

  useEffect(() => {
    // #region agent log
    fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
      body: JSON.stringify({
        sessionId: "13df42",
        runId: "pre-fix",
        hypothesisId: "H2",
        location: "index.tsx:principlesFade",
        message: "principlesFade changed",
        data: { principlesFade },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
  }, [principlesFade]);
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
  }, [theme]);

  // Preload frames — active theme first, other in background
  useEffect(() => {
    if (!themeReady) return;

    imagesDark.current = new Array(HERO_FRAME_COUNT.dark);
    imagesLight.current = new Array(HERO_FRAME_COUNT.light);
    loadedDark.current = new Array(HERO_FRAME_COUNT.dark).fill(false);
    loadedLight.current = new Array(HERO_FRAME_COUNT.light).fill(false);

    let primaryLoaded = 0;
    const primary: Theme = theme;
    const secondary: Theme = theme === "dark" ? "light" : "dark";
    const primaryCount = HERO_FRAME_COUNT[primary];
    const secondaryCount = HERO_FRAME_COUNT[secondary];

    const load = (t: Theme, i: number, onDone?: () => void) => {
      const img = new Image();
      img.decoding = "async";
      img.src = HERO_FRAME_PATH(t, i);
      img.onload = () => {
        // Force GPU decode now so drawImage during scroll never blocks
        const done = () => {
          if (t === "dark") loadedDark.current[i] = true;
          else loadedLight.current[i] = true;
          onDone?.();
        };
        if (typeof img.decode === "function") {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };
      img.onerror = () => onDone?.();
      if (t === "dark") imagesDark.current[i] = img;
      else imagesLight.current[i] = img;
    };

    // Load primary theme
    for (let i = 0; i < primaryCount; i++) {
      load(primary, i, () => {
        primaryLoaded++;
        const p = primaryLoaded / primaryCount;
        setLoadProgress(p);
        if (primaryLoaded >= Math.min(primaryCount, Math.max(30, Math.floor(primaryCount * 0.15)))) {
          setReady(true);
        }
        if (primaryLoaded === primaryCount) {
          // Start loading secondary in background
          for (let j = 0; j < secondaryCount; j++) load(secondary, j);
        }
      });
    }
  }, [themeReady]);

  // Preload Page 3 globe frames in the background.
  useEffect(() => {
    if (!themeReady) return;

    globeImagesDark.current = new Array(GLOBE_FRAME_COUNT.dark);
    globeImagesLight.current = new Array(GLOBE_FRAME_COUNT.light);
    globeLoadedDark.current = new Array(GLOBE_FRAME_COUNT.dark).fill(false);
    globeLoadedLight.current = new Array(GLOBE_FRAME_COUNT.light).fill(false);

    const globeFinished = { dark: 0, light: 0 };
    const globeSuccess = { dark: 0, light: 0 };
    const globeErrors = { dark: 0, light: 0 };

    const maybeLogGlobePreload = () => {
      if (
        globeFinished.dark !== GLOBE_FRAME_COUNT.dark ||
        globeFinished.light !== GLOBE_FRAME_COUNT.light
      ) {
        return;
      }
      // #region agent log
      fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
        body: JSON.stringify({
          sessionId: "13df42",
          runId: "pre-fix",
          hypothesisId: "H1",
          location: "index.tsx:globe-preload",
          message: "Globe preload finished",
          data: {
            darkSuccess: globeSuccess.dark,
            darkErrors: globeErrors.dark,
            lightSuccess: globeSuccess.light,
            lightErrors: globeErrors.light,
            expectedDark: GLOBE_FRAME_COUNT.dark,
            expectedLight: GLOBE_FRAME_COUNT.light,
            samplePath: GLOBE_FRAME_PATH("dark", 0),
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion
    };

    const load = (t: Theme, i: number) => {
      const img = new Image();
      img.decoding = "async";
      img.src = GLOBE_FRAME_PATH(t, i);
      img.onload = () => {
        const done = () => {
          if (t === "dark") globeLoadedDark.current[i] = true;
          else globeLoadedLight.current[i] = true;
          globeSuccess[t]++;
          globeFinished[t]++;
          maybeLogGlobePreload();
        };
        if (typeof img.decode === "function") {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };
      img.onerror = () => {
        globeErrors[t]++;
        globeFinished[t]++;
        // #region agent log
        if (globeErrors[t] <= 3) {
          fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
            body: JSON.stringify({
              sessionId: "13df42",
              runId: "pre-fix",
              hypothesisId: "H1",
              location: "index.tsx:globe-preload-error",
              message: "Globe frame failed to load",
              data: { theme: t, index: i, src: GLOBE_FRAME_PATH(t, i) },
              timestamp: Date.now(),
            }),
          }).catch(() => {});
        }
        // #endregion
        maybeLogGlobePreload();
      };
      if (t === "dark") globeImagesDark.current[i] = img;
      else globeImagesLight.current[i] = img;
    };

    for (let i = 0; i < GLOBE_FRAME_COUNT.dark; i++) load("dark", i);
    for (let i = 0; i < GLOBE_FRAME_COUNT.light; i++) load("light", i);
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

      // Buttery smooth-scroll driver (Apple feel)
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        smoothWheel: true,
        syncTouch: true,
      });
      lenis.scrollTo(0, { immediate: true });
      lenis.on("scroll", ScrollTrigger.update);
      const onTick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      const state = { frame: 0 };
      const globeState = { frame: 0 };
      let globeDrawDebugCount = 0;
      let globeDrawSuccessLogged = false;
      let principlesScrollLogged = false;

      const sizeCanvas = (c: HTMLCanvasElement | null) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = c.clientWidth * dpr;
        c.height = c.clientHeight * dpr;
      };
      sizeCanvas(canvasDarkRef.current);
      sizeCanvas(canvasLightRef.current);

      const drawFrame = () => {
        const t = themeRef.current;
        const canvas = t === "dark" ? canvasDarkRef.current : canvasLightRef.current;
        const arr = t === "dark" ? imagesDark.current : imagesLight.current;
        const loaded = t === "dark" ? loadedDark.current : loadedLight.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const frameCount = HERO_FRAME_COUNT[t];
        let idx = Math.min(frameCount - 1, Math.max(0, Math.round(state.frame)));
        if (!loaded[idx]) {
          // Find nearest loaded frame
          let up = idx, down = idx;
          while (up < frameCount || down >= 0) {
            if (up < frameCount && loaded[up]) { idx = up; break; }
            if (down >= 0 && loaded[down]) { idx = down; break; }
            up++; down--;
          }
        }
        const last = t === "dark" ? lastDrawn.current.dark : lastDrawn.current.light;
        if (idx === last) return;
        const img = arr[idx];
        if (!img || !img.complete || img.naturalWidth === 0) return;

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
        // Transparent clear only — blend modes (screen/multiply) treat
        // transparent pixels as no-op, so we skip the fillRect and save
        // a full-canvas paint per frame.
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        if (t === "dark") lastDrawn.current.dark = idx;
        else lastDrawn.current.light = idx;
        currentFrameRef.current = idx;
      };

      const drawGlobeFrame = () => {
        const t = themeRef.current;
        const canvas = t === "dark" ? globeCanvasDarkRef.current : globeCanvasLightRef.current;
        const arr = t === "dark" ? globeImagesDark.current : globeImagesLight.current;
        const loaded = t === "dark" ? globeLoadedDark.current : globeLoadedLight.current;
        if (!canvas) {
          if (globeDrawDebugCount < 6) {
            globeDrawDebugCount++;
            // #region agent log
            fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
              body: JSON.stringify({
                sessionId: "13df42",
                runId: "pre-fix",
                hypothesisId: "H3",
                location: "index.tsx:drawGlobeFrame",
                message: "drawGlobeFrame early exit: no canvas",
                data: { theme: t },
                timestamp: Date.now(),
              }),
            }).catch(() => {});
            // #endregion
          }
          return;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const frameCount = GLOBE_FRAME_COUNT[t];
        let idx = Math.min(frameCount - 1, Math.max(0, Math.round(globeState.frame)));
        if (!loaded[idx]) {
          let up = idx, down = idx;
          while (up < frameCount || down >= 0) {
            if (up < frameCount && loaded[up]) { idx = up; break; }
            if (down >= 0 && loaded[down]) { idx = down; break; }
            up++; down--;
          }
        }
        const last = t === "dark" ? lastGlobeDrawn.current.dark : lastGlobeDrawn.current.light;
        if (idx === last) return;
        const img = arr[idx];
        if (!img || !img.complete || img.naturalWidth === 0) {
          if (globeDrawDebugCount < 8) {
            globeDrawDebugCount++;
            const loadedCount = loaded.filter(Boolean).length;
            // #region agent log
            fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
              body: JSON.stringify({
                sessionId: "13df42",
                runId: "pre-fix",
                hypothesisId: "H4",
                location: "index.tsx:drawGlobeFrame",
                message: "drawGlobeFrame early exit: image not ready",
                data: {
                  theme: t,
                  idx,
                  globeFrame: globeState.frame,
                  loadedCount,
                  frameCount,
                  canvasW: canvas.clientWidth,
                  canvasH: canvas.clientHeight,
                  bufferW: canvas.width,
                  bufferH: canvas.height,
                  imgComplete: img?.complete ?? false,
                  imgNaturalWidth: img?.naturalWidth ?? 0,
                },
                timestamp: Date.now(),
              }),
            }).catch(() => {});
            // #endregion
          }
          return;
        }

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

        if (!globeDrawSuccessLogged) {
          globeDrawSuccessLogged = true;
          // #region agent log
          fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
            body: JSON.stringify({
              sessionId: "13df42",
              runId: "pre-fix",
              hypothesisId: "H4",
              location: "index.tsx:drawGlobeFrame",
              message: "drawGlobeFrame success",
              data: {
                theme: t,
                idx,
                globeFrame: globeState.frame,
                canvasW: canvas.clientWidth,
                canvasH: canvas.clientHeight,
                bufferW: cw,
                bufferH: ch,
                imgW: iw,
                imgH: ih,
              },
              timestamp: Date.now(),
            }),
          }).catch(() => {});
          // #endregion
        }
      };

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
          state.frame = self.progress * (frameCount - 1);
          drawFrame();
          // Section
          const p = self.progress;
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
        scrub: 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          const frameCount = GLOBE_FRAME_COUNT[themeRef.current];
          globeState.frame = self.progress * (frameCount - 1);
          drawGlobeFrame();
          if (!principlesScrollLogged && self.progress > 0.02) {
            principlesScrollLogged = true;
            const t = themeRef.current;
            const canvas = t === "dark" ? globeCanvasDarkRef.current : globeCanvasLightRef.current;
            const loaded = t === "dark" ? globeLoadedDark.current : globeLoadedLight.current;
            // #region agent log
            fetch("http://127.0.0.1:7815/ingest/c7bb955f-e585-4a37-bec7-e22ca9d0d15f", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "13df42" },
              body: JSON.stringify({
                sessionId: "13df42",
                runId: "pre-fix",
                hypothesisId: "H5",
                location: "index.tsx:principlesSt",
                message: "Principles scroll trigger active",
                data: {
                  progress: self.progress,
                  globeFrame: globeState.frame,
                  theme: t,
                  loadedCount: loaded.filter(Boolean).length,
                  canvasW: canvas?.clientWidth ?? 0,
                  canvasH: canvas?.clientHeight ?? 0,
                  principlesPinOpacity: principlesPin.style.opacity,
                },
                timestamp: Date.now(),
              }),
            }).catch(() => {});
            // #endregion
          }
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
        // Force redraw for the newly active canvas
        lastDrawn.current.dark = -1;
        lastDrawn.current.light = -1;
        lastGlobeDrawn.current.dark = -1;
        lastGlobeDrawn.current.light = -1;
        drawFrame();
        drawGlobeFrame();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      cleanup = () => {
        st.kill();
        storyMm.revert();
        storyTransitionSt.kill();
        principlesSt.kill();
        transitionSt.kill();
        gsap.ticker.remove(onTick);
        lenis.destroy();
        window.removeEventListener("resize", onResize);
        themeObserver.disconnect();
      };
    })();

    return () => {
      mounted = false;
      cleanup();
    };
  }, [ready]);

  const active = SECTIONS[activeSection];
  const storySectionOpacity = storyFade * (1 - principlesFade);
  const storyHeadlineMotion = getHeadlineMotion(storyProgress);
  const storyPillarMotions = STORY_PILLARS.map((_, i) => getPillarMotion(storyProgress, i));
  const storyCardMotions = STORY_CARDS.map((_, i) => getIntegratedCardMotion(storyProgress, i));
  const storyBackgroundScale = isDesktopStory
    ? getStoryBackgroundScale(storyProgress)
    : getStoryBackgroundScale(storyFade);

  return (
    <div className="ambient-bg relative min-h-screen">
      {/* Loading overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-[var(--background)] transition-opacity duration-700 ease-cinematic"
        style={{ opacity: ready ? 0 : 1, visibility: ready ? "hidden" : "visible" }}
        aria-hidden={ready}
      >
        <div className="w-64 text-center">
          <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-body">
            Loading experience
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded bg-[var(--muted)]">
            <div
              className="gradient-progress h-full transition-[width] duration-300 ease-out"
              style={{ width: `${Math.round(loadProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Hero section */}
      <section ref={heroSectionRef} className="relative z-10">
        <div
          ref={heroPinRef}
          className="pointer-events-none relative h-svh w-full overflow-hidden"
          style={{ opacity: 1 - storyFade }}
        >
          {/* Canvases — both mounted, only active is visible; crossfade */}
          <div className="absolute inset-0">
            <div
              className="relative h-full w-full"
              style={{
                filter:
                  theme === "dark"
                    ? "drop-shadow(0 30px 80px rgba(45,123,255,0.25))"
                    : "drop-shadow(0 30px 80px rgba(184,149,106,0.35))",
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

          {/* Bottom subtext */}
          <div className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-4 px-6 text-center md:bottom-24">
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
          <StorySectionBackground theme={theme} scale={storyBackgroundScale} opacity={1} />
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
          <div className="absolute inset-0 flex items-center justify-center md:justify-start md:pl-[6vw]">
            <div className="relative h-[50vh] w-[90vw] md:h-[82vh] md:w-[52vw]">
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
