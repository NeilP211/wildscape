import type { Metadata, Viewport } from "next";
import { Anton, Oswald, Archivo, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { SwRegister } from "@/components/sw-register";
import { CommandPalette } from "@/components/command-palette";
import { AmbientScene } from "@/components/ambient-scene";

const poster = Anton({
  weight: "400",
  variable: "--font-poster-family",
  subsets: ["latin"],
  display: "swap",
});
const display = Oswald({
  variable: "--font-display-family",
  subsets: ["latin"],
  display: "swap",
});
const sans = Archivo({
  variable: "--font-sans-family",
  subsets: ["latin"],
  display: "swap",
});
const mono = JetBrains_Mono({
  variable: "--font-mono-stack",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wildscape.example"),
  title: {
    default: "Wildscape - Explore America's wild places",
    template: "%s - Wildscape",
  },
  description:
    "Discover, understand, and plan trips to America's national parks, monuments, seashores, and preserves, with live weather, alerts, wildlife, and trails woven together.",
  applicationName: "Wildscape",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    title: "Wildscape",
    description:
      "Explore America's national parks, monuments, seashores, and preserves with live conditions and real data.",
    siteName: "Wildscape",
  },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe3" },
    { media: "(prefers-color-scheme: dark)", color: "#121611" },
  ],
};

// Set the theme class before hydration to avoid a flash of the wrong theme.
const noFlashScript = `(function(){try{var t=localStorage.getItem('wildscape-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${poster.variable} ${display.variable} ${sans.variable} ${mono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <Script id="theme-init" strategy="beforeInteractive">
          {noFlashScript}
        </Script>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-ink"
        >
          Skip to content
        </a>
        <AmbientScene />
        <Providers>
          <SwRegister />
          <CommandPalette />
          <SiteNav />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
