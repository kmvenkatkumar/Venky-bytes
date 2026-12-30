import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { createClient } from "@supabase/supabase-js";

export const CATEGORIES = ["Romantic", "Action", "Movie Edits", "Cinematic", "Trending", "Promotional"] as const;
export type Project = { id: string; title: string; reelUrl: string; thumbnail: string; video: string; category: string; description: string; featured: boolean };
export type Settings = { followers: string; views: string; projectCount: string; showreel: string; about: string; achievements: string; collaborations: string };
export type Data = { settings: Settings; projects: Project[] };
export const INSTAGRAM = "https://www.instagram.com/venky_bytes/";
export const DM = "https://ig.me/m/venky_bytes";

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const db = url && key ? createClient(url, key) : null;
const LOCAL = "venky-bytes-data";
const empty: Data = { settings: { followers: "1,400", views: "7M+", projectCount: "60+", showreel: "", about: "", achievements: "", collaborations: "" }, projects: [] };

type Store = { data: Data; ready: boolean; error: string; save: (d: Data) => Promise<void> };
const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(empty);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      try {
        let found: Data | null = null;
        if (db) {
          const r = await db.from("site").select("data").eq("id", 1).maybeSingle();
          if (r.error) throw r.error;
          found = r.data?.data ?? null;
        } else found = JSON.parse(localStorage.getItem(LOCAL) || "null");
        found ??= await (await fetch("/data.json")).json();
        setData({ settings: { ...empty.settings, ...found!.settings }, projects: found!.projects ?? [] });
      } catch {
        setError("Saved content could not be loaded. Refresh before editing.");
      }
      setReady(true);
    })();
  }, []);
  const save = async (next: Data) => {
    if (error) throw new Error(error);
    if (db) {
      const r = await db.from("site").upsert({ id: 1, data: next });
      if (r.error) throw r.error;
    } else localStorage.setItem(LOCAL, JSON.stringify(next));
    setData(next);
  };
  return <Ctx.Provider value={{ data, ready, error, save }}>{children}</Ctx.Provider>;
}
