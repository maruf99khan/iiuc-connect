import type { Metadata, Viewport } from "next";

import { Plus_Jakarta_Sans, Geist } from "next/font/google";

import { NavDirection } from "@/components/motion/flow";
import { PointerGlow } from "@/components/motion/primitives";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

import "./globals.css";
import "./studio.css";
import { DisplayPreferences } from "@/components/shell/display-controls";
import { cn } from "@/lib/ui/cn";

const geist = Geist({subsets:['latin'],variable:'--font-geist'});

/** Self-hosted by Next at build time; the variable font keeps this to one small file. */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://iiuc-connect.vercel.app"),
  title: {
    default: "IIUC Connect",
    template: "%s · IIUC Connect",
  },
  description:
    "A verified alumni and professional network for International Islamic University Chittagong.",
  openGraph: {
    type: "website",
    siteName: "IIUC Connect",
    title: "IIUC Connect",
    description:
      "A verified alumni and professional network for International Islamic University Chittagong.",
    images: [
      {
        url: "/icons/icon-512.png",
        width: 512,
        height: 512,
        alt: "IIUC Connect",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "IIUC Connect",
    description:
      "A verified alumni and professional network for International Islamic University Chittagong.",
    images: ["/icons/icon-512.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
  themeColor: "#061713",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", jakarta.variable, "font-sans", geist.variable)}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <DisplayPreferences />
        {children}
        <PointerGlow />
        <NavDirection />
        <SmoothScroll />
      </body>
    </html>
  );
}
