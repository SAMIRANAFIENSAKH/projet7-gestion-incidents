"use client"

import { FormEvent, useEffect, useState } from "react"
import AppShell from "@/components/app-shell"
import { createUser, getUsers } from "@/lib/store"
import type { Role, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ROLES: { value: Role; label: string }[] = [
  { value: "employe", label: "Employe" },
  { value: "technicien", label: "Technicien" },
  { value: "responsable", label: "Responsable IT" },
  { value: "admin", label: "Administrateur" },
]

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [prenom, setPrenom] = useState("")
  const [nom, setNom] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>("employe")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  async function load() {
    setUsers(await getUsers())
  }

  useEffect(() => {
    load().catch(() => setUsers([]))
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (!prenom.trim() || !nom.trim() || !email.trim() || !password) {
      setError("Tous les champs sont obligatoires.")
      return
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caracteres.")
      return
    }
    try {
      await createUser({ prenom, nom, email, password, role })
      setPrenom("")
      setNom("")
      setEmail("")
      setPassword("")
      setRole("employe")
      setSuccess("Utilisateur ajoute.")
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ajout impossible.")
    }
  }

  return (
    <AppShell role="admin">
      <h1 className="mb-4 text-xl font-semibold">Gestion des utilisateurs</h1>

      <div className="mb-6 rounded-xl border bg-white p-6">
        <h2 className="font-semibold">Ajouter un utilisateur</h2>
        <form onSubmit={onSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 md:col-span-2">{error}</p>}
          {success && <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 md:col-span-2">{success}</p>}
          <div className="space-y-2">
            <Label htmlFor="prenom">Prenom</Label>
            <Input id="prenom" value={prenom} onChange={(e) => setPrenom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nom">Nom</Label>
            <Input id="nom" value={nom} onChange={(e) => setNom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="role">Role</Label>
            <select
              id="role"
              className="h-9 w-full rounded-md border px-3 text-sm"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
            >
              {ROLES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <Button type="submit">Ajouter l'utilisateur</Button>
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3">
                  {u.prenom} {u.nom}
                </td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{ROLES.find((r) => r.value === u.role)?.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  )
}
