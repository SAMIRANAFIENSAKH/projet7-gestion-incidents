"use client"

import AppShell from "@/components/app-shell"
import HistoriqueIncidents from "@/components/historique-incidents"

export default function ResponsableHistoriquePage() {
  return (
    <AppShell role="responsable">
      <HistoriqueIncidents detailBase="/responsable/tickets" />
    </AppShell>
  )
}
