"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { resetPassword } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (!email || !password || !confirm) {
      setError("Tous les champs sont obligatoires.")
      return
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caracteres.")
      return
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.")
      return
    }
    const ok = await resetPassword(email, password)
    if (!ok) {
      setError("Aucun compte ne correspond a cet email.")
      return
    }
    setSuccess("Mot de passe mis a jour. Vous pouvez vous connecter.")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
        <Link href="/login" className="text-sm text-slate-500 hover:underline">
          ← Retour a la connexion
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">Reinitialiser le mot de passe</h1>
        <p className="mt-1 text-sm text-slate-500">Indiquez votre email et choisissez un nouveau mot de passe.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {success && <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Nouveau mot de passe</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirmer le mot de passe</Label>
            <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">
            Enregistrer le nouveau mot de passe
          </Button>
        </form>
      </div>
    </div>
  )
}
