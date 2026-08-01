import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Keel",
  description: "Keel app for managing your projects and tasks with your team.",
  keywords: ["Keel", "Projects Management", "Team Collaboration", "organization", "saas"],

  openGraph: {
    title: "Keel",
    description: "Keel app for managing your projects and tasks with your team.",
    url: "https://keel-lake.vercel.app",
    siteName: "Keel",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "Moroccan Arabic",
    type: "website",
  },

  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <main>{children}</main>
      </body>
    </html>
  );
}
