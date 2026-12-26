"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import {
  markAllNotificationsRead,
  markNotificationRead,
  notificationsFor,
  onNotificationsChange,
  ticketHref,
  unreadCount,
} from "@/lib/store"
import type { Notification, User } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function NotificationsBell({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notification[]>([])
  const [count, setCount] = useState(0)

  async function load() {
    const list = await notificationsFor(user.id)
    setItems(list.slice(0, 12))
    setCount(unreadCount(user.id))
  }

  useEffect(() => {
    load().catch(() => {
      setItems([])
      setCount(0)
    })
    return onNotificationsChange(() => {
      load().catch(() => {})
    })
  }, [user.id])

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="relative"
        onClick={() => setOpen((value) => !value)}
        aria-label="Notifications"
      >
        <Bell className="size-4" />
        Notifications
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
            {count}
          </span>
        )}
      </Button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Nouveautes</p>
            {count > 0 && (
              <button
                type="button"
                className="text-xs text-blue-700 underline"
                onClick={async () => {
                  await markAllNotificationsRead(user.id)
                  await load()
                }}
              >
                Tout marquer lu
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">Aucune notification.</p>
          ) : (
            <ul className="max-h-80 space-y-2 overflow-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={ticketHref(user.role, item.ticketId)}
                    className={`block rounded-md p-2 text-sm ${item.lu ? "bg-slate-50 text-slate-600" : "bg-blue-50 text-slate-800"}`}
                    onClick={async () => {
                      await markNotificationRead(item.id)
                      setOpen(false)
                    }}
                  >
                    <p className="font-medium">
                      #{item.ticketId} · {item.titre}
                    </p>
                    <p className="text-xs">{item.message}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {new Date(item.date).toLocaleString("fr-FR")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
