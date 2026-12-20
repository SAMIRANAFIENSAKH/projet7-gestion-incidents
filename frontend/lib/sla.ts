import type { Priorite, Ticket } from "./types"

export const SLA_HEURES: Record<Priorite, number> = {
  Critique: 4,
  Haute: 8,
  Normale: 24,
}

export function echeanceIso(ticket: Ticket): string {
  const start = new Date(ticket.dateCreation).getTime()
  return new Date(start + SLA_HEURES[ticket.priorite] * 60 * 60 * 1000).toISOString()
}

export function etatSla(ticket: Ticket, now = new Date()): string {
  if (ticket.slaFige) return ticket.slaFige

  const echeance = new Date(echeanceIso(ticket)).getTime()
  const t = now.getTime()

  if (ticket.statut === "Resolu" || ticket.statut === "Cloture") {
    const resolu = ticket.dateResolution ? new Date(ticket.dateResolution).getTime() : t
    return resolu <= echeance ? "Resolu a temps" : "Resolu hors delai"
  }

  if (t > echeance) return "En retard"
  if (echeance - t <= 60 * 60 * 1000) return "A echeance sous 1 h"
  return "Dans le delai"
}

export function slaClass(etat: string): string {
  if (etat === "En retard" || etat === "Resolu hors delai") return "bg-red-100 text-red-800"
  if (etat === "A echeance sous 1 h") return "bg-orange-100 text-orange-800"
  if (etat === "Resolu a temps") return "bg-green-100 text-green-800"
  return "bg-emerald-50 text-emerald-800"
}

export function prioriteClass(priorite: Priorite): string {
  if (priorite === "Critique") return "bg-red-600 text-white"
  if (priorite === "Haute") return "bg-orange-500 text-white"
  return "bg-slate-500 text-white"
}

export function trierTicketsOuverts(tickets: Ticket[]): Ticket[] {
  const poids: Record<Priorite, number> = { Critique: 0, Haute: 1, Normale: 2 }
  return [...tickets].sort((a, b) => {
    const pa = poids[a.priorite] - poids[b.priorite]
    if (pa !== 0) return pa
    return new Date(echeanceIso(a)).getTime() - new Date(echeanceIso(b)).getTime()
  })
}
