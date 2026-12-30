import { useEffect, useState, FormEvent } from "react";
import { CATEGORIES, Data, Project, Settings, db, useStore } from "../lib/data";

const blank: Project = { id: "", title: "", reelUrl: "", thumbnail: "", video: "", category: CATEGORIES[0], description: "", featured: false };
const isReel = (u: string) => /^https:\/\/(www\.)?instagram\.com\/(?:[\w.]+\/)?(reel|reels|p)\/[\w-]+/i.test(u);

export default function Admin() {
  const { data, error, save } = useStore();
  const [signedIn, setSignedIn] = useState(!db);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [form, setForm] = useState<Project>(blank);
  const [settings, setSettings] = useState<Settings>(data.settings);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!db) return;
    const { data: sub } = db.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const commit = async (next: Data, done: string) => {
    setBusy(true);
    try { await save(next); setMsg(done); return true; }
    catch (e: any) { setMsg("Not saved: " + e.message); return false; }
    finally { setBusy(false); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.reelUrl && !isReel(form.reelUrl)) return setMsg("Use a full Instagram link such as https://www.instagram.com/reel/ABC123/");
    if (!form.reelUrl && !form.video) return setMsg("Add an Instagram URL or an MP4.");
    const p = { ...form, id: form.id || crypto.randomUUID() };
    const projects = form.id ? data.projects.map((x) => (x.id === p.id ? p : x)) : [p, ...data.projects];
    if (await commit({ ...data, projects }, "Project saved.")) setForm(blank);
  };
  const upload = async (file?: File) => {
    if (!db || !file) return;
    setBusy(true); setMsg("Uploading…");
    const name = `${Date.now()}.mp4`;
    const r = await db.storage.from("media").upload(name, file, { contentType: "video/mp4" });
    if (r.error) setMsg("Upload failed: " + r.error.message);
    else { setForm((f) => ({ ...f, video: db!.storage.from("media").getPublicUrl(name).data.publicUrl })); setMsg("Uploaded. Now save the project."); }
    setBusy(false);
  };
  const exportData = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "data.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const importData = async (file?: File) => {
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (!d.settings || !Array.isArray(d.projects)) throw 0;
      if (confirm("Replace all current content with this file?") && await commit(d, "Imported.")) setSettings(d.settings);
    } catch { setMsg("That file is not a valid data.json."); }
  };

  if (!signedIn) return (
    <form className="wrap max-w-sm space-y-4" onSubmit={async (e) => { e.preventDefault(); const r = await db!.auth.signInWithPassword(login); setMsg(r.error?.message ?? ""); }}>
      <h1 className="h1 metal">Admin</h1>
      <input className="field" type="email" required placeholder="Email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
      <input className="field" type="password" required placeholder="Password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
      <button className="btn solid">Sign in</button><p role="status">{msg}</p>
    </form>
  );

  const text = (k: "title" | "reelUrl" | "thumbnail" | "video" , label: string, required = false) => (
    <label className="block text-sm">{label}<input className="field" required={required} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value.trim() === "" ? "" : e.target.value })} /></label>
  );
  return (
    <div className="wrap max-w-3xl space-y-6">
      <h1 className="h1 metal">Dashboard</h1>
      <p className="border border-gold/40 p-4 text-sm">{db ? "Cloud mode: saved changes appear on every device." : "Local mode: changes are saved only in this browser. Visitors will not see them until you export data.json, replace public/data.json and redeploy."}</p>
      <p role="status" className="sticky top-20 bg-black text-champagne">{msg}</p>
      <form onSubmit={submit} className="space-y-3">
        <h2 className="font-display text-3xl">{form.id ? "Edit project" : "Add project"}</h2>
        {text("title", "Project title", true)}
        {text("reelUrl", "Instagram Reel URL")}
        {text("thumbnail", "Thumbnail image URL")}
        {text("video", "MP4 URL or path, e.g. /videos/edit.mp4 (optional)")}
        {db && <label className="block text-sm">Upload MP4<input className="field" type="file" accept="video/mp4" onChange={(e) => upload(e.target.files?.[0])} /></label>}
        <label className="block text-sm">Category<select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="block text-sm">Description<textarea className="field" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label className="flex gap-2"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />Featured project</label>
        <button className="btn solid" disabled={busy || !!error}>Save project</button>
        {form.id && <button type="button" className="btn ml-2" onClick={() => setForm(blank)}>Cancel</button>}
      </form>
      <ul>
        {data.projects.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-2 border-t border-gold/20 py-3">
            <span className="flex-1">{p.title}{p.featured && " (featured)"}</span>
            <button className="btn !py-1" onClick={() => { setForm(p); scrollTo(0, 0); }}>Edit</button>
            <button className="btn !py-1" disabled={busy} onClick={async () => { if (confirm(`Delete "${p.title}"?`) && await commit({ ...data, projects: data.projects.filter((x) => x.id !== p.id) }, "Deleted.") && form.id === p.id) setForm(blank); }}>Delete</button>
          </li>
        ))}
      </ul>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); commit({ ...data, settings }, "Site details saved."); }}>
        <h2 className="font-display text-3xl">Site details</h2>
        {Object.entries({ followers: "Followers", views: "Total views", projectCount: "Project count", showreel: "Showreel MP4 URL", about: "About me", achievements: "Achievements (one per line)", collaborations: "Collaborations (one per line)" }).map(([k, label]) => (
          <label key={k} className="block text-sm">{label}<textarea className="field" rows={["about", "achievements", "collaborations"].includes(k) ? 3 : 1} value={settings[k as keyof Settings]} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} /></label>
        ))}
        <button className="btn solid" disabled={busy || !!error}>Save details</button>
      </form>
      <div className="flex flex-wrap gap-3">
        <button className="btn" onClick={exportData}>Export data.json</button>
        <label className="btn cursor-pointer">Import data.json<input type="file" accept=".json" className="sr-only" onChange={(e) => importData(e.target.files?.[0])} /></label>
        {db && <button className="btn" onClick={() => db!.auth.signOut()}>Sign out</button>}
      </div>
    </div>
  );
}
