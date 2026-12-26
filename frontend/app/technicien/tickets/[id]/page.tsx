"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import AppShell from "@/components/app-shell"
import TicketDetail from "@/components/ticket-detail"
import { changerStatut, currentUser, getTicket } from "@/lib/store"
import type { Statut, Ticket } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function TechnicienDetailPage() {
  const params = useParams<{ id: string }>()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [denied, setDenied] = useState(false)

  async function load() {
    const user = currentUser()
    try {
      const found = await getTicket(Number(params.id))
      if (!user || found.technicienId !== user.id) {
        setDenied(true)
        setTicket(null)
        return
      }
      setDenied(false)
      setTicket(found)
    } catch {
      setDenied(true)
      setTicket(null)
    }
  }

  useEffect(() => {
    load()
  }, [params.id])

  async function go(statut: Statut) {
    const user = currentUser()
    if (!user || !ticket) return
    await changerStatut(ticket.id, statut, user.id)
    await load()
  }

  return (
    <AppShell role="technicien">
      <Link href="/technicien/tickets" className="mb-3 inline-block text-sm text-blue-700 underline">
        Retour a la liste
      </Link>
      {denied && <p className="rounded-md bg-red-50 p-4 text-sm text-red-700">Ce ticket ne vous est pas affecte.</p>}
      {ticket && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {ticket.statut === "Affecte" && <Button onClick={() => go("En cours")}>Prendre en charge</Button>}
            {ticket.statut === "En cours" && <Button onClick={() => go("Resolu")}>Marquer resolu</Button>}
          </div>
          <TicketDetail ticket={ticket} onRefresh={load} />
        </>
      )}
    </AppShell>
  )
}
