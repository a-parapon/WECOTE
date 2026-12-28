import { createClient } from "@supabase/supabase-js";

// Projekt-Adresse und öffentlicher Schlüssel (beide sind für den Browser gedacht, keine Geheimnisse).
// Sie stehen fest im Code, damit die App unabhängig von den Vercel-Einstellungen immer dasselbe Projekt nutzt.
const url = "https://zzgviicbietfczpqanla.supabase.co";
const key = "sb_publishable_JqRLRI8zte9b9Qn60vaj_Q_XTdJkEMe";

// Login ist Standard, sobald die Supabase-Keys gesetzt sind. Mit NEXT_PUBLIC_USE_LOGIN=false läuft die App ohne Login (localStorage).
const useLogin = process.env.NEXT_PUBLIC_USE_LOGIN !== "false";
export const supabase = useLogin && url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

export async function loadAll() {
  const [m, d] = await Promise.all([
    supabase.from("modules").select("*"),
    supabase.from("deadlines").select("*"),
  ]);
  if (m.error) throw m.error;
  if (d.error) throw d.error;
  return {
    modules: m.data.map((r) => ({ id: r.id, name: r.name, short: r.short, color: r.color, tint: r.tint, active: r.active })),
    deadlines: d.data.map((r) => ({ id: r.id, moduleId: r.module_id, title: r.title, due: r.due, weight: r.weight, done: r.done })),
  };
}

export async function saveAll(modules, deadlines) {
  const mrows = modules.map((m) => ({ id: m.id, name: m.name, short: m.short, color: m.color, tint: m.tint, active: m.active }));
  const drows = deadlines.map((d) => ({ id: d.id, module_id: d.moduleId, title: d.title, due: d.due, weight: d.weight === "" ? null : d.weight, done: d.done }));
  const a = await supabase.from("modules").upsert(mrows, { onConflict: "user_id,id" });
  if (a.error) throw a.error;
  const b = await supabase.from("deadlines").upsert(drows, { onConflict: "user_id,id" });
  if (b.error) throw b.error;
  // Gelöschte Abgaben auch in der Datenbank entfernen
  const ids = drows.map((r) => r.id);
  if (ids.length) {
    const c = await supabase.from("deadlines").delete().not("id", "in", `(${ids.map((i) => `"${i}"`).join(",")})`);
    if (c.error) throw c.error;
  }
}
