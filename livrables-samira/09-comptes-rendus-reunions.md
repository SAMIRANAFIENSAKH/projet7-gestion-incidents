# Livrable 9 — Comptes rendus des réunions

**Projet 7 — Gestion des incidents informatiques**  
**Collecte : Samira, Scrum Master**  
**Équipe : Yousra (Product Owner), Samira (Scrum Master), Benkhlifa (base et Git), Ilham (qualité)**  
**Outils : Jira (Kanban SC7), GitHub, Next.js, PHP, MySQL**

Ce livrable contient les réunions de planification, les réunions quotidiennes simulées, les Sprint Reviews, les rétrospectives et les bilans.

Chaque compte rendu indique la date, les participants, les décisions et les effets sur le backlog ou le Kanban.

## 1. Planning Sprint 1

- **Date :** 24/12/2026, 20 minutes
- **Animation :** Samira
- **Secrétaire :** Ilham
- **Participants :** Yousra, Samira, Benkhlifa, Ilham
- **Objectif du sprint :** un employé peut se connecter, déclarer un incident et suivre ses tickets.

### Priorités présentées par Yousra

1. US14 S’authentifier
2. US01 Déclarer un incident
3. US02 Voir ses tickets
4. US03 Suivre l’état d’un ticket
5. US13 Créer un compte, si le temps le permet

### Stories retenues

| Story | Travail | Responsable |
|-------|---------|-------------|
| US14 | Écran de connexion et API login | Samira + Yousra |
| US01 | Formulaire de déclaration et API tickets | Samira + Yousra |
| US02 | Liste des tickets de l’employé | Samira + Yousra |
| US03 | Détail du ticket | Samira + Yousra |
| Socle | Tables utilisateurs et tickets, comptes fictifs | Benkhlifa |
| Recette | Tableau de tests connexion et création | Ilham |
| Maquettes | Formulaire, liste, détail | Samira |

### Décisions

- Le sprint 1 livre le parcours employé : connexion, déclaration, liste, détail.
- Les comptes de démonstration sont créés pour les 4 profils.
- Une carte passe à Terminé seulement après intégration et vérification.
- Le Kanban Jira a 3 colonnes : À faire, En cours, Terminé.

### Risques

- Les écrans et les API doivent utiliser les mêmes noms de champs.
- Si l’intégration prend du retard, US13 reste après le parcours employé.

## 2. Daily simulé — Jour 1

- **Date :** 24/12/2026, 10 minutes
- **Secrétaire :** Samira
- **Participants :** Yousra, Samira, Benkhlifa, Ilham

| Membre | Avancement | Prochaine action | Blocage |
|--------|------------|------------------|---------|
| Yousra | Cahier des besoins et backlog commencés | Finir US01 à US04 et l’API login | Aucun |
| Samira | Kanban Jira créé, maquettes connexion et déclaration | Coder la liste et le détail employé | Aucun |
| Benkhlifa | Structure du dépôt et tables utilisateurs | Ajouter la table tickets et les comptes fictifs | Aucun |
| Ilham | Stories US13 à US16 rédigées | Préparer le tableau de recette | Aucun |

### Décision

Chacun met à jour sa carte dans Jira avant la fin de journée.

## 3. Sprint Review 1

- **Date :** 24/12/2026, 20 minutes
- **Animation :** Samira
- **Secrétaire :** Ilham
- **Version démontrée :** v0.1, parcours employé

### Démonstration

1. Connexion avec le compte employé.
2. Déclaration d’un incident avec titre et description.
3. Affichage de la liste des tickets.
4. Ouverture du détail et lecture du statut Ouvert.

### Retour utilisateur, joué par Yousra

- Le formulaire est clair.
- L’employé doit voir tout de suite si le ticket a bien été créé.
- Le détail doit montrer la date et le statut.

### Décision backlog

- Garder US01, US02, US03 et US14 comme socle livré.
- Ajouter un message de confirmation après la création du ticket.
- Préparer le sprint 2 : priorité, affectation, traitement, SLA et clôture.

## 4. Rétrospective Sprint 1

- **Date :** 24/12/2026, 15 minutes
- **Secrétaire :** Ilham
- **Participants :** Yousra, Samira, Benkhlifa, Ilham

### Ce qui a marché

