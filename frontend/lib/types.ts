export type Role = "employe" | "technicien" | "responsable" | "admin"
export type Priorite = "Critique" | "Haute" | "Normale"
export type Statut = "Ouvert" | "Affecte" | "En cours" | "Resolu" | "Cloture"

export interface User {
  id: number
  nom: string
  prenom: string
  email: string
  password?: string
  role: Role
}

export interface Commentaire {
  id: number
  ticketId: number
  auteurId: number
  texte: string
  date: string
}

export interface Evenement {
  id: number
  ticketId: number
  auteurId: number
  action: string
  date: string
}

export interface PieceJointe {
  nom: string
  type: string
  dataUrl: string
}

export interface Ticket {
  id: number
  titre: string
  description: string
  statut: Statut
  priorite: Priorite
  auteurId: number
  technicienId: number | null
  dateCreation: string
  dateResolution: string | null
  slaFige: string | null
  echeance?: string
  etatSla?: string
  pieceJointe?: PieceJointe | null
}

export interface Notification {
  id: number
  userId: number
  ticketId: number
  titre: string
  message: string
  date: string
  lu: boolean
}
