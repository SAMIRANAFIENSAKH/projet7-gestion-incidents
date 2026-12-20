"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { currentUser, homeFor, resetDemo } from "@/lib/store"
import type { User } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (!localStorage.getItem("p7_tickets")) resetDemo()
    setUser(currentUser())
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 font-bold">HD</div>
          <span className="text-lg font-semibold tracking-tight">HelpDesk IT</span>
        </div>
        <div className="flex gap-2">
          {user ? (
            <Button asChild>
              <Link href={homeFor(user.role)}>Mon espace</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/login">Connexion</Link>
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-blue-300">Support informatique</p>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
              Signalez un incident.
              <br />
              Suivez sa resolution.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
              Une plateforme unique pour declarer un probleme, suivre son ticket et permettre au service
              informatique de prioriser, affecter et cloturer les demandes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href={user ? homeFor(user.role) : "/login"}>Acceder a la plateforme</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-slate-600 bg-transparent text-white hover:bg-slate-800">
                <Link href="/login">Se connecter</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: "Employes", text: "Declarez un incident et consultez l'etat de vos tickets." },
              { title: "Responsable IT", text: "Priorisez, affectez et suivez les delais de resolution." },
              { title: "Techniciens", text: "Traitez les tickets qui vous sont assignes." },
              { title: "Suivi clair", text: "Chaque demande reste visible, de l'ouverture a la cloture." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                <h2 className="font-semibold text-white">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-4 border-t border-slate-800 pt-10 sm:grid-cols-3">
          {[
            { step: "01", title: "Declarer", text: "L'employe ouvre un ticket avec le probleme rencontre." },
            { step: "02", title: "Traiter", text: "Le responsable priorise, puis le technicien intervient." },
            { step: "03", title: "Cloturer", text: "Le ticket est resolu, suivi, puis cloture." },
          ].map((item) => (
            <div key={item.step}>
              <p className="text-sm font-medium text-blue-300">{item.step}</p>
              <h2 className="mt-2 font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-800 px-6 py-5 text-center text-sm text-slate-500">
        HelpDesk IT · Support informatique interne
      </footer>
    </div>
  )
}
