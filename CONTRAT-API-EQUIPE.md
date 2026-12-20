# Contrat API — pour brancher le frontend Samira

Le frontend tourne aujourd'hui avec des donnees locales. Yousra (PHP) et Benkhlifa (MySQL) peuvent exposer :

- POST /api/login  { email, password } -> { user }
- POST /api/tickets { titre, description } -> ticket de l'employe connecte
- GET /api/tickets -> liste filtree selon le role
- GET /api/tickets/{id}
- PATCH /api/tickets/{id}/priorite { priorite }
- PATCH /api/tickets/{id}/affecter { technicienId }
- PATCH /api/tickets/{id}/statut { statut }
- POST /api/tickets/{id}/cloturer
- POST /api/tickets/{id}/commentaires { texte }
- GET /api/stats -> { ouverts, critiques, retards }

Champs ticket : id, titre, description, statut, priorite, auteurId, technicienId, dateCreation, dateResolution, echeance, etatSla
