import { supabase } from "./cloud";

// Eigene Unterlagen: mit Login in Supabase Storage, sonst lokal im Browser (IndexedDB).
const BUCKET = "material";
export const MAX_MB = 20;

function db() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("studienplaner-files", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
function tx(mode, fn) {
  return db().then((d) => new Promise((resolve, reject) => {
    const t = d.transaction("files", mode);
    const out = fn(t.objectStore("files"));
    t.oncomplete = () => resolve(out && "result" in out ? out.result : undefined);
    t.onerror = () => reject(t.error);
  }));
}

async function uid() {
  const { data } = await supabase.auth.getUser();
  return data.user.id;
}

export async function listFiles(moduleId, cloud) {
  if (cloud) {
    const base = (await uid()) + "/" + moduleId;
    const { data, error } = await supabase.storage.from(BUCKET).list(base);
    if (error) throw error;
    const names = (data || []).filter((f) => f.name && f.id).map((f) => f.name);
    if (!names.length) return [];
    const signed = await supabase.storage.from(BUCKET).createSignedUrls(names.map((n) => base + "/" + n), 3600);
    if (signed.error) throw signed.error;
    return names.map((n, i) => ({ name: n, url: signed.data[i].signedUrl }));
  }
  const d = await db();
  return new Promise((resolve, reject) => {
    const out = [];
    const req = d.transaction("files").objectStore("files").openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return resolve(out);
      if (String(c.key).startsWith(moduleId + "/")) out.push({ name: String(c.key).slice(moduleId.length + 1), url: URL.createObjectURL(c.value) });
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

export async function uploadFile(moduleId, file, cloud) {
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(file.name + " ist grösser als " + MAX_MB + " MB.");
  if (cloud) {
    const path = (await uid()) + "/" + moduleId + "/" + file.name.replace(/[^\w.\- ()]/g, "_");
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true });
    if (error) throw error;
    return;
  }
  await tx("readwrite", (s) => s.put(file, moduleId + "/" + file.name));
}

export async function deleteFile(moduleId, name, cloud) {
  if (cloud) {
    const { error } = await supabase.storage.from(BUCKET).remove([(await uid()) + "/" + moduleId + "/" + name]);
    if (error) throw error;
    return;
  }
  await tx("readwrite", (s) => s.delete(moduleId + "/" + name));
}
