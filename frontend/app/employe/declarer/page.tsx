"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import AppShell from "@/components/app-shell"
import { createTicket, currentUser } from "@/lib/store"
import type { PieceJointe } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const MAX_SIZE = 1.5 * 1024 * 1024

function readFile(file: File): Promise<PieceJointe> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      resolve({
        nom: file.name,
        type: file.type,
        dataUrl: String(reader.result),
      })
    reader.onerror = () => reject(new Error("Lecture du fichier impossible."))
    reader.readAsDataURL(file)
  })
}

export default function DeclarerPage() {
  const [titre, setTitre] = useState("")
  const [description, setDescription] = useState("")
  const [fichier, setFichier] = useState<File | null>(null)
  const [errors, setErrors] = useState<{ titre?: string; description?: string; fichier?: string }>({})
  const router = useRouter()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: { titre?: string; description?: string; fichier?: string } = {}
    if (!titre.trim()) next.titre = "Le titre est obligatoire."
    if (!description.trim()) next.description = "La description est obligatoire."
    if (fichier && fichier.size > MAX_SIZE) next.fichier = "La piece jointe doit faire moins de 1,5 Mo."
    setErrors(next)
    if (Object.keys(next).length) return
    const user = currentUser()
    if (!user) return
    try {
      const pieceJointe = fichier ? await readFile(fichier) : null
      const ticket = await createTicket(user.id, titre.trim(), description.trim(), pieceJointe)
      router.push(`/employe/tickets/${ticket.id}`)
    } catch (err) {
      setErrors({ fichier: err instanceof Error ? err.message : "Piece jointe impossible." })
    }
  }

  return (
    <AppShell role="employe">
      <div className="mx-auto max-w-xl rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Declarer un incident</h1>
        <p className="mt-1 text-sm text-slate-500">Les champs marques * sont obligatoires.</p>
        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titre">Titre *</Label>
            <Input id="titre" value={titre} onChange={(e) => setTitre(e.target.value)} />
            {errors.titre && <p className="text-sm text-red-600">{errors.titre}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea id="description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
            {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="piece">Piece jointe ou capture d'ecran</Label>
            <Input
              id="piece"
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFichier(e.target.files?.[0] || null)}
            />
            <p className="text-xs text-slate-500">Facultatif. Image ou PDF, 1,5 Mo maximum.</p>
            {fichier && <p className="text-sm text-slate-600">Fichier choisi : {fichier.name}</p>}
            {errors.fichier && <p className="text-sm text-red-600">{errors.fichier}</p>}
          </div>
          <Button type="submit">Envoyer le ticket</Button>
        </form>
      </div>
    </AppShell>
  )
}
