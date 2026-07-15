import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { useTheme, type Theme } from "../lib/theme";

export const Route = createFileRoute("/believe")({
  component: BelievePage,
});

const SCENE_SCROLL_HEIGHT_VH = 200;

const BELIEVE_ASSETS = {
  dark: {
    sky: "/believe-pg/sky_night.webp",
    skyMobile: "/believe-pg/sky_night_mobile.webp",
    city: "/believe-pg/city-night.webp",
    person: "/believe-pg/person-night.webp",
  },
  light: {
    sky: "/believe-pg/sky-day.webp",
    skyMobile: "/believe-pg/sky-day-mobile.webp",
    city: "/believe-pg/city-day.webp",
    person: "/believe-pg/person.webp",
  },
} satisfies Record<Theme, { sky: string; skyMobile: string; city: string; person: string }>;

function loadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    const done = () => resolve();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    img.onerror = done;
  });
}

function getGateSkySrc(theme: Theme): string {
  const assets = BELIEVE_ASSETS[theme];
  const isDesktop = window.matchMedia("(min-width: 768px)").matches;
  return isDesktop ? assets.sky : assets.skyMobile;
}

const BELIEVE_TAGLINE_LINES = [
  "Easy by nature.",
  "Confidence built in.",
  "Fits without force.",
  "Always aware.",
] as const;

const BELIEVE_COPY_REVEAL = {
  headline: { start: 0.04, end: 0.18 },
  lines: [
    { start: 0.14, end: 0.26 },
    { start: 0.24, end: 0.36 },
    { start: 0.34, end: 0.48 },
    { start: 0.44, end: 0.58 },
  ],
} as const;

const COPY_LIFT_TRANSITION =
  "opacity 240ms linear, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)";

type LayerLayout = {
  mobile: string;
  desktop: string;
  desktopOffsetY: number;
};

type SceneLayout = {
  city: LayerLayout;
  person: LayerLayout;
};

const CITY_MOBILE_LAYOUT =
  "absolute inset-0 h-full w-full object-cover object-bottom";

const PERSON_MOBILE_LAYOUT =
  "absolute inset-x-0 bottom-0 h-1/2 w-full object-cover object-[74%_bottom]";

const BELIEVE_SCENE_LAYOUTS = {
  dark: {
    city: {
      mobile: CITY_MOBILE_LAYOUT,
      desktop: "",
      desktopOffsetY: 120,
    },
    person: {
      mobile: PERSON_MOBILE_LAYOUT,
      desktop:
        "md:inset-x-0 md:bottom-0 md:top-auto md:h-[80vh] md:w-full md:object-cover md:object-[68%_bottom]",
      desktopOffsetY: 180,
    },
  },
  light: {
    city: {
      mobile: CITY_MOBILE_LAYOUT,
      desktop: "",
      desktopOffsetY: 90,
    },
    person: {
      mobile: PERSON_MOBILE_LAYOUT,
      desktop:
        "md:inset-x-0 md:top-0 md:bottom-auto md:h-auto md:w-full md:aspect-[3/2] md:object-cover md:object-[75%_bottom]",
      desktopOffsetY: 100,
    },
  },
} satisfies Record<"dark" | "light", SceneLayout>;

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

