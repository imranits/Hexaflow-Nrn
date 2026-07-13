import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FONTS } from "../lib/fonts";

export const Route = createFileRoute("/sharpeye")({
  component: SharpeyePage,
});

const FRAME_COUNT = 1140;
const FRAME_PATH = (i: number) =>
  `/frames-sharpeye/frame_${String(i + 1).padStart(4, "0")}.jpg`;

type Detection = { title: string; subtitle: string };
type Caption = { idx: string; title: string; body: string };
type Scene = {
  start: number;
  end: number;
  captionIndex: number | null;
  detection: Detection | null;
};

const CAPTIONS: Caption[] = [
  {
    idx: "01 / Observer",
    title: "A world of disconnected signals",
    body: "Information exists everywhere — but nothing is connected.",
  },
  {
    idx: "02 / Network",
    title: "Six industries. One network.",
    body: "A single signal awakens the intelligence that links them all.",
  },
  {
    idx: "03 / Detect",
    title: "Risk, seen before it happens",
    body: "A slip. A forklift in the wrong zone. Caught in the moment.",
  },
  {
    idx: "04 / Understand",
    title: "Compliance & congestion, in real time",
    body: "PPE gaps and crowd density — understood before they cost you.",
  },
  {
    idx: "05 / Predict",
    title: "Known before it becomes disruption",
    body: "Machine anomalies predicted. A fall risk seen before the fall.",
  },
  {
    idx: "06 / Connect",
    title: "One living intelligence",
    body: "Every signal, every environment — alive and connected.",
  },
];

const SCENES: Scene[] = [
  { start: 0.0, end: 0.11, captionIndex: 0, detection: null },
  { start: 0.11, end: 0.27, captionIndex: 1, detection: null },
  {
    start: 0.27,
    end: 0.38,
    captionIndex: 2,
    detection: { title: "Layer 1 — Detection", subtitle: "Layer 2 — Analysis" },
  },
  {
    start: 0.38,
    end: 0.65,
    captionIndex: 3,
    detection: { title: "Detection", subtitle: "Compliance Analysis" },
  },
  {
    start: 0.65,
    end: 0.73,
    captionIndex: 4,
    detection: { title: "Trend Analysis", subtitle: "Context Analysis" },
  },
  { start: 0.73, end: 1.01, captionIndex: 5, detection: null },
];

const INDUSTRIES = [
  "Restaurant",
  "Warehouse",
  "Construction",
  "Manufacturing",
  "Retail",
  "Healthcare",
];

const PILLARS = [
  "Safety",
  "Security",
  "Compliance",
  "Visibility",
  "Operations",
  "Congestion Management",
];

const SHARPEYE_THEME_VARS: CSSProperties & Record<string, string> = {
  "--background": "#080F17",
  "--card": "#111827",
  "--blue": "#2D7BFF",
  "--gold": "#D4AF7A",
  "--heading": "#F2E6D4",
  "--body": "#94A3B8",
  "--muted": "#64748B",
  backgroundColor: "#080F17",
  color: "#F2E6D4",
  fontFamily: FONTS.sans,
};

