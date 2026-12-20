"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import DeleteTicketButton from "@/components/delete-ticket-button"
import { TicketBadges } from "@/components/ticket-badges"
import { currentUser, getEvents, getTickets, ticketHasUnread, userName } from "@/lib/store"
import type { Ticket } from "@/lib/types"

export default function HistoriqueIncidents({
  detailBase,
  canDelete = false,
}: {
  detailBase: string
  canDelete?: boolean
}) {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [userId, setUserId] = useState<number | null>(null)

  function load() {
    const user = currentUser()
    setUserId(user?.id ?? null)
    const list = [...getTickets()].sort(
      (a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime(),
    )
    setTickets(list)
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <h1 className="mb-2 text-xl font-semibold">Historique des incidents</h1>
      <p className="mb-4 text-sm text-slate-500">
        Tous les tickets, y compris les tickets resolus et clotures.
      </p>
      {tickets.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm text-slate-500">Aucun incident dans l'historique.</p>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const events = getEvents().filter((e) => e.ticketId === ticket.id)
            return (
              <div key={ticket.id} className="rounded-xl border bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      #{ticket.id} · {ticket.titre}
                      {userId && ticketHasUnread(userId, ticket.id) && (
                        <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                          Nouveau
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {userName(ticket.auteurId)} · {new Date(ticket.dateCreation).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <TicketBadges ticket={ticket} />
                </div>
                <ul className="mt-3 space-y-1 text-sm text-slate-600">
                  {events.length === 0 && <li>Aucun evenement.</li>}
                  {events.map((e) => (
                    <li key={e.id}>
                      {new Date(e.date).toLocaleString("fr-FR")} · {userName(e.auteurId)} · {e.action}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center gap-3">
                  <Link className="text-sm text-blue-700 underline" href={`${detailBase}/${ticket.id}`}>
                    Ouvrir le ticket
                  </Link>
                  {canDelete && <DeleteTicketButton ticketId={ticket.id} onDeleted={load} />}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
