"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import AppShell from "@/components/app-shell"
import DeleteTicketButton from "@/components/delete-ticket-button"
import { TicketBadges } from "@/components/ticket-badges"
import { currentUser, getTickets, getUsers, ticketHasUnread, userName } from "@/lib/store"
import type { Ticket } from "@/lib/types"

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [userId, setUserId] = useState<number | null>(null)

  async function load() {
    const user = currentUser()
    setUserId(user?.id ?? null)
    await getUsers()
    const list = await getTickets()
    setTickets([...list].sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()))
  }

  useEffect(() => {
    load().catch(() => setTickets([]))
  }, [])

  return (
    <AppShell role="admin">
      <h1 className="mb-2 text-xl font-semibold">Tickets</h1>
      <p className="mb-4 text-sm text-slate-500">L'administrateur peut consulter et supprimer les tickets.</p>
      {tickets.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm text-slate-500">Aucun ticket.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Auteur</th>
                <th className="px-4 py-3">Etat</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="border-t">
                  <td className="px-4 py-3 font-medium">
                    #{ticket.id} · {ticket.titre}
                    {userId && ticketHasUnread(userId, ticket.id) && (
                      <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        Nouveau
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{userName(ticket.auteurId)}</td>
                  <td className="px-4 py-3">
                    <TicketBadges ticket={ticket} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link className="text-blue-700 underline" href={`/admin/tickets/${ticket.id}`}>
                        Ouvrir
                      </Link>
                      <DeleteTicketButton ticketId={ticket.id} onDeleted={load} />
                    </div>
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
