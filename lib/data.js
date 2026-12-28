// Daten aus Google Calendar "Studium" und den Kursunterlagen HS 2026.
// weight: null = Gewichtung in den Unterlagen nicht angegeben.
// DEMO_TODAY wird nur noch von den Tests verwendet. Die App nutzt das echte heutige Datum.
export const DEMO_TODAY = new Date(2026, 10, 9);
// Letzter Vorlesungstag im HS 2026 (danach vorlesungsfreie Zeit und Prüfungen)
export const LECTURES_END = new Date(2026, 11, 18);
export const SEMESTER_START = new Date(2026, 8, 14);

export const ILIAS_URL = "https://ilias.hslu.ch";

// Zoom-Links pro Modul. Leer lassen, wenn noch kein Link bekannt ist.
const zoom = {
  wecote: "https://hslu.zoom.us/j/68292591513?pwd=xFflGWnqgBqugX7BEnmlhZUmuRgNlW.1",
  protea: "https://hslu.zoom.us/j/68292591513?pwd=xFflGWnqgBqugX7BEnmlhZUmuRgNlW.1",
  damaba: "https://hslu.zoom.us/j/68292591513?pwd=xFflGWnqgBqugX7BEnmlhZUmuRgNlW.1",
  coneba: "https://hslu.zoom.us/j/66206887769?pwd=C3bw6LL4Ok3fGljVZwr06mSDaYtACu.1",
  coms: "https://hslu.zoom.us/j/68292591513?pwd=xFflGWnqgBqugX7BEnmlhZUmuRgNlW.1",
  daprad: "https://hslu.zoom.us/j/68292591513?pwd=xFflGWnqgBqugX7BEnmlhZUmuRgNlW.1",
};

export const initialModules = [
  { id: "wecote", name: "Web- & Communication Technologies", short: "WECOTE", color: "#2563eb", tint: "#e8effe", active: true, zoom: zoom.wecote },
  { id: "protea", name: "Projekt- und Teamarbeit", short: "PROTEA", color: "#0f766e", tint: "#dff3f0", active: true, zoom: zoom.protea },
  { id: "damaba", name: "Data Management Basics", short: "DAMABA", color: "#7c3aed", tint: "#efe6fe", active: true, zoom: zoom.damaba },
  { id: "coneba", name: "Computer and Network Basics", short: "CONEBA", color: "#c2410c", tint: "#fdebdd", active: true, zoom: zoom.coneba },
  { id: "coms", name: "Conflict Management Strategies", short: "COMS", color: "#be185d", tint: "#fce7f1", active: true, zoom: zoom.coms },
  { id: "daprad", name: "Data, Algorithms & Programming Advanced", short: "DAPRAD", color: "#a16207", tint: "#fbf0d0", active: true, zoom: zoom.daprad },
];

// weekday: 0 = Montag ... 4 = Freitag. Quelle: Google Calendar "Studium" (Stundenplan).
export const initialLectures = [
  { id: "l1", moduleId: "daprad", weekday: 0, start: "09:05", end: "11:25", room: "I.S1A_430", online: false },
  { id: "l2", moduleId: "wecote", weekday: 0, start: "12:50", end: "15:10", room: "I.S1A_304", online: false },
  { id: "l3", moduleId: "coneba", weekday: 0, start: "15:30", end: "17:50", room: "I.S1A_203", online: false },
  { id: "l4", moduleId: "coms", weekday: 0, start: "18:30", end: "20:50", room: "Online", online: true },
  { id: "l5", moduleId: "daprad", weekday: 1, start: "09:05", end: "11:25", room: "I.S1A_431", online: false },
  { id: "l6", moduleId: "protea", weekday: 1, start: "12:50", end: "15:10", room: "I.S1A_431", online: false },
  { id: "l7", moduleId: "damaba", weekday: 1, start: "15:30", end: "17:50", room: "I.S1A_431", online: false },
];

// Quelle: Google Calendar "Studium" und Einfuehrungsfolien der Module. weight null = nicht angegeben.
export const initialDeadlines = [
  { id: "d1", moduleId: "protea", title: "Abgabe Problemdefinition", due: "2026-10-13", weight: null, done: false },
  { id: "d2", moduleId: "coneba", title: "Gruppenbildung für LN1", due: "2026-11-01", weight: null, done: false },
  { id: "d3", moduleId: "protea", title: "Ergebnisse der Literaturrecherche", due: "2026-11-06", weight: null, done: false },
  { id: "d4", moduleId: "coneba", title: "Abgabe der Präsentation (Gruppe)", due: "2026-11-14", weight: 20, done: false },
  { id: "d5", moduleId: "damaba", title: "Zwischenprüfung, schriftlich", due: "2026-11-17", weight: 40, done: false },
  { id: "d6", moduleId: "coneba", title: "Lab vor Ort", due: "2026-11-23", weight: 10, done: false },
  { id: "d7", moduleId: "damaba", title: "Mini-Projekt Teil 1", due: "2026-11-24", weight: null, done: false },
  { id: "d8", moduleId: "damaba", title: "Mini-Projekt Teil 2", due: "2026-12-01", weight: null, done: false },
  { id: "d9", moduleId: "coms", title: "Gruppenpräsentation und Dokument", due: "2026-12-07", weight: 50, done: false },
  { id: "d10", moduleId: "wecote", title: "Projektpräsentation und Bericht", due: "2026-12-14", weight: 50, done: false },
  { id: "d11", moduleId: "coms", title: "Individuelle Präsentation und Reflexion", due: "2026-12-14", weight: 50, done: false },
  { id: "d12", moduleId: "protea", title: "Abschlussbericht", due: "2026-12-28", weight: 50, done: false },
  { id: "d13", moduleId: "daprad", title: "Prüfung, 09:30 bis 11:30", due: "2027-01-19", weight: null, done: false },
  { id: "d14", moduleId: "coneba", title: "Prüfung, 09:30 bis 10:30", due: "2027-01-21", weight: 70, done: false },
  { id: "d15", moduleId: "damaba", title: "Prüfung, 14:00 bis 15:00", due: "2027-01-28", weight: null, done: false },
];
