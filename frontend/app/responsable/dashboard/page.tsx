"use client"

import { useEffect, useState } from "react"
import AppShell from "@/components/app-shell"
import { stats } from "@/lib/store"

export default function DashboardPage() {
  const [data, setData] = useState({ ouverts: 0, critiques: 0, retards: 0 })

  useEffect(() => {
    stats().then(setData).catch(() => setData({ ouverts: 0, critiques: 0, retards: 0 }))
  }, [])

  const cards = [
    { label: "Tickets ouverts", value: data.ouverts },
    { label: "Critiques ouverts", value: data.critiques },
    { label: "Ouverts en retard SLA", value: data.retards },
  ]

  return (
    <AppShell role="responsable">
      <h1 className="mb-4 text-xl font-semibold">Statistiques</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold">{card.value}</p>
          </div>
        ))}
      </div>
    </AppShell>
  )
}
