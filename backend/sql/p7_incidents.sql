CREATE DATABASE IF NOT EXISTS p7_incidents CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE p7_incidents;

DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS tickets;
DROP TABLE IF EXISTS password_resets;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(80) NOT NULL,
  prenom VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('employe', 'technicien', 'responsable', 'admin') NOT NULL
);

CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  statut ENUM('Ouvert', 'Affecte', 'En cours', 'Resolu', 'Cloture') NOT NULL DEFAULT 'Ouvert',
  priorite ENUM('Critique', 'Haute', 'Normale') NOT NULL DEFAULT 'Normale',
  auteur_id INT NOT NULL,
  technicien_id INT NULL,
  date_creation DATETIME NOT NULL,
  date_resolution DATETIME NULL,
  echeance DATETIME NULL,
  sla_fige VARCHAR(40) NULL,
  piece_nom VARCHAR(180) NULL,
  piece_type VARCHAR(120) NULL,
  piece_chemin VARCHAR(255) NULL,
  CONSTRAINT fk_tickets_auteur FOREIGN KEY (auteur_id) REFERENCES users(id),
  CONSTRAINT fk_tickets_tech FOREIGN KEY (technicien_id) REFERENCES users(id)
);

CREATE TABLE comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  auteur_id INT NOT NULL,
  texte TEXT NOT NULL,
  date_comment DATETIME NOT NULL,
  CONSTRAINT fk_comments_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_auteur FOREIGN KEY (auteur_id) REFERENCES users(id)
);

CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  auteur_id INT NOT NULL,
  action VARCHAR(255) NOT NULL,
  date_event DATETIME NOT NULL,
  CONSTRAINT fk_events_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  CONSTRAINT fk_events_auteur FOREIGN KEY (auteur_id) REFERENCES users(id)
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  ticket_id INT NOT NULL,
  titre VARCHAR(180) NOT NULL,
  message VARCHAR(255) NOT NULL,
  date_notif DATETIME NOT NULL,
  lu TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_notifs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notifs_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);

