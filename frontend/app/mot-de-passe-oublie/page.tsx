"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { confirmPasswordReset, requestPasswordReset } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ForgotPasswordPage() {
  const [token, setToken] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1))
    setToken(params.get("token") ?? "")
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSuccess("")
    if (token && password !== confirm) {
      setError("Les mots de passe ne correspondent pas.")
      return
    }

    setPending(true)
    try {
      if (token) {
        await confirmPasswordReset(token, password)
        window.history.replaceState(null, "", window.location.pathname)
        setToken("")
        setPassword("")
        setConfirm("")
        setSuccess("Mot de passe mis à jour. Tu peux te reconnecter.")
      } else {
        await requestPasswordReset(email)
        setSuccess("Si un compte correspond à cette adresse, un lien de récupération sera envoyé.")
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Une erreur est survenue.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
        <Link href="/login" className="text-sm text-slate-500 hover:underline">
          ← Retour à la connexion
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">Réinitialiser le mot de passe</h1>
        <p className="mt-1 text-sm text-slate-500">
          {token ? "Choisis ton nouveau mot de passe." : "Saisis l’adresse associée à ton compte."}
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
          {token ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="password">Nouveau mot de passe</Label>
                <Input id="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirmer le mot de passe</Label>
                <Input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="email">Adresse e-mail</Label>
              <Input id="email" type="email" autoComplete="email" maxLength={160} required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          )}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "En cours…" : token ? "Enregistrer" : "Envoyer un lien"}
          </Button>
        </form>
      </div>
    </div>
  )
}