- Les rôles étaient clairs dès le Planning.
- Le Kanban a permis de voir les cartes de chacun.
- Le parcours employé a pu être montré.

### Difficulté

- Les premiers écrans lisaient encore des données locales. L’intégration API devait être terminée avant la démo finale.

### Action d’amélioration

- **Action :** brancher chaque écran sur l’API avant de passer la carte à Terminé.
- **Responsable :** Samira, avec Yousra pour le contrat d’API.

## 5. Planning Sprint 2

- **Date :** 25/12/2026, 20 minutes
- **Animation :** Samira
- **Secrétaire :** Yousra
- **Participants :** Yousra, Samira, Benkhlifa, Ilham
- **Objectif du sprint :** le responsable priorise et affecte, le technicien traite, le SLA est visible, le responsable clôture.

### Stories retenues

| Story | Travail | Responsable |
|-------|---------|-------------|
| US05 | File du responsable | Samira |
| US07 | Définir la priorité et recalculer le SLA | Samira + Yousra |
| US06 | Affecter un technicien | Samira + Yousra |
| US09 | Liste des tickets du technicien | Samira |
| US10 | Changer le statut | Samira + Yousra |
| US17 | Afficher l’échéance et l’état SLA | Samira + Yousra |
| US11 | Clôturer un ticket résolu | Samira + Yousra |
| US15 | Commentaires | Samira + Ilham |
| US12 | Historique | Samira + Benkhlifa |
| US08 | Tableau de bord | Samira + Yousra |
| US16 | Gestion des comptes | Samira + Ilham |
| US04 | Pièce jointe, reportable | Samira + Yousra |

### Décisions

- SLA : Critique 4 h, Haute 8 h, Normale 24 h.
- La file affiche d’abord les tickets Critique.
- La clôture est possible seulement si le ticket est Résolu.
- Les 3 jeux de rôle sont joués après le démarrage du sprint.
- US04 reste dans le sprint, et peut être reportée si le temps manque.

### Risques

- Un incident critique peut obliger à reporter une carte secondaire.
- Un retard sur les tables commentaires et historique bloquerait le détail du ticket.

## 6. Daily simulé — Jour 2

- **Date :** 25/12/2026, 10 minutes
- **Secrétaire :** Benkhlifa
- **Participants :** Yousra, Samira, Benkhlifa, Ilham

| Membre | Avancement | Prochaine action | Blocage |
|--------|------------|------------------|---------|
| Yousra | API priorité, affectation, statut et SLA | Tester le recalcul d’échéance | Aucun |
| Samira | File responsable et liste technicien | Afficher les badges SLA | Aucun |
| Benkhlifa | Tables tickets et utilisateurs | Finir commentaires, historique et ticket en retard | Charge élevée sur le lot historique |
| Ilham | Tests des droits par profil | Préparer l’annonce des jeux de rôle | Aucun |

### Décision

Le lot commentaires et historique est suivi de près. Si le retard se confirme, l’équipe joue la situation D.

## 7. Sprint Review 2

- **Date :** 25/12/2026, 20 minutes
- **Animation :** Samira
- **Secrétaire :** Yousra
- **Version démontrée :** v0.2, parcours de traitement avec SLA

### Démonstration

1. Le responsable ouvre la file et voit un ticket Critique.
2. Il fixe la priorité et affecte un technicien.
3. L’échéance SLA et le badge d’état s’affichent.
4. Le technicien prend en charge, puis marque le ticket Résolu.
5. Le responsable clôture le ticket.
6. Un commentaire et l’historique sont visibles sur le détail.

### Retour utilisateur, joué par Ilham en responsable IT

- Les tickets urgents doivent rester en tête de file.
- Un ticket en retard doit être visible sans ouvrir chaque fiche.
- La clôture trop tôt doit être refusée.

### Décision backlog

- Conserver le tri Critique puis échéance.
- Garder les badges SLA sur la file, le détail et l’historique.
- Ajouter au backlog la demande de réouverture d’un ticket clôturé, sans la prendre dans ce sprint.
- Passer à la finalisation : intégration API, tableau de bord, admin, tests et dossier.

## 8. Rétrospective Sprint 2

- **Date :** 25/12/2026, 15 minutes
- **Secrétaire :** Yousra
- **Participants :** Yousra, Samira, Benkhlifa, Ilham

### Ce qui a marché

