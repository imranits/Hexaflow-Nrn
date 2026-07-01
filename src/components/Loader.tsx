import logo from "@/assets/hexaflo-logo.jpeg.asset.json";

export function Loader({ progress, ready }: { progress: number; ready: boolean }) {
  const pct = Math.round(progress * 100);
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden bg-black transition-opacity duration-1000 ease-cinematic"
      style={{ opacity: ready ? 0 : 1, visibility: ready ? "hidden" : "visible" }}
      aria-hidden={ready}
    >
      {/* Galaxy / candle-string background */}
      <div className="absolute inset-0 loader-galaxy" />
      <div className="absolute inset-0 loader-galaxy loader-galaxy-2" />
      <div className="absolute inset-0 loader-stars opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />

      {/* Center 3D logo */}
      <div className="relative flex h-full w-full flex-col items-center justify-center">
        <div className="loader-logo-scene">
          <div className="loader-logo-float">
            <div className="loader-logo-tilt">
              <img
                src={logo.url}
                alt="Hexaflo"
                className="loader-logo-img"
                draggable={false}
              />
              <div className="loader-logo-glow" />
            </div>
          </div>
        </div>

        {/* Bottom loader */}
        <div className="absolute bottom-16 left-1/2 w-[280px] -translate-x-1/2 md:bottom-20 md:w-[360px]">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.35em] text-white/60">
            <span>Booting Experience</span>
            <span className="tabular-nums text-white/80">{pct}%</span>
          </div>
          <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="loader-bar-fill h-full rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
