<?php

require __DIR__ . '/lib.php';
require __DIR__ . '/password_reset.php';

cors();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/backend#', '', $path);
$path = rtrim($path, '/') ?: '/';
$method = $_SERVER['REQUEST_METHOD'];
$input = json_input();

try {
    if ($method === 'GET' && ($path === '/' || $path === '/api/health')) {
        db()->query('SELECT 1');
        respond(['ok' => true, 'service' => 'p7-incidents']);
    }

    if ($method === 'POST' && $path === '/api/login') {
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');
        if ($email === '' || $password === '') {
            fail('Email et mot de passe obligatoires.');
        }
        $stmt = db()->prepare('SELECT * FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            fail('Email ou mot de passe incorrect.', 401);
        }
        $token = bin2hex(random_bytes(32));
        $ins = db()->prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 12 HOUR))');
        $ins->execute([$token, $user['id']]);
        respond(['token' => $token, 'user' => public_user($user)]);
    }

    if ($method === 'POST' && $path === '/api/password-reset') {
        request_password_reset($input);
    }

    if ($method === 'POST' && $path === '/api/password-reset/confirm') {
        confirm_password_reset($input);
    }

    $user = current_user();

    if ($method === 'POST' && $path === '/api/logout') {
        $token = bearer_token();
        $stmt = db()->prepare('DELETE FROM sessions WHERE token = ?');
        $stmt->execute([$token]);
        respond(['ok' => true]);
    }

    if ($method === 'GET' && $path === '/api/me') {
        respond(['user' => public_user($user)]);
    }

    if ($method === 'GET' && $path === '/api/users') {
        $rows = db()->query('SELECT * FROM users ORDER BY id')->fetchAll();
        respond(['users' => array_map('public_user', $rows)]);
    }

    if ($method === 'POST' && $path === '/api/users') {
        require_role($user, ['admin']);
        $nom = trim((string) ($input['nom'] ?? ''));
        $prenom = trim((string) ($input['prenom'] ?? ''));
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');
        $role = (string) ($input['role'] ?? '');
        if ($nom === '' || $prenom === '' || $email === '' || $password === '' || $role === '') {
            fail('Tous les champs sont obligatoires.');
        }
        if (strlen($password) < 6) {
            fail('Le mot de passe doit contenir au moins 6 caracteres.');
        }
        if (!in_array($role, ['employe', 'technicien', 'responsable', 'admin'], true)) {
            fail('Role invalide.');
        }
        $exists = db()->prepare('SELECT id FROM users WHERE email = ?');
        $exists->execute([$email]);
        if ($exists->fetch()) {
            fail('Cet email est deja utilise.');
        }
        $ins = db()->prepare('INSERT INTO users (nom, prenom, email, password_hash, role) VALUES (?, ?, ?, ?, ?)');
        $ins->execute([$nom, $prenom, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
        $created = find_user((int) db()->lastInsertId());
        respond(['user' => public_user($created)], 201);
    }

    if ($method === 'GET' && $path === '/api/tickets') {
        if ($user['role'] === 'employe') {
            $stmt = db()->prepare('SELECT * FROM tickets WHERE auteur_id = ? ORDER BY date_creation DESC');
            $stmt->execute([$user['id']]);
        } elseif ($user['role'] === 'technicien') {
            $stmt = db()->prepare('SELECT * FROM tickets WHERE technicien_id = ? ORDER BY date_creation DESC');
            $stmt->execute([$user['id']]);
        } else {
            $stmt = db()->query('SELECT * FROM tickets ORDER BY date_creation DESC');
        }
        respond(['tickets' => array_map('public_ticket', $stmt->fetchAll())]);
    }

    if ($method === 'POST' && $path === '/api/tickets') {
        require_role($user, ['employe']);
        $titre = trim((string) ($input['titre'] ?? ''));
        $description = trim((string) ($input['description'] ?? ''));
        if ($titre === '' || $description === '') {
            fail('Le titre et la description sont obligatoires.');
        }
        [$nom, $type, $chemin] = save_attachment($input['pieceJointe'] ?? null);
        $ins = db()->prepare(
            'INSERT INTO tickets (titre, description, statut, priorite, auteur_id, technicien_id, date_creation, echeance, piece_nom, piece_type, piece_chemin)
             VALUES (?, ?, \'Ouvert\', \'Normale\', ?, NULL, NOW(), DATE_ADD(NOW(), INTERVAL 24 HOUR), ?, ?, ?)'
        );
        $ins->execute([$titre, $description, $user['id'], $nom, $type, $chemin]);
        $ticket = find_ticket((int) db()->lastInsertId());
        $action = $nom ? 'Ticket declare avec piece jointe ' . $nom : 'Ticket declare';
        add_event((int) $ticket['id'], (int) $user['id'], $action);
        notify_ticket($ticket, (int) $user['id'], $action);
        respond(['ticket' => public_ticket($ticket)], 201);
    }

    if (preg_match('#^/api/tickets/(\d+)$#', $path, $m)) {
        $ticket = require_ticket($user, (int) $m[1]);
        if ($method === 'GET') {
            respond(['ticket' => public_ticket($ticket)]);
        }
        if ($method === 'DELETE') {
            require_role($user, ['admin']);
            if (!empty($ticket['piece_chemin'])) {
                $file = config()['upload_dir'] . '/' . $ticket['piece_chemin'];
                if (is_file($file)) {
                    unlink($file);
                }
            }
            $del = db()->prepare('DELETE FROM tickets WHERE id = ?');
            $del->execute([$ticket['id']]);
            respond(['ok' => true]);
        }
    }

    if (preg_match('#^/api/tickets/(\d+)/(priorite|priority)$#', $path, $m) && $method === 'PATCH') {
        require_role($user, ['responsable']);
        $ticket = require_ticket($user, (int) $m[1]);
        if (in_array($ticket['statut'], ['Resolu', 'Cloture'], true)) {
            fail('La priorite ne peut plus changer apres resolution.');
        }
        $priorite = (string) ($input['priorite'] ?? $input['priority'] ?? '');
        if (!in_array($priorite, ['Critique', 'Haute', 'Normale'], true)) {
            fail('Priorite invalide.');
        }
        $echeance = echeance_sql(array_merge($ticket, ['priorite' => $priorite]));
        $upd = db()->prepare('UPDATE tickets SET priorite = ?, echeance = ? WHERE id = ?');
        $upd->execute([$priorite, $echeance, $ticket['id']]);
        $action = 'Priorite changee en ' . $priorite;
        add_event((int) $ticket['id'], (int) $user['id'], $action);
        $updated = find_ticket((int) $ticket['id']);
        notify_ticket($updated, (int) $user['id'], $action);
        respond(['ticket' => public_ticket($updated)]);
    }

    if (preg_match('#^/api/tickets/(\d+)/(affecter|assign)$#', $path, $m) && $method === 'PATCH') {
        require_role($user, ['responsable']);
        $ticket = require_ticket($user, (int) $m[1]);
        $technicienId = (int) ($input['technicienId'] ?? $input['technicien'] ?? $input['technicianId'] ?? 0);
        $tech = find_user($technicienId);
        if (!$tech || $tech['role'] !== 'technicien') {
            fail('Technicien introuvable.');
        }
        $upd = db()->prepare('UPDATE tickets SET technicien_id = ?, statut = \'Affecte\' WHERE id = ?');
        $upd->execute([$technicienId, $ticket['id']]);
        $action = 'Ticket affecte a ' . $tech['prenom'] . ' ' . $tech['nom'];
        add_event((int) $ticket['id'], (int) $user['id'], $action);
        $updated = find_ticket((int) $ticket['id']);
        notify_ticket($updated, (int) $user['id'], $action);
        respond(['ticket' => public_ticket($updated)]);
    }

    if (preg_match('#^/api/tickets/(\d+)/(statut|status)$#', $path, $m) && $method === 'PATCH') {
        require_role($user, ['technicien']);
        $ticket = require_ticket($user, (int) $m[1]);
        $statut = (string) ($input['statut'] ?? '');
        if ($ticket['statut'] === 'Affecte' && in_array($statut, ['En cours', 'En_cours'], true)) {
            $statut = 'En cours';
            $upd = db()->prepare('UPDATE tickets SET statut = ? WHERE id = ?');
            $upd->execute([$statut, $ticket['id']]);
        } elseif ($ticket['statut'] === 'En cours' && in_array($statut, ['Resolu', 'Résolu'], true)) {
            $statut = 'Resolu';
            $dateResolution = date('Y-m-d H:i:s');
            $sla = etat_sla(array_merge($ticket, ['statut' => 'Resolu', 'date_resolution' => $dateResolution, 'sla_fige' => null]));
            $upd = db()->prepare('UPDATE tickets SET statut = ?, date_resolution = ?, sla_fige = ? WHERE id = ?');
            $upd->execute([$statut, $dateResolution, $sla, $ticket['id']]);
        } else {
            fail('Changement de statut impossible.');
        }
        $action = 'Statut passe a ' . $statut;
        add_event((int) $ticket['id'], (int) $user['id'], $action);
        $updated = find_ticket((int) $ticket['id']);
        notify_ticket($updated, (int) $user['id'], $action);
        respond(['ticket' => public_ticket($updated)]);
    }

    if (preg_match('#^/api/tickets/(\d+)/(cloturer|close)$#', $path, $m) && $method === 'POST') {
        require_role($user, ['responsable', 'admin']);
        $ticket = require_ticket($user, (int) $m[1]);
        if (!cloture_autorisee($ticket['statut'])) {
            fail('La cloture est possible seulement si le ticket est Resolu.');
        }
        $upd = db()->prepare('UPDATE tickets SET statut = \'Cloture\' WHERE id = ?');
        $upd->execute([$ticket['id']]);
        add_event((int) $ticket['id'], (int) $user['id'], 'Ticket cloture');
        $updated = find_ticket((int) $ticket['id']);
        notify_ticket($updated, (int) $user['id'], 'Ticket cloture');
        respond(['ticket' => public_ticket($updated)]);
    }

    if (preg_match('#^/api/tickets/(\d+)/(commentaires|comments)$#', $path, $m)) {
        $ticket = require_ticket($user, (int) $m[1]);
        if ($method === 'GET') {
            $stmt = db()->prepare('SELECT * FROM comments WHERE ticket_id = ? ORDER BY date_comment');
            $stmt->execute([$ticket['id']]);
            $comments = array_map(function ($row) {
                return [
                    'id' => (int) $row['id'],
                    'ticketId' => (int) $row['ticket_id'],
                    'auteurId' => (int) $row['auteur_id'],
                    'texte' => $row['texte'],
                    'date' => iso($row['date_comment']),
                ];
            }, $stmt->fetchAll());
            respond(['commentaires' => $comments, 'comments' => $comments]);
        }
        if ($method === 'POST') {
            $texte = trim((string) ($input['texte'] ?? ''));
            if ($texte === '') {
                fail('Le commentaire est obligatoire.');
            }
            $ins = db()->prepare('INSERT INTO comments (ticket_id, auteur_id, texte, date_comment) VALUES (?, ?, ?, NOW())');
            $ins->execute([$ticket['id'], $user['id'], $texte]);
            $commentId = (int) db()->lastInsertId();
            add_event((int) $ticket['id'], (int) $user['id'], 'Commentaire ajoute');
            notify_ticket($ticket, (int) $user['id'], 'Nouveau commentaire');
            respond([
                'commentaire' => [
                    'id' => $commentId,
                    'ticketId' => (int) $ticket['id'],
                    'auteurId' => (int) $user['id'],
                    'texte' => $texte,
                    'date' => date('c'),
                ],
            ], 201);
        }
    }

    if (preg_match('#^/api/tickets/(\d+)/(historique|history)$#', $path, $m) && $method === 'GET') {
        $ticket = require_ticket($user, (int) $m[1]);
        $stmt = db()->prepare('SELECT * FROM events WHERE ticket_id = ? ORDER BY date_event');
        $stmt->execute([$ticket['id']]);
        $events = array_map(function ($row) {
            return [
                'id' => (int) $row['id'],
                'ticketId' => (int) $row['ticket_id'],
                'auteurId' => (int) $row['auteur_id'],
                'action' => $row['action'],
                'date' => iso($row['date_event']),
            ];
        }, $stmt->fetchAll());
        respond(['historique' => $events, 'history' => $events]);
    }

    if ($method === 'GET' && $path === '/api/historique') {
        require_role($user, ['responsable', 'admin']);
        $rows = db()->query('SELECT * FROM tickets ORDER BY date_creation DESC')->fetchAll();
        respond(['tickets' => array_map('public_ticket', $rows)]);
    }

    if ($method === 'GET' && $path === '/api/stats') {
        require_role($user, ['responsable', 'admin']);
        $rows = db()->query("SELECT * FROM tickets WHERE statut NOT IN ('Resolu', 'Cloture')")->fetchAll();
        $ouverts = count($rows);
        $critiques = 0;
        $retards = 0;
        foreach ($rows as $row) {
            if ($row['priorite'] === 'Critique') {
                $critiques++;
            }
            if (etat_sla($row) === 'En retard') {
                $retards++;
            }
        }
        respond(['ouverts' => $ouverts, 'critiques' => $critiques, 'retards' => $retards]);
    }

    if ($method === 'GET' && $path === '/api/notifications') {
        $stmt = db()->prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY date_notif DESC');
        $stmt->execute([$user['id']]);
        $items = array_map(function ($row) {
            return [
                'id' => (int) $row['id'],
                'userId' => (int) $row['user_id'],
                'ticketId' => (int) $row['ticket_id'],
                'titre' => $row['titre'],
                'message' => $row['message'],
                'date' => iso($row['date_notif']),
                'lu' => (bool) $row['lu'],
            ];
        }, $stmt->fetchAll());
        respond(['notifications' => $items]);
    }

    if (preg_match('#^/api/notifications/(\d+)/lu$#', $path, $m) && $method === 'PATCH') {
        $stmt = db()->prepare('UPDATE notifications SET lu = 1 WHERE id = ? AND user_id = ?');
        $stmt->execute([(int) $m[1], $user['id']]);
        respond(['ok' => true]);
    }

    if ($method === 'POST' && $path === '/api/notifications/tout-lu') {
        $stmt = db()->prepare('UPDATE notifications SET lu = 1 WHERE user_id = ?');
        $stmt->execute([$user['id']]);
        respond(['ok' => true]);
    }

    if (preg_match('#^/api/tickets/(\d+)/notifications-lues$#', $path, $m) && $method === 'POST') {
        $ticket = require_ticket($user, (int) $m[1]);
        $stmt = db()->prepare('UPDATE notifications SET lu = 1 WHERE user_id = ? AND ticket_id = ?');
        $stmt->execute([$user['id'], $ticket['id']]);
        respond(['ok' => true]);
    }

    fail('Route introuvable.', 404);
} catch (Throwable $e) {
    fail('Erreur serveur.', 500);
}
