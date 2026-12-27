import type { Commentaire, Evenement, Notification, PieceJointe, Priorite, Role, Statut, Ticket, User } from "./types"

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
const SESSION_KEY = "p7_session"
const TOKEN_KEY = "p7_token"
const NOTIFS_EVENT = "p7-notifs"

let usersCache: User[] = []
let notificationsCache: Notification[] = []

type SessionUser = Omit<User, "password"> & { password?: string }

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || "Erreur API.")
  }
  return data as T
}

function emitNotifs() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTIFS_EVENT))
  }
}

export function onNotificationsChange(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(NOTIFS_EVENT, callback)
  return () => window.removeEventListener(NOTIFS_EVENT, callback)
}

export async function login(email: string, password: string): Promise<User | null> {
  try {
    const data = await api<{ token: string; user: User }>("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(SESSION_KEY, JSON.stringify(data.user))
    return data.user
  } catch {
    return null
  }
}

export async function requestPasswordReset(email: string) {
  await api("/api/password-reset", {
    method: "POST",
    body: JSON.stringify({ email }),
  })
}

export async function confirmPasswordReset(token: string, password: string) {
  await api("/api/password-reset/confirm", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  })
}

export async function logout() {
  try {
    await api("/api/logout", { method: "POST" })
  } catch {
    // session locale quand meme effacee
  }
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem(TOKEN_KEY)
}

export function currentUser(): User | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(SESSION_KEY)
  return raw ? (JSON.parse(raw) as User) : null
}

export function homeFor(role: Role): string {
  if (role === "employe") return "/employe/tickets"
  if (role === "technicien") return "/technicien/tickets"
  if (role === "responsable") return "/responsable/file"
  return "/admin"
}

export function ticketHref(role: Role, ticketId: number): string {
  if (role === "employe") return `/employe/tickets/${ticketId}`
  if (role === "technicien") return `/technicien/tickets/${ticketId}`
  if (role === "responsable") return `/responsable/tickets/${ticketId}`
  return `/admin/tickets/${ticketId}`
}

export async function getUsers(): Promise<User[]> {
  const data = await api<{ users: User[] }>("/api/users")
  usersCache = data.users
  return usersCache
}

export function userName(id: number | null): string {
  if (!id) return "Non affecte"
  const user = usersCache.find((u) => u.id === id)
  return user ? `${user.prenom} ${user.nom}` : `#${id}`
}

export async function createUser(data: {
  nom: string
  prenom: string
  email: string
  password: string
  role: Role
}): Promise<User> {
  const result = await api<{ user: User }>("/api/users", {
    method: "POST",
    body: JSON.stringify(data),
  })
  return result.user
}

export async function getTickets(): Promise<Ticket[]> {
  const data = await api<{ tickets: Ticket[] }>("/api/tickets")
  return data.tickets
}

export async function getTicket(id: number): Promise<Ticket> {
  const data = await api<{ ticket: Ticket }>(`/api/tickets/${id}`)
  return data.ticket
}

export async function ticketsFor(_user: User): Promise<Ticket[]> {
  return getTickets()
}

export async function createTicket(
  _auteurId: number,
  titre: string,
  description: string,
  pieceJointe: PieceJointe | null = null,
): Promise<Ticket> {
  const data = await api<{ ticket: Ticket }>("/api/tickets", {
    method: "POST",
    body: JSON.stringify({ titre, description, pieceJointe }),
  })
  return data.ticket
}

export async function setPriorite(id: number, priorite: Priorite, _auteurId: number) {
  await api(`/api/tickets/${id}/priority`, {
    method: "PATCH",
    body: JSON.stringify({ priorite }),
  })
}

export async function affecter(id: number, technicienId: number, _auteurId: number) {
  await api(`/api/tickets/${id}/assign`, {
    method: "PATCH",
    body: JSON.stringify({ technicienId }),
  })
}

export async function changerStatut(id: number, statut: Statut, _auteurId: number) {
  await api(`/api/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ statut }),
  })
}

export async function cloturer(id: number, _auteurId: number) {
  await api(`/api/tickets/${id}/close`, { method: "POST", body: JSON.stringify({}) })
}

export async function deleteTicket(id: number, _auteurId: number) {
  await api(`/api/tickets/${id}`, { method: "DELETE" })
}

export async function getComments(ticketId?: number): Promise<Commentaire[]> {
  if (!ticketId) return []
  const data = await api<{ commentaires?: Commentaire[]; comments?: Commentaire[] }>(
    `/api/tickets/${ticketId}/comments`,
  )
  return data.comments || data.commentaires || []
}

export async function addComment(ticketId: number, _auteurId: number, texte: string) {
  await api(`/api/tickets/${ticketId}/comments`, {
    method: "POST",
    body: JSON.stringify({ texte }),
  })
}

export async function getEvents(ticketId?: number): Promise<Evenement[]> {
  if (!ticketId) return []
  const data = await api<{ historique?: Evenement[]; history?: Evenement[] }>(`/api/tickets/${ticketId}/history`)
  return data.history || data.historique || []
}

export async function getHistorique(): Promise<Ticket[]> {
  const data = await api<{ tickets: Ticket[] }>("/api/historique")
  return data.tickets
}

export async function stats() {
  return api<{ ouverts: number; critiques: number; retards: number }>("/api/stats")
}

export async function getNotifications(): Promise<Notification[]> {
  const data = await api<{ notifications: Notification[] }>("/api/notifications")
  notificationsCache = data.notifications
  return notificationsCache
}

export async function notificationsFor(userId: number): Promise<Notification[]> {
  const items = await getNotifications()
  return items
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function unreadCount(userId: number): number {
  return notificationsCache.filter((n) => n.userId === userId && !n.lu).length
}

export function ticketHasUnread(userId: number, ticketId: number): boolean {
  return notificationsCache.some((n) => n.userId === userId && n.ticketId === ticketId && !n.lu)
}

export async function markNotificationRead(id: number) {
  await api(`/api/notifications/${id}/lu`, { method: "PATCH", body: JSON.stringify({}) })
  notificationsCache = notificationsCache.map((n) => (n.id === id ? { ...n, lu: true } : n))
  emitNotifs()
}

export async function markAllNotificationsRead(userId: number) {
  await api("/api/notifications/tout-lu", { method: "POST", body: JSON.stringify({}) })
  notificationsCache = notificationsCache.map((n) => (n.userId === userId ? { ...n, lu: true } : n))
  emitNotifs()
}

export async function markTicketNotificationsRead(_userId: number, ticketId: number) {
  await api(`/api/tickets/${ticketId}/notifications-lues`, { method: "POST", body: JSON.stringify({}) })
  notificationsCache = notificationsCache.map((n) => (n.ticketId === ticketId ? { ...n, lu: true } : n))
  emitNotifs()
}

export async function loadLookups() {
  await Promise.all([getUsers().catch(() => []), getNotifications().catch(() => [])])
}

export type { SessionUser }
