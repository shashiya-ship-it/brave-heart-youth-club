
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brave Heart Youth Club Wegalla",
  description:
    "Brave Heart Youth Club Wegalla - එකමුතුකමෙන්, සහයෝගයෙන් ශක්තිමත් සමාජයක් ගොඩනගමු.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
