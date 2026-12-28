import { Inter } from "next/font/google";

import { Navigation } from "../components/navigation";

// If loading a variable font, you don't need to specify the font weight
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

import "./globals.css";
import { Analytics } from "../components/analytics";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={inter.className}>
      <body>
        <Navigation />
        {children}

        <footer className="footerFooter" />
        <Analytics />
      </body>
    </html>
  );
}
