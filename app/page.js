"use client";
import { unterlagen } from "../lib/unterlagen";
import { useEffect, useMemo, useState } from "react";
import { ILIAS_URL, initialModules, initialLectures, initialDeadlines, LECTURES_END, SEMESTER_START } from "../lib/data";
import { supabase, loadAll, saveAll } from "../lib/cloud";
import { EXAMS, STUDY_PLAN } from "../lib/plan";
import { listFiles, uploadFile, deleteFile } from "../lib/files";
import { fromKey, toKey, lecturesSplit, sortedDeadlines, moduleProgress, semesterWeek, validateDeadline } from "../lib/logic";

const STORAGE_KEY = "hslu-studienplaner-v2";
// Ältere gespeicherte Stände können neue Module nicht kennen: fehlende Module samt ihren Deadlines ergänzen.
function withMissing(mods, dls) {
  const have = new Set(mods.map((m) => m.id));
  const added = initialModules.filter((m) => !have.has(m.id));
  if (!added.length) return { modules: mods, deadlines: dls };
  const ids = new Set(added.map((m) => m.id));
  const haveD = new Set(dls.map((d) => d.id));
  return {
    modules: [...mods, ...added],
    deadlines: [...dls, ...initialDeadlines.filter((d) => ids.has(d.moduleId) && !haveD.has(d.id))],
  };
}
const DAYS = ["Mo", "Di", "Mi", "Do", "Fr"];
const PLAN_KEY = "hslu-plan-done";
const CUSTOM_KEY = "hslu-plan-custom";
const dayLabel = (key) => fromKey(key).toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" });
const shortDate = (key) => fromKey(key).toLocaleDateString("de-CH", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });

function Detail({ m, cloud }) {
  const z = initialModules.find((x) => x.id === m.id)?.zoom || "";
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => listFiles(m.id, cloud).then(setMine).catch((e) => { console.error(e); setMsg("Eigene Dateien konnten nicht geladen werden."); });
  useEffect(() => { refresh(); }, [m.id]);
  async function onPick(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true); setMsg("");
    try {
      for (const f of files) await uploadFile(m.id, f, cloud);
      await refresh();
    } catch (err) { setMsg(err.message || "Hochladen fehlgeschlagen."); }
    setBusy(false);
  }
  async function remove(name) {
    if (!window.confirm(name + " wirklich löschen?")) return;
    try { await deleteFile(m.id, name, cloud); await refresh(); } catch (err) { setMsg("Löschen fehlgeschlagen."); }
  }
  return (
    <div className="detail">
      <div className="links">
        <a className="pill" href={ILIAS_URL} target="_blank" rel="noreferrer">ILIAS</a>
        {z
          ? <a className="pill" href={z} target="_blank" rel="noreferrer">Zoom</a>
          : <span className="pill off">Zoom</span>}
      </div>
      <div className="docs">Dokumente</div>
      <ul className="files">
        {(unterlagen[m.id] || []).map((f) => (
          <li key={f.file}><a href={"unterlagen/" + m.id + "/" + encodeURIComponent(f.file)} target="_blank" rel="noreferrer">{f.label}</a></li>
        ))}
        {mine.map((f) => (
          <li key={"u" + f.name} className="mine">
            <a href={f.url} target="_blank" rel="noreferrer">{f.name}</a>
            <button className="x" onClick={() => remove(f.name)} aria-label={f.name + " löschen"}>Löschen</button>
          </li>
        ))}
        {!(unterlagen[m.id] || []).length && !mine.length && <li className="muted">Noch keine Dokumente.</li>}
      </ul>
      {msg && <p className="error" role="alert" style={{ margin: "8px 0 0" }}>{msg}</p>}
      <label className="upload" title="Dokument hinzufügen" aria-label="Dokument hinzufügen">
        {busy ? "…" : <Icon name="plus" />}
        <input type="file" multiple onChange={onPick} disabled={busy} />
      </label>
    </div>
  );
}

function Tile({ text }) {
  const h = Math.ceil(text.length / 2);
  return <span className="tile" aria-hidden="true"><span>{text.slice(0, h)}<br />{text.slice(h)}</span></span>;
}

