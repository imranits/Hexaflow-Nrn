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
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-[var(--background)] transition-opacity duration-700 ease-cinematic"
      style={{
        opacity: introReady ? 0 : 1,
        visibility: loaderHidden ? "hidden" : "visible",
      }}
      onTransitionEnd={(e) => {
        if (e.propertyName === "opacity" && introReady) onTransitionEnd();
      }}
      aria-hidden={introReady}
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
  );
}
