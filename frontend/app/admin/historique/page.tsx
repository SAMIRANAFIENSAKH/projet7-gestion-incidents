"use client"

import AppShell from "@/components/app-shell"
import HistoriqueIncidents from "@/components/historique-incidents"

export default function AdminHistoriquePage() {
  return (
    <AppShell role="admin">
      <HistoriqueIncidents detailBase="/admin/tickets" canDelete />
    </AppShell>
  )
}
