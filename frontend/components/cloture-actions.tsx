"use client"

import { useState } from "react"
import { cloturer, currentUser } from "@/lib/store"
import type { Ticket } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function ClotureActions({
  ticket,
  onRefresh,
}: {
  ticket: Ticket
  onRefresh: () => void
}) {
  const [error, setError] = useState("")

  if (ticket.statut === "Cloture") {
    return <p className="mb-4 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">Ticket cloture.</p>
  }

  if (ticket.statut !== "Resolu") {
    return (
      <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
        La cloture est possible seulement apres resolution du ticket.
      </p>
    )
  }

  return (
    <div className="mb-4">
      {error && <p className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <Button
        onClick={async () => {
          try {
            const user = currentUser()
            if (!user) return
            await cloturer(ticket.id, user.id)
            setError("")
            onRefresh()
          } catch (err) {
            setError(err instanceof Error ? err.message : "Cloture impossible")
          }
        }}
      >
        Cloturer le ticket
      </Button>
    </div>
  )
}
