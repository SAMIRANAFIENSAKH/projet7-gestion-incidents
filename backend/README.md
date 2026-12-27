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

Les routes protégées demandent :

```
Authorization: Bearer <token>
```

## Routes

- POST `/api/login` `{ email, password }`
- POST `/api/password-reset` `{ email }`
- POST `/api/password-reset/confirm` `{ token, password }`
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

## Récupération du mot de passe

1. Importer `sql/password_resets.sql` dans phpMyAdmin après l'installation de la base.
   Cette migration ajoute une table. Seule, elle ne recrée pas les tables existantes.
2. Configurer et tester le transport de mail PHP. Sous XAMPP, vérifier
   `php.ini` et le relais SMTP ou l'outil de capture de mail local utilisé.
3. Définir `INCIDENTDESK_RESET_FROM` dans PowerShell avant de démarrer PHP,
   par exemple `$env:INCIDENTDESK_RESET_FROM = "incidentdesk@example.test"`
   avec un expéditeur accepté par le transport configuré. Les comptes
   `@demo.local` nécessitent une capture de mail locale pour la démo.
4. Vérifier que `frontend_origin` correspond à l'adresse de l'interface.

Le lien expire après 30 minutes et ne fonctionne qu'une fois. Une nouvelle
demande acceptée invalide l'ancien lien. Les envois sont espacés d'au moins
deux minutes par compte. Le jeton est stocké sous forme d'empreinte et la
confirmation ferme les sessions existantes. Le mode démo reste local.
Avant une exposition publique, prévoir un transport asynchrone et une
limitation des requêtes par IP au niveau du serveur.

### Scénarios de recette

- Une adresse connue et une adresse inconnue ont la même réponse visible.
- Le lien reçu permet de définir un mot de passe et de se connecter avec lui.
- Un lien inconnu, déjà utilisé ou expiré est refusé.
- Une requête contenant uniquement l'e-mail et le nouveau mot de passe
  ne modifie pas le compte.
- Une session créée avant la réinitialisation est refusée après celle-ci.
