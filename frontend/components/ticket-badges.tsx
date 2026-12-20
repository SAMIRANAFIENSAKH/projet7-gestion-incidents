import { etatSla, prioriteClass, slaClass } from "@/lib/sla"
import type { Ticket } from "@/lib/types"

export function TicketBadges({ ticket }: { ticket: Ticket }) {
  const sla = etatSla(ticket)
  return (
    <div className="flex flex-wrap gap-2">
      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{ticket.statut}</span>
      <span className={`rounded-full px-2 py-0.5 text-xs ${prioriteClass(ticket.priorite)}`}>{ticket.priorite}</span>
      <span className={`rounded-full px-2 py-0.5 text-xs ${slaClass(sla)}`}>{sla}</span>
    </div>
  )
}
