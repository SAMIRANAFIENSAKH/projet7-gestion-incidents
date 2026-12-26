"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import AppShell from "@/components/app-shell"
import { TicketBadges } from "@/components/ticket-badges"
import { currentUser, getNotifications, ticketHasUnread, ticketsFor } from "@/lib/store"
import type { Ticket } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function EmployeTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [userId, setUserId] = useState<number | null>(null)

  useEffect(() => {
    const user = currentUser()
    if (!user) return
    setUserId(user.id)
    Promise.all([ticketsFor(user), getNotifications()])
      .then(([list]) => setTickets(list))
      .catch(() => setTickets([]))
  }, [])

  return (
    <AppShell role="employe">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Mes tickets</h1>
        <Button asChild>
          <Link href="/employe/declarer">Nouveau ticket</Link>
        </Button>
      </div>
      {tickets.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm text-slate-500">Aucun ticket pour le moment.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Etat</th>
                <th className="px-4 py-3">Cree le</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="border-t">
                  <td className="px-4 py-3 font-medium">
                    {ticket.titre}
                    {userId && ticketHasUnread(userId, ticket.id) && (
                      <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        Nouveau
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <TicketBadges ticket={ticket} />
                  </td>
                  <td className="px-4 py-3">{new Date(ticket.dateCreation).toLocaleString("fr-FR")}</td>
                  <td className="px-4 py-3">
                    <Link className="text-blue-700 underline" href={`/employe/tickets/${ticket.id}`}>
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  )
}
