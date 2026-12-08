import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import g1 from "../assets/g1.jpg";
import g2 from "../assets/g2.jpg";
import g3 from "../assets/g3.jpg";
import g4 from "../assets/g4.jpg";
import profile from "../assets/profile.jpg.asset.json";
import bgVideo from "../assets/home_background.mp4.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ATHIF ABDUL AZEEZ — A mind full of dreams. A world of possibilities." },
      { name: "description", content: "The personal world of ATHIF ABDUL AZEEZ: story, passions, gallery, achievements and contact." },
      { property: "og:title", content: "ATHIF ABDUL AZEEZ" },
      { property: "og:description", content: "A mind full of dreams. A world of possibilities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV = [
  ["home", "Home"],
  ["about", "About Me"],
  ["world", "My World"],
  ["gallery", "Gallery"],
  ["achievements", "Achievements"],
  ["contact", "Contact"],
] as const;

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Eyebrow({ n, label }: { n: string; label: string }) {
  return (
    <p className="mb-6 flex items-center gap-4 text-xs uppercase tracking-[0.4em] text-gold">
      <span className="font-display">{n}</span>
      <span className="h-px w-12 bg-gold/60" />
      {label}
    </p>
  );
}

function Index() {
  useReveal();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="overflow-x-hidden bg-background text-foreground">
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-border bg-background/80 backdrop-blur-md" : ""}`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#home" className="font-display text-lg font-semibold tracking-[0.25em] text-gold-gradient">
            ATHIF
          </a>
          <ul className="hidden gap-8 lg:flex">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <button aria-label="Menu" onClick={() => setOpen(!open)} className="flex flex-col gap-1.5 lg:hidden">
            <span className="h-px w-7 bg-gold" />
            <span className="h-px w-5 self-end bg-gold" />
          </button>
        </nav>
        {open && (
          <ul className="flex flex-col gap-5 border-t border-border bg-background px-6 py-6 lg:hidden">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a onClick={() => setOpen(false)} href={`#${id}`} className="font-display text-xl tracking-widest text-foreground">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* HOME */}
      <section id="home" className="relative flex min-h-screen items-end overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          <video src={bgVideo.url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="orb absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-gold/25 blur-3xl" />
          <div className="orb orb-2 absolute right-[-10%] top-1/3 h-[620px] w-[620px] rounded-full bg-gold-soft/15 blur-3xl" />
          <div className="orb orb-3 absolute bottom-[-20%] left-1/3 h-[480px] w-[480px] rounded-full bg-gold/20 blur-3xl" />
          <div className="grid-pan absolute inset-0 opacity-40" />
          <div className="scanline absolute inset-x-0 h-40" />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-background/60" />
        <div className="relative mx-auto grid w-full max-w-7xl items-end gap-12 px-6 pb-24 pt-32 md:pb-32 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
          <p className="animate-rise mb-6 text-xs uppercase tracking-[0.5em] text-gold">Personal Universe</p>
          <h1 className="animate-rise font-display text-5xl font-extrabold leading-[0.95] tracking-tight [animation-delay:.2s] sm:text-7xl md:text-8xl lg:text-9xl">
            <span className="text-gold-gradient">ATHIF</span>
            <br />
            <span className="text-foreground">ABDUL AZEEZ</span>
          </h1>
          <p className="animate-rise mt-8 max-w-xl text-lg font-light text-foreground/80 [animation-delay:.45s] md:text-2xl">
            A mind full of dreams. <span className="text-gold-soft">A world of possibilities.</span>
          </p>
          <div className="animate-rise mt-10 flex flex-wrap gap-4 [animation-delay:.7s]">
            <a href="#about" className="bg-gold-gradient px-8 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground transition-transform hover:-translate-y-0.5">
              Discover
            </a>
            <a href="#contact" className="border border-gold/50 px-8 py-4 text-xs uppercase tracking-[0.3em] text-gold transition-colors hover:bg-gold/10">
              Get in touch
            </a>
          </div>
          </div>
          <div className="animate-rise relative mx-auto aspect-[4/5] w-64 overflow-hidden rounded-sm p-[2px] [animation-delay:.5s] sm:w-80 lg:w-full">
            <div className="ring-spin absolute inset-0" />
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-sm bg-card">
              <img src={profile.url} alt="ATHIF ABDUL AZEEZ" className="h-full w-full object-cover grayscale-[30%] sepia-[35%] contrast-110" />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/80 via-gold/10 to-transparent mix-blend-multiply" />
              <div className="scanline pointer-events-none absolute inset-x-0 h-24" />
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 right-6 hidden items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-muted-foreground md:flex">
          Scroll <span className="h-px w-16 bg-gold/60" />
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-32">
        <div className="reveal max-w-3xl">
          <Eyebrow n="01" label="About Me" />
          <h2 className="font-display text-4xl font-extrabold leading-tight md:text-7xl">
            HACKING <span className="text-gold-gradient">UNLEASHED</span>
          </h2>
          <p className="mt-6 text-lg font-light tracking-wide text-muted-foreground md:text-xl">
            Think smart. Explore deep. Hack ethically.
          </p>
        </div>
        <div className="mt-20 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            ["01", "Hacking Mode", "Hacking the digital world", "“Every line hides a secret. Every system tells a story.”", "Mobile Hacking", "Studying Android and iOS application security."],
            ["02", "Web Hacking", "Where curiosity meets cybersecurity.", "", "Web Hacking", "Studying website security, vulnerabilities, and protection."],
            ["03", "Hacking Beyond Limits", "Decode the unknown.", "Master the digital world.", "Cloud Hacking", "Learning to identify and prevent security weaknesses in cloud systems."],
            ["04", "Ethical Hacking", "Your gateway to code, security, and cyber knowledge.", "", "", ""],
            ["05", "Hacking Shadow", "Behind the code.", "Beyond the ordinary.", "Forensic Hacking", "Investigating digital evidence and understanding cyber incidents."],
            ["06", "Network Hacking", "Exploring network security and how devices communicate.", "", "", ""],
          ].map(([n, t, l1, l2, st, sd], i) => (
            <div key={n} className="reveal group relative overflow-hidden border border-border bg-background p-10 transition-colors duration-500 hover:bg-card" style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold-gradient transition-transform duration-700 group-hover:scale-x-100" />
              <p className="font-display text-sm text-gold">{n} /</p>
              <h3 className="mt-8 font-display text-2xl uppercase tracking-wide transition-colors group-hover:text-gold">{t}</h3>
              <p className="mt-4 font-light leading-relaxed text-foreground/85">{l1}</p>
              {l2 && <p className="mt-1 font-light italic leading-relaxed text-muted-foreground">{l2}</p>}
              {st && (
                <div className="mt-6 border-t border-border pt-5">
                  {st !== t && <p className="font-display text-sm uppercase tracking-widest text-gold">{st}</p>}
                  <p className="mt-2 text-sm font-light text-muted-foreground">{sd}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* MY WORLD */}
      <section id="world" className="border-y border-border bg-card py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="reveal max-w-3xl">
            <Eyebrow n="02" label="My World" />
            <h2 className="font-display text-4xl font-semibold md:text-6xl">Welcome to the world of <span className="text-gold-gradient">hacking</span></h2>
            <p className="mt-6 text-lg font-light text-muted-foreground">A digital universe where curiosity meets code, secrets become knowledge, and every challenge is an opportunity to learn.</p>
          </div>
          <div className="reveal mt-16 border-l-2 border-gold pl-6">
            <p className="font-display text-xl tracking-widest text-gold">⌨ THE HACKER'S MINDSET</p>
            <p className="mt-3 font-light text-foreground/85">Think differently. Explore deeply. Understand the unknown.</p>
          </div>
          <p className="reveal mt-16 font-display text-xl tracking-widest text-gold">⚡ WHAT YOU'LL DISCOVER</p>
          <div className="mt-8 grid gap-px bg-border md:grid-cols-3">
            {[
              ["Ethical Hacking", "Discover weaknesses and learn how to protect systems."],
              ["Cyber Secrets", "Explore code, networks, and digital security."],
              ["Think Like a Hacker", "Solve puzzles, analyze problems, and sharpen your logic."],
            ].map(([t, d], i) => (
              <div key={t} className="reveal group bg-card p-10 transition-colors duration-500 hover:bg-accent" style={{ transitionDelay: `${i * 100}ms` }}>
                <p className="font-display text-sm text-gold">0{i + 1}</p>
                <h3 className="mt-8 font-display text-2xl tracking-wide transition-colors group-hover:text-gold">{t}</h3>
                <p className="mt-4 font-light leading-relaxed text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
          <div className="reveal mt-20 text-center">
            <p className="font-display text-2xl text-gold-gradient md:text-4xl">“HACK THE PROBLEM. NOT THE PEOPLE.”</p>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.4em] text-gold/80">Initializing knowledge... access granted.</p>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="mx-auto max-w-7xl px-6 py-32">
        <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow n="03" label="Gallery" />
            <h2 className="font-display text-4xl font-semibold md:text-6xl">Frames of <span className="text-gold-gradient">a life.</span></h2>
          </div>
        </div>
        <div className="mt-16 grid auto-rows-[260px] gap-4 md:grid-cols-3">
          {[
            [g2, "City skyline at night", "md:row-span-2"],
            [g3, "Sports car in golden light", "md:col-span-2"],
            [g4, "Desert dunes at golden hour", ""],
            [g1, "Gold watch still life", ""],
          ].map(([src, alt, cls]) => (
            <figure key={alt} className={`reveal group relative overflow-hidden ${cls}`}>
              <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 to-transparent p-6 text-xs uppercase tracking-[0.3em] text-gold opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                {alt}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section id="achievements" className="border-t border-border py-32">
        <div className="mx-auto max-w-5xl px-6">
          <div className="reveal text-center">
            <div className="flex justify-center"><Eyebrow n="04" label="Achievements" /></div>
            <h2 className="font-display text-4xl font-semibold md:text-6xl">Milestones <span className="text-gold-gradient">earned.</span></h2>
          </div>
          <ol className="mt-20 space-y-0">
            {[
              ["2026", "Launched my personal brand", "Built this world from a single dream."],
              ["2025", "Recognition for creative excellence", "Honoured for vision and original work."],
              ["2024", "Leadership milestone", "Led a team to deliver something remarkable."],
              ["2023", "The beginning", "Took the first bold step toward the dream."],
            ].map(([y, t, d]) => (
              <li key={y} className="reveal grid grid-cols-[80px_minmax(0,1fr)] gap-6 border-b border-border py-10 md:grid-cols-[160px_minmax(0,1fr)]">
                <span className="font-display text-2xl text-gold md:text-4xl">{y}</span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl tracking-wide md:text-2xl">{t}</h3>
                  <p className="mt-2 font-light text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative flex min-h-screen items-center overflow-hidden border-t border-border bg-card">
        <div className="pointer-events-none absolute -right-40 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative mx-auto w-full max-w-5xl px-6 py-32 text-center">
          <div className="reveal">
            <div className="flex justify-center"><Eyebrow n="05" label="Contact" /></div>
            <h2 className="font-display text-5xl font-extrabold leading-tight md:text-8xl">
              Let's create <br /><span className="text-gold-gradient">something iconic.</span>
            </h2>
            <a href="mailto:hello@athifabdulazeez.com" className="mt-14 inline-block border-b border-gold/50 pb-2 font-display text-xl text-gold transition-colors hover:text-gold-soft md:text-3xl">
              hello@athifabdulazeez.com
            </a>
            <div className="mt-14 flex justify-center gap-8 text-xs uppercase tracking-[0.3em] text-muted-foreground">
              {["Instagram", "LinkedIn", "X"].map((s) => (
                <a key={s} href="#contact" className="transition-colors hover:text-gold">{s}</a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-6 py-8 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
        © 2026 ATHIF ABDUL AZEEZ — A mind full of dreams. A world of possibilities.
      </footer>
    </div>
  );
}
