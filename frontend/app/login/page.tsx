"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { homeFor, login, resetDemo } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    if (!localStorage.getItem("p7_tickets")) resetDemo()
  }, [])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    if (!email || !password) {
      setError("Email et mot de passe obligatoires.")
      return
    }
    const user = login(email, password)
    if (!user) {
      setError("Email ou mot de passe incorrect.")
      return
    }
    router.push(homeFor(user.role))
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 font-bold">HD</div>
          <span className="text-lg font-semibold">HelpDesk IT</span>
        </Link>
        <div>
          <h1 className="text-4xl font-semibold leading-tight">Bienvenue sur votre espace support.</h1>
          <p className="mt-4 max-w-md text-slate-300">
            Connectez-vous pour declarer un incident, suivre vos tickets ou traiter les demandes du service informatique.
          </p>
        </div>
        <p className="text-sm text-slate-500">Acces reserve aux utilisateurs autorises.</p>
      </div>

      <div className="flex items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 lg:hidden">
            ← Retour a l'accueil
          </Link>
          <h2 className="text-2xl font-semibold text-slate-900">Connexion</h2>
          <p className="mt-1 text-sm text-slate-500">Saisissez vos identifiants pour continuer.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="prenom.nom@entreprise.ma"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Mot de passe</Label>
                <Link href="/mot-de-passe-oublie" className="text-sm text-blue-700 hover:underline">
                  Mot de passe oublie ?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Se connecter
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
