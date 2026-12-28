import "./globals.css";

export const metadata = {
  title: "HSLU Studienplaner",
  description: "Semesterplan, Deadlines und Kursunterlagen an einem Ort",
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
