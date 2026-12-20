"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import AppShell from "@/components/app-shell"
import ClotureActions from "@/components/cloture-actions"
import TicketDetail from "@/components/ticket-detail"
import { getTickets } from "@/lib/store"
import type { Ticket } from "@/lib/types"

export default function ResponsableDetailPage() {
  const params = useParams<{ id: string }>()
  const [ticket, setTicket] = useState<Ticket | null>(null)

  function load() {
    setTicket(getTickets().find((t) => t.id === Number(params.id)) || null)
  }

  useEffect(() => {
    load()
  }, [params.id])

  return (
    <AppShell role="responsable">
      <Link href="/responsable/file" className="mb-3 inline-block text-sm text-blue-700 underline">
        Retour a la file
      </Link>
      {ticket && (
        <>
          <ClotureActions ticket={ticket} onRefresh={load} />
          <TicketDetail ticket={ticket} onRefresh={load} />
        </>
      )}
    </AppShell>
  )
}
