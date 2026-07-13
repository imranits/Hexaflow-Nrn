import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/lets-connect")({
  component: LetsConnectPage,
});

function LetsConnectPage() {
  return (
    <main className="ambient-bg relative min-h-screen overflow-hidden px-5 pb-16 pt-32 md:px-10 md:pt-36">
      <div className="mx-auto w-full max-w-5xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-body">
          Conversation / Lets connect
        </p>

        <section className="mt-8 rounded-[30px] border border-[color-mix(in_oklab,var(--border)_72%,transparent)] bg-[color-mix(in_oklab,var(--background)_74%,transparent)] p-7 shadow-[0_30px_110px_-65px_color-mix(in_oklab,var(--gold)_50%,transparent)] backdrop-blur-xl md:mt-10 md:p-12">
          <h1 className="font-display text-[clamp(2rem,6vw,4.8rem)] font-extralight leading-[0.95] tracking-tight text-heading">
            Lets connect
          </h1>
          <p className="mt-5 max-w-2xl text-[clamp(0.95rem,1.7vw,1.1rem)] font-light leading-relaxed text-body">
            If you are building safer, more visible operations, we would love to map
            your environment with you. Share your context and we will shape the right
            intelligence layer together.
          </p>

          <div className="mt-9 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[color-mix(in_oklab,var(--blue)_28%,transparent)] bg-[color-mix(in_oklab,var(--card)_62%,transparent)] p-5">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.28em] text-blue">
                Email
              </p>
              <a
                href="mailto:hello@seetm.ai"
                className="mt-3 inline-block text-base text-heading transition-opacity duration-300 ease-cinematic hover:opacity-80"
              >
                hello@seetm.ai
              </a>
            </div>
            <div className="rounded-2xl border border-[color-mix(in_oklab,var(--gold)_30%,transparent)] bg-[color-mix(in_oklab,var(--card)_62%,transparent)] p-5">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.28em] text-gold">
                Response
              </p>
              <p className="mt-3 text-sm leading-relaxed text-body">
                We usually reply within one business day with next steps and demo
                options.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            to="/believe"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--border)] px-6 font-mono text-[0.62rem] uppercase tracking-[0.26em] text-body transition-all duration-500 ease-cinematic hover:text-heading"
          >
            Read believe
          </Link>
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--blue)_35%,transparent)] bg-[color-mix(in_oklab,var(--blue)_14%,transparent)] px-6 font-mono text-[0.64rem] uppercase tracking-[0.27em] text-heading transition-all duration-500 ease-cinematic hover:scale-[1.02]"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