CREATE TABLE sessions (
  token CHAR(64) PRIMARY KEY,
  user_id INT NOT NULL,
  expires_at DATETIME NOT NULL,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Mot de passe demo : demo123
INSERT INTO users (id, nom, prenom, email, password_hash, role) VALUES
(1, 'Dupont', 'Marie', 'employe@demo.local', '$2y$10$ZrbJXdPfkD70W5Jz7iovhOL3zn1ZfmLDU8pgxxh2H1q/QrEbSTYVO', 'employe'),
(2, 'Alaoui', 'Sara', 'employe2@demo.local', '$2y$10$ZrbJXdPfkD70W5Jz7iovhOL3zn1ZfmLDU8pgxxh2H1q/QrEbSTYVO', 'employe'),
(3, 'Benali', 'Karim', 'technicien@demo.local', '$2y$10$ZrbJXdPfkD70W5Jz7iovhOL3zn1ZfmLDU8pgxxh2H1q/QrEbSTYVO', 'technicien'),
(4, 'Idrissi', 'Nadia', 'technicien2@demo.local', '$2y$10$ZrbJXdPfkD70W5Jz7iovhOL3zn1ZfmLDU8pgxxh2H1q/QrEbSTYVO', 'technicien'),
(5, 'Mansouri', 'Leila', 'responsable@demo.local', '$2y$10$ZrbJXdPfkD70W5Jz7iovhOL3zn1ZfmLDU8pgxxh2H1q/QrEbSTYVO', 'responsable'),
(6, 'Admin', 'IT', 'admin@demo.local', '$2y$10$ZrbJXdPfkD70W5Jz7iovhOL3zn1ZfmLDU8pgxxh2H1q/QrEbSTYVO', 'admin');

INSERT INTO tickets (id, titre, description, statut, priorite, auteur_id, technicien_id, date_creation, date_resolution, echeance, sla_fige) VALUES
(1, 'VPN inaccessible', 'Le client VPN affiche un echec d''authentification depuis ce matin.', 'En cours', 'Haute', 1, 3, DATE_SUB(NOW(), INTERVAL 3 HOUR), NULL, DATE_ADD(DATE_SUB(NOW(), INTERVAL 3 HOUR), INTERVAL 8 HOUR), NULL),
(2, 'Panne messagerie globale', 'Plusieurs employes ne peuvent plus envoyer de mails.', 'Ouvert', 'Critique', 2, NULL, DATE_SUB(NOW(), INTERVAL 5 HOUR), NULL, DATE_ADD(DATE_SUB(NOW(), INTERVAL 5 HOUR), INTERVAL 4 HOUR), NULL),
(3, 'Imprimante salle 204', 'Bourrage papier recurrent.', 'Resolu', 'Normale', 1, 3, DATE_SUB(NOW(), INTERVAL 10 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_ADD(DATE_SUB(NOW(), INTERVAL 10 HOUR), INTERVAL 24 HOUR), 'Resolu a temps'),
(4, 'Ecran bleu poste 42', 'Le PC redemarre en boucle.', 'Affecte', 'Normale', 1, 4, DATE_SUB(NOW(), INTERVAL 2 HOUR), NULL, DATE_ADD(DATE_SUB(NOW(), INTERVAL 2 HOUR), INTERVAL 24 HOUR), NULL),
(99, 'Compte messagerie bloque', 'Le compte a ete deverrouille puis le ticket a ete cloture.', 'Cloture', 'Haute', 2, 3, DATE_SUB(NOW(), INTERVAL 30 HOUR), DATE_SUB(NOW(), INTERVAL 26 HOUR), DATE_ADD(DATE_SUB(NOW(), INTERVAL 30 HOUR), INTERVAL 8 HOUR), 'Resolu a temps');

INSERT INTO events (ticket_id, auteur_id, action, date_event) VALUES
(1, 1, 'Ticket declare', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(1, 5, 'Ticket affecte a Karim Benali', DATE_SUB(NOW(), INTERVAL 150 MINUTE)),
(1, 3, 'Statut passe a En cours', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(2, 2, 'Ticket declare', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(3, 1, 'Ticket declare', DATE_SUB(NOW(), INTERVAL 10 HOUR)),
(3, 5, 'Ticket affecte a Karim Benali', DATE_SUB(NOW(), INTERVAL 9 HOUR)),
(3, 3, 'Statut passe a Resolu', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(4, 1, 'Ticket declare', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(4, 5, 'Ticket affecte a Nadia Idrissi', DATE_SUB(NOW(), INTERVAL 90 MINUTE)),
(99, 2, 'Ticket declare', DATE_SUB(NOW(), INTERVAL 30 HOUR)),
(99, 5, 'Ticket affecte a Karim Benali', DATE_SUB(NOW(), INTERVAL 29 HOUR)),
(99, 3, 'Statut passe a Resolu', DATE_SUB(NOW(), INTERVAL 26 HOUR)),
(99, 5, 'Ticket cloture', DATE_SUB(NOW(), INTERVAL 25 HOUR));

INSERT INTO notifications (user_id, ticket_id, titre, message, date_notif, lu) VALUES
(1, 1, 'VPN inaccessible', 'Ticket affecte a Karim Benali', DATE_SUB(NOW(), INTERVAL 150 MINUTE), 0),
(3, 1, 'VPN inaccessible', 'Ticket affecte a Karim Benali', DATE_SUB(NOW(), INTERVAL 150 MINUTE), 0),
(6, 1, 'VPN inaccessible', 'Ticket affecte a Karim Benali', DATE_SUB(NOW(), INTERVAL 150 MINUTE), 0),
(1, 1, 'VPN inaccessible', 'Statut passe a En cours', DATE_SUB(NOW(), INTERVAL 2 HOUR), 0),
(5, 1, 'VPN inaccessible', 'Statut passe a En cours', DATE_SUB(NOW(), INTERVAL 2 HOUR), 0),
(6, 1, 'VPN inaccessible', 'Statut passe a En cours', DATE_SUB(NOW(), INTERVAL 2 HOUR), 0),
(5, 2, 'Panne messagerie globale', 'Ticket declare', DATE_SUB(NOW(), INTERVAL 5 HOUR), 0),
(6, 2, 'Panne messagerie globale', 'Ticket declare', DATE_SUB(NOW(), INTERVAL 5 HOUR), 0);