function SharpeyePage() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [activeCaptionIndex, setActiveCaptionIndex] = useState<number | null>(0);
  const [detection, setDetection] = useState<Detection | null>(null);
  const [showFinalStage, setShowFinalStage] = useState(false);
  const [hideScrollCue, setHideScrollCue] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const lastDrawnRef = useRef(-1);

  // Always begin the sequence from frame one after a hard refresh.
  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  // Block scroll until every frame is decoded so scrubbing never stalls.
  useEffect(() => {
    if (ready) return;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [ready]);

  useEffect(() => {
    imagesRef.current = new Array(FRAME_COUNT);
    loadedRef.current = new Array(FRAME_COUNT).fill(false);

    let cancelled = false;
    let finishedCount = 0;

    const notifyLoaded = (index: number, ok: boolean) => {
      if (cancelled) return;
      finishedCount++;
      if (ok) loadedRef.current[index] = true;

      setLoadProgress(finishedCount / FRAME_COUNT);
      if (finishedCount === FRAME_COUNT) setReady(true);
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

      const updateTextState = (progress: number) => {
        let sceneIndex = 0;
        for (let i = 0; i < SCENES.length; i++) {
          const s = SCENES[i];
          if (progress >= s.start && progress < s.end) {
            sceneIndex = i;
            break;
          }
          if (i === SCENES.length - 1 && progress >= s.start) {
            sceneIndex = i;
          }
        }

        const scene = SCENES[sceneIndex];
        const finalActive = progress > 0.88;
        const nextCaption = finalActive ? null : scene.captionIndex;
        const nextDetection = scene.detection;
        const cueHidden = progress > 0.02;

        setActiveCaptionIndex((prev) => (prev === nextCaption ? prev : nextCaption));
        setDetection((prev) => {
          if (!prev && !nextDetection) return prev;
          if (
            prev &&
            nextDetection &&
            prev.title === nextDetection.title &&
            prev.subtitle === nextDetection.subtitle
          ) {
            return prev;
          }
          return nextDetection;
        });
        setShowFinalStage((prev) => (prev === finalActive ? prev : finalActive));
        setHideScrollCue((prev) => (prev === cueHidden ? prev : cueHidden));
      };

      sizeCanvas(canvas);
      drawFrame();
      updateTextState(0);

      const st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          state.frame = self.progress * (FRAME_COUNT - 1);
          drawFrame();
          updateTextState(self.progress);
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
    <div className="ambient-bg relative min-h-screen overflow-x-hidden" style={SHARPEYE_THEME_VARS}>
      <div
        className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-[var(--background)] transition-opacity duration-700 ease-cinematic"
        style={{ opacity: ready ? 0 : 1, visibility: ready ? "hidden" : "visible" }}
        aria-hidden={ready}
      >
        <div className="w-72 text-center">
          <div
            className="mb-4 text-[10px] uppercase tracking-[0.3em] text-body"
            style={{ fontFamily: FONTS.mono }}
          >
            Sharp Eye — Loading {Math.round(loadProgress * 100)}%
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded bg-[var(--muted)]">
            <div
              className="gradient-progress h-full transition-[width] duration-300 ease-out"
              style={{ width: `${Math.round(loadProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none fixed inset-0 z-10">
        <div className="absolute inset-0">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>

        <div
          className="absolute right-[clamp(1.5rem,5vw,4rem)] top-[18vh] z-20 text-right text-[0.7rem] uppercase tracking-[0.25em] text-[var(--blue)] transition-all duration-500 ease-cinematic max-md:top-[16vh]"
          style={{
            fontFamily: FONTS.mono,
            opacity: detection ? 1 : 0,
            transform: detection ? "translateY(0)" : "translateY(-10px)",
          }}
        >
          <div>{detection?.title}</div>
          <div className="mt-1 text-[0.62rem] tracking-[0.2em] text-body/55">{detection?.subtitle}</div>
        </div>

        <div className="pointer-events-none fixed bottom-[14vh] left-[clamp(1.5rem,5vw,4rem)] z-20 max-w-[min(30ch,70vw)] max-md:bottom-[16vh]">
          {CAPTIONS.map((caption, i) => {
            const active = activeCaptionIndex === i;
            return (
              <div
                key={caption.idx}
                className="absolute bottom-0 left-0 w-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  opacity: active ? 1 : 0,
                  transform: active ? "translateY(0)" : "translateY(28px)",
                  pointerEvents: active ? "auto" : "none",
                }}
              >
                <span
                  className="mb-[0.9rem] block text-[0.7rem] uppercase tracking-[0.3em] text-[var(--blue)]"
                  style={{ fontFamily: FONTS.mono }}
                >
                  {caption.idx}
                </span>
                <h2
                  className="text-[clamp(1.5rem,3vw,2.4rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-heading"
                  style={{ fontFamily: FONTS.display }}
                >
                  {caption.title}
                </h2>
                <p className="mt-[0.8rem] text-[clamp(0.85rem,1.1vw,1rem)] font-light leading-[1.5] text-body">
                  {caption.body}
                </p>
              </div>
            );
          })}
        </div>

        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700 ease-cinematic"
          style={{ opacity: showFinalStage ? 1 : 0 }}
        >
          <div className="mb-10 flex max-w-[88vw] flex-wrap justify-center gap-x-6 gap-y-3 md:max-w-[60vw]">
            {INDUSTRIES.map((item) => (
              <span
                key={item}
                className="text-[clamp(0.65rem,1vw,0.8rem)] uppercase tracking-[0.25em] text-[var(--blue)]/90"
                style={{ fontFamily: FONTS.mono }}
              >
                {item}
              </span>
            ))}
          </div>

          <div className="text-[clamp(1.3rem,2.6vw,2.2rem)] font-light leading-tight text-heading">
            All industries. All signals.
            <br />
            One living intelligence.
          </div>

          <div className="mt-10">
            <div
              className="text-[clamp(1.8rem,4.5vw,3.4rem)] tracking-[0.06em] text-[var(--blue)]"
              style={{
                fontFamily: FONTS.display,
                textShadow: "0 0 40px rgba(45,123,255,0.4)",
              }}
            >
              SHARP EYE
            </div>
            <div className="mt-3 text-[clamp(1.1rem,2.2vw,1.8rem)] font-medium text-heading">
              See before others do.
            </div>
            <div className="mx-auto mt-3 max-w-[38ch] text-[clamp(0.85rem,1.2vw,1rem)] font-light leading-relaxed text-body">
              Visual intelligence that detects what matters - before it becomes disruption.
            </div>
          </div>
        </div>

        <div
          className="absolute inset-x-0 bottom-7 z-20 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 transition-opacity duration-700 ease-cinematic md:bottom-10"
          style={{ opacity: showFinalStage ? 0.9 : 0 }}
        >
          {PILLARS.map((item) => (
            <span
              key={item}
              className="text-[clamp(0.6rem,0.9vw,0.72rem)] uppercase tracking-[0.22em] text-[var(--muted)]"
              style={{ fontFamily: FONTS.mono }}
            >
              {item}
            </span>
          ))}
        </div>

        <div
          className="absolute inset-x-0 bottom-[3vh] z-20 text-center text-[0.65rem] uppercase tracking-[0.3em] text-[var(--muted)] transition-opacity duration-500 ease-cinematic"
          style={{ fontFamily: FONTS.mono, opacity: hideScrollCue ? 0 : 0.85 }}
        >
          Scroll
        </div>
      </div>

      <div ref={containerRef} style={{ height: "1400vh" }} />
    </div>
  );
}
