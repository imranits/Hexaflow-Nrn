import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Loader } from "@/components/Loader";

export const Route = createFileRoute("/")({
  component: Index,
});

// ============================================================
// CONFIG — tweak here.
// Place your frame folders at:
//   public/frames-dark/frame_0001.jpg ... frame_0300.jpg
//   public/frames-light/frame_0001.jpg ... frame_0300.jpg
// ============================================================
const FRAME_COUNT = 300;
const FRAME_PATH = (theme: "dark" | "light", i: number) =>
  `/frames-${theme}/frame_${String(i + 1).padStart(4, "0")}.jpg`;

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

type Theme = "dark" | "light";

function Index() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [themeReady, setThemeReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [hideHero, setHideHero] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadPct, setDownloadPct] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasDarkRef = useRef<HTMLCanvasElement | null>(null);
  const canvasLightRef = useRef<HTMLCanvasElement | null>(null);

  const imagesDark = useRef<HTMLImageElement[]>([]);
  const imagesLight = useRef<HTMLImageElement[]>([]);
  const loadedDark = useRef<boolean[]>([]);
  const loadedLight = useRef<boolean[]>([]);
  const lastDrawn = useRef<{ dark: number; light: number }>({ dark: -1, light: -1 });
  const currentFrameRef = useRef(0);
  const themeRef = useRef<Theme>("dark");

  // Initial theme from system preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const t: Theme = mq.matches ? "light" : "dark";
    setTheme(t);
    themeRef.current = t;
    setThemeReady(true);
  }, []);

  // Apply `.dark` class
  useEffect(() => {
    if (!themeReady) return;
    themeRef.current = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme, themeReady]);

  // Preload frames — active theme first, other in background
  useEffect(() => {
    if (!themeReady) return;

    imagesDark.current = new Array(FRAME_COUNT);
    imagesLight.current = new Array(FRAME_COUNT);
    loadedDark.current = new Array(FRAME_COUNT).fill(false);
    loadedLight.current = new Array(FRAME_COUNT).fill(false);

    let primaryLoaded = 0;
    const primary: Theme = theme;
    const secondary: Theme = theme === "dark" ? "light" : "dark";

    const load = (t: Theme, i: number, onDone?: () => void) => {
      const img = new Image();
      img.decoding = "async";
      img.src = FRAME_PATH(t, i);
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
    for (let i = 0; i < FRAME_COUNT; i++) {
      load(primary, i, () => {
        primaryLoaded++;
        const p = primaryLoaded / FRAME_COUNT;
        setLoadProgress(p);
        if (primaryLoaded >= Math.min(FRAME_COUNT, Math.max(30, Math.floor(FRAME_COUNT * 0.15)))) {
          setReady(true);
        }
        if (primaryLoaded === FRAME_COUNT) {
          // Start loading secondary in background
          for (let j = 0; j < FRAME_COUNT; j++) load(secondary, j);
        }
      });
    }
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

      const container = containerRef.current;
      if (!container) return;

      // Buttery smooth-scroll driver (Apple feel)
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        smoothWheel: true,
        syncTouch: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);

      const state = { frame: 0 };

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

        let idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(state.frame)));
        if (!loaded[idx]) {
          // Find nearest loaded frame
          let up = idx, down = idx;
          while (up < FRAME_COUNT || down >= 0) {
            if (up < FRAME_COUNT && loaded[up]) { idx = up; break; }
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
        const scale = Math.min(cw / iw, ch / ih);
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

      drawFrame();

      const st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          state.frame = self.progress * (FRAME_COUNT - 1);
          drawFrame();
          // Section
          const p = self.progress;
          let idx = 0;
          for (let i = 0; i < SECTIONS.length; i++) {
            if (p >= SECTIONS[i].start && p < SECTIONS[i].end) { idx = i; break; }
            if (i === SECTIONS.length - 1 && p >= SECTIONS[i].start) idx = i;
          }
          setActiveSection((prev) => (prev === idx ? prev : idx));
          setHideHero(p > 0.08);
          setScrolled(p > 0.005);
        },
      });

      const onResize = () => {
        sizeCanvas(canvasDarkRef.current);
        sizeCanvas(canvasLightRef.current);
        lastDrawn.current.dark = -1;
        lastDrawn.current.light = -1;
        drawFrame();
      };
      window.addEventListener("resize", onResize);

      // Redraw when theme changes
      const themeObserver = new MutationObserver(() => {
        // Force redraw for the newly active canvas
        lastDrawn.current.dark = -1;
        lastDrawn.current.light = -1;
        drawFrame();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      cleanup = () => {
        st.kill();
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

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const downloadAll = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadPct(0);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const dark = zip.folder("frames-dark")!;
      const light = zip.folder("frames-light")!;
      const total = FRAME_COUNT * 2;
      let done = 0;
      const fetchOne = async (t: Theme, i: number) => {
        const url = FRAME_PATH(t, i);
        const res = await fetch(url);
        const blob = await res.blob();
        const name = `frame_${String(i + 1).padStart(4, "0")}.jpg`;
        (t === "dark" ? dark : light).file(name, blob);
        done++;
        setDownloadPct(Math.round((done / total) * 100));
      };
      // Batch to avoid opening 600 sockets
      const batch = 12;
      const tasks: Array<() => Promise<void>> = [];
      for (let i = 0; i < FRAME_COUNT; i++) {
        tasks.push(() => fetchOne("dark", i));
        tasks.push(() => fetchOne("light", i));
      }
      for (let i = 0; i < tasks.length; i += batch) {
        await Promise.all(tasks.slice(i, i + batch).map((fn) => fn()));
      }
      const content = await zip.generateAsync({ type: "blob" }, (meta) => {
        setDownloadPct(Math.round(meta.percent));
      });
      const a = document.createElement("a");
      const href = URL.createObjectURL(content);
      a.href = href;
      a.download = "see-frames.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } finally {
      setDownloading(false);
    }
  };

  const active = SECTIONS[activeSection];

  return (
    <div className="ambient-bg relative min-h-screen">
      <Loader progress={loadProgress} ready={ready} />

      {/* Sticky viewport with canvas + UI */}
      <div className="pointer-events-none fixed inset-0 z-10">
        {/* Canvases — both mounted, only active is visible; crossfade */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative aspect-square w-[min(88vmin,900px)]"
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

        {/* Wordmark */}
        <div
          className="pointer-events-auto absolute left-8 top-8 anim-fade-up transition-all duration-500 ease-cinematic md:left-12 md:top-10"
          style={{
            opacity: hideHero ? 0 : 1,
            transform: hideHero ? "translateY(-8px)" : "translateY(0)",
          }}
        >
          <div className="gradient-wordmark text-4xl font-extralight tracking-tight md:text-5xl">
            See
            <sup className="ml-0.5 font-mono text-[0.35em] font-normal tracking-normal align-super">
              ™
            </sup>
          </div>
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="pointer-events-auto absolute right-8 top-8 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] transition-all duration-500 ease-cinematic hover:scale-105 md:right-12 md:top-10"
          style={{
            opacity: hideHero ? 0 : 1,
            pointerEvents: hideHero ? "none" : "auto",
          }}
        >
          <span className="text-heading">
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </span>
        </button>

        {/* Download all */}
        <button
          type="button"
          onClick={downloadAll}
          disabled={downloading}
          aria-label="Download all frames"
          className="pointer-events-auto absolute right-24 top-8 flex h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 font-mono text-[11px] uppercase tracking-[0.25em] text-heading transition-all duration-500 ease-cinematic hover:scale-105 disabled:opacity-70 md:right-28 md:top-10"
          style={{
            opacity: hideHero ? 0 : 1,
            pointerEvents: hideHero ? "none" : "auto",
          }}
        >
          <DownloadIcon />
          <span>{downloading ? `${downloadPct}%` : "Download"}</span>
        </button>

        {/* Progress dots */}
        <div className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col gap-4 md:right-10">
          {SECTIONS.map((_, i) => {
            const isActive = i === activeSection;
            return (
              <span
                key={i}
                className="block rounded-full transition-all duration-500 ease-cinematic"
                style={{
                  width: isActive ? 10 : 6,
                  height: isActive ? 10 : 6,
                  backgroundColor: isActive ? "var(--blue)" : "color-mix(in oklab, var(--body) 45%, transparent)",
                  boxShadow: isActive ? "0 0 18px 2px color-mix(in oklab, var(--blue) 65%, transparent)" : "none",
                  transform: isActive ? "scale(1.15)" : "scale(1)",
                }}
              />
            );
          })}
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
            <h2 className="mt-3 text-[clamp(2rem,5vw,4.25rem)] font-extralight tracking-tight text-heading">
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

      {/* Scroll driver */}
      <div ref={containerRef} style={{ height: "700vh" }} />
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

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.5A9 9 0 1 1 11.5 3a7 7 0 0 0 9.5 9.5Z" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}
