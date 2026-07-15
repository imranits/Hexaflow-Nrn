import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

type PortalAccent = "blue" | "gold";

type PortalCard = {
  tag: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
  imageAlt: string;
  cta: string;
  to: "/sharpeye" | "/pulse";
  accent: PortalAccent;
};

const PORTAL_CARDS: PortalCard[] = [
  {
    tag: "VISUAL INTELLIGENCE",
    title: "SHARP EYE™",
    subtitle: "See before others do.",
    body: "Visual intelligence that detects what matters — before it becomes disruption. Advanced computer vision trained on precision, not just volume.",
    image: "/portal/sharp-eye.jpg",
    imageAlt: "High-tech visual intelligence sensor with blue neural scan lines",
    cta: "Enter Sharp Eye",
    to: "/sharpeye",
    accent: "blue",
  },
  {
    tag: "SYSTEMS FLOW",
    title: "PULSE™",
    subtitle: "One living flow across your operation.",
    body: "The systems you already use, finally connected. A unified data layer that syncs every terminal into a single, responsive operational rhythm.",
    image: "/portal/pulse.jpg",
    imageAlt: "Abstract golden data pathways connecting operational nodes",
    cta: "Enter Pulse",
    to: "/pulse",
    accent: "gold",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TerminalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-8 w-8" aria-hidden>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M7 9l3 3-3 3M12 15h5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PortalCardItem({ card }: { card: PortalCard }) {
  const ref = useRef<HTMLElement | null>(null);
  const accentText = card.accent === "blue" ? "text-blue" : "text-gold";
  const tagClass = card.accent === "blue" ? "portal-tag-blue" : "portal-tag-gold";
  const glowClass = card.accent === "blue" ? "portal-glow-blue" : "portal-glow-gold";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("portal-fade-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article ref={ref} className="portal-card portal-card-reveal group">
      <div className={`portal-glow ${glowClass}`} aria-hidden />
      <div className="portal-card-image-wrap">
        <img src={card.image} alt={card.imageAlt} className="portal-card-image" draggable={false} />
        <div className="portal-card-image-fade" aria-hidden />
      </div>
      <div className="portal-card-body flex flex-col">
        <div className="mb-4">
          <span className={`portal-tag ${tagClass}`}>{card.tag}</span>
        </div>
        <h3 className={`font-display text-[1.3rem] leading-snug tracking-wide ${accentText} mb-2`}>
          {card.title}
        </h3>
        <p className={`text-[1.05rem] font-semibold tracking-tight ${accentText} mb-4`}>{card.subtitle}</p>
        <p className="mb-8 text-base font-light leading-relaxed text-body">{card.body}</p>
        <Link
          to={card.to}
          className={`group/link inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.15em] ${accentText} transition-all duration-300 hover:gap-4`}
        >
          {card.cta}
          <ArrowIcon />
        </Link>
      </div>
    </article>
  );
}

export function ProductPortalSection() {
  return (
    <section className="portal-section relative z-30 bg-background py-[5rem]">
      <div className="mx-auto max-w-[960px] px-[clamp(1.2rem,4vw,2.5rem)]">
        <header className="portal-fade-in mb-20 text-center md:text-left">
          <p className="mb-4 font-mono text-[0.7rem] font-medium uppercase tracking-[0.3em] text-blue opacity-60">
            FROM PHILOSOPHY TO PRACTICE
          </p>
          <h2 className="font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-tight tracking-wide text-heading">
            See it in action.
          </h2>
        </header>

        <div className="mb-[3.5rem] grid grid-cols-1 gap-10 md:grid-cols-2">
          {PORTAL_CARDS.map((card) => (
            <PortalCardItem key={card.title} card={card} />
          ))}
        </div>

        <div className="text-center">
          <Link to="/lets-connect" className="portal-cta group inline-flex flex-col items-center">
            <p className="mb-4 font-light uppercase tracking-[0.3em] text-body opacity-60">Ready to start?</p>
            <span className="flex items-center gap-4 font-display text-[1.3rem] text-blue transition-colors duration-500 group-hover:text-heading">
              <TerminalIcon />
              <span>Send your signal</span>
              <ArrowIcon />
            </span>
            <div className="portal-cta-line" aria-hidden />
            <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.4em] text-gold opacity-60">
              BEGIN™ doorway
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
