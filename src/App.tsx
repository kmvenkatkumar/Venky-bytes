import { useEffect, useState } from "react";
import { Routes, Route, NavLink, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, Instagram } from "lucide-react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as P from "./pages/Pages";
import Admin from "./pages/Admin";
import { INSTAGRAM, useStore } from "./lib/data";
gsap.registerPlugin(ScrollTrigger);

const links = [["/", "Home"], ["/showreel", "Showreel"], ["/projects", "All Projects"], ["/about", "About Me"], ["/services", "Services"], ["/achievements", "Achievements"], ["/collaborations", "Collaborations"], ["/contact", "Contact"]];

export default function App() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { ready, error } = useStore();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  useEffect(() => { setOpen(false); scrollTo(0, 0); }, [pathname]);
  const nav = links.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => (isActive ? "text-gold" : "hover:text-champagne")}>{label}</NavLink>);
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-black/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <Link to="/" className="metal font-display text-xl font-bold">VENKY_BYTES</Link>
          <nav className="hidden gap-5 text-sm lg:flex">{nav}</nav>
          <button className="text-gold lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5 p-6 font-display text-2xl lg:hidden">{nav}</motion.nav>}
      </header>
      {error && <p role="alert" className="bg-red-950 p-3 text-center">{error}</p>}
      <motion.main key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="min-h-screen">
        {ready ? (
          <Routes>
            <Route path="/" element={<P.Home />} />
            <Route path="/showreel" element={<P.Showreel />} />
            <Route path="/projects" element={<P.Projects />} />
            <Route path="/about" element={<P.About />} />
            <Route path="/services" element={<P.Services />} />
            <Route path="/achievements" element={<P.Achievements />} />
            <Route path="/collaborations" element={<P.Collaborations />} />
            <Route path="/contact" element={<P.Contact />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<P.NotFound />} />
          </Routes>
        ) : <p className="wrap text-gold">Loading…</p>}
      </motion.main>
      <footer className="flex flex-wrap justify-between gap-4 border-t border-gold/20 p-8 text-sm">
        <span>VENKY_BYTES. Creativity beyond frames.</span>
        <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="flex gap-2 text-gold"><Instagram size={18} />@venky_bytes</a>
        <Link to="/admin">Admin</Link>
      </footer>
    </>
  );
}
