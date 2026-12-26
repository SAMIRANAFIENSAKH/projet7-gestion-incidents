"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { currentUser, homeFor, loadLookups, logout } from "@/lib/store"
import type { Role, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import NotificationsBell from "@/components/notifications-bell"

const NAV: Record<Role, { href: string; label: string }[]> = {
  employe: [
    { href: "/employe/declarer", label: "Declarer" },
    { href: "/employe/tickets", label: "Mes tickets" },
  ],
  technicien: [{ href: "/technicien/tickets", label: "Tickets affectes" }],
  responsable: [
    { href: "/responsable/file", label: "File a traiter" },
    { href: "/responsable/dashboard", label: "Statistiques" },
    { href: "/responsable/historique", label: "Historique" },
  ],
  admin: [
    { href: "/admin", label: "Utilisateurs" },
    { href: "/admin/tickets", label: "Tickets" },
    { href: "/admin/historique", label: "Historique" },
  ],
}

export default function AppShell({
  role,
  children,
}: {
  role: Role | Role[]
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()
  const pathname = usePathname()
  const allowed = Array.isArray(role) ? role : [role]

  useEffect(() => {
    const session = currentUser()
    if (!session) {
      router.replace("/login")
      return
    }
    if (!allowed.includes(session.role)) {
      router.replace(homeFor(session.role))
      return
    }
    setUser(session)
    loadLookups()
  }, [router, allowed.join(",")])

  if (!user) return <div className="p-8 text-sm text-slate-500">Chargement...</div>

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-lg font-semibold text-blue-700">HelpDesk IT</p>
            <p className="text-xs text-slate-500">
              {user.prenom} {user.nom} · {user.role}
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            {NAV[user.role].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  (item.href === "/admin"
                    ? pathname === "/admin"
                    : item.href === "/admin/tickets"
                      ? pathname.startsWith("/admin/tickets")
                      : pathname.startsWith(item.href))
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <NotificationsBell user={user} />
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await logout()
                router.push("/login")
              }}
            >
              Deconnexion
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  )
}
