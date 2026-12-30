import { useEffect, useState, MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Instagram, X, Film } from "lucide-react";
import { Project } from "../lib/data";

function Thumb({ p }: { p: Project }) {
  const [bad, setBad] = useState(false);
  return p.thumbnail && !bad
    ? <img src={p.thumbnail} alt={p.title} loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover" />
    : <div className="grid h-full w-full place-items-center bg-gradient-to-br from-gold/30 to-black"><Film className="text-gold" /></div>;
}

const tilt = (e: MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 12}deg)`;
};

export default function ProjectGrid({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<Project | null>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);
  if (!projects.length) return <p className="border border-gold/20 p-10 text-center">No projects here yet. New work is coming soon.</p>;
  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {projects.map((p) => (
          <button key={p.id} onClick={() => setOpen(p)} onMouseMove={tilt} onMouseLeave={(e) => (e.currentTarget.style.transform = "")} className="text-left transition-transform duration-200">
            <div className="aspect-[4/5] overflow-hidden border border-gold/30"><Thumb p={p} /></div>
            <h3 className="mt-3 font-display text-xl">{p.title}</h3>
            <p className="text-sm text-gold">{p.category}</p>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} className="fixed inset-0 z-50 overflow-y-auto bg-black/95 p-5">
            <motion.div role="dialog" aria-modal="true" aria-label={open.title} initial={{ y: 40, rotateX: 12 }} animate={{ y: 0, rotateX: 0 }} onClick={(e) => e.stopPropagation()} className="mx-auto max-w-md border border-gold/40 bg-black p-5">
              <button autoFocus aria-label="Close" onClick={() => setOpen(null)} className="ml-auto block text-gold"><X /></button>
              <div className="my-4 aspect-[4/5]">
                {open.video ? <video src={open.video} poster={open.thumbnail} controls playsInline className="h-full w-full object-contain" /> : <Thumb key={open.id} p={open} />}
              </div>
              <h2 className="font-display text-3xl">{open.title}</h2>
              <p className="text-gold">{open.category}</p>
              <p className="my-4 whitespace-pre-line">{open.description}</p>
              {open.reelUrl && <a className="btn solid" href={open.reelUrl} target="_blank" rel="noopener noreferrer"><Instagram size={18} />Watch on Instagram</a>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
