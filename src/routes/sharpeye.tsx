import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { LoadingOverlay } from "../components/LoadingOverlay";

export const Route = createFileRoute("/sharpeye")({
  component: SharpeyePage,
});

const ASSET = (name: string) => `/sharpeye/${name}`;

type FlowStep = {
  index: number;
  sector: string;
  cam: string;
  statusColor: "green" | "amber" | "red";
  sectorLabel: string;
  video: string;
  badges: { text: string; color: "green" | "amber" | "red"; position: "top-left" | "bottom-left" | "bottom-right" }[];
  breathRing?: boolean;
  cardTitle: string;
  cardBody: string;
  locationLabel: string;
  headline: string;
  sideBody: string;
  cardFirst: boolean;
};

const FLOW_STEPS: FlowStep[] = [
  {
    index: 0,
    sector: "Warehouse",
    cam: "CAM_042",
    statusColor: "green",
    sectorLabel: "Sector 7-B",
    video: "warehouse.mp4",
    badges: [
      { text: "PPE: DETECTED", color: "green", position: "top-left" },
      { text: "CONGESTION: WARNING", color: "amber", position: "bottom-right" },
    ],
    cardTitle: "Automated Compliance",
    cardBody: "Real-time monitoring of safety gear and path clarity, ensuring zero-incident operations.",
    locationLabel: "Sector 7-B",
    headline: "The warehouse route stays calm under pressure.",
    sideBody: "From forklift routes to pedestrian paths, the system distinguishes actionable motion from routine movement.",
    cardFirst: true,
  },
  {
    index: 1,
    sector: "Kitchen",
    cam: "CAM_089",
    statusColor: "amber",
    sectorLabel: "Station 4",
    video: "kitchen.mp4",
    badges: [{ text: "SPILL DETECTED", color: "red", position: "bottom-left" }],
    breathRing: true,
    cardTitle: "Hazard Mitigation",
    cardBody: "Instant identification of liquid hazards and equipment blockages in fast-paced food service environments.",
    locationLabel: "Station 4",
    headline: "A slip becomes visible before it becomes injury.",
    sideBody: "Silent alerts preserve calm while giving the team the signal they need at exactly the right moment.",
    cardFirst: false,
  },
  {
    index: 2,
    sector: "Construction",
    cam: "CAM_117",
    statusColor: "green",
    sectorLabel: "Site A",
    video: "construction.mp4",
    badges: [
      { text: "PPE: DETECTED", color: "green", position: "top-left" },
      { text: "NO HARDHAT", color: "red", position: "bottom-right" },
    ],
    cardTitle: "Site Safety",
    cardBody: "Daily site movement is continuously translated into operational confidence and compliance signals.",
    locationLabel: "Site A",
    headline: "A rhythm of protection emerges in the field.",
    sideBody: "Observation is grounded in context, preserving human oversight while exposing risk early.",
    cardFirst: true,
  },
  {
    index: 3,
    sector: "Retail",
    cam: "CAM_203",
    statusColor: "amber",
    sectorLabel: "Store 12",
    video: "retail.mp4",
    badges: [{ text: "QUEUE BUILD-UP", color: "amber", position: "bottom-left" }],
    cardTitle: "Flow Analysis",
    cardBody: "Customer movement and congestion are translated into operational guidance in real time.",
    locationLabel: "Store 12",
    headline: "Crowds gather, but the signal stays clear.",
    sideBody: "The system reads the room with the calm precision of a well-trained operator.",
    cardFirst: false,
  },
  {
    index: 4,
    sector: "Factory",
    cam: "CAM_311",
    statusColor: "amber",
    sectorLabel: "Plant 3",
    video: "factory.mp4",
    badges: [{ text: "MACHINE: MONITOR", color: "amber", position: "bottom-left" }],
    cardTitle: "Predictive Flow",
    cardBody: "Subtle drift in processing is flagged before it becomes downtime or cost.",
    locationLabel: "Plant 3",
    headline: "The final node turns signal into rhythm.",
    sideBody: "Our system reads operational flow with enough nuance to protect continuity and performance.",
    cardFirst: true,
  },
];

const SIGNAL_CARDS = [
  {
    title: "AI Observes",
    body: "Cinematic scene understanding runs continuously, isolating what matters from noise.",
    icon: "visibility" as const,
  },
  {
    title: "Alert Generated",
    body: "The alert arrives with context, confidence, and precise operational meaning.",
    icon: "notifications" as const,
  },
  {
    title: "Dashboard Sync",
    body: "The signal lands in your control surface with the calm confidence of a useful system.",
    icon: "dashboard" as const,
  },
];

