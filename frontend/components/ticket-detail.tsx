"use client"

import { FormEvent, useEffect, useState } from "react"
import { TicketBadges } from "@/components/ticket-badges"
import { addComment, currentUser, getComments, getEvents, markTicketNotificationsRead, userName } from "@/lib/store"
import { echeanceIso } from "@/lib/sla"
import type { Commentaire, Evenement, Ticket } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export default function TicketDetail({
  ticket,
  onRefresh,
}: {
  ticket: Ticket
  onRefresh: () => void
}) {
  const [texte, setTexte] = useState("")
  const [comments, setComments] = useState<Commentaire[]>([])
  const [events, setEvents] = useState<Evenement[]>([])

  async function loadDetail() {
    const [c, e] = await Promise.all([getComments(ticket.id), getEvents(ticket.id)])
    setComments(c)
    setEvents(e)
  }

  useEffect(() => {
    loadDetail().catch(() => {
      setComments([])
      setEvents([])
    })
    const user = currentUser()
    if (user) markTicketNotificationsRead(user.id, ticket.id).catch(() => {})
  }, [ticket.id, ticket.statut])

  async function onComment(e: FormEvent) {
    e.preventDefault()
    const user = currentUser()
    if (!user || !texte.trim()) return
    await addComment(ticket.id, user.id, texte.trim())
    setTexte("")
    await loadDetail()
    onRefresh()
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-white p-6">
        <h1 className="text-xl font-semibold">{ticket.titre}</h1>
        <p className="mt-1 text-sm text-slate-500">
          #{ticket.id} · {userName(ticket.auteurId)} · {new Date(ticket.dateCreation).toLocaleString("fr-FR")}
        </p>
        <div className="mt-3">
          <TicketBadges ticket={ticket} />
        </div>
        <p className="mt-4 whitespace-pre-wrap text-sm">{ticket.description}</p>
        <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm">
          <p className="font-medium text-slate-700">Piece jointe</p>
          {!ticket.pieceJointe ? (
            <p className="mt-1 text-slate-500">Aucune piece jointe.</p>
          ) : ticket.pieceJointe.type.startsWith("image/") ? (
            <div className="mt-2 space-y-2">
              <p>{ticket.pieceJointe.nom}</p>
              <img
                src={ticket.pieceJointe.dataUrl}
                alt={ticket.pieceJointe.nom}
                className="max-h-72 rounded-md border bg-white"
              />
            </div>
          ) : (
            <a
              href={ticket.pieceJointe.dataUrl}
              download={ticket.pieceJointe.nom}
              className="mt-1 inline-block text-blue-700 underline"
            >
              Telecharger {ticket.pieceJointe.nom}
            </a>
          )}
        </div>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Technicien</dt>
            <dd>{userName(ticket.technicienId)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Echeance SLA</dt>
            <dd>{new Date(ticket.echeance || echeanceIso(ticket)).toLocaleString("fr-FR")}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="font-semibold">Commentaires</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {comments.length === 0 && <li className="text-slate-500">Aucun commentaire.</li>}
          {comments.map((c) => (
            <li key={c.id} className="rounded-md bg-slate-50 p-3">
              <p className="text-xs text-slate-500">
                {userName(c.auteurId)} · {new Date(c.date).toLocaleString("fr-FR")}
              </p>
              <p>{c.texte}</p>
            </li>
          ))}
        </ul>
        <form onSubmit={onComment} className="mt-3 space-y-2">
          <Textarea value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Ajouter un commentaire" />
          <Button type="submit" size="sm">
            Envoyer
          </Button>
        </form>
      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="font-semibold">Historique</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {events.length === 0 && <li className="text-slate-500">Aucun evenement.</li>}
          {events.map((e) => (
            <li key={e.id}>
              {new Date(e.date).toLocaleString("fr-FR")} · {userName(e.auteurId)} · {e.action}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
