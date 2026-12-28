// Reine Funktionen (ohne React), damit man sie einfach testen kann.

export function startOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7; // Montag = 0
  d.setDate(d.getDate() - day);
  return d;
}

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function toKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function fromKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Wochentag 0 = Montag ... 4 = Freitag
export function lecturesForWeek(lectures, modules, weekStart) {
  const active = new Set(modules.filter((m) => m.active).map((m) => m.id));
  const days = [0, 1, 2, 3, 4].map((i) => ({ date: addDays(weekStart, i), items: [] }));
  for (const l of lectures) {
    if (!active.has(l.moduleId)) continue;
    if (l.weekday >= 0 && l.weekday <= 4) days[l.weekday].items.push(l);
  }
  for (const d of days) d.items.sort((a, b) => a.start.localeCompare(b.start));
  return days;
}

export function daysLeft(dueKey, today) {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((fromKey(dueKey) - t) / 86400000);
}

export function sortedDeadlines(deadlines, modules) {
  const active = new Set(modules.filter((m) => m.active).map((m) => m.id));
  return deadlines
    .filter((d) => active.has(d.moduleId))
    .slice()
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function nextDeadline(deadlines, modules, today) {
  const todayKey = toKey(today);
  return sortedDeadlines(deadlines, modules).find((d) => !d.done && d.due >= todayKey) || null;
}

export function progress(deadlines, modules) {
  const list = sortedDeadlines(deadlines, modules);
  const done = list.filter((d) => d.done).length;
  return { done, total: list.length, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
}

// Gewichtung eines Moduls: Summe der Gewichte der Leistungsnachweise
export function weightSum(deadlines, moduleId) {
  return deadlines.filter((d) => d.moduleId === moduleId).reduce((s, d) => s + (Number(d.weight) || 0), 0);
}

export function validateDeadline(f) {
  if (!f.title || !f.title.trim()) return "Bitte einen Titel eingeben.";
  if (!f.moduleId) return "Bitte ein Modul wählen.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.due || "")) return "Bitte ein Datum wählen.";
  if (f.weight === "" || f.weight === null || f.weight === undefined) return "";
  const w = Number(f.weight);
  if (!Number.isFinite(w) || w < 0 || w > 100) return "Die Gewichtung muss zwischen 0 und 100 Prozent liegen.";
  return "";
}

// ISO-Kalenderwoche
export function weekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// Vorlesungen von heute und spaeter in der Woche (nur aktive Module)
export function lecturesSplit(lectures, modules, today) {
  const active = new Set(modules.filter((m) => m.active).map((m) => m.id));
  const wd = (today.getDay() + 6) % 7;
  const list = lectures.filter((l) => active.has(l.moduleId) && l.weekday <= 4);
  const byTime = (a, b) => a.weekday - b.weekday || (a.start || "99:99").localeCompare(b.start || "99:99");
  return {
    today: list.filter((l) => l.weekday === wd).sort(byTime),
    later: list.filter((l) => l.weekday > wd).sort(byTime),
  };
}

// Anteil der erledigten Leistungsnachweise eines Moduls, nach Gewichtung
export function moduleProgress(deadlines, moduleId) {
  const mine = deadlines.filter((d) => d.moduleId === moduleId);
  if (mine.length === 0) return 0;
  const total = mine.reduce((s, d) => s + (Number(d.weight) || 0), 0);
  if (total === 0) return Math.round((mine.filter((d) => d.done).length / mine.length) * 100);
  const done = mine.filter((d) => d.done).reduce((s, d) => s + (Number(d.weight) || 0), 0);
  return Math.round((done / total) * 100);
}

// Semesterwoche, gezaehlt ab dem Montag der ersten Semesterwoche (Beispiel: 14.9.2026 = Woche 1)
export function semesterWeek(date, semesterStart) {
  return Math.floor((startOfWeek(date) - startOfWeek(semesterStart)) / (7 * 86400000)) + 1;
}
