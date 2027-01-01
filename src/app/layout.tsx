import "@fontsource-variable/fredoka";
import "@fontsource-variable/lexend";
import "@fontsource/lilita-one";
import "@fontsource/titan-one";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { DeviceSetup } from "@/components/DeviceSetup";
import { DEFAULT_THEME, themeScript } from "@/lib/theme";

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
  themeColor: DEFAULT_THEME.bar,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script may change data-theme before React starts, which is expected.
    <html lang="en-GB" data-theme={DEFAULT_THEME.id} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <DeviceSetup />
        {children}
      </body>
    </html>
  );
}
