# Frontend Projet 7 — Samira

Adaptation du frontend H3S (Next.js) pour le sujet Gestion des incidents IT.

## Lancer

```powershell
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:3000

## Comptes demo

Mot de passe : `demo123`

- employe@demo.local
- responsable@demo.local
- technicien@demo.local
- admin@demo.local

Le frontend consomme l'API PHP sur http://localhost:8000. Demarrer MySQL et le backend avant `npm run dev`.

## Ecrans livres

- Login + menu par profil
- Employe : declarer, liste, detail
- Responsable : file, priorite, affectation, SLA, cloture, statistiques
- Technicien : tickets affectes, prise en charge, resolution
- Commentaires + historique sur le detail
