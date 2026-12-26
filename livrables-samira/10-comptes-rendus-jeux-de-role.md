# Livrable 10 — Comptes rendus des jeux de rôle

**Projet 7 — Gestion des incidents informatiques**  
**Animation : Samira, Scrum Master**  
**Date des 3 scènes : 25/12/2026, pendant le sprint 2**  
**Participants : Yousra, Samira, Benkhlifa, Ilham**

Pour chaque jeu de rôle, le compte rendu indique le problème, les personnes concernées, la discussion, la solution et la justification.

Les 3 scènes ont été jouées après le démarrage du sprint 2 :

1. Incident critique, sujet 7
2. Situation B, nouveau besoin
3. Situation D, retard dans le développement

Samira a animé les 3 scènes. Chaque trace indique aussi l’effet sur le Kanban ou le backlog.

## Scène 1 — Incident critique

**Situation du sujet 7 :** au cours du deuxième sprint, le responsable informatique annonce qu’un incident critique affecte plusieurs employés.

- **Annonce :** Ilham, dans le rôle du responsable IT
- **Rédaction de la trace :** Yousra
- **Animation :** Samira
- **Durée :** 15 minutes

### Problème

Une panne de messagerie bloque plusieurs employés. Les demandes arrivent en même temps. Si le ticket reste en priorité Normale, le délai de 24 h est trop long. L’équipe doit interrompre une partie du travail planifié pour traiter l’urgence, sans désorganiser tout le sprint.

### Personnes concernées

- les employés bloqués, qui ne peuvent plus envoyer de mails ;
- le responsable IT, qui doit prioriser et affecter ;
- le technicien, qui doit intervenir vite ;
- Yousra, Product Owner, pour l’ordre du backlog ;
- l’équipe projet, dont une partie du travail peut être reportée.

### Discussion

Samira a demandé à chacun l’impact, la priorité et les cartes à reporter.

Options discutées :

1. Traiter les tickets dans l’ordre d’arrivée.
2. Passer tout de suite le ticket en Critique, l’afficher en tête de file et rendre l’échéance visible.
3. Arrêter tout le sprint pour ne traiter que cet incident.
4. Reporter les stories moins urgentes, en gardant le parcours principal.

Benkhlifa a estimé les options. L’option 1 laisse l’urgence invisible. L’option 3 casse l’objectif du sprint. L’option 2 traite l’urgence et garde le sprint.

### Solution

- Le ticket est passé en priorité Critique.
- L’échéance SLA devient 4 h à partir de la création.
- La file du responsable affiche les tickets Critique en premier, puis par échéance.
- Le badge En retard apparaît si le délai est dépassé.
- Le tableau de bord montre le nombre de critiques ouverts.
- US04, pièce jointe, reste reportable si le temps manque.

### Justification

Un incident qui bloque plusieurs personnes a plus de valeur métier qu’une amélioration secondaire. Le SLA Critique rend le retard visible. L’équipe continue le sprint, avec une règle claire pour les urgences.

### Effet sur le Kanban et le backlog

- US07 priorité et US17 SLA restent dans le sprint 2, en priorité haute.
- US05 file du responsable doit trier les tickets Critique en tête.
- US04 reste en bas du Product Backlog, marquée reportable.
- US08 tableau de bord doit compter les critiques ouverts.

## Scène 2 — Nouveau besoin

**Situation B :** le client demande une nouvelle fonctionnalité alors que le sprint est déjà commencé.

- **Annonce :** Ilham, dans le rôle du client
- **Rédaction de la trace :** Ilham
- **Animation :** Samira
- **Durée :** 15 minutes

### Problème

Pendant le sprint 2, le client demande de pouvoir rouvrir un ticket déjà clôturé. Aujourd’hui, le parcours s’arrête à Clôturé. Cette demande n’était pas dans le Sprint Backlog.

### Personnes concernées

- le client, qui veut corriger une clôture trop rapide ;
- l’employé, qui peut constater que le problème n’est pas vraiment résolu ;
- le responsable IT, qui clôture le ticket ;
- Yousra, qui décide si la demande entre dans le backlog ;
- l’équipe, dont le sprint 2 a déjà un objectif fixé.

### Discussion

Samira a fait préciser la valeur, les effets sur les statuts et le risque pour le sprint.

Options discutées :

