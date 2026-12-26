# Livrable 6 — Maquettes et prototype

**Auteure : Samira, Scrum Master + frontend**  
Date : 26/12/2026

## Maquettes

Les maquettes sont les captures des vrais écrans de l’application HelpDesk IT, prises le 26/12/2026 après branchement sur l’API.

Dossier : `maquettes/screens/` et `livrables-samira/captures/`

- 01 accueil
- 02 connexion
- 03 mot de passe oublié
- 04 liste employé
- 05 notifications employé
- 06 déclarer un incident
- 07 détail employé avec SLA
- 08 file responsable
- 09 tableau de bord
- 10 détail responsable, ticket Critique En retard
- 11 historique responsable
- 12 tickets technicien
- 13 détail technicien avec échéance SLA
- 14 admin utilisateurs
- 15 admin tickets
- 16 admin historique

## Prototype

Le prototype Next.js est branché sur l’API PHP de Yousra. Les écrans ne lisent plus les tickets dans le localStorage. Seuls le jeton et la session restent en local.

Parcours démontré le 26/12/2026 :

1. Employé se connecte et voit ses tickets.
2. Employé déclare un incident.
3. Responsable change la priorité et affecte un technicien.
4. Technicien prend en charge puis marque résolu.
5. Responsable clôture le ticket.
6. Admin consulte les utilisateurs, les tickets et l’historique.
7. Les badges SLA et le tableau de bord viennent de l’API.

## Lancement

- Backend : http://localhost:8000
- Frontend : http://localhost:3000
- Mot de passe démo : demo123
