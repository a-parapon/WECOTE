// Lernplan 29.12.2026 bis 28.01.2027. Grundlage: Prüfungstermine und Termine im Google Calendar "Studium".
// Sonntage sind frei (Familientag), ebenso Neujahr. Am Prüfungstag und am Tag davor nur leichte Blöcke.
export const EXAMS = [
  { id: "e1", moduleId: "daprad", title: "Prüfung DAPRAD", date: "2027-01-19", start: "09:30", end: "11:30", room: "I.S1A_220", note: "Schriftlich, ein handgeschriebenes A4-Blatt erlaubt", info: [["Modul","I.BA_DAPRAD.26, 6 ECTS, Deutsch"],["Verantwortlich","Philipp Toggweiler"],["Prüfung","Schriftlich, Einzelprüfung, 2 Stunden, 100 %, nicht elektronisch"],["Hilfsmittel","Ein handgeschriebenes A4-Blatt (Angabe aus deinem Kalender)"],["Voraussetzung","DAPRBA bestanden"]], topics: "Objektorientierte Programmierung mit Java: Klassen, Objekte, Vererbung, Polymorphie, Interfaces, Collections (List, Set, Map), Exception Handling, Algorithmen und Datenstrukturen, Tests und Codequalität." },
  { id: "e2", moduleId: "coneba", title: "Prüfung CONEBA", date: "2027-01-21", start: "09:30", end: "10:30", room: "I.S12_003", note: "Elektronisch", info: [["Modul","I.BA_CONEBA.25, 3 ECTS, Deutsch"],["Verantwortlich","Radwan Eskhita"],["Prüfung","Schriftlich, Einzelprüfung, 1 Stunde, 70 %, elektronisch"],["Weitere Leistungen","Gruppenarbeit 20 %, Labor vor Ort 10 %"],["Hilfsmittel","Nicht im Modulbeschrieb. Der Beschrieb verweist auf SW01."]], topics: "Computerarchitektur und Hardware, Betriebssysteme und Zahlensysteme, Virtualisierung und Cloud, Netzwerke (Grundlagen, Komponenten, Adressierung, Schichtenmodell, Wireless und IoT, Sicherheit), digitale Transformation, Datenschutz und IT-Compliance." },
  { id: "e3", moduleId: "damaba", title: "Prüfung DAMABA", date: "2027-01-28", start: "14:00", end: "15:00", room: "I.S1A_MAX", note: "Schriftlich", info: [["Modul","I.BA_DAMABA_MM.26, 3 ECTS, Deutsch"],["Verantwortlich","Benjamin Emmenegger"],["Prüfung","Schriftlich, Einzelprüfung, 1 Stunde, 60 %, nicht elektronisch"],["Zwischenprüfung","Im Semester, 40 %, ca. 40 Minuten"],["Hilfsmittel","Nicht im Modulbeschrieb"]], topics: "Datenbankmodelle, relationales Modell, ER-Modellierung, Normalisierung (1NF bis BCNF), SQL (SELECT, JOINs, GROUP BY, INSERT, UPDATE, DELETE), DBMS und ACID, NoSQL." },
];

