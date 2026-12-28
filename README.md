# WECOTE
Semesterplaner Projekt 

HSLU Studienplaner (Next.js). Start: `npm install`, dann `npm run dev`. Tests: `npm test`.
Kurs-PDFs gehören nach `public/unterlagen/<modul>/` und in `lib/unterlagen.js`.

## Supabase
- Die Tabellen kommen aus `supabase/migrations/` (Supabase GitHub-Integration wendet sie bei Push auf `main` an).
- Keys aus `.env.example` in `.env.local` (lokal) oder in die Vercel-Umgebungsvariablen eintragen.
- Ohne Keys läuft die App wie bisher mit localStorage. Mit Keys erscheint der Login, Module und Abgaben liegen in Supabase.
