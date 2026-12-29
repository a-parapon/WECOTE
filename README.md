# HSLU Studienplaner

Semesterprojekt im Modul WECOTE (Web- & Communication Technologies, HS 2026).
Eine Web-App, mit der Studierende Module, Abgaben, Prüfungen und Lernblöcke an einem Ort planen.

Live: https://wecote-studienplaner.vercel.app

## Funktionen
- **Überblick:** Monatskalender mit Deadlines und Lernblöcken, nächste Deadlines
- **Deadlines:** hinzufügen, abhaken, nach Datum sortiert
- **Module:** Module aktivieren oder entfernen, Links und Dokumente pro Modul
- **Material:** Kurs-PDFs und eigene Dokumente
- **Lernphase:** Lernblöcke bis zu den Prüfungen, mit Prüfungsinformationen
- Läuft auf Handy, iPad und Laptop

## Technik
Next.js 14 (App Router), React 18, Supabase (Login und Datenbank), Hosting auf Vercel.
Die Logik (Berechnungen, Validierung) liegt in `lib/logic.js` und ist getestet.

## Lokal starten
```bash
npm install
cp .env.example .env.local   # Supabase-Werte eintragen (optional)
npm run dev                  # http://localhost:3000
```
Ohne Supabase-Werte läuft die App im lokalen Modus (Daten im Browser).

| Variable | Bedeutung |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL des Supabase-Projekts |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | öffentlicher (anon) Key des Projekts |
| `NEXT_PUBLIC_USE_LOGIN` | `false` schaltet den Login aus |

Keine geheimen Schlüssel ins Repository legen. `.env*.local` ist in `.gitignore`.

## Tests
```bash
npm test
```
10 automatische Tests für die Logik. GitHub Actions führt Tests und Build bei jedem Push und jedem Pull Request aus (`.github/workflows/test.yml`).

## Supabase
- Die Tabellen (`modules`, `lectures`, `deadlines`) und der Speicher für Material kommen aus `supabase/migrations/`. Jede Tabelle hat Row Level Security, jede Person sieht nur ihre eigenen Daten.
- Die Supabase-GitHub-Integration wendet neue Migrationen beim Push auf `main` an.
- Mit den Supabase-Werten erscheint der Login. Der Knopf «Ohne Anmeldung ansehen» zeigt die Standarddaten, ohne etwas zu speichern. Er ist nur für dieses Schulprojekt da, damit alles einfach getestet werden kann.

## Ordner
| Ordner | Inhalt |
| --- | --- |
| `app/` | Seite und Layout |
| `lib/` | Logik, Daten, Supabase-Anbindung |
| `tests/` | automatische Tests |
| `supabase/migrations/` | Datenbank-Setup |
| `public/unterlagen/<modul>/` | Kurs-PDFs, aufgelistet in `lib/unterlagen.js` |

## Arbeitsweise
Änderungen kommen auf einen eigenen Branch und über einen Pull Request nach `main`. Commit-Nachrichten beschreiben, was sich ändert. Vercel Hobby erlaubt nur Commits des Konto-Inhabers, deshalb stammen alle Commits von `a-parapon`.
