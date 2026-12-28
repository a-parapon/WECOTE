# WECOTE
Semesterplaner Projekt 

HSLU Studienplaner (Next.js). Start: `npm install`, dann `npm run dev`. Tests: `npm test`.
Kurs-PDFs gehören nach `public/unterlagen/<modul>/` und in `lib/unterlagen.js`.

## Supabase
- Die Tabellen kommen aus `supabase/migrations/` (Supabase GitHub-Integration wendet sie bei Push auf `main` an).
- Keys aus `.env.example` in `.env.local` (lokal) oder in die Vercel-Umgebungsvariablen eintragen.
- Standard: kein Login, die Daten bleiben im Browser (localStorage). Nur mit `NEXT_PUBLIC_USE_LOGIN=true` und den Keys erscheint der Login, dann liegen Module und Abgaben in Supabase.
