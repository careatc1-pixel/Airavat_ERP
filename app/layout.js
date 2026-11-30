import "./globals.css";

export const metadata = { title: "Airavat Group ERP", description: "Airavat Group Intranet System", icons: { icon: "/logo.png" } };

export default function RootLayout({ children }) {
  return (
    <html lang="en"><body>{children}</body></html>
  );
}