export const STUDY_PLAN = [
 {
  "id": "2026-12-29am",
  "date": "2026-12-29",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Objekte, Klassen und Klassendefinitionen (Notes 01 und 02, Übungen 1 und 2)"
 },
 {
  "id": "2026-12-29pm",
  "date": "2026-12-29",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Computerarchitektur und digitale Grundlagen (SW01 bis SW03)"
 },
 {
  "id": "2026-12-30am",
  "date": "2026-12-30",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Objektinteraktion (Notes 03, Übung 3)"
 },
 {
  "id": "2026-12-30pm",
  "date": "2026-12-30",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Betriebssysteme und Virtualisierung (SW04)"
 },
 {
  "id": "2026-12-31am",
  "date": "2026-12-31",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Collections: ArrayList (Notes 04 und 05, Übungen 4 und 5)"
 },
 {
  "id": "2027-01-02am",
  "date": "2027-01-02",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "HashSet und HashMap (Notes 06, Übung 6)"
 },
 {
  "id": "2027-01-04am",
  "date": "2027-01-04",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Arrays, Klassenmethoden, Klassenvariablen und Konstanten (Übungen 7 und 8)"
 },
 {
  "id": "2027-01-04pm",
  "date": "2027-01-04",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "Datenbankmodelle und Grundbegriffe (SW01 bis SW03)"
 },
 {
  "id": "2027-01-05am",
  "date": "2027-01-05",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Mid Term Check mit Lösungen durchgehen"
 },
 {
  "id": "2027-01-05pm",
  "date": "2027-01-05",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Netzwerkmodelle und Zahlensysteme (SW05)"
 },
 {
  "id": "2027-01-06am",
  "date": "2027-01-06",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Vererbung (Notes 07, Übung 9)"
 },
 {
  "id": "2027-01-06pm",
  "date": "2027-01-06",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "ER-Modellierung (SW04 bis SW06)"
 },
 {
  "id": "2027-01-07am",
  "date": "2027-01-07",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Abstrakte Klassen und Interfaces (Notes 08, Übungen 10 und 11)"
 },
 {
  "id": "2027-01-08am",
  "date": "2027-01-08",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Exception-Handling und String-Formatierung"
 },
 {
  "id": "2027-01-08pm",
  "date": "2027-01-08",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "Relationales Modell und Normalisierung (SW07, SW08)"
 },
 {
  "id": "2027-01-09am",
  "date": "2027-01-09",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Alle Learning Checks 1 bis 5 wiederholen"
 },
 {
  "id": "2027-01-11am",
  "date": "2027-01-11",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "DAPRAD Summary lesen und Lücken markieren"
 },
 {
  "id": "2027-01-11pm",
  "date": "2027-01-11",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Routing, Layer 3 (SW06)"
 },
 {
  "id": "2027-01-12am",
  "date": "2027-01-12",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Mock Exam 1 unter Prüfungsbedingungen lösen (2 Std.)"
 },
 {
  "id": "2027-01-12pm",
  "date": "2027-01-12",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Transportschicht, Layer 4 (SW07)"
 },
 {
  "id": "2027-01-13am",
  "date": "2027-01-13",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Mock Exam 1 korrigieren und Fehler notieren"
 },
 {
  "id": "2027-01-13pm",
  "date": "2027-01-13",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Netzwerksicherheit (SW08)"
 },
 {
  "id": "2027-01-14am",
  "date": "2027-01-14",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Mock Exam 2 unter Prüfungsbedingungen lösen (2 Std.)"
 },
 {
  "id": "2027-01-14pm",
  "date": "2027-01-14",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "IoT, Wireless, Digitale Transformation und Datenschutz (SW12 bis SW14)"
 },
 {
  "id": "2027-01-15am",
  "date": "2027-01-15",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Mock Exam 2 korrigieren und Fehler notieren"
 },
 {
  "id": "2027-01-15pm",
  "date": "2027-01-15",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Probeprüfung 1 lösen (60 Min.) und korrigieren"
 },
 {
  "id": "2027-01-16am",
  "date": "2027-01-16",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Handgeschriebenes A4-Blatt für die Prüfung schreiben"
 },
 {
  "id": "2027-01-18am",
  "date": "2027-01-18",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "daprad",
  "topic": "Leichte Wiederholung der Kernthemen, früh Schluss machen"
 },
 {
  "id": "2027-01-19pm",
  "date": "2027-01-19",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "coneba",
  "topic": "Probeprüfung 2 lösen (60 Min.), Cheat Sheet und Abkürzungen"
 },
 {
  "id": "2027-01-20am",
  "date": "2027-01-20",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "coneba",
  "topic": "Leichte Wiederholung der Kernthemen"
 },
 {
  "id": "2027-01-21pm",
  "date": "2027-01-21",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "SQL Grundlagen und Cheatsheets (SW06, SW09)"
 },
 {
  "id": "2027-01-22am",
  "date": "2027-01-22",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "damaba",
  "topic": "SQL: Joins, Gruppen, Subqueries (SW07, SW09)"
 },
 {
  "id": "2027-01-22pm",
  "date": "2027-01-22",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "Mini-Projekt durchgehen und SQL üben"
 },
 {
  "id": "2027-01-23am",
  "date": "2027-01-23",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "damaba",
  "topic": "DBMS-Aufbau, Transaktionen und NoSQL (SW14)"
 },
 {
  "id": "2027-01-25am",
  "date": "2027-01-25",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "damaba",
  "topic": "Zusammenfassung und Summary Landscape lesen"
 },
 {
  "id": "2027-01-25pm",
  "date": "2027-01-25",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "Probeprüfung mit Lösungen lösen"
 },
 {
  "id": "2027-01-26am",
  "date": "2027-01-26",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "damaba",
  "topic": "Probeprüfung korrigieren und Lücken füllen"
 },
 {
  "id": "2027-01-26pm",
  "date": "2027-01-26",
  "start": "14:00",
  "end": "16:30",
  "moduleId": "damaba",
  "topic": "Alte Prüfungen (MEP) lösen"
 },
 {
  "id": "2027-01-27am",
  "date": "2027-01-27",
  "start": "09:00",
  "end": "12:00",
  "moduleId": "damaba",
  "topic": "Fehlerliste durchgehen"
 },
 {
  "id": "2027-01-28am",
  "date": "2027-01-28",
  "start": "09:00",
  "end": "11:30",
  "moduleId": "damaba",
  "topic": "Leichte Wiederholung der Kernthemen"
 }
];
