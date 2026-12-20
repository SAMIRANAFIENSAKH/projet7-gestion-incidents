import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "HelpDesk IT",
  description: "Plateforme de gestion des incidents informatiques",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
