import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";

import { ThemeProvider } from "@/components/platform/theme-provider";
import { BRAND_COLORS } from "@/platform/brand";
import { startupImages } from "@/platform/pwa/startup-images";

import "./globals.css";

const interTight = Inter_Tight({ subsets: ["latin", "cyrillic"], variable: "--font-inter-tight" });

export const metadata: Metadata = {
  title: "HUB",
  description: "Private personal app launcher.",
  robots: { index: false, follow: false },
  // Opened from the home screen, iPhone and iPad show HUB as its own app.
  appleWebApp: {
    capable: true,
    title: "HUB",
    statusBarStyle: "default",
    // A launch screen instead of a blank one while the first page loads.
    startupImage: startupImages(),
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND_COLORS.light.background },
    { media: "(prefers-color-scheme: dark)", color: BRAND_COLORS.dark.background },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // next-themes sets the theme class before hydration, so the mismatch is expected.
    <html lang="en" className={interTight.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          {/* HUB is a phone app: on wider screens it stays phone-width, centred. */}
          <div className="relative mx-auto min-h-dvh w-full max-w-md overflow-x-clip bg-background md:border-x md:shadow-overlay">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