const FINALE_PILLARS = [
  { title: "Safety", subtitle: "Protected", icon: "shield" as const },
  { title: "Security", subtitle: "Monitored", icon: "lock" as const },
  { title: "Compliance", subtitle: "Verified", icon: "check" as const },
  { title: "Visibility", subtitle: "Complete", icon: "eye" as const },
];

const NODE_POSITIONS = ["13%", "33%", "53%", "73%", "92%"];

const STATUS_CLASS = {
  green: "bg-[var(--se-status-green)]",
  amber: "bg-[var(--se-status-amber)]",
  red: "bg-[var(--se-status-red)]",
};

const STATUS_BORDER = {
  green: "border-[var(--se-status-green)]/60",
  amber: "border-[var(--se-status-amber)]/60",
  red: "border-[var(--se-status-red)]/60",
};

const STATUS_TEXT = {
  green: "text-[var(--se-status-green)]",
  amber: "text-[var(--se-status-amber)]",
  red: "text-[var(--se-status-red)]",
};

function ArrowIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SignalIcon({ type }: { type: "visibility" | "notifications" | "dashboard" }) {
  if (type === "visibility") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6" aria-hidden>
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  if (type === "notifications") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6" aria-hidden>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </svg>
  );
}

function PillarIcon({ type }: { type: "shield" | "lock" | "check" | "eye" }) {
  if (type === "shield") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6 text-[var(--se-primary)]" aria-hidden>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }
  if (type === "lock") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6 text-[var(--se-primary)]" aria-hidden>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    );
  }
  if (type === "check") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6 text-[var(--se-primary)]" aria-hidden>
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-6 w-6 text-[var(--se-primary)]" aria-hidden>
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BadgeOverlay({
  badge,
}: {
  badge: FlowStep["badges"][number];
}) {
  const pos =
    badge.position === "top-left"
      ? "left-3 top-3"
      : badge.position === "bottom-left"
        ? "bottom-3 left-3"
        : "bottom-3 right-3";
  return (
    <div className={`absolute ${pos} rounded-md border ${STATUS_BORDER[badge.color]} bg-black/35 px-2 py-1.5`}>
      <div className={`font-mono text-[0.6rem] uppercase tracking-[0.16em] ${STATUS_TEXT[badge.color]}`}>
        {badge.text}
      </div>
    </div>
  );
}

