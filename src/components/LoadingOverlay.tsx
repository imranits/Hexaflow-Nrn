import { useEffect, useState } from "react";

type LoadingOverlayProps = {
  introReady: boolean;
  loaderHidden: boolean;
  loadProgress: number;
  onTransitionEnd: () => void;
};

export function LoadingOverlay({
  introReady,
  loaderHidden,
  loadProgress,
  onTransitionEnd,
}: LoadingOverlayProps) {
  const progressPct = Math.round(loadProgress * 100);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Timer-driven, not transitionend-driven: if assets finish loading before the
  // entrance fade even starts, opacity never changes and transitionend never fires.
  useEffect(() => {
    if (!introReady) return;
    const timeout = window.setTimeout(onTransitionEnd, 800);
    return () => window.clearTimeout(timeout);
  }, [introReady, onTransitionEnd]);

  const visible = entered && !introReady;

  return (
    <div
      className="loader-overlay pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-end gap-2 overflow-hidden pb-[10vh] md:pb-[12vh]"
      style={{
        opacity: visible ? 1 : 0,
        display: loaderHidden ? "none" : "flex",
        transition: introReady ? "opacity 800ms ease" : "opacity 600ms ease",
      }}
      aria-hidden={introReady}
    >
      <div className="loader-waves" aria-hidden>
        <span className="loader-wave loader-wave-1" />
        <span className="loader-wave loader-wave-2" />
        <span className="loader-wave loader-wave-3" />
      </div>

      <div className="loader-logo-group" aria-hidden>
        <div className="loader-hexagon" />
        <div className="loader-glow-bloom" />
        <div className="loader-glow-core" />
        <div className="loader-glow-floor" />
        <img src="/logo-2.png" alt="" className="loader-silhouette" />
      </div>

      <div className="relative z-[3] flex flex-col items-center gap-4 px-6 text-center">
        <div className="font-display text-[clamp(1.5rem,5vw,2.25rem)] tracking-[0.35em]">
          <span style={{ color: "#F2E6D4" }}>hexa</span>
          <span style={{ color: "#2D7BFF" }}>flo</span>
        </div>

        <div className="font-mono text-[10px] uppercase tracking-[0.4em]" style={{ color: "#D4AF7A" }}>
          ingenuity takes time
        </div>

        <div className="loader-track">
          <div className="loader-track-dot" style={{ left: `${progressPct}%` }} />
        </div>

        <div className="loader-dots font-mono text-[11px] uppercase tracking-[0.35em]" style={{ color: "#D4AF7A" }}>
          Loading
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="loader-dot" style={{ animationDelay: `${i * 150}ms` }}>
              .
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