1. Ajouter la réouverture tout de suite dans le sprint 2.
2. Refuser la demande.
3. Ajouter la demande au Product Backlog, la prioriser, et la reporter après le parcours principal.

Yousra a rappelé l’objectif du sprint : priorité, affectation, traitement, SLA et clôture. Ajouter un nouvel état ou un retour de Clôturé vers Ouvert changerait les droits, l’historique et les tests.

### Solution

- La demande est acceptée comme besoin réel.
- Elle est ajoutée au Product Backlog sous le nom : **US18 — Rouvrir un ticket clôturé**.
- Elle n’entre pas dans le sprint 2.
- Elle sera étudiée après la livraison du parcours complet.
- En attendant, le responsable ne clôture qu’un ticket Résolu, et l’historique garde la trace de la clôture.

### Justification

La réouverture a de la valeur, mais elle n’est pas bloquante pour la démo. Le sprint 2 doit d’abord livrer le traitement et le SLA. Reporter la demande protège l’objectif du sprint et garde une trace écrite du changement.

### Effet sur le Kanban et le backlog

- Aucune carte du sprint 2 n’est retirée pour cette demande.
- US18 est ajoutée au Product Backlog, priorité basse, hors sprint.
- La Review 2 note que la réouverture est reportée, avec justification.

## Scène 3 — Retard dans le développement

**Situation D :** un développeur annonce qu’il ne pourra pas terminer sa tâche dans les délais prévus.

- **Annonce :** Benkhlifa
- **Rédaction de la trace :** Benkhlifa
- **Animation :** Samira
- **Durée :** 15 minutes

### Problème

Benkhlifa annonce un retard sur les tables commentaires et historique, ainsi que sur le ticket de démo déjà en retard SLA. Sans ces données, le détail du ticket et la Review 2 ne peuvent pas montrer les échanges ni l’historique.

### Personnes concernées

- Benkhlifa, responsable de la base ;
- Ilham, qui teste l’ordre des événements ;
- Samira, qui affiche commentaires et historique sur le détail ;
- Yousra, qui a besoin de ces API pour la démo ;
- l’équipe, dont la Review 2 dépend de ce lot.

### Discussion

Samira a demandé si le lot pouvait être découpé, fait en binôme, ou décalé.

Options discutées :

1. Décaler commentaires et historique après le sprint 2.
2. Découper le lot : d’abord l’historique des statuts, ensuite les commentaires.
3. Travailler en binôme : Benkhlifa garde les tables, Ilham prépare les cas de test, Samira branche l’affichage dès que les données existent.

L’option 1 ferait perdre une partie de la Review. L’option 2 sauve l’historique minimal. L’option 3 réduit le retard sans sortir la story du sprint.

### Solution

- Le lot reste dans le sprint 2.
- Il est découpé : d’abord les événements d’historique, ensuite les commentaires.
- Benkhlifa et Ilham travaillent en binôme sur les tables et les tests d’ordre des événements.
- Samira prépare l’affichage en parallèle.
- Le ticket de démo en retard SLA est conservé, car il sert à montrer le badge En retard.

### Justification

Commentaires et historique font partie du sujet du professeur. Les reporter entièrement affaiblirait la démo. Le binôme et le découpage permettent de livrer d’abord l’essentiel, puis le complément, sans changer l’objectif du sprint.

### Effet sur le Kanban et le backlog

- US12 historique reste dans le sprint 2, traitée en premier dans ce lot.
- US15 commentaires reste dans le sprint 2, juste après l’historique.
- Les cartes passent à Terminé seulement quand le détail affiche les événements dans l’ordre.
- Le Daily du jour 2 note le suivi de ce retard.

## Synthèse pour le dossier

| Scène | Type | Décision | Effet |
|-------|------|----------|-------|
| 1 | Incident critique, sujet 7 | Priorité Critique, 4 h, tickets urgents en tête | US05, US07, US17 renforcées ; US04 reportable |
| 2 | Situation B, nouveau besoin | Réouverture acceptée au backlog, hors sprint 2 | US18 ajoutée, sprint 2 inchangé |
| 3 | Situation D, retard | Découpage + binôme, lot gardé dans le sprint | US12 puis US15, Review 2 maintenue |

Ces 3 scènes montrent que l’équipe a géré un changement pendant le sprint : urgence métier, nouvelle demande et retard. Chaque décision a été justifiée et reportée dans le backlog.
