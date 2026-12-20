"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import AppShell from "@/components/app-shell"
import TicketDetail from "@/components/ticket-detail"
import { currentUser, getTickets } from "@/lib/store"
import type { Ticket } from "@/lib/types"

export default function EmployeDetailPage() {
  const params = useParams<{ id: string }>()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [denied, setDenied] = useState(false)

  function load() {
    const user = currentUser()
    const found = getTickets().find((t) => t.id === Number(params.id)) || null
    if (!user || !found || found.auteurId !== user.id) {
      setDenied(true)
      setTicket(null)
      return
    }
    setDenied(false)
    setTicket(found)
  }

  useEffect(() => {
    load()
  }, [params.id])

  return (
    <AppShell role="employe">
      <Link href="/employe/tickets" className="mb-3 inline-block text-sm text-blue-700 underline">
        Retour a la liste
      </Link>
      {denied && <p className="rounded-md bg-red-50 p-4 text-sm text-red-700">Acces refuse a ce ticket.</p>}
      {ticket && <TicketDetail ticket={ticket} onRefresh={load} />}
    </AppShell>
  )
}
