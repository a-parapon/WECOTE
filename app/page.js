"use client";
import { unterlagen } from "../lib/unterlagen";
import { useEffect, useMemo, useState } from "react";
import { initialModules, initialLectures, initialDeadlines, DEMO_TODAY, SEMESTER_START } from "../lib/data";
import { supabase, loadAll, saveAll } from "../lib/cloud";
import { fromKey, lecturesSplit, sortedDeadlines, moduleProgress, semesterWeek, validateDeadline } from "../lib/logic";

const STORAGE_KEY = "hslu-studienplaner-v2";
const DAYS = ["Mo", "Di", "Mi", "Do", "Fr"];

const style = (m) => ({ "--c": m.color, "--t": m.tint });
const dueText = (key) => {
  const d = fromKey(key);
  const day = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getDay()];
  return `Fällig ${day} ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
};

function Planner({ cloud, onLogout }) {
  const today = DEMO_TODAY;
  const [tab, setTab] = useState("woche");
  const [modules, setModules] = useState(initialModules);
  const [deadlines, setDeadlines] = useState(initialDeadlines);
  const [loaded, setLoaded] = useState(false);
  const [pick, setPick] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", moduleId: "wecote", due: "", weight: "" });

  useEffect(() => {
    if (cloud) {
      loadAll()
        .then((r) => {
          if (r.modules.length) { setModules(r.modules); setDeadlines(r.deadlines); }
          setLoaded(true);
        })
        .catch((e) => { console.error(e); setError("Daten konnten nicht geladen werden."); setLoaded(true); });
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.modules) && Array.isArray(s.deadlines)) {
          setModules(s.modules);
          setDeadlines(s.deadlines);
        }
      }
    } catch (e) {
      console.error("Gespeicherte Daten konnten nicht gelesen werden", e);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (cloud) {
      const t = setTimeout(() => saveAll(modules, deadlines).catch((e) => { console.error(e); setError("Speichern fehlgeschlagen."); }), 500);
      return () => clearTimeout(t);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ modules, deadlines }));
    } catch (e) {
      console.error("Speichern nicht möglich", e);
    }
  }, [modules, deadlines, loaded]);

  const mod = (id) => modules.find((m) => m.id === id);
  const active = modules.filter((m) => m.active);
  const inactive = modules.filter((m) => !m.active);
  const split = useMemo(() => lecturesSplit(initialLectures, modules, today), [modules]);
  const list = useMemo(() => sortedDeadlines(deadlines, modules), [deadlines, modules]);
  const open = list.filter((d) => !d.done);
  const week = semesterWeek(today, SEMESTER_START);
  const dateText = today.toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const toggle = (id) => setDeadlines((ds) => ds.map((d) => (d.id === id ? { ...d, done: !d.done } : d)));
  const setActive = (id, v) => setModules((ms) => ms.map((m) => (m.id === id ? { ...m, active: v } : m)));
  const addModule = () => {
    const id = pick || inactive[0]?.id;
    if (id) { setActive(id, true); setPick(""); }
  };
  function submit(e) {
    e.preventDefault();
    const msg = validateDeadline(form);
    setError(msg);
    if (msg) return;
    setDeadlines((ds) => [...ds, { id: "d" + Date.now(), moduleId: form.moduleId, title: form.title.trim(), due: form.due, weight: form.weight === "" ? null : Number(form.weight), done: false }]);
    setForm({ ...form, title: "", due: "" });
  }

  const Pdfs = ({ m }) => (
    <ul className="files">
      {(unterlagen[m.id] || []).map((f) => (
        <li key={f.file}><a href={"unterlagen/" + m.id + "/" + encodeURIComponent(f.file)} target="_blank" rel="noreferrer">{f.label}</a></li>
      ))}
      {!(unterlagen[m.id] || []).length && <li className="muted">Keine PDFs hinterlegt.</li>}
    </ul>
  );

  const Pills = ({ m }) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <div className="pills">
          {m.links.map((k) => k.url === "#unterlagen"
            ? <button key={k.label} className="pill" onClick={() => setOpen(!open)}>{k.label} (PDF)</button>
            : <a key={k.label} className="pill" href={k.url} target="_blank" rel="noreferrer">{k.label}</a>)}
        </div>
        {open && <Pdfs m={m} />}
      </>
    );
  };

  const Lecture = ({ l }) => {
    const m = mod(l.moduleId);
    return (
      <div className="card" style={style(m)}>
        <div className="line">
          <span className="time">{DAYS[l.weekday]}{l.start ? " " + l.start : ""}</span>
          <span className="tag">{m.short}</span>
          {l.room && <span className="muted">{l.room}</span>}
        </div>
        <Pills m={m} />
      </div>
    );
  };

  const Deadline = ({ d }) => {
    const m = mod(d.moduleId);
    return (
      <div className={"card" + (d.done ? " done" : "")} style={style(m)}>
        <div className="row">
          <input className="box" type="checkbox" checked={d.done} onChange={() => toggle(d.id)} aria-label={d.title + " als erledigt markieren"} />
          <div className="grow">
            <div className="name">{d.title}</div>
            <div className="line"><span className="tag">{m.short}</span><span className="muted">{dueText(d.due)}</span></div>
          </div>
          {d.weight !== null && d.weight !== "" && <span className="weight">{d.weight}%</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="app">
      <div className="top">
        <h1>Studienplaner</h1>
        {onLogout && <button className="logout" onClick={onLogout}>Abmelden</button>}
        <p>Woche {week} · Heute: {dateText}<br />Daten aus den Kursunterlagen HS 2026</p>
      </div>
      <div className="content">
        {tab === "woche" && (
          <>
            <h2>Heute</h2>
            {split.today.length === 0 && <p className="muted">Heute keine Vorlesung.</p>}
            {split.today.map((l) => <Lecture key={l.id} l={l} />)}
            <h2>Später diese Woche</h2>
            {split.later.length === 0 && <p className="muted">Keine weiteren Vorlesungen.</p>}
            {split.later.map((l) => <Lecture key={l.id} l={l} />)}
            <h2>Nächste Deadlines</h2>
            {open.length === 0 && <p className="muted">Alles erledigt.</p>}
            {open.slice(0, 2).map((d) => <Deadline key={d.id} d={d} />)}
          </>
        )}

        {tab === "deadlines" && (
          <>
            <h2>Alle Deadlines</h2>
            <p className="hint">Abhaken, was erledigt ist.</p>
            {list.map((d) => <Deadline key={d.id} d={d} />)}
            <h2>Abgabe hinzufügen</h2>
            <form onSubmit={submit} noValidate>
              <label htmlFor="titel">Titel</label>
              <input id="titel" type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <label htmlFor="modul">Modul</label>
              <select id="modul" value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value })}>
                {active.map((m) => <option key={m.id} value={m.id}>{m.short}</option>)}
              </select>
              <label htmlFor="due">Fällig am</label>
              <input id="due" type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
              <label htmlFor="weight">Gewichtung in Prozent (leer lassen, wenn unbekannt)</label>
              <input id="weight" type="number" min="0" max="100" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="btn" type="submit">+ Hinzufügen</button>
            </form>
          </>
        )}

        {tab === "module" && (
          <>
            <h2>Mein Semesterplan HS 2026</h2>
            {active.map((m) => {
              const p = moduleProgress(deadlines, m.id);
              return (
                <div className="card" style={style(m)} key={m.id}>
                  <div className="name">{m.name}</div>
                  <div className="muted">{m.short} · {p}% der Leistungsnachweise erledigt</div>
                  <div className="bar" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}><div style={{ width: p + "%" }} /></div>
                  <div style={{ textAlign: "right", marginTop: 10 }}><button className="btn small" onClick={() => setActive(m.id, false)} aria-label={m.short + " aus dem Plan entfernen"}>Entfernen</button></div>
                </div>
              );
            })}
            <h2>Modul hinzufügen</h2>
            {inactive.length === 0 ? <p className="muted">Alle Module sind im Plan.</p> : (
              <>
                <select value={pick || inactive[0].id} onChange={(e) => setPick(e.target.value)} aria-label="Modul wählen">
                  {inactive.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <button className="btn" onClick={addModule}>+ Hinzufügen</button>
              </>
            )}
          </>
        )}

        {tab === "material" && (
          <>
            <h2>Kursunterlagen</h2>
            {active.map((m) => (
              <div className="card" style={style(m)} key={m.id}>
                <div className="name">{m.name}</div>
                <div className="muted">{m.short}</div>
                <div className="pills">
                  <a className="pill" href="https://ilias.hslu.ch" target="_blank" rel="noreferrer">ILIAS</a>
                </div>
                <ul className="files">
                  {(unterlagen[m.id] || []).map((f) => (
                    <li key={f.file}><a href={"unterlagen/" + m.id + "/" + encodeURIComponent(f.file)} target="_blank" rel="noreferrer">{f.label}</a></li>
                  ))}
                  {!(unterlagen[m.id] || []).length && <li className="muted">Keine PDFs hinterlegt.</li>}
                </ul>
              </div>
            ))}
          </>
        )}
      </div>
      <nav className="tabs" role="tablist" aria-label="Bereiche">
        {[["woche", "Woche"], ["deadlines", "Deadlines"], ["module", "Module"], ["material", "Material"]].map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}</button>
        ))}
      </nav>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  async function go(kind) {
    setMsg("");
    const r = kind === "up"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (r.error) setMsg(r.error.message);
    else if (kind === "up" && !r.data.session) setMsg("Bitte bestätige deine E-Mail und melde dich dann an.");
  }
  return (
    <div className="app">
      <div className="top"><h1>Studienplaner</h1><p>Bitte anmelden</p></div>
      <div className="content">
        <label>E-Mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Passwort<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {msg && <p className="loginmsg" role="alert">{msg}</p>}
        <div className="loginbtns">
          <button className="btn" onClick={() => go("in")}>Anmelden</button>
          <button className="btn alt" onClick={() => go("up")}>Konto erstellen</button>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!supabase) return <Planner cloud={false} />;
  if (session === undefined) return null;
  if (!session) return <Login />;
  return <Planner key={session.user.id} cloud onLogout={() => supabase.auth.signOut()} />;
}