- Les 3 jeux de rôle ont donné des décisions écrites.
- Le SLA a rendu les urgences visibles.
- Le parcours responsable → technicien → clôture a pu être montré.

### Difficulté

- Le retard sur l’historique a réduit le temps de relecture.

### Action d’amélioration

- **Action :** travailler en binôme dès qu’une carte dépasse l’estimation.
- **Responsable :** Benkhlifa et Ilham pour les lots données et tests.

## 9. Daily simulé — Jour 3

- **Date :** 26/12/2026, 10 minutes
- **Secrétaire :** Ilham
- **Participants :** Yousra, Samira, Benkhlifa, Ilham

| Membre | Avancement | Prochaine action | Blocage |
|--------|------------|------------------|---------|
| Yousra | API et tests SLA disponibles | Corriger selon la recette | Aucun |
| Samira | Écrans prêts | Brancher tous les écrans sur l’API | Aucun |
| Benkhlifa | Base et données de démo | Vérifier le README d’installation | Aucun |
| Ilham | Tableau de recette | Rejouer le parcours des 4 profils | Aucun |

### Décision

La journée 3 sert à l’intégration, aux captures finales, au dossier et à la répétition de la démo.

## 10. Review de finalisation

- **Date :** 26/12/2026, 20 minutes
- **Animation :** Samira
- **Secrétaire :** Benkhlifa
- **Version démontrée :** v1.0, frontend branché sur l’API

### Démonstration

1. L’employé se connecte, déclare un incident et suit son ticket.
2. Le responsable fixe la priorité, affecte un technicien et voit le SLA.
3. Le tableau de bord affiche les tickets ouverts, les critiques et les retards.
4. Le technicien traite puis résout.
5. Le responsable clôture.
6. L’administrateur consulte les utilisateurs, les tickets et l’historique.

### Retour Product Owner

- Le parcours demandé par le professeur est démontrable.
- Les 4 profils ont chacun leur espace.
- Les preuves agiles doivent accompagner la démo : backlogs, Kanban, comptes rendus et jeux de rôle.

### Décision backlog

- US04 pièce jointe est disponible sur le formulaire de déclaration.
- La réouverture d’un ticket clôturé reste dans le Product Backlog pour une version suivante.
- Les cartes d’intégration passent à Terminé après vérification du parcours complet.

## 11. Rétrospective finale et bilan d’équipe

- **Date :** 26/12/2026, 15 minutes
- **Secrétaire :** Benkhlifa
- **Participants :** Yousra, Samira, Benkhlifa, Ilham

### Ce qui a marché

- La répartition des rôles a évité que tout le monde code la même partie.
- Jira a servi de tableau unique pour les stories et les états.
- Les jeux de rôle ont modifié le backlog au lieu de rester oraux.
- L’intégration finale a permis de démontrer le parcours complet.

### Difficultés

- Le premier prototype frontend ne parlait pas encore à l’API.
- Le temps était court pour les tests, les captures et le dossier.
- Il a fallu adapter le sujet du professeur à une stack Next.js, PHP et MySQL.

### Actions d’amélioration

| Action | Responsable |
|--------|-------------|
| Garder le contrat d’API dès le premier Planning | Yousra et Samira |
| Intégrer et tester chaque jour, pas seulement le dernier jour | Toute l’équipe |
| Capturer le Kanban au début et à la fin de chaque sprint | Samira |
| Terminer la recette avec une preuve par story | Ilham |

### Bilan

L’équipe a livré une application de gestion des incidents IT avec 4 profils, un SLA visible et un dossier agile. La qualité du processus a compté autant que le produit : sprints, réunions, Kanban, changements de besoin et rétrospectives.

## 12. Synthèse des décisions

| Réunion | Décision principale |
|---------|---------------------|
| Planning 1 | Livrer d’abord le parcours employé |
| Review 1 | Ajouter une confirmation après création du ticket |
| Rétro 1 | Une carte passe à Terminé seulement après intégration API |
| Planning 2 | Livrer priorité, affectation, SLA, traitement et clôture |
| Jeux de rôle | Critique en tête de file, réouverture reportée, historique fait en binôme |
| Review 2 | Garder le tri des urgences et les badges SLA |
| Review finale | Démontrer les 4 profils sur la version intégrée |
| Rétro finale | Intégrer et capturer les preuves à chaque sprint |
