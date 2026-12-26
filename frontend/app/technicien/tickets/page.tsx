"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import AppShell from "@/components/app-shell"
import { TicketBadges } from "@/components/ticket-badges"
import { currentUser, getNotifications, ticketHasUnread, ticketsFor } from "@/lib/store"
import { trierTicketsOuverts } from "@/lib/sla"
import type { Ticket } from "@/lib/types"

export default function TechnicienTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [userId, setUserId] = useState<number | null>(null)

  useEffect(() => {
    const user = currentUser()
    if (!user) return
    setUserId(user.id)
    Promise.all([ticketsFor(user), getNotifications()])
      .then(([list]) => setTickets(trierTicketsOuverts(list)))
      .catch(() => setTickets([]))
  }, [])

  return (
    <AppShell role="technicien">
      <h1 className="mb-4 text-xl font-semibold">Tickets qui me sont affectes</h1>
      {tickets.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm text-slate-500">Aucun ticket affecte.</p>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/technicien/tickets/${ticket.id}`}
              className="block rounded-xl border bg-white p-4 hover:border-blue-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  {ticket.titre}
                  {userId && ticketHasUnread(userId, ticket.id) && (
                    <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                      Nouveau
                    </span>
                  )}
                </p>
                <TicketBadges ticket={ticket} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  )
}