function SharpeyePage() {
  const bgNetworkRef = useRef<HTMLVideoElement>(null);
  const bgGlobeRef = useRef<HTMLVideoElement>(null);
  const pathPulseRef = useRef<HTMLDivElement>(null);
  const flowStepRefs = useRef<(HTMLElement | null)[]>([]);
  const flowCardRefs = useRef<(HTMLElement | null)[]>([]);
  const flowVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressDotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dashboardVideoRef = useRef<HTMLVideoElement>(null);
  const whatsappVideoRef = useRef<HTMLVideoElement>(null);
  const alertJourneyRef = useRef<HTMLElement>(null);
  const signalLineRef = useRef<HTMLDivElement>(null);
  const obsImageRef = useRef<HTMLImageElement>(null);
  const thumbWarehouseRef = useRef<HTMLImageElement>(null);
  const quietIntelligenceRef = useRef<HTMLImageElement>(null);

  const [loadProgress, setLoadProgress] = useState(0);
  const [introReady, setIntroReady] = useState(false);
  const [loaderHidden, setLoaderHidden] = useState(false);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);

  // Gate the loader on real asset readiness: background videos, industry clips,
  // the observer image, and thumbnails — with an 8s fail-safe against a stalled asset.
  useEffect(() => {
    let cancelled = false;
    let revealed = false;
    let loadedCount = 0;

    const videos = [bgNetworkRef.current, bgGlobeRef.current, ...flowVideoRefs.current].filter(
      (v): v is HTMLVideoElement => Boolean(v),
    );
    const images = [obsImageRef.current, thumbWarehouseRef.current, quietIntelligenceRef.current].filter(
      (img): img is HTMLImageElement => Boolean(img),
    );
    const total = videos.length + images.length;

    const reveal = () => {
      if (revealed || cancelled) return;
      revealed = true;
      setLoadProgress(1);
      setIntroReady(true);
    };

    const bump = () => {
      if (cancelled) return;
      loadedCount++;
      setLoadProgress(total > 0 ? loadedCount / total : 1);
      if (loadedCount >= total) reveal();
    };

    if (total === 0) {
      reveal();
    } else {
      videos.forEach((video) => {
        if (video.readyState >= 4) {
          bump();
          return;
        }
        video.addEventListener("canplaythrough", bump, { once: true });
      });

      images.forEach((img) => {
        if (img.complete && img.naturalWidth) {
          bump();
          return;
        }
        if (typeof img.decode === "function") {
          img.decode().then(bump).catch(bump);
        } else {
          img.addEventListener("load", bump, { once: true });
          img.addEventListener("error", bump, { once: true });
        }
      });
    }

    const failsafe = window.setTimeout(reveal, 8000);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      videos.forEach((video) => video.removeEventListener("canplaythrough", bump));
    };
  }, []);

  useEffect(() => {
    let cleanup = () => {};
    let mounted = true;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const Lenis = (await import("lenis")).default;
      gsap.registerPlugin(ScrollTrigger);
      if (!mounted) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const bgNetwork = bgNetworkRef.current;
      const bgGlobe = bgGlobeRef.current;
      const dashboardVideo = dashboardVideoRef.current;
      const whatsappVideo = whatsappVideoRef.current;
      const flowSteps = flowStepRefs.current.filter(Boolean) as HTMLElement[];
      const flowCards = flowCardRefs.current.filter(Boolean) as HTMLElement[];
      const flowVideos = flowVideoRefs.current.filter(Boolean) as HTMLVideoElement[];
      const progressDots = progressDotRefs.current.filter(Boolean) as HTMLSpanElement[];
      const nodeMarkers = nodeRefs.current.filter(Boolean) as HTMLDivElement[];
      const pathPulse = pathPulseRef.current;
      const journey = alertJourneyRef.current;
      const signalLine = signalLineRef.current;

      let lenisInstance: InstanceType<typeof Lenis> | null = null;
      let activeIndex = -1;
      let autoScrollActive = false;

      flowCards.forEach((card) => {
        gsap.set(card, { scale: 1, opacity: 0.72, filter: "grayscale(1)" });
      });

      const playVideos = () => {
        [bgNetwork, bgGlobe, dashboardVideo, whatsappVideo].forEach((video) => {
          if (!video) return;
          video.muted = true;
          video.play().catch(() => {});
        });
        const activeFlowVideo = flowVideos[activeIndex];
        if (activeFlowVideo) activeFlowVideo.play().catch(() => {});
      };

      const pingPong = (video: HTMLVideoElement | null) => {
        if (!video || video.dataset.pingpong) return;
        video.dataset.pingpong = "true";
        video.addEventListener("timeupdate", () => {
          if (!video.duration) return;
          if (video.currentTime >= video.duration - 0.2) {
            try {
              video.playbackRate = -1;
            } catch {
              video.currentTime = 0;
            }
          } else if (video.currentTime <= 0.1) {
            try {
              video.playbackRate = 1;
            } catch {
              video.currentTime = 0;
            }
          }
        });
      };

      const markBgNetworkReady = () => {
        bgNetwork?.classList.add("is-ready");
      };

      if (bgNetwork) {
        bgNetwork.playbackRate = 0.6;
        if (bgNetwork.readyState >= 2) {
          markBgNetworkReady();
        } else {
          bgNetwork.addEventListener("loadeddata", markBgNetworkReady, { once: true });
        }
        bgNetwork.addEventListener("loadedmetadata", () => {
          bgNetwork.playbackRate = 0.6;
        });
      }

      const ensureVideoLoaded = (video: HTMLVideoElement | null) => {
        if (!video || video.dataset.loaded) return;
        const src = video.dataset.src;
        if (!src) return;
        video.dataset.loaded = "true";
        video.src = src;
        video.load();
      };

      const activateCard = (index: number) => {
        const card = flowCards[index];
        const video = flowVideos[index];
        if (!card) return;
        card.classList.add("is-active");
        gsap.to(card, { scale: 1.15, opacity: 1, filter: "grayscale(0)", duration: 0.65, ease: "power3.out" });
        if (video) {
          ensureVideoLoaded(video);
          video.currentTime = 0;
          video.classList.add("active");
          video.play().catch(() => {});
        }
        ensureVideoLoaded(flowVideos[index + 1] ?? null);
      };

      const deactivateCard = (index: number) => {
        const card = flowCards[index];
        const video = flowVideos[index];
        if (!card) return;
        card.classList.remove("is-active");
        gsap.to(card, { scale: 1, opacity: 0.72, filter: "grayscale(1)", duration: 0.5, ease: "power3.out" });
        if (video) {
          video.pause();
          video.currentTime = 0;
          video.classList.remove("active");
        }
      };

      const setActiveIndex = (index: number) => {
        if (index === activeIndex) return;
        activeIndex = index;
        progressDots.forEach((dot, dotIndex) => {
          dot.classList.toggle("is-active", dotIndex === index);
        });
        nodeMarkers.forEach((node, nodeIndex) => {
          node.classList.toggle("active", nodeIndex === index);
        });
        const targetNode = nodeMarkers[index];
        if (targetNode && pathPulse) {
          const targetY = targetNode.offsetTop + targetNode.offsetHeight / 2;
          gsap.to(pathPulse, { top: `${targetY}px`, duration: 0.7, ease: "power3.out" });
        }
      };

      const enterStep = (index: number) => {
        flowCards.forEach((_, cardIndex) => {
          if (cardIndex !== index) deactivateCard(cardIndex);
        });
        activateCard(index);
        setActiveIndex(index);
      };

      const autoScrollToStep = (index: number) => {
        const step = flowSteps[index];
        if (!step || !lenisInstance) return;
        autoScrollActive = true;
        lenisInstance.scrollTo(step, {
          duration: 1.2,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
          onComplete: () => {
            autoScrollActive = false;
          },
        });
      };

      const cancelAutoScroll = () => {
        if (!autoScrollActive || !lenisInstance) return;
        autoScrollActive = false;
        lenisInstance.scrollTo(window.scrollY, { immediate: true, duration: 0 });
      };

      const cancelEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
      cancelEvents.forEach((eventName) => {
        window.addEventListener(eventName, cancelAutoScroll, { passive: true });
      });

      const unlockHandler = () => {
        playVideos();
        [bgNetwork, bgGlobe].forEach((v) => pingPong(v));
      };
      window.addEventListener("pointerdown", unlockHandler, { once: true });
      window.addEventListener("keydown", unlockHandler, { once: true });
      window.addEventListener("touchstart", unlockHandler, { once: true });

      const scrollTriggers: ScrollTrigger[] = [];

      const anchorHandler = (event: Event) => {
        const link = event.currentTarget as HTMLAnchorElement;
        const href = link.getAttribute("href");
        if (!href?.startsWith("#")) return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        if (lenisInstance) {
          lenisInstance.scrollTo(target, {
            duration: 1.5,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      };

      document.querySelectorAll(".sharpeye-anchor").forEach((link) => {
        link.addEventListener("click", anchorHandler);
      });

      if (!reduceMotion) {
        lenisInstance = new Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
        lenisInstance.on("scroll", ScrollTrigger.update);
        const onTick = (time: number) => lenisInstance!.raf(time * 1000);
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        gsap.to(".sharpeye-observer", {
          y: -10,
          repeat: -1,
          yoyo: true,
          duration: 4.5,
          ease: "sine.inOut",
        });

        const bgFadeTl = gsap.timeline({
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.3,
          },
        });
        if (bgNetwork) {
          bgFadeTl.to(bgNetwork, { opacity: 0, duration: 0.15, ease: "none" }, 0.85);
        }
        if (bgGlobe) {
          bgFadeTl.to(bgGlobe, { opacity: 0.45, duration: 0.15, ease: "none" }, 0.85);
        }

        flowSteps.forEach((step, index) => {
          scrollTriggers.push(
            ScrollTrigger.create({
              trigger: step,
              start: "top 65%",
              end: "bottom 35%",
              onEnter: () => enterStep(index),
              onEnterBack: () => enterStep(index),
              onLeave: () => deactivateCard(index),
              onLeaveBack: () => deactivateCard(index),
            }),
          );
        });

        flowVideos.forEach((video, index) => {
          video.addEventListener("ended", () => {
            if (index < flowVideos.length - 1) {
              autoScrollToStep(index + 1);
            }
          });
        });

        if (journey && signalLine) {
          const signalDot = document.createElement("div");
          signalDot.className = "absolute z-0 h-2.5 w-2.5 rounded-full bg-[var(--se-primary)] shadow-[0_0_25px_rgba(45,123,255,0.65)]";
          signalLine.appendChild(signalDot);
          gsap.to(signalDot, {
            left: "100%",
            top: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: journey,
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
            },
          });

          scrollTriggers.push(
            ScrollTrigger.create({
              trigger: journey,
              start: "top top",
              end: "bottom bottom",
              onEnter: () => {
                dashboardVideo?.classList.add("active");
                whatsappVideo?.classList.add("active");
                dashboardVideo?.play().catch(() => {});
                whatsappVideo?.play().catch(() => {});
              },
              onLeaveBack: () => {
                dashboardVideo?.classList.remove("active");
                whatsappVideo?.classList.remove("active");
              },
            }),
          );
        }

        cleanup = () => {
          gsap.ticker.remove(onTick);
          lenisInstance?.destroy();
          scrollTriggers.forEach((st) => st.kill());
          ScrollTrigger.getAll().forEach((st) => st.kill());
          cancelEvents.forEach((eventName) => window.removeEventListener(eventName, cancelAutoScroll));
          document.querySelectorAll(".sharpeye-anchor").forEach((link) => {
            link.removeEventListener("click", anchorHandler);
          });
        };
      } else {
        flowCards.forEach((card, index) => {
          const video = flowVideos[index];
          if (video) {
            ensureVideoLoaded(video);
            video.pause();
            video.currentTime = 0;
            video.classList.add("active");
          }
          gsap.set(card, { scale: 1, opacity: 1, filter: "grayscale(0)" });
          card.classList.add("is-active");
        });
        progressDots.forEach((dot, index) => dot.classList.toggle("is-active", index === 0));
        nodeMarkers.forEach((node, index) => node.classList.toggle("active", index === 0));
        dashboardVideo?.classList.add("active");
        whatsappVideo?.classList.add("active");

        cleanup = () => {
          cancelEvents.forEach((eventName) => window.removeEventListener(eventName, cancelAutoScroll));
          document.querySelectorAll(".sharpeye-anchor").forEach((link) => {
            link.removeEventListener("click", anchorHandler);
          });
        };
      }

      playVideos();
      [bgNetwork, bgGlobe].forEach((v) => pingPong(v));
    })();

    return () => {
      mounted = false;
      cleanup();
    };
  }, []);

  return (
    <div className="sharpeye-page relative min-h-screen">
      <LoadingOverlay
        introReady={introReady}
        loaderHidden={loaderHidden}
        loadProgress={loadProgress}
        onTransitionEnd={() => setLoaderHidden(true)}
      />
      <video
        ref={bgNetworkRef}
        className="sharpeye-bg-video"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        src={ASSET("bg-network.mp4")}
      />
      <video
        ref={bgGlobeRef}
        className="sharpeye-bg-video-alt"
        muted
        loop
        playsInline
        preload="auto"
        src={ASSET("bg-globe.mp4")}
      />
      <div className="sharpeye-grain" aria-hidden />
      <div className="sharpeye-glow-layer" aria-hidden />

      <div className="sharpeye-observer" aria-hidden>
        <img ref={obsImageRef} src={ASSET("obs2.png")} alt="" />
      </div>

      <main className="relative z-10">
        {/* Hero */}
        <section id="hero" className="relative flex min-h-screen items-center justify-center overflow-hidden px-[clamp(1.2rem,4vw,2.5rem)] pb-24 pt-32">
          <div className="relative z-10 mx-auto flex max-w-[760px] flex-col items-center text-center">
            <p className="mb-4 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[var(--se-primary)]">
              Observational intelligence
            </p>
            <h1 className="mb-6 font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1.15] tracking-[0.02em] text-[var(--se-heading)]">
              SHARP EYE™
            </h1>
            <p className="mb-8 max-w-[38rem] text-[clamp(1rem,1.8vw,1.2rem)] font-light leading-[1.6] text-[var(--se-text-soft)]">
              Visual intelligence that detects what matters — before it becomes disruption.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <a
                href="#visual-flow"
                className="sharpeye-anchor rounded-full border border-[var(--se-primary)] bg-[linear-gradient(135deg,var(--se-primary),var(--se-primary-soft))] px-7 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_24px_rgba(45,123,255,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(45,123,255,0.33)]"
              >
                Send your signal
              </a>
              <a
                href="#signal-flow"
                className="sharpeye-anchor rounded-full border border-[var(--se-line)] px-7 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[var(--se-heading)] transition hover:bg-[color:var(--se-surface)]/70"
              >
                Learn Protocol
              </a>
            </div>
          </div>
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 h-[45vh] w-[130%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(45,123,255,0.16),_transparent_65%)] blur-[120px]"
            aria-hidden
          />
        </section>

        {/* Visual Flow */}
        <section id="visual-flow" className="relative overflow-hidden px-[clamp(1.2rem,4vw,2.5rem)] py-[5rem] sm:py-[6rem]">
          <div className="mx-auto max-w-[960px]">
            <div className="mb-20 text-center">
              <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[var(--se-primary)]">Visual Flow</p>
              <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)] text-[var(--se-heading)]">Neural Pathway</h2>
              <div className="mt-8 flex justify-center gap-[0.45rem]" aria-label="industry progress">
                {FLOW_STEPS.map((_, i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      progressDotRefs.current[i] = el;
                    }}
                    className={`sharpeye-progress-dot${i === 0 ? " is-active" : ""}`}
                  />
                ))}
              </div>
            </div>

            <div className="relative min-h-[1700px] sm:min-h-[2100px]">
              <div className="sharpeye-neural-pathway">
                <div ref={pathPulseRef} className="sharpeye-node-pulse" style={{ top: "13%" }} />
                {NODE_POSITIONS.map((top, i) => (
                  <div
                    key={i}
                    ref={(el) => {
                      nodeRefs.current[i] = el;
                    }}
                    className={`sharpeye-node${i === 0 ? " active" : ""}`}
                    style={{ top }}
                  />
                ))}
              </div>

              {FLOW_STEPS.map((step) => (
                <div
                  key={step.index}
                  ref={(el) => {
                    flowStepRefs.current[step.index] = el;
                  }}
                  className={`flow-step relative z-10 ${step.index < FLOW_STEPS.length - 1 ? "mb-24 sm:mb-32" : ""}`}
                  data-index={step.index}
                >
                  <div className="grid items-center gap-8 md:grid-cols-2">
                    <div className={step.cardFirst ? "order-2 md:order-1" : "md:order-2"}>
                      <div
                        ref={(el) => {
                          flowCardRefs.current[step.index] = el;
                        }}
                        className="sharpeye-flow-card sharpeye-panel rounded-[1.25rem] p-5 sm:p-6"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`sharpeye-badge-dot ${STATUS_CLASS[step.statusColor]}`} />
                            <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[var(--se-text-soft)]">
                              {step.sector}
                            </span>
                          </div>
                          <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--se-primary)]">
                            {step.cam}
                          </span>
                        </div>
                        <div className="sharpeye-video-shell relative aspect-video overflow-hidden rounded-[0.9rem]">
                          <video
                            ref={(el) => {
                              flowVideoRefs.current[step.index] = el;
                            }}
                            className="feed-video"
                            muted
                            playsInline
                            preload="auto"
                            src={ASSET(step.video)}
                          />
                          {step.breathRing && (
                            <div className="sharpeye-breath-ring absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--se-status-red)]/60" />
                          )}
                          {step.badges.map((badge) => (
                            <BadgeOverlay key={badge.text} badge={badge} />
                          ))}
                        </div>
                        <div className="mt-4">
                          <p className="mb-2 font-semibold text-[var(--se-heading)]">{step.cardTitle}</p>
                          <p className="text-sm leading-[1.6] text-[var(--se-text-soft)]">{step.cardBody}</p>
                        </div>
                      </div>
                    </div>
                    <div
                      className={
                        step.cardFirst
                          ? "order-1 text-left md:pl-8 md:text-right"
                          : "text-left md:order-1 md:pr-8"
                      }
                    >
                      <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.25em] text-[var(--se-primary)]">
                        {step.locationLabel}
                      </p>
                      <h3 className="mb-4 text-[1.1rem] font-semibold text-[var(--se-heading)]">{step.headline}</h3>
                      <p className="text-sm leading-[1.7] text-[var(--se-text-soft)]">{step.sideBody}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Signal Flow */}
        <section id="signal-flow" className="relative overflow-hidden px-[clamp(1.2rem,4vw,2.5rem)] py-[5rem] sm:py-[6rem]">
          <div className="mx-auto max-w-[960px] text-center">
            <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[var(--se-primary)]">The Signal Flow</p>
            <h2 className="mb-4 font-display text-[clamp(1.5rem,3vw,2rem)] text-[var(--se-heading)]">
              From observation to action in milliseconds.
            </h2>
            <p className="mx-auto mb-12 max-w-[34rem] text-[1rem] leading-[1.7] text-[var(--se-text-soft)]">
              A calm pathway from vision to awareness to action — designed to feel like an extension of your best operator.
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {SIGNAL_CARDS.map((card) => (
                <div key={card.title} className="sharpeye-panel sharpeye-feature-card rounded-[1.25rem] p-6 text-left">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--se-line)] bg-[color:var(--se-surface)]/70 text-[var(--se-primary)]">
                    <SignalIcon type={card.icon} />
                  </div>
                  <h3 className="mb-2 font-semibold text-[var(--se-heading)]">{card.title}</h3>
                  <p className="text-sm leading-[1.7] text-[var(--se-text-soft)]">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Alert Journey */}
        <section
          id="alert-journey"
          ref={alertJourneyRef}
          className="relative overflow-hidden px-[clamp(1.2rem,4vw,2.5rem)] py-[5rem] sm:py-[6rem]"
        >
          <div className="mx-auto max-w-[960px]">
            <div className="mb-16 text-center">
              <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[var(--se-primary)]">Alert Journey</p>
              <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)] text-[var(--se-heading)]">Signal to hand in seconds.</h2>
            </div>
            <div className="sharpeye-panel relative overflow-hidden rounded-[1.4rem] p-6 sm:p-8">
              <div ref={signalLineRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(45,123,255,0.16),_transparent_45%)]" aria-hidden />
              <div className="relative z-10 flex flex-col gap-8">
                <div className="relative">
                  <svg className="sharpeye-journey-rail absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                    <path d="M 14 7 L 86 50 L 14 93" />
                  </svg>
                  <span className="sharpeye-journey-node" style={{ top: "7%", left: "14%" }} />
                  <span className="sharpeye-journey-node" style={{ top: "50%", left: "86%" }} />
                  <span className="sharpeye-journey-node" style={{ top: "93%", left: "14%" }} />
                  <div className="sharpeye-journey-pulse" aria-hidden />

                  <div className="flex flex-col gap-10 sm:gap-12">
                    <div className="flex justify-start">
                      <div className="relative z-20 max-w-[420px] rounded-[1rem] border border-[var(--se-line)] bg-[color:var(--se-surface)]/70 p-5 shadow-[0_0_26px_rgba(45,123,255,0.14),0_0_60px_rgba(45,123,255,0.1)]">
                        <p className="mb-4 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[var(--se-primary)]">Camera</p>
                        <div className="relative aspect-video overflow-hidden rounded-[0.8rem] border border-[var(--se-line)]">
                          <img ref={thumbWarehouseRef} src={ASSET("thumb-warehouse.jpg")} alt="CCTV camera feed" className="h-full w-full object-cover" />
                          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-[var(--se-status-red)]/60 bg-black/40 px-2.5 py-1">
                            <span className="sharpeye-badge-dot bg-[var(--se-status-red)]" />
                            <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-[var(--se-status-red)]">
                              REC · CAM_042
                            </span>
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <span className="rounded-full border border-[var(--se-line)] px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--se-text-soft)]">
                            Captured on-site.
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <div className="relative z-20 max-w-[420px] rounded-[1rem] border border-[var(--se-line)] bg-[color:var(--se-surface)]/70 p-5 shadow-[0_0_26px_rgba(45,123,255,0.14),0_0_60px_rgba(45,123,255,0.1)]">
                        <p className="mb-4 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[var(--se-primary)]">Dashboard</p>
                        <div className="relative aspect-video overflow-hidden rounded-[0.8rem] border border-[var(--se-line)]">
                          <video ref={dashboardVideoRef} muted playsInline loop preload="metadata" src={ASSET("dashboard.mp4")} className="h-full w-full object-cover" />
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <span className="rounded-full border border-[var(--se-line)] px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[var(--se-text-soft)]">
                            Understood in an instant.
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-start">
                      <div className="relative z-20 w-full max-w-[160px] rounded-[1.4rem] border border-[var(--se-line)] bg-[color:var(--se-surface)]/85 p-2 shadow-[0_0_40px_rgba(0,0,0,0.2),0_0_30px_rgba(45,123,255,0.16),0_0_70px_rgba(45,123,255,0.12)]">
                        <p className="mb-1.5 pl-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-[var(--se-primary)]">WhatsApp</p>
                        <div className="relative aspect-[9/19] overflow-hidden rounded-[1rem]">
                          <video ref={whatsappVideoRef} muted playsInline loop preload="metadata" src={ASSET("whatsapp.mp4")} className="h-full w-full object-cover" />
                          <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--se-status-green)] text-[0.6rem] font-semibold text-black shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
                            ✓
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4 border-t border-[var(--se-line)] pt-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-mono text-[0.7rem] uppercase tracking-[0.24em] text-[var(--se-primary)]">Live flow</p>
                    <p className="mt-2 text-[1rem] leading-[1.7] text-[var(--se-text-soft)]">
                      The signal travels from the system into the operator surface with deliberate calm.
                    </p>
                  </div>
                  <div className="rounded-full border border-[var(--se-line)] px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[var(--se-heading)]">
                    In your hand. In seconds.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Intelligence */}
        <section className="relative overflow-hidden px-[clamp(1.2rem,4vw,2.5rem)] py-[5rem] sm:py-[6rem]">
          <div className="mx-auto max-w-[960px] rounded-[1.75rem] border border-[var(--se-line)] bg-[color:var(--se-surface)]/50 p-8 shadow-[0_0_60px_rgba(0,0,0,0.14),0_0_34px_rgba(45,123,255,0.14),0_0_80px_rgba(45,123,255,0.1)] backdrop-blur-[16px] sm:p-12">
            <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-center">
              <div>
                <p className="mb-4 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[var(--se-primary)]">Human-centric design</p>
                <h2 className="mb-5 font-display text-[clamp(1.7rem,3.5vw,2.3rem)] text-[var(--se-heading)]">Quiet Intelligence.</h2>
                <p className="max-w-[32rem] text-[1rem] leading-[1.8] text-[var(--se-text-soft)]">
                  We don&apos;t replace oversight. We empower it. SHARP EYE™ acts as the silent partner that never blinks, providing your team with the cinematic depth and technical precision needed for professional operators.
                </p>
              </div>
              <div className="flex justify-end">
                <div className="relative w-full max-w-[360px] overflow-hidden rounded-[1.25rem] border border-[var(--se-line)] shadow-[0_0_26px_rgba(45,123,255,0.14),0_0_60px_rgba(45,123,255,0.12)]">
                  <div className="relative aspect-[4/5] w-full">
                    <img ref={quietIntelligenceRef} src={ASSET("quiet-intelligence-bg.jpg")} alt="Operator observing a digital intelligence environment" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,15,23,0.85),transparent_55%)]" />
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                      <span className="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-[var(--se-primary)]" style={{ textShadow: "0 1px 4px #000" }}>
                        Observer
                      </span>
                      <span className="sharpeye-status-chip">
                        <span className="sharpeye-badge-dot bg-[var(--se-status-green)]" />
                        LIVE
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Finale */}
        <section id="finale" className="relative overflow-hidden px-[clamp(1.2rem,4vw,2.5rem)] py-[6rem] sm:py-[8rem]">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_60%_at_50%_40%,rgba(45,123,255,0.12),transparent_70%)]" aria-hidden />
          <div className="mx-auto max-w-[980px] text-center">
            <p className="mb-5 font-mono text-[0.7rem] uppercase tracking-[0.32em] text-[var(--se-primary)]">One system · Every operation</p>
            <h2 className="mb-4 font-display text-[clamp(1.9rem,4.4vw,3rem)] tracking-[0.02em] text-[var(--se-heading)]">SHARP&nbsp;EYE™</h2>
            <p className="mx-auto mb-14 max-w-[36rem] text-[1.05rem] font-light leading-[1.7] text-[var(--se-text-soft)]">
              Intelligence that watches over every corner of your operation — so you see before others do.
            </p>

            <div className="relative mb-16">
              <div className="pointer-events-none absolute left-0 right-0 top-[38px] hidden h-px bg-[linear-gradient(to_right,transparent,rgba(45,123,255,0.35),rgba(45,123,255,0.35),transparent)] sm:block" aria-hidden />
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                {FINALE_PILLARS.map((pillar) => (
                  <div key={pillar.title} className="group relative flex flex-col items-center">
                    <div className="relative z-10 mb-4 flex h-[76px] w-[76px] items-center justify-center rounded-full border border-[var(--se-line)] bg-[color:var(--se-surface)]/70 backdrop-blur-[10px] shadow-[0_0_26px_rgba(45,123,255,0.14)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_0_34px_rgba(45,123,255,0.32)]">
                      <PillarIcon type={pillar.icon} />
                    </div>
                    <span className="font-display text-[0.82rem] tracking-[0.04em] text-[var(--se-heading)]">{pillar.title}</span>
                    <span className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[var(--se-text-soft)]">{pillar.subtitle}</span>
                  </div>
                ))}
              </div>
            </div>

            <a
              href="#hero"
              className="sharpeye-anchor sharpeye-finale-cta group rounded-full border border-[var(--se-primary)] bg-[linear-gradient(135deg,var(--se-primary),var(--se-primary-soft))] text-white shadow-[0_0_24px_rgba(45,123,255,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(45,123,255,0.45)]"
            >
              Initiate Observation
              <ArrowIcon className="transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
