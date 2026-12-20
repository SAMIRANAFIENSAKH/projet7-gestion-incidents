import type { Commentaire, Evenement, Notification, PieceJointe, Priorite, Role, Statut, Ticket, User } from "./types"
import { etatSla } from "./sla"

const USERS_KEY = "p7_users"
const TICKETS_KEY = "p7_tickets"
const COMMENTS_KEY = "p7_comments"
const EVENTS_KEY = "p7_events"
const NOTIFS_KEY = "p7_notifications"
const SESSION_KEY = "p7_session"
const NOTIFS_EVENT = "p7-notifs"

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString()
}

const seedUsers: User[] = [
  { id: 1, nom: "Dupont", prenom: "Marie", email: "employe@demo.local", password: "demo123", role: "employe" },
  { id: 2, nom: "Alaoui", prenom: "Sara", email: "employe2@demo.local", password: "demo123", role: "employe" },
  { id: 3, nom: "Benali", prenom: "Karim", email: "technicien@demo.local", password: "demo123", role: "technicien" },
  { id: 4, nom: "Idrissi", prenom: "Nadia", email: "technicien2@demo.local", password: "demo123", role: "technicien" },
  { id: 5, nom: "Mansouri", prenom: "Leila", email: "responsable@demo.local", password: "demo123", role: "responsable" },
  { id: 6, nom: "Admin", prenom: "IT", email: "admin@demo.local", password: "demo123", role: "admin" },
]

const seedTickets: Ticket[] = [
  {
    id: 1,
    titre: "VPN inaccessible",
    description: "Le client VPN affiche un echec d'authentification depuis ce matin.",
    statut: "En cours",
    priorite: "Haute",
    auteurId: 1,
    technicienId: 3,
    dateCreation: hoursAgo(3),
    dateResolution: null,
    slaFige: null,
  },
  {
    id: 2,
    titre: "Panne messagerie globale",
    description: "Plusieurs employes ne peuvent plus envoyer de mails.",
    statut: "Ouvert",
    priorite: "Critique",
    auteurId: 2,
    technicienId: null,
    dateCreation: hoursAgo(5),
    dateResolution: null,
    slaFige: null,
  },
  {
    id: 3,
    titre: "Imprimante salle 204",
    description: "Bourrage papier recurrent.",
    statut: "Resolu",
    priorite: "Normale",
    auteurId: 1,
    technicienId: 3,
    dateCreation: hoursAgo(10),
    dateResolution: hoursAgo(2),
    slaFige: "Resolu a temps",
    pieceJointe: null,
  },
  {
    id: 99,
    titre: "Compte messagerie bloque",
    description: "Le compte a ete deverrouille puis le ticket a ete cloture.",
    statut: "Cloture",
    priorite: "Haute",
    auteurId: 2,
    technicienId: 3,
    dateCreation: hoursAgo(30),
    dateResolution: hoursAgo(26),
    slaFige: "Resolu a temps",
    pieceJointe: null,
  },
  {
    id: 4,
    titre: "Ecran bleu poste 42",
    description: "Le PC redemarre en boucle.",
    statut: "Affecte",
    priorite: "Normale",
    auteurId: 1,
    technicienId: 4,
    dateCreation: hoursAgo(2),
    dateResolution: null,
    slaFige: null,
  },
]

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  const raw = localStorage.getItem(key)
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback))
    return fallback
  }
  return JSON.parse(raw) as T
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
  if (key === NOTIFS_KEY && typeof window !== "undefined") {
    window.dispatchEvent(new Event(NOTIFS_EVENT))
  }
}

export function onNotificationsChange(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(NOTIFS_EVENT, callback)
  return () => window.removeEventListener(NOTIFS_EVENT, callback)
}

export function resetDemo() {
  write(USERS_KEY, seedUsers)
  write(TICKETS_KEY, seedTickets)
  write(COMMENTS_KEY, [])
  write(EVENTS_KEY, [
    { id: 1, ticketId: 1, auteurId: 5, action: "Ticket affecte a Karim Benali", date: hoursAgo(2.5) },
    { id: 2, ticketId: 1, auteurId: 3, action: "Statut passe a En cours", date: hoursAgo(2) },
    { id: 3, ticketId: 99, auteurId: 2, action: "Ticket declare", date: hoursAgo(30) },
    { id: 4, ticketId: 99, auteurId: 5, action: "Ticket affecte a Karim Benali", date: hoursAgo(29) },
    { id: 5, ticketId: 99, auteurId: 3, action: "Statut passe a Resolu", date: hoursAgo(26) },
    { id: 6, ticketId: 99, auteurId: 5, action: "Ticket cloture", date: hoursAgo(25) },
  ])
  write(NOTIFS_KEY, [])
  seedNotificationsFromEvents()
}

export function getUsers(): User[] {
  return read(USERS_KEY, seedUsers)
}