function layerClass(layout: LayerLayout) {
  return `${layout.mobile} ${layout.desktop}`.trim();
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function mapProgress(value: number, start: number, end: number) {
  if (value <= start) return 0;
  if (value >= end) return 1;
  return clamp01((value - start) / (end - start));
}

function setIfChanged(
  setter: (value: number | ((prev: number) => number)) => void,
  next: number,
) {
  setter((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
}

function setLineIfChanged(
  setter: (value: number[] | ((prev: number[]) => number[])) => void,
  index: number,
  next: number,
) {
  setter((prev) => {
    if (Math.abs(prev[index] - next) < 0.01) return prev;
    const updated = [...prev];
    updated[index] = next;
    return updated;
  });
}

function BelievePage() {
  const { theme, themeReady } = useTheme();
  const [loadProgress, setLoadProgress] = useState(0);
  const [believeIntroReady, setBelieveIntroReady] = useState(false);
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [ready, setReady] = useState(false);
  const [skyVisible, setSkyVisible] = useState(false);
  const [cityOpacity, setCityOpacity] = useState(0);
  const [personOpacity, setPersonOpacity] = useState(0);
  const [headlineOpacity, setHeadlineOpacity] = useState(0);
  const [lineOpacities, setLineOpacities] = useState(() =>
    BELIEVE_TAGLINE_LINES.map(() => 0),
  );

  const sceneSectionRef = useRef<HTMLElement | null>(null);
  const scenePinRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<Theme>("dark");

  // Always start this scene from the top on reload.
  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Preload scene layers: sky gate first, then remaining active theme, then secondary.
  useEffect(() => {
    if (!themeReady) return;

    let cancelled = false;
    setBelieveIntroReady(false);
    setLoaderHidden(false);
    setReady(false);
    setLoadProgress(0);
    setSkyVisible(false);

    const primary: Theme = themeRef.current;
    const secondary: Theme = primary === "dark" ? "light" : "dark";
    const primaryAssets = BELIEVE_ASSETS[primary];
    const secondaryAssets = BELIEVE_ASSETS[secondary];

    (async () => {
      // Pass 0: sky gate for active theme + viewport
      await loadImage(getGateSkySrc(primary));
      if (cancelled) return;

      setBelieveIntroReady(true);
      setSkyVisible(true);
      setReady(true);

      // Pass 1: remaining active theme assets
      const remainingPrimary = [
        primaryAssets.city,
        primaryAssets.person,
        getGateSkySrc(primary) === primaryAssets.sky
          ? primaryAssets.skyMobile
          : primaryAssets.sky,
      ];
      let loaded = 0;
      for (const src of remainingPrimary) {
        await loadImage(src);
        if (cancelled) return;
        loaded++;
        setLoadProgress(loaded / remainingPrimary.length);
      }

      setLoadProgress(1);

      // Pass 2: secondary theme (background)
      void loadImage(secondaryAssets.sky);
      void loadImage(secondaryAssets.skyMobile);
      void loadImage(secondaryAssets.city);
      void loadImage(secondaryAssets.person);
    })();

    return () => {
      cancelled = true;
    };
  }, [themeReady, theme]);

  // Scroll-driven reveal for city then person (GSAP + Lenis).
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

      const section = sceneSectionRef.current;
      const pin = scenePinRef.current;
      if (!section || !pin) return;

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

      const sceneTrigger = ScrollTrigger.create({
        trigger: section,
        pin,
        start: "top top",
        end: `+=${SCENE_SCROLL_HEIGHT_VH}%`,
        scrub: 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          const nextCity = mapProgress(p, 0, 0.45);
          const nextPerson = mapProgress(p, 0.5, 0.9);
          const nextHeadline = mapProgress(
            p,
            BELIEVE_COPY_REVEAL.headline.start,
            BELIEVE_COPY_REVEAL.headline.end,
          );
          setIfChanged(setCityOpacity, nextCity);
          setIfChanged(setPersonOpacity, nextPerson);
          setIfChanged(setHeadlineOpacity, nextHeadline);
          BELIEVE_COPY_REVEAL.lines.forEach((range, index) => {
            setLineIfChanged(setLineOpacities, index, mapProgress(p, range.start, range.end));
          });
        },
      });

      ScrollTrigger.refresh();

      cleanup = () => {
        sceneTrigger.kill();
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    })();

    return () => {
      mounted = false;
      cleanup();
    };
  }, [ready]);

  const darkAssets = BELIEVE_ASSETS.dark;
  const lightAssets = BELIEVE_ASSETS.light;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--background)]">
      <LoadingOverlay
        introReady={believeIntroReady}
        loaderHidden={loaderHidden}
        loadProgress={loadProgress}
        onTransitionEnd={() => setLoaderHidden(true)}
      />
      <section
        ref={sceneSectionRef}
        className="relative z-10 transition-opacity duration-700 ease-cinematic"
        style={{ opacity: believeIntroReady ? 1 : 0 }}
      >
        <div ref={scenePinRef} className="relative h-svh w-full overflow-hidden">
          <SceneLayerSet
            active={theme === "dark"}
            layout={BELIEVE_SCENE_LAYOUTS.dark}
            skySrc={darkAssets.sky}
            skySrcMobile={darkAssets.skyMobile}
            citySrc={darkAssets.city}
            personSrc={darkAssets.person}
            skyVisible={skyVisible}
            cityOpacity={cityOpacity}
            personOpacity={personOpacity}
          />
          <SceneLayerSet
            active={theme === "light"}
            layout={BELIEVE_SCENE_LAYOUTS.light}
            skySrc={lightAssets.sky}
            skySrcMobile={lightAssets.skyMobile}
            citySrc={lightAssets.city}
            personSrc={lightAssets.person}
            skyVisible={skyVisible}
            cityOpacity={cityOpacity}
            personOpacity={personOpacity}
          />
          <BelieveCopyOverlay
            headlineOpacity={skyVisible ? headlineOpacity : 0}
            lineOpacities={lineOpacities.map((opacity) =>
              skyVisible ? opacity : 0,
            )}
          />
        </div>
      </section>
    </main>
  );
}

