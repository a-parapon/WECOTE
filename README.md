# WECOTE
Semesterplaner Projekt 

HSLU Studienplaner (Next.js). Start: `npm install`, dann `npm run dev`. Tests: `npm test`.
Kurs-PDFs liegen in `public/unterlagen/<modul>/` und sind in `lib/unterlagen.js` aufgelistet.

## Supabase
- Die Tabellen kommen aus `supabase/migrations/` (Supabase GitHub-Integration wendet sie bei Push auf `main` an).
- Keys aus `.env.example` in `.env.local` (lokal) oder in die Vercel-Umgebungsvariablen eintragen.
- Mit den Supabase-Keys erscheint der Login, Module und Abgaben liegen dann in Supabase. Der Knopf "Ohne Anmeldung ansehen" zeigt die Standarddaten, ohne etwas zu speichern. `NEXT_PUBLIC_USE_LOGIN=false` schaltet den Login aus.
