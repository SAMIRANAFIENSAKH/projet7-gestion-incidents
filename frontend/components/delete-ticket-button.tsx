"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { currentUser, deleteTicket } from "@/lib/store"
import { Button } from "@/components/ui/button"

export default function DeleteTicketButton({
  ticketId,
  redirectTo,
  onDeleted,
}: {
  ticketId: number
  redirectTo?: string
  onDeleted?: () => void
}) {
  const router = useRouter()
  const [error, setError] = useState("")

  return (
    <div>
      {error && <p className="mb-2 text-sm text-red-700">{error}</p>}
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={async () => {
          const ok = window.confirm(`Supprimer le ticket #${ticketId} ? Cette action est definitive.`)
          if (!ok) return
          try {
            const user = currentUser()
            if (!user) return
            await deleteTicket(ticketId, user.id)
            if (onDeleted) onDeleted()
            if (redirectTo) router.push(redirectTo)
          } catch (err) {
            setError(err instanceof Error ? err.message : "Suppression impossible.")
          }
        }}
      >
        Supprimer
      </Button>
    </div>
  )
}
