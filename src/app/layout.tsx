import "@fontsource-variable/lexend";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { DeviceSetup } from "@/components/DeviceSetup";

export const metadata: Metadata = {
  title: "Family Scorekeeper",
  description: "Keep score for family games. Works offline.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Scores", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e3ecf7" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1a30" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <DeviceSetup />
        {children}
      </body>
    </html>
  );
}
