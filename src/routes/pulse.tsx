import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/pulse")({
  component: Pulse,
});

// ============================================================
// CONFIG — tweak here.
// Place your frame folders at:
//   public/frame-pulse2/frame_0001.jpg ... frame_1198.jpg
// ============================================================
const FRAME_COUNT = 1198;
const FRAME_PATH = (i: number) =>
  `/frame-pulse2/frame_${String(i + 1).padStart(4, "0")}.jpg`;

function Pulse() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const lastDrawnRef = useRef(-1);

  // Always begin the scroll-driven sequence from frame one after a reload.
  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.classList.add("dark");

    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useEffect(() => {
    imagesRef.current = new Array(FRAME_COUNT);
    loadedRef.current = new Array(FRAME_COUNT).fill(false);

    let cancelled = false;
    let loadedCount = 0;

    const notifyLoaded = (index: number, ok: boolean) => {
      if (cancelled) return;
      loadedCount++;
      if (ok) loadedRef.current[index] = true;

      const progress = loadedCount / FRAME_COUNT;
      setLoadProgress(progress);
      if (loadedCount >= Math.min(FRAME_COUNT, Math.max(30, Math.floor(FRAME_COUNT * 0.15)))) {
        setReady(true);
      }
      if (loadedCount === FRAME_COUNT) setReady(true);
    };

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = FRAME_PATH(i);
      imagesRef.current[i] = img;

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(() => notifyLoaded(i, true)).catch(() => notifyLoaded(i, true));
        } else {
          notifyLoaded(i, true);
        }
      };
      img.onerror = () => notifyLoaded(i, false);
    }

    return () => {
      cancelled = true;
    };
  }, []);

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
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      window.scrollTo(0, 0);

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

      const sizeCanvas = (c: HTMLCanvasElement | null) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = c.clientWidth * dpr;
        c.height = c.clientHeight * dpr;
      };

      const drawFrame = () => {
        const c = canvasRef.current;
        if (!c) return;

        const ctx = c.getContext("2d");
        if (!ctx) return;

        let idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(state.frame)));
        if (!loadedRef.current[idx]) {
          let up = idx;
          let down = idx;
          while (up < FRAME_COUNT || down >= 0) {
            if (up < FRAME_COUNT && loadedRef.current[up]) {
              idx = up;
              break;
            }
            if (down >= 0 && loadedRef.current[down]) {
              idx = down;
              break;
            }
            up++;
            down--;
          }
        }

        if (idx === lastDrawnRef.current) return;

        const img = imagesRef.current[idx];
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const cw = c.width;
        const ch = c.height;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const scale = Math.max(cw / iw, ch / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        lastDrawnRef.current = idx;
      };

      sizeCanvas(canvas);
      drawFrame();

      const st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          state.frame = self.progress * (FRAME_COUNT - 1);
          drawFrame();
        },
      });

      const onResize = () => {
        sizeCanvas(canvasRef.current);
        lastDrawnRef.current = -1;
        drawFrame();
      };
      window.addEventListener("resize", onResize);

      cleanup = () => {
        st.kill();
        lenis.destroy();
        gsap.ticker.remove(onTick);
        window.removeEventListener("resize", onResize);
      };
    })();

    return () => {
      mounted = false;
      cleanup();
    };
  }, [ready]);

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
            Pulse — Loading experience
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded bg-[var(--muted)]">
            <div
              className="gradient-progress h-full transition-[width] duration-300 ease-out"
              style={{ width: `${Math.round(loadProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sticky viewport with canvas + UI */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <div className="absolute inset-0">
          <div
            className="relative h-full w-full"
            style={{ filter: "drop-shadow(0 30px 80px rgba(45,123,255,0.25))" }}
          >
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full"
              style={{ mixBlendMode: "screen" }}
            />
          </div>
        </div>

        {/* Wordmark */}
        <div className="pointer-events-none absolute right-8 top-24 anim-fade-up md:right-12 md:top-24">
          <div className="gradient-wordmark font-display text-4xl font-extralight tracking-tight md:text-5xl">
            Pulse
          </div>
        </div>
      </div>

      {/* Scroll driver */}
      <div ref={containerRef} style={{ height: "700vh" }} />
    </div>
  );
}
