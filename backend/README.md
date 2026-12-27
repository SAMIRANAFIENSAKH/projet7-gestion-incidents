# Backend PHP — Gestion des incidents IT

API PHP + MySQL adaptee au frontend Next.js.

## Prerequis

- XAMPP : Apache + MySQL, ou PHP 8 + MySQL
- Base `p7_incidents`

## Installation rapide

1. Demarrer MySQL.
2. Importer `sql/p7_incidents.sql` dans phpMyAdmin, ou :

```powershell
C:\xampp\mysql\bin\mysql.exe -u root -P 3306 --protocol=TCP < sql\p7_incidents.sql
```

Le script SQL initialise les tables de demonstration en supprimant les tables existantes de cette base. Utiliser une base de demonstration dediee.

3. Verifier `config.php` : utilisateur `root`, mot de passe vide, port `3306`.
4. Lancer l'API :

```powershell
C:\xampp\php\php.exe -S localhost:8000 index.php
```

Depuis le dossier `backend`.

Sante de l'API : http://localhost:8000/api/health

## Comptes demo

Mot de passe : `demo123`

- employe@demo.local
- employe2@demo.local
- technicien@demo.local
- technicien2@demo.local
- responsable@demo.local
- admin@demo.local

## Authentification

`POST /api/login` renvoie `{ token, user }`.

Les autres routes demandent :

```
Authorization: Bearer <token>
```

## Routes

- POST `/api/login` `{ email, password }`
- La route POST `/api/password-reset` est desactivee (HTTP 403).
- POST `/api/logout`
- GET `/api/me`
- GET `/api/users` responsable / admin
- POST `/api/users` admin `{ nom, prenom, email, password, role }`
- GET `/api/tickets` liste filtree selon le role
- POST `/api/tickets` employe `{ titre, description, pieceJointe? }`
- GET `/api/tickets/{id}`
- DELETE `/api/tickets/{id}` admin
- PATCH `/api/tickets/{id}/priority` `{ priorite }`
- PATCH `/api/tickets/{id}/assign` `{ technicienId }`
- PATCH `/api/tickets/{id}/status` `{ statut }`
- POST `/api/tickets/{id}/close`
- GET/POST `/api/tickets/{id}/comments` `{ texte }`
- GET `/api/tickets/{id}/history`
- GET `/api/historique`
- GET `/api/stats` `{ ouverts, critiques, retards }`

Les alias `/priorite`, `/affecter`, `/statut`, `/cloturer`, `/commentaires`, `/historique` restent acceptes.

- GET `/api/notifications`
- PATCH `/api/notifications/{id}/lu`
- POST `/api/notifications/tout-lu`
- POST `/api/tickets/{id}/notifications-lues`

## Tests

```powershell
C:\xampp\php\php.exe tests\test_sla.php
powershell -ExecutionPolicy Bypass -File .\LANCER-TESTS.ps1
```

## Champs ticket

`id, titre, description, statut, priorite, auteur, technicien, auteurId, technicienId, dateCreation, dateResolution, slaFige, echeance, etatSla, pieceJointe`

SLA : Critique 4 h, Haute 8 h, Normale 24 h.

Statuts : Ouvert → Affecte → En cours → Resolu → Cloture.
