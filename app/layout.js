import "./globals.css";
import { Inter, Playfair_Display } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans"
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display"
});

export const metadata = {
  title: "Nomichi Trip Desk",
  description:
    "Trips crafted by Nomichi — explore open journeys and send your enquiry in minutes."
};

export const viewport = {
  themeColor: "#1C1B1A"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-cream-100 text-ink-500">{children}</body>
    </html>
  );
}