export function getTickets(): Ticket[] {
  const tickets = read(TICKETS_KEY, seedTickets)
  if (!tickets.some((t) => t.id === 99)) {
    const demo = seedTickets.find((t) => t.id === 99)
    if (demo) {
      tickets.push(demo)
      write(TICKETS_KEY, tickets)
      const events = getEvents()
      if (!events.some((e) => e.ticketId === 99)) {
        write(EVENTS_KEY, [
          ...events,
          { id: nextId(events), ticketId: 99, auteurId: 2, action: "Ticket declare", date: hoursAgo(30) },
          { id: nextId(events) + 1, ticketId: 99, auteurId: 5, action: "Ticket cloture", date: hoursAgo(25) },
        ])
      }
    }
  }
  return tickets
}

export function getComments(): Commentaire[] {
  return read(COMMENTS_KEY, [])
}

export function getEvents(): Evenement[] {
  return read(EVENTS_KEY, [])
}

function seedNotificationsFromEvents() {
  const tickets = getTickets()
  const events = getEvents()
  const notifications: Notification[] = []
  for (const event of events) {
    const ticket = tickets.find((t) => t.id === event.ticketId)
    if (!ticket) continue
    const recipients = recipientsFor(ticket, event.auteurId)
    for (const userId of recipients) {
      notifications.push({
        id: nextId(notifications),
        userId,
        ticketId: ticket.id,
        titre: ticket.titre,
        message: event.action,
        date: event.date,
        lu: false,
      })
    }
  }
  write(NOTIFS_KEY, notifications)
}

export function getNotifications(): Notification[] {
  if (typeof window === "undefined") return []
  const raw = localStorage.getItem(NOTIFS_KEY)
  if (!raw) {
    seedNotificationsFromEvents()
  }
  return read(NOTIFS_KEY, [])
}

