"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import AppShell from "@/components/app-shell"
import ClotureActions from "@/components/cloture-actions"
import DeleteTicketButton from "@/components/delete-ticket-button"
import TicketDetail from "@/components/ticket-detail"
import { getTickets } from "@/lib/store"
import type { Ticket } from "@/lib/types"

export default function AdminTicketDetailPage() {
  const params = useParams<{ id: string }>()
  const [ticket, setTicket] = useState<Ticket | null>(null)

  function load() {
    setTicket(getTickets().find((t) => t.id === Number(params.id)) || null)
  }

  useEffect(() => {
    load()
  }, [params.id])

  return (
    <AppShell role="admin">
      <Link href="/admin/historique" className="mb-3 inline-block text-sm text-blue-700 underline">
        Retour a l'historique
      </Link>
      {ticket && (
        <>
          <div className="mb-4 flex flex-wrap items-start gap-3">
            <ClotureActions ticket={ticket} onRefresh={load} />
            <DeleteTicketButton ticketId={ticket.id} redirectTo="/admin/tickets" />
          </div>
          <TicketDetail ticket={ticket} onRefresh={load} />
        </>
      )}
    </AppShell>
  )
}
