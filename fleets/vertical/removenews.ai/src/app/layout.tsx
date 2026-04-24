import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RemoveNews AI — Get Bad News Removed Free",
  description:
    "We write the article removal request and find the editor's direct email — free, in 60 seconds. Powered by Reputation Resolutions.",
  openGraph: {
    title: "RemoveNews AI — Get Bad News Removed Free",
    description:
      "We write the article removal request and find the editor's direct email — free, in 60 seconds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream text-text-primary font-sans">
        {children}
      </body>
    </html>
  );
}
