import { lazy, Suspense, useEffect, useRef, useState, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Megaphone, Scissors, Instagram, Play } from "lucide-react";
import gsap from "gsap";
import ProjectGrid from "../components/ProjectGrid";
import { CATEGORIES, DM, INSTAGRAM, useStore } from "../lib/data";
const Scene = lazy(() => import("../components/Scene"));

const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="wrap"><h1 className="h1 metal">{title}</h1>{children}</section>
);
function Stats() {
  const s = useStore().data.settings;
  return (
    <dl className="grid grid-cols-3 border-y border-gold/30 py-10 text-center">
      {[[s.followers, "Followers"], [s.views, "Total views"], [s.projectCount, "Projects"]].map(([v, l]) => (
        <div key={l}><dd className="metal font-display text-3xl md:text-6xl">{v}</dd><dt className="text-sm">{l}</dt></div>
      ))}
    </dl>
  );
}

export function Home() {
  const ref = useRef<HTMLDivElement>(null);
  const { projects } = useStore().data;
  useEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".ch", { yPercent: 120, rotateX: -90, stagger: 0.05, duration: 1.1, ease: "power4.out" });
      gsap.to(".stage", { yPercent: 25, scale: 1.15, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, []);
  const featured = projects.filter((p) => p.featured);
  return (
    <div ref={ref}>
      <div className="hero relative h-[88svh] overflow-hidden">
        <div className="stage absolute inset-0 md:left-1/3"><Suspense fallback={null}><Scene /></Suspense></div>
        <div className="pointer-events-none relative flex h-full flex-col justify-end bg-gradient-to-t from-black via-black/30 p-5 pb-12 md:p-16">
          <h1 aria-label="Creativity beyond frames." className="font-display text-[13vw] leading-[.95] md:text-8xl">
            {["CREATIVITY", "BEYOND", "FRAMES."].map((w) => (
              <span key={w} aria-hidden className="block overflow-hidden">{[...w].map((c, i) => <span key={i} className="ch inline-block text-champagne">{c}</span>)}</span>
            ))}
          </h1>
          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <Link className="btn solid" to="/showreel"><Play size={18} />Watch showreel</Link>
            <Link className="btn" to="/contact">Start a project</Link>
          </div>
        </div>
      </div>
      <div className="wrap">
        <Stats />
        <h2 className="metal mb-8 mt-20 font-display text-4xl">Featured work</h2>
        <ProjectGrid projects={featured} />
        <Link to="/projects" className="btn mt-10">See all projects</Link>
      </div>
    </div>
  );
}

export function Showreel() {
  const { settings, projects } = useStore().data;
  return (
    <Page title="Showreel">
      {settings.showreel && <video src={settings.showreel} controls playsInline className="mb-10 max-h-[75vh] w-full border border-gold/40" />}
      <ProjectGrid projects={projects.filter((p) => p.featured)} />
      <a className="btn mt-10" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">See more on Instagram</a>
    </Page>
  );
}

export function Projects() {
  const { projects } = useStore().data;
  const [cat, setCat] = useState("All");
  return (
    <Page title="All Projects">
      <div className="mb-8 flex flex-wrap gap-2">
        {["All", ...CATEGORIES].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={`btn !py-2 text-sm ${cat === c ? "solid" : ""}`}>{c}</button>)}
      </div>
      <ProjectGrid projects={projects.filter((p) => cat === "All" || p.category === cat)} />
    </Page>
  );
}

export const About = () => (
  <Page title="About Me">
    <p className="mb-14 max-w-2xl whitespace-pre-line text-xl leading-relaxed">{useStore().data.settings.about}</p>
    <Stats />
  </Page>
);

export const Services = () => (
  <Page title="Services">
    {[
      [Clapperboard, "Movie and cinematic edits", "Story-driven cuts with colour, sound and pacing that feel like the big screen."],
      [Megaphone, "Brand promotions", "Promotional reels built to show your product or event clearly and stylishly."],
      [Scissors, "Reel editing", "Your raw clips shaped into tight vertical edits with music, transitions and titles."],
    ].map(([Icon, t, d]: any) => (
      <div key={t} className="flex flex-col gap-4 border-t border-gold/30 py-10 md:flex-row md:items-center">
        <Icon className="text-gold" size={40} />
        <div className="flex-1"><h2 className="font-display text-3xl">{t}</h2><p className="mt-2 max-w-xl">{d}</p></div>
        <Link className="btn self-start" to="/contact">Ask about this</Link>
      </div>
    ))}
  </Page>
);

const List = ({ text, empty }: { text: string; empty: string }) => {
  const rows = text.split("\n").filter((r) => r.trim());
  return rows.length
    ? <ul>{rows.map((r, i) => <li key={i} className="border-t border-gold/30 py-6 font-display text-2xl">{r}</li>)}</ul>
    : <p>{empty}</p>;
};
export function Achievements() {
  return <Page title="Achievements"><Stats /><div className="mt-12"><List text={useStore().data.settings.achievements} empty="More milestones will be shared here." /></div></Page>;
}
export function Collaborations() {
  return (
    <Page title="Collaborations">
      <List text={useStore().data.settings.collaborations} empty="Open to brands, creators and events." />
      <Link className="btn mt-10" to="/contact">Collaborate with me</Link>
    </Page>
  );
}
export const Contact = () => (
  <Page title="Contact">
    <p className="mb-8 max-w-xl text-xl">Send a DM with your idea, footage type and deadline.</p>
    <a className="btn solid" href={DM} target="_blank" rel="noopener noreferrer"><Instagram size={18} />Message on Instagram</a>
  </Page>
);
export const NotFound = () => <Page title="Page not found"><Link className="btn" to="/">Go home</Link></Page>;
