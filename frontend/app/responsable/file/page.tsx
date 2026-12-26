"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import AppShell from "@/components/app-shell"
import { TicketBadges } from "@/components/ticket-badges"
import { affecter, currentUser, getTickets, getUsers, setPriorite, ticketHasUnread, userName } from "@/lib/store"
import { trierTicketsOuverts } from "@/lib/sla"
import type { Priorite, Ticket, User } from "@/lib/types"

export default function FileResponsablePage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [techniciens, setTechniciens] = useState<User[]>([])
  const [userId, setUserId] = useState<number | null>(null)

  async function load() {
    const user = currentUser()
    setUserId(user?.id ?? null)
    const [list, users] = await Promise.all([getTickets(), getUsers()])
    setTechniciens(users.filter((u) => u.role === "technicien"))
    setTickets(trierTicketsOuverts(list.filter((t) => t.statut !== "Cloture")))
  }

  useEffect(() => {
    load().catch(() => setTickets([]))
  }, [])

  return (
    <AppShell role="responsable">
      <h1 className="mb-4 text-xl font-semibold">File des tickets</h1>
      {tickets.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm text-slate-500">Aucun ticket a traiter.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-3 py-3">Ticket</th>
                <th className="px-3 py-3">Auteur</th>
                <th className="px-3 py-3">Etat / SLA</th>
                <th className="px-3 py-3">Priorite</th>
                <th className="px-3 py-3">Technicien</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="border-t align-top">
                  <td className="px-3 py-3 font-medium">
                    {ticket.titre}
                    {userId && ticketHasUnread(userId, ticket.id) && (
                      <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        Nouveau
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">{userName(ticket.auteurId)}</td>
                  <td className="px-3 py-3">
                    <TicketBadges ticket={ticket} />
                  </td>
                  <td className="px-3 py-3">
                    <select
                      className="rounded border px-2 py-1"
                      value={ticket.priorite}
                      onChange={async (e) => {
                        const user = currentUser()
                        if (!user) return
                        await setPriorite(ticket.id, e.target.value as Priorite, user.id)
                        await load()
                      }}
                    >
                      <option>Critique</option>
                      <option>Haute</option>
                      <option>Normale</option>
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      className="rounded border px-2 py-1"
                      value={ticket.technicienId ?? ""}
                      onChange={async (e) => {
                        if (!e.target.value) return
                        const user = currentUser()
                        if (!user) return
                        await affecter(ticket.id, Number(e.target.value), user.id)
                        await load()
                      }}
                    >
                      <option value="">Choisir</option>
                      {techniciens.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.prenom} {t.nom}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <Link className="text-blue-700 underline" href={`/responsable/tickets/${ticket.id}`}>
                      Ouvrir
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
