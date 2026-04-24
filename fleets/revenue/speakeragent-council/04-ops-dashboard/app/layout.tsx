import type { Metadata } from "next"
import "./globals.css"
import { ClientLayout } from "@/components/layout/client-layout"

export const metadata: Metadata = {
  title: "Speaker Agent AI — Ops Dashboard",
  description: "Operations command center for Speaker Agent AI",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