function copyLiftStyle(opacity: number) {
  return {
    opacity,
    transform: `translateY(${(1 - opacity) * 16}px)`,
    transition: COPY_LIFT_TRANSITION,
  };
}

function BelieveCopyOverlay({
  headlineOpacity,
  lineOpacities,
}: {
  headlineOpacity: number;
  lineOpacities: number[];
}) {
  const { theme } = useTheme();

  return (
    <div
      className="pointer-events-none absolute top-1/2 left-[clamp(1.25rem,5vw,4rem)] z-20"
      style={{ transform: "translateY(calc(-50% - 50px))" }}
      aria-label="Believe"
    >
      <p
        className="font-display text-[clamp(1.5rem,4vw,3rem)] tracking-[0.35em] whitespace-nowrap text-heading uppercase"
        style={copyLiftStyle(headlineOpacity)}
      >
        B E L I E V E
      </p>
      <div className="mt-4 flex max-w-[min(42ch,55vw)] translate-x-[30px] flex-col gap-2 md:mt-5 md:gap-3">
        {BELIEVE_TAGLINE_LINES.map((line, index) => (
          <p
            key={line}
            className={`font-sans text-[clamp(0.9rem,1.6vw,1.3rem)] font-medium ${
              theme === "light" ? "text-black" : "text-body"
            }`}
            style={copyLiftStyle(lineOpacities[index] ?? 0)}
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

function SceneLayerSet({
  active,
  layout,
  skySrc,
  skySrcMobile,
  citySrc,
  personSrc,
  skyVisible,
  cityOpacity,
  personOpacity,
}: {
  active: boolean;
  layout: SceneLayout;
  skySrc: string;
  skySrcMobile: string;
  citySrc: string;
  personSrc: string;
  skyVisible: boolean;
  cityOpacity: number;
  personOpacity: number;
}) {
  const isDesktop = useIsDesktop();
  const cityLift = (1 - cityOpacity) * 40;
  const personLift = (1 - personOpacity) * 24;
  const cityOffsetY = isDesktop ? layout.city.desktopOffsetY : 0;
  const personOffsetY = isDesktop ? layout.person.desktopOffsetY : 0;
  const skyStyle = {
    opacity: skyVisible ? 1 : 0,
    transition: "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-cinematic"
      style={{ opacity: active ? 1 : 0 }}
      aria-hidden={!active}
    >
      <img
        src={skySrc}
        alt=""
        className="absolute inset-0 hidden h-full w-full select-none object-cover object-top md:block"
        draggable={false}
        style={skyStyle}
      />
      <img
        src={skySrcMobile}
        alt=""
        className="absolute inset-0 h-full w-full select-none object-cover object-top md:hidden"
        draggable={false}
        style={skyStyle}
      />
      <img
        src={citySrc}
        alt=""
        className={`select-none ${layerClass(layout.city)}`}
        draggable={false}
        style={{
          opacity: cityOpacity,
          transform: `translateY(${cityLift + cityOffsetY}px)`,
          transition:
            "opacity 240ms linear, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      <img
        src={personSrc}
        alt=""
        className={`select-none ${layerClass(layout.person)}`}
        draggable={false}
        style={{
          opacity: personOpacity,
          transform: `translateY(${personLift + personOffsetY}px)`,
          transition:
            "opacity 240ms linear, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </div>
  );
}