export function notificationsFor(userId: number): Notification[] {
  return getNotifications()
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function unreadCount(userId: number): number {
  return notificationsFor(userId).filter((n) => !n.lu).length
}

export function ticketHasUnread(userId: number, ticketId: number): boolean {
  return getNotifications().some((n) => n.userId === userId && n.ticketId === ticketId && !n.lu)
}

export function markNotificationRead(id: number) {
  const notifications = getNotifications().map((n) => (n.id === id ? { ...n, lu: true } : n))
  write(NOTIFS_KEY, notifications)
}

export function markAllNotificationsRead(userId: number) {
  const notifications = getNotifications().map((n) => (n.userId === userId ? { ...n, lu: true } : n))
  write(NOTIFS_KEY, notifications)
}

export function markTicketNotificationsRead(userId: number, ticketId: number) {
  const notifications = getNotifications().map((n) =>
    n.userId === userId && n.ticketId === ticketId ? { ...n, lu: true } : n,
  )
  write(NOTIFS_KEY, notifications)
}

export function ticketHref(role: Role, ticketId: number): string {
  if (role === "employe") return `/employe/tickets/${ticketId}`
  if (role === "technicien") return `/technicien/tickets/${ticketId}`
  if (role === "responsable") return `/responsable/tickets/${ticketId}`
  return `/admin/tickets/${ticketId}`
}

export function login(email: string, password: string): User | null {
  const user =
    getUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password) || null
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

export function resetPassword(email: string, newPassword: string): boolean {
  const users = getUsers()
  const index = users.findIndex((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (index < 0) return false
  users[index] = { ...users[index], password: newPassword }
  write(USERS_KEY, users)
  return true
}

export function createUser(data: {
  nom: string
  prenom: string
  email: string
  password: string
  role: Role
}): User {
  const users = getUsers()
  const email = data.email.trim().toLowerCase()
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("Cet email est deja utilise.")
  }
  const user: User = {
    id: nextId(users),
    nom: data.nom.trim(),
    prenom: data.prenom.trim(),
    email,
    password: data.password,
    role: data.role,
  }
  users.push(user)
  write(USERS_KEY, users)
  return user
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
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

function nextId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

function recipientsFor(ticket: Ticket, actorId: number): number[] {
  const ids = new Set<number>()
  ids.add(ticket.auteurId)
  if (ticket.technicienId) ids.add(ticket.technicienId)
  for (const user of getUsers()) {
    if (user.role === "responsable" || user.role === "admin") ids.add(user.id)
  }
  ids.delete(actorId)
  return [...ids]
}

function notifyTicket(ticket: Ticket, actorId: number, message: string) {
  const notifications = getNotifications()
  const date = new Date().toISOString()
  for (const userId of recipientsFor(ticket, actorId)) {
    notifications.push({
      id: nextId(notifications),
      userId,
      ticketId: ticket.id,
      titre: ticket.titre,
      message,
      date,
      lu: false,
    })
  }
  write(NOTIFS_KEY, notifications)
}

function addEvent(ticketId: number, auteurId: number, action: string) {
  const events = getEvents()
  events.push({ id: nextId(events), ticketId, auteurId, action, date: new Date().toISOString() })
  write(EVENTS_KEY, events)
}

export function createTicket(
  auteurId: number,
  titre: string,
  description: string,
  pieceJointe: PieceJointe | null = null,
): Ticket {
  const tickets = getTickets()
  const ticket: Ticket = {
    id: nextId(tickets),
    titre,
    description,
    statut: "Ouvert",
    priorite: "Normale",
    auteurId,
    technicienId: null,
    dateCreation: new Date().toISOString(),
    dateResolution: null,
    slaFige: null,
    pieceJointe,
  }
  tickets.push(ticket)
  write(TICKETS_KEY, tickets)
  const action = pieceJointe ? `Ticket declare avec piece jointe ${pieceJointe.nom}` : "Ticket declare"
  addEvent(ticket.id, auteurId, action)
  notifyTicket(ticket, auteurId, action)
  return ticket
}

export function updateTicket(id: number, patch: Partial<Ticket>, auteurId: number, action: string) {
  const tickets = getTickets().map((t) => (t.id === id ? { ...t, ...patch } : t))
  write(TICKETS_KEY, tickets)
  addEvent(id, auteurId, action)
  const updated = tickets.find((t) => t.id === id)
  if (updated) notifyTicket(updated, auteurId, action)
}

export function setPriorite(id: number, priorite: Priorite, auteurId: number) {
  updateTicket(id, { priorite }, auteurId, `Priorite changee en ${priorite}`)
}

export function affecter(id: number, technicienId: number, auteurId: number) {
  const tech = getUsers().find((u) => u.id === technicienId)
  updateTicket(
    id,
    { technicienId, statut: "Affecte" },
    auteurId,
    `Ticket affecte a ${tech ? `${tech.prenom} ${tech.nom}` : technicienId}`,
  )
}

export function changerStatut(id: number, statut: Statut, auteurId: number) {
  const ticket = getTickets().find((t) => t.id === id)
  if (!ticket) return
  const patch: Partial<Ticket> = { statut }
  if (statut === "Resolu") {
    const dateResolution = new Date().toISOString()
    patch.dateResolution = dateResolution
    patch.slaFige = etatSla({ ...ticket, statut: "Resolu", dateResolution })
  }
  updateTicket(id, patch, auteurId, `Statut passe a ${statut}`)
}

export function cloturer(id: number, auteurId: number) {
  const ticket = getTickets().find((t) => t.id === id)
  if (!ticket || ticket.statut !== "Resolu") {
    throw new Error("La cloture est possible seulement si le ticket est Resolu.")
  }
  updateTicket(id, { statut: "Cloture" }, auteurId, "Ticket cloture")
}

export function deleteTicket(id: number, auteurId: number) {
  const actor = getUsers().find((u) => u.id === auteurId)
  if (!actor || actor.role !== "admin") {
    throw new Error("Seul l'administrateur peut supprimer un ticket.")
  }
  const ticket = getTickets().find((t) => t.id === id)
  if (!ticket) throw new Error("Ticket introuvable.")
  write(
    TICKETS_KEY,
    getTickets().filter((t) => t.id !== id),
  )
  write(
    COMMENTS_KEY,
    getComments().filter((c) => c.ticketId !== id),
  )
  write(
    EVENTS_KEY,
    getEvents().filter((e) => e.ticketId !== id),
  )
  write(
    NOTIFS_KEY,
    getNotifications().filter((n) => n.ticketId !== id),
  )
}

export function addComment(ticketId: number, auteurId: number, texte: string) {
  const comments = getComments()
  comments.push({
    id: nextId(comments),
    ticketId,
    auteurId,
    texte,
    date: new Date().toISOString(),
  })
  write(COMMENTS_KEY, comments)
  addEvent(ticketId, auteurId, "Commentaire ajoute")
  const ticket = getTickets().find((t) => t.id === ticketId)
  if (ticket) notifyTicket(ticket, auteurId, "Nouveau commentaire")
}

export function ticketsFor(user: User): Ticket[] {
  const tickets = getTickets()
  if (user.role === "employe") return tickets.filter((t) => t.auteurId === user.id)
  if (user.role === "technicien") return tickets.filter((t) => t.technicienId === user.id)
  return tickets
}

export function stats() {
  const ouverts = getTickets().filter((t) => t.statut !== "Resolu" && t.statut !== "Cloture")
  return {
    ouverts: ouverts.length,
    critiques: ouverts.filter((t) => t.priorite === "Critique").length,
    retards: ouverts.filter((t) => etatSla(t) === "En retard").length,
  }
}

export function userName(id: number | null): string {
  if (!id) return "Non affecte"
  const user = getUsers().find((u) => u.id === id)
  return user ? `${user.prenom} ${user.nom}` : `#${id}`
}