const style = (m) => ({ "--c": m.color, "--t": m.tint });
const dueText = (key) => {
  const d = fromKey(key);
  const day = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getDay()];
  return `Fällig ${day} ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
};

function Planner({ cloud, onLogout, today, guest }) {
  const [tab, setTab] = useState("woche");
  const [modules, setModules] = useState(initialModules);
  const [deadlines, setDeadlines] = useState(initialDeadlines);
  const [loaded, setLoaded] = useState(false);
  const [pick, setPick] = useState("");
  const [adding, setAdding] = useState(false);
  const [addingMod, setAddingMod] = useState(false);
  const [calMonth, setCalMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [sel, setSel] = useState(() => toKey(today));
  const [planDone, setPlanDone] = useState([]);
  useEffect(() => {
    if (!guest) try { const r = JSON.parse(localStorage.getItem(PLAN_KEY) || "[]"); if (Array.isArray(r)) setPlanDone(r); } catch (e) { /* ignorieren */ }
  }, []);
  const [custom, setCustom] = useState([]);
  const [addingPlan, setAddingPlan] = useState(false);
  const [planForm, setPlanForm] = useState({ topic: "", moduleId: "daprad", date: toKey(today), start: "09:00", end: "12:00" });
  const [planError, setPlanError] = useState("");
  useEffect(() => {
    if (!guest) try { const r = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); if (Array.isArray(r)) setCustom(r); } catch (e) { /* ignorieren */ }
  }, []);
  const saveCustom = (next) => { setCustom(next); if (!guest) try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(next)); } catch (e) { /* ignorieren */ } };
  const plan = useMemo(() => [...STUDY_PLAN, ...custom].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)), [custom]);
  function submitPlan(e) {
    e.preventDefault();
    if (!planForm.topic.trim()) return setPlanError("Bitte ein Thema eingeben.");
    if (!planForm.date) return setPlanError("Bitte ein Datum wählen.");
    if (!planForm.start || !planForm.end || planForm.end <= planForm.start) return setPlanError("Das Ende muss nach dem Start liegen.");
    saveCustom([...custom, { id: "c" + Date.now(), custom: true, date: planForm.date, start: planForm.start, end: planForm.end, moduleId: planForm.moduleId, topic: planForm.topic.trim() }]);
    setPlanForm({ ...planForm, topic: "" });
    setPlanError("");
    setAddingPlan(false);
  }
  const togglePlan = (id) => setPlanDone((cur) => {
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    if (!guest) try { localStorage.setItem(PLAN_KEY, JSON.stringify(next)); } catch (e) { /* ignorieren */ }
    return next;
  });
  const [confirmId, setConfirmId] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", moduleId: "wecote", due: "", weight: "" });

  useEffect(() => {
    if (cloud) {
      loadAll()
        .then((r) => {
          if (r.modules.length) { const w = withMissing(r.modules, r.deadlines); setModules(w.modules); setDeadlines(w.deadlines); }
          setLoaded(true);
        })
        .catch((e) => { console.error(e); setError("Daten konnten nicht geladen werden."); setLoaded(true); });
      return;
    }
    if (guest) { setLoaded(true); return; }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.modules) && Array.isArray(s.deadlines)) {
          const r = withMissing(s.modules, s.deadlines);
          setModules(r.modules);
          setDeadlines(r.deadlines);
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
      const t = setTimeout(() => saveAll(modules, deadlines).catch((e) => { console.error(e); setError("Speichern fehlgeschlagen: " + (e && e.message ? e.message : "unbekannter Fehler")); }), 500);
      return () => clearTimeout(t);
    }
    if (guest) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ modules, deadlines }));
    } catch (e) {
      console.error("Speichern nicht möglich", e);
    }
  }, [modules, deadlines, loaded]);

  const mod = (id) => modules.find((m) => m.id === id);
  const active = modules.filter((m) => m.active);
  const inactive = modules.filter((m) => !m.active);
  const teaching = today >= SEMESTER_START && today <= LECTURES_END;
  const split = useMemo(() => (teaching ? lecturesSplit(initialLectures, modules, today) : { today: [], later: [] }), [modules, today]);
  const list = useMemo(() => sortedDeadlines(deadlines, modules), [deadlines, modules]);
  const open = list.filter((d) => !d.done);
  const week = semesterWeek(today, SEMESTER_START);
  const upcoming = list.filter((d) => fromKey(d.due) >= today);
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
    setAdding(false);
  }

  const Lecture = ({ l }) => {
    const m = mod(l.moduleId);
    const [openPdf, setOpenPdf] = useState(false);
    return (
      <>
        <button className="row" style={style(m)} onClick={() => setOpenPdf(!openPdf)} aria-expanded={openPdf} aria-label={m.short + " Links und Dokumente anzeigen"}>
          <Tile text={m.short} />
          <span className="grow">
            <span className="title">{DAYS[l.weekday]}{l.start ? " " + l.start + (l.end ? " – " + l.end : "") : ""}</span>
            <span className="body">{m.name}{l.room ? " · " + l.room : ""}</span>
          </span>
          <Icon name={openPdf ? "down" : "arrow"} />
        </button>
        {openPdf && <div style={style(m)}><Detail m={m} cloud={cloud} /></div>}
      </>
    );
  };

  const Deadline = ({ d }) => {
    const m = mod(d.moduleId);
    return (
      <label className={"row check" + (d.done ? " done" : "")} style={style(m)}>
        <input className="box" type="checkbox" checked={d.done} onChange={() => toggle(d.id)} aria-label={d.title + " als erledigt markieren"} />
        <span className="grow">
          <span className="title">{d.title}</span>
          <span className="body"><b className="dot">{m.short}</b></span>
          <span className={"body" + (!d.done && fromKey(d.due) < today ? " late" : "")}>{dueText(d.due)}{!d.done && fromKey(d.due) < today ? " · überfällig" : ""}</span>
        </span>
        {d.weight !== null && d.weight !== "" && <span className="weight">{d.weight}%</span>}
      </label>
    );
  };

  const Session = ({ x }) => {
    const m = mod(x.moduleId);
    if (!m) return null;
    const done = planDone.includes(x.id);
    return (
      <label className={"row check" + (done ? " done" : "")} style={style(m)}>
        <input className="box" type="checkbox" checked={done} onChange={() => togglePlan(x.id)} aria-label={x.topic + " als erledigt markieren"} />
        <span className="grow">
          <span className="title">{x.topic}</span>
          <span className="body"><b className="dot">{m.short}</b> · {x.start} – {x.end}</span>
        </span>
        {x.custom && <button className="small" type="button" onClick={(ev) => { ev.preventDefault(); saveCustom(custom.filter((c) => c.id !== x.id)); }} aria-label={x.topic + " löschen"}>Löschen</button>}
      </label>
    );
  };
  const todayKey = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  const todaySessions = plan.filter((x) => x.date === todayKey);
  const futurePlan = plan.filter((x) => x.date >= todayKey);
  const days = [...new Set(futurePlan.filter((x) => mod(x.moduleId)).map((x) => x.date))];
  const homeSessions = futurePlan.filter((x) => !planDone.includes(x.id)).slice(0, 3);
  const homeDays = [...new Set(homeSessions.map((x) => x.date))];
  const nextExam = EXAMS.find((e) => e.date >= todayKey);
  const planLeft = futurePlan.filter((x) => !planDone.includes(x.id)).length;
  const daysTo = (key) => Math.round((fromKey(key) - today) / 86400000);

  const ExamCard = ({ e }) => {
    const m = mod(e.moduleId);
    const [o, setO] = useState(false);
    const n = daysTo(e.date);
    if (!m) return null;
    return (
      <>
        <button className="row" style={style(m)} onClick={() => setO(!o)} aria-expanded={o} aria-label={e.title + " Modulinformationen anzeigen"}>
          <Tile text={m.short} />
          <span className="grow">
            <span className="title">{e.title}</span>
            <span className="body">{shortDate(e.date)} · {e.start} – {e.end}</span>
            <span className="body">{e.room}</span>
          </span>
          <span className="weight">{n < 0 ? "vorbei" : n === 0 ? "heute" : "in " + n + " T."}</span>
        </button>
        {o && (
          <div className="detail examinfo" style={style(m)}>
            <dl>
              <dt>Ort und Zeit</dt><dd>{e.room}, {e.start} – {e.end}</dd>
              {(e.info || []).map(([k, v]) => (<span key={k}><dt>{k}</dt><dd>{v}</dd></span>))}
              {e.topics && (<span><dt>Inhalt laut Modulbeschrieb</dt><dd>{e.topics}</dd></span>)}
            </dl>
          </div>
        )}
      </>
    );
  };

  const Section = ({ title, action, onAction }) => (
    <div className="section">
      <h2>{title}</h2>
      {action && <button className="viewall" onClick={onAction}>{action}</button>}
    </div>
  );

  const heads = {
    woche: ["Überblick", dateText],
    deadlines: ["Deadlines", open.length + " offen, " + (list.length - open.length) + " erledigt"],
    module: ["Module", "Semesterplan HS 2026"],
    material: ["Material", "Kursunterlagen als PDF"],
    plan: ["Lernphase", planLeft + " Lernblöcke offen bis zu den Prüfungen"],
  };
  const nav = [["woche", "Überblick", "home"], ["deadlines", "Deadlines", "check"], ["module", "Module", "grid"], ["material", "Material", "file"], ["plan", "Lernphase", "book"]];

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>{heads[tab][0]}</h1>
          <p>{heads[tab][1]}</p>
        </div>
        {onLogout && <button className="iconbtn" onClick={onLogout} aria-label={guest ? "Zur Anmeldung" : "Abmelden"} title={guest ? "Zur Anmeldung" : "Abmelden"}><Icon name="out" /></button>}
      </header>
      <main className="content">
        {error && tab !== "deadlines" && <p className="error" role="alert">{error}</p>}
        {tab === "woche" && (() => {
          const y = calMonth.getFullYear(), mo = calMonth.getMonth();
          const lead = (new Date(y, mo, 1).getDay() + 6) % 7;
          const nDays = new Date(y, mo + 1, 0).getDate();
          const cells = [...Array(lead).fill(null), ...Array.from({ length: nDays }, (_, i) => toKey(new Date(y, mo, i + 1)))];
          const activeIds = new Set(active.map((m) => m.id));
          const markers = (k) => [
            ...deadlines.filter((d) => d.due === k && activeIds.has(d.moduleId)).map((d) => d.moduleId),
            ...EXAMS.filter((e) => e.date === k && !deadlines.some((d) => d.due === k && d.moduleId === e.moduleId)).map((e) => e.moduleId),
          ];
          const selDate = fromKey(sel);
          const selWd = (selDate.getDay() + 6) % 7;
          const selTeaching = selDate >= SEMESTER_START && selDate <= LECTURES_END && selWd <= 4;
          const selLectures = selTeaching ? initialLectures.filter((l) => l.weekday === selWd && activeIds.has(l.moduleId)).sort((a, b) => (a.start || "").localeCompare(b.start || "")) : [];
          const selExams = EXAMS.filter((e) => e.date === sel);
          const selDeadlines = list.filter((d) => d.due === sel && !selExams.some((e) => e.moduleId === d.moduleId));
          const selSessions = plan.filter((x) => x.date === sel);
          const nothing = !selLectures.length && !selDeadlines.length && !selExams.length && !selSessions.length;
          const monthName = calMonth.toLocaleDateString("de-CH", { month: "long", year: "numeric" });
          return (
            <>
              <div className="cal">
                <div className="calhead">
                  <button className="calnav" onClick={() => setCalMonth(new Date(y, mo - 1, 1))} aria-label="Vorheriger Monat">‹</button>
                  <b>{monthName}</b>
                  <button className="calnav" onClick={() => setCalMonth(new Date(y, mo + 1, 1))} aria-label="Nächster Monat">›</button>
                </div>
                <div className="calgrid">
                  {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((w) => <span key={w} className="calwd">{w}</span>)}
                  {cells.map((k, i) => k === null ? <span key={"e" + i} /> : (
                    <button key={k} className={"calday" + (k === sel ? " sel" : "") + (k === todayKey ? " today" : "")} onClick={() => setSel(k)} aria-label={dayLabel(k)}>
                      <span>{Number(k.slice(8))}</span>
                      <span className="dots">
                        {markers(k).slice(0, 2).map((id, j) => <i key={"d" + j} style={{ background: mod(id)?.color }} />)}
                        {plan.some((x) => x.date === k && !planDone.includes(x.id)) && <i className="todo" />}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="legend"><span><i className="ld" /> Deadline</span><span><i className="ld todo" /> Lernblock</span></div>
              </div>
              {!nothing && <Section title={(sel === todayKey ? "Heute, " : "") + dayLabel(sel)} />}
              {selExams.map((e) => <ExamCard key={e.id} e={e} />)}
              {selDeadlines.map((d) => <Deadline key={d.id} d={d} />)}
              {selLectures.map((l) => <Lecture key={l.id} l={l} />)}
              {selSessions.map((x) => <Session key={x.id} x={x} />)}
              <Section title="Nächste Deadlines" action="Alle" onAction={() => setTab("deadlines")} />
              {upcoming.length === 0 && <p className="empty">Keine kommenden Deadlines.</p>}
              {upcoming.slice(0, 3).map((d) => <Deadline key={d.id} d={d} />)}
            </>
          );
        })()}

        {tab === "deadlines" && (
          <>
            <Section title="Offen" />
            {open.length === 0 && <p className="empty">Alles erledigt.</p>}
            {open.map((d) => <Deadline key={d.id} d={d} />)}
            {list.some((d) => d.done) && <Section title="Erledigt" />}
            {list.filter((d) => d.done).map((d) => <Deadline key={d.id} d={d} />)}
            <div className="fabwrap"><button className="fab" onClick={() => setAdding(true)} aria-label="Abgabe hinzufügen" title="Abgabe hinzufügen"><Icon name="plus" /></button></div>
            {adding && (
              <div className="overlay" onClick={() => { setAdding(false); setError(""); }}>
                <div className="sheet" role="dialog" aria-label="Abgabe hinzufügen" onClick={(e) => e.stopPropagation()}>
                  <h2>Abgabe hinzufügen</h2>
            <form onSubmit={submit} noValidate className="form">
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
              <button className="btn" type="submit">Hinzufügen</button>
              <button className="btn alt" type="button" onClick={() => { setAdding(false); setError(""); }}>Abbrechen</button>
            </form>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "module" && (
          <>
            <Section title="Im Plan" />
            {active.map((m) => {
              const p = moduleProgress(deadlines, m.id);
              return (
                <div className="row stack" style={style(m)} key={m.id}>
                  <Tile text={m.short} />
                  <span className="grow">
                    <span className="title">{m.name}</span>
                    <span className="body">{p}% der Leistungsnachweise erledigt</span>
                    <span className="bar" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}><i style={{ width: p + "%" }} /></span>
                    {confirmId === m.id ? (
                      <span className="confirm" role="alertdialog" aria-label="Modul entfernen bestätigen">
                        <span className="ask">{m.short} wirklich entfernen?</span>
                        <span className="acts">
                          <button className="small" onClick={() => setConfirmId("")}>Abbrechen</button>
                          <button className="small danger" onClick={() => { setActive(m.id, false); setConfirmId(""); }}>Entfernen</button>
                        </span>
                      </span>
                    ) : (
                      <span className="foot"><button className="small" onClick={() => setConfirmId(m.id)} aria-label={m.short + " aus dem Plan entfernen"}>Entfernen</button></span>
                    )}
                  </span>
                </div>
              );
            })}
            {inactive.length > 0 && (
              <div className="fabwrap"><button className="fab" onClick={() => setAddingMod(true)} aria-label="Modul hinzufügen" title="Modul hinzufügen"><Icon name="plus" /></button></div>
            )}
            {addingMod && (
              <div className="overlay" onClick={() => setAddingMod(false)}>
                <div className="sheet" role="dialog" aria-label="Modul hinzufügen" onClick={(e) => e.stopPropagation()}>
                  <h2>Modul hinzufügen</h2>
                  <div className="form">
                    <select value={pick || inactive[0]?.id} onChange={(e) => setPick(e.target.value)} aria-label="Modul wählen">
                      {inactive.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <button className="btn" onClick={() => { addModule(); setAddingMod(false); }}>Hinzufügen</button>
                    <button className="btn alt" type="button" onClick={() => setAddingMod(false)}>Abbrechen</button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "plan" && (
          <>
            <Section title="Prüfungen" />
            {EXAMS.map((e) => <ExamCard key={e.id} e={e} />)}
            <Section title="Lernphase" />
            {days.length === 0 && <p className="empty">Die Lernphase ist abgeschlossen.</p>}
            {days.map((k) => (
              <div key={k}>
                <div className="dayhead">{k === todayKey ? "Heute, " : ""}{dayLabel(k)}</div>
                {futurePlan.filter((x) => x.date === k).map((x) => <Session key={x.id} x={x} />)}
              </div>
            ))}
            <div className="fabwrap"><button className="fab" onClick={() => setAddingPlan(true)} aria-label="Lernblock hinzufügen" title="Lernblock hinzufügen"><Icon name="plus" /></button></div>
            {addingPlan && (
              <div className="overlay" onClick={() => { setAddingPlan(false); setPlanError(""); }}>
                <div className="sheet" role="dialog" aria-label="Lernblock hinzufügen" onClick={(e) => e.stopPropagation()}>
                  <h2>Lernblock hinzufügen</h2>
                  <form onSubmit={submitPlan} noValidate className="form">
                    <label htmlFor="pthema">Thema</label>
                    <input id="pthema" type="text" value={planForm.topic} onChange={(e) => setPlanForm({ ...planForm, topic: e.target.value })} />
                    <label htmlFor="pmodul">Modul</label>
                    <select id="pmodul" value={planForm.moduleId} onChange={(e) => setPlanForm({ ...planForm, moduleId: e.target.value })}>
                      {active.map((m) => <option key={m.id} value={m.id}>{m.short}</option>)}
                    </select>
                    <label htmlFor="pdate">Datum</label>
                    <input id="pdate" type="date" value={planForm.date} onChange={(e) => setPlanForm({ ...planForm, date: e.target.value })} />
                    <div className="two">
                      <div><label htmlFor="pstart">Von</label><input id="pstart" type="time" value={planForm.start} onChange={(e) => setPlanForm({ ...planForm, start: e.target.value })} /></div>
                      <div><label htmlFor="pend">Bis</label><input id="pend" type="time" value={planForm.end} onChange={(e) => setPlanForm({ ...planForm, end: e.target.value })} /></div>
                    </div>
                    {planError && <p className="error" role="alert">{planError}</p>}
                    <button className="btn" type="submit">Hinzufügen</button>
                    <button className="btn alt" type="button" onClick={() => { setAddingPlan(false); setPlanError(""); }}>Abbrechen</button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "material" && (
          <>
            <Section title="Kursunterlagen" />
            {active.map((m) => <Material key={m.id} m={m} />)}
          </>
        )}
      </main>
      <nav className="tabs" role="tablist" aria-label="Bereiche">
        {nav.map(([k, t, ic]) => (
          <button key={k} role="tab" aria-selected={tab === k} aria-label={t} title={t} onClick={() => setTab(k)}><span className="navicon"><Icon name={ic} /></span><span className="navlabel">{t}</span></button>
        ))}
      </nav>
    </div>
  );

  function Material({ m }) {
    const [o, setO] = useState(false);
    return (
      <>
        <button className="row" style={style(m)} onClick={() => setO(!o)} aria-expanded={o}>
          <Tile text={m.short} />
          <span className="grow"><span className="title">{m.name}</span><span className="body">{(unterlagen[m.id] || []).length} PDFs</span></span>
          <Icon name={o ? "down" : "arrow"} />
        </button>
        {o && <div style={style(m)}><Detail m={m} cloud={cloud} /></div>}
      </>
    );
  }
}

const PATHS = {
  home: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  file: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  book: "M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6",
  out: "M10 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9",
};
function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

function authText(m) {
  const t = String(m || "");
  if (/invalid login credentials/i.test(t)) return "E-Mail oder Passwort stimmt nicht.";
  if (/already registered|already been registered/i.test(t)) return "Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.";
  if (/signups? not allowed|signup is disabled/i.test(t)) return "Neue Konten sind in Supabase ausgeschaltet.";
  if (/rate limit/i.test(t)) return "Zu viele Versuche. Bitte in ein paar Minuten nochmals probieren.";
  if (/not confirmed/i.test(t)) return "Bitte zuerst den Link in der E-Mail bestätigen.";
  if (/at least/i.test(t)) return "Das Passwort braucht mindestens 6 Zeichen.";
  if (/valid email|invalid format/i.test(t)) return "Bitte eine gültige E-Mail eingeben.";
  return t;
}

function Login({ onGuest }) {
  const [mode, setMode] = useState("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: "", kind: "error" });
  const up = mode === "up";
  const say = (text, kind = "error") => setMsg({ text, kind });
  function switchMode(m) { setMode(m); setMsg({ text: "", kind: "error" }); setPassword2(""); }
  async function submit(e) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return say("Bitte eine gültige E-Mail eingeben.");
    if (up && password.length < 6) return say("Das Passwort braucht mindestens 6 Zeichen.");
    if (!password) return say("Bitte das Passwort eingeben.");
    if (up && password !== password2) return say("Die beiden Passwörter sind nicht gleich.");
    setBusy(true); say("");
    try {
      if (up) {
        const r = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
        if (r.error) say(authText(r.error.message));
        else if (!r.data.session) { switchMode("in"); say("Konto erstellt. Wir haben dir eine E-Mail geschickt. Bitte bestätige sie und melde dich dann an.", "info"); }
      } else {
        const r = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (r.error) say(authText(r.error.message));
      }
    } catch (err) { say("Das hat nicht geklappt. Bitte nochmals versuchen."); }
    setBusy(false);
  }
  return (
    <div className="authpage">
      <form className="authcard" onSubmit={submit} noValidate>
        <h1>Studienplaner</h1>
        <p className="authsub">{up ? "Neues Konto erstellen" : "Bitte anmelden"}</p>
        <label htmlFor="amail">E-Mail</label>
        <input id="amail" type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="apw">Passwort</label>
        <span className="pwrow">
          <input id="apw" type={show ? "text" : "password"} name="password" autoComplete={up ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="pwtoggle" onClick={() => setShow(!show)} aria-label={show ? "Passwort verbergen" : "Passwort anzeigen"}>{show ? "Verbergen" : "Anzeigen"}</button>
        </span>
        {up && (
          <>
            <label htmlFor="apw2">Passwort wiederholen</label>
            <input id="apw2" type={show ? "text" : "password"} name="password2" autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} />
            <p className="hint">Mindestens 6 Zeichen.</p>
          </>
        )}
        {msg.text && <p className={"authmsg " + msg.kind} role="alert">{msg.text}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? "Einen Moment…" : up ? "Konto erstellen" : "Anmelden"}</button>
        <p className="switch">
          {up ? "Schon ein Konto?" : "Noch kein Konto?"}{" "}
          <button type="button" className="linkbtn" onClick={() => switchMode(up ? "in" : "up")}>{up ? "Anmelden" : "Konto erstellen"}</button>
        </p>
        <button className="btn plain" type="button" onClick={onGuest}>Ohne Anmeldung ansehen</button>
      </form>
    </div>
  );
}

export default function Page() {
  const [session, setSession] = useState(undefined);
  const [guest, setGuest] = useState(false);
  const [today, setToday] = useState(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      setToday((old) => (old && old.getTime() === t.getTime() ? old : t));
    };
    tick();
    const id = setInterval(tick, 60000);
    const onVisible = () => { if (!document.hidden) tick(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("focus", tick); };
  }, []);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!today) return null;
  if (!supabase) return <Planner cloud={false} today={today} />;
  if (session === undefined) return null;
  if (!session && guest) return <Planner key="guest" guest cloud={false} today={today} onLogout={() => setGuest(false)} />;
  if (!session) return <Login onGuest={() => setGuest(true)} />;
  return <Planner key={session.user.id} cloud today={today} onLogout={() => supabase.auth.signOut()} />;
}
