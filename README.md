# WECOTE
Semesterplaner Projekt 

HSLU Studienplaner (Next.js). Start: `npm install`, dann `npm run dev`. Tests: `npm test`.
Kurs-PDFs gehören nach `public/unterlagen/<modul>/` und in `lib/unterlagen.js`.

## Aufgabe für Nassim: Supabase

Branch `supabase`. Ziel: Login und Datenbank statt localStorage.

- Supabase-Projekt anlegen, Tabellen für Module, Vorlesungen und Abgaben (Deadlines) erstellen.
- Login (E-Mail und Passwort) einbauen.
- `app/page.js` und `lib/data.js` so anpassen, dass die Daten aus Supabase kommen.
- Datenschutz kurz klären: welche Daten werden gespeichert, wo liegen sie.
- Keys nicht ins Repo, sondern in `.env.local` (steht in `.gitignore`).
- Vor dem Push `npm test` laufen lassen.
