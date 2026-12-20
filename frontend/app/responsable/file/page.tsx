"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import AppShell from "@/components/app-shell"
import { TicketBadges } from "@/components/ticket-badges"
import { affecter, currentUser, getTickets, getUsers, setPriorite, ticketHasUnread, userName } from "@/lib/store"
import { trierTicketsOuverts } from "@/lib/sla"
import type { Priorite, Ticket } from "@/lib/types"

export default function FileResponsablePage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [userId, setUserId] = useState<number | null>(null)
  const techniciens = getUsers().filter((u) => u.role === "technicien")

  function load() {
    const user = currentUser()
    setUserId(user?.id ?? null)
    const ouverts = getTickets().filter((t) => t.statut !== "Cloture")
    setTickets(trierTicketsOuverts(ouverts))
  }

  useEffect(() => {
    load()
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
                      onChange={(e) => {
                        const user = currentUser()
                        if (!user) return
                        setPriorite(ticket.id, e.target.value as Priorite, user.id)
                        load()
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
                      onChange={(e) => {
                        if (!e.target.value) return
                        const user = currentUser()
                        if (!user) return
                        affecter(ticket.id, Number(e.target.value), user.id)
                        load()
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
